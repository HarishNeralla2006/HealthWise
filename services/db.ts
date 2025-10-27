import { Patient, PrescriptionData, Clinician, BaseUser } from '../types';
import { generateActivityReminders } from './aiService';

// sql.js is loaded via script tag, so we need to declare its initializer
declare const initSqlJs: any;

let db: any = null;
let dbPromise: Promise<any> | null = null;

// Incrementing DB name to ensure users with a previously corrupted DB start fresh.
const DB_NAME = 'healthwise_db_v3';

// Helper to get a date in YYYY-MM-DD format
const getApiDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getTodayDateString = () => getApiDateString(new Date());


/**
 * Saves the database to localStorage using robust Base64 encoding.
 */
const saveDb = () => {
    if (db) {
        const data = db.export(); // Uint8Array
        // Convert Uint8Array to a binary string
        let binary = '';
        const len = data.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(data[i]);
        }
        // Encode the binary string to Base64 and store it.
        localStorage.setItem(DB_NAME, btoa(binary));
    }
};

/**
 * Creates the database schema.
 */
const createTables = (database: any) => {
    database.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            profileId TEXT
        );
        CREATE TABLE IF NOT EXISTS patients (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            risk TEXT NOT NULL,
            adherence INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS reminders (
            id TEXT PRIMARY KEY,
            patient_id TEXT NOT NULL,
            title TEXT NOT NULL,
            time TEXT NOT NULL,
            type TEXT NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS task_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reminder_id TEXT NOT NULL,
            date TEXT NOT NULL,
            completed INTEGER NOT NULL,
            FOREIGN KEY (reminder_id) REFERENCES reminders(id) ON DELETE CASCADE,
            UNIQUE(reminder_id, date)
        );
        CREATE TABLE IF NOT EXISTS adherence_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            date TEXT NOT NULL,
            value INTEGER NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS clinician_messages (
            id TEXT PRIMARY KEY,
            patient_id TEXT NOT NULL,
            text TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            read INTEGER NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS clinicians (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL
        );
    `);
    console.log("DB: Tables created or already exist.");
};


/**
 * Initializes and returns the database instance, loading from localStorage if available.
 * Implements a robust recovery mechanism in case of data corruption.
 * Uses a singleton promise to ensure it only runs once.
 */
const getDb = (): Promise<any> => {
    if (!dbPromise) {
        dbPromise = new Promise(async (resolve, reject) => {
            try {
                // Initialize sql.js
                const SQL = await initSqlJs({
                    locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
                });
                
                const storedDbBase64 = localStorage.getItem(DB_NAME);
                
                if (storedDbBase64) {
                    try {
                        console.log("DB: Loading database from localStorage...");
                        // Decode Base64 to a binary string
                        const binary = atob(storedDbBase64);
                        const len = binary.length;
                        // Convert binary string back to Uint8Array
                        const buffer = new Uint8Array(len);
                        for (let i = 0; i < len; i++) {
                            buffer[i] = binary.charCodeAt(i);
                        }
                        db = new SQL.Database(buffer);
                        // Sanity check to ensure tables exist, which will fail on a corrupt or empty DB
                        db.exec("SELECT id FROM users LIMIT 1;");
                    } catch (e) {
                        console.error("DB: Failed to load from localStorage, data might be corrupt.", e);
                        console.warn("DB: Backing up corrupted data and creating a new database.");
                        localStorage.setItem(`${DB_NAME}_corrupted_${Date.now()}`, storedDbBase64);
                        localStorage.removeItem(DB_NAME);
                        
                        // Fallback to creating a new, empty DB
                        db = new SQL.Database();
                        createTables(db);
                        saveDb();
                    }
                } else {
                    console.log("DB: Creating a new database...");
                    db = new SQL.Database();
                    createTables(db);
                    saveDb();
                }
                resolve(db);
            } catch (error) {
                console.error("DB: Failed to initialize SQL.js", error);
                reject(error); // This will reject only if the SQL.js library itself fails to load
            }
        });
    }
    return dbPromise;
};

// Helper to convert query results to a more usable object array
const resultsToObjectArray = (res: any[]) => {
    if (!res || res.length === 0) return [];
    const [{ columns, values }] = res;
    return values.map(row => {
        const obj: { [key: string]: any } = {};
        columns.forEach((col, index) => {
            obj[col] = row[index];
        });
        return obj;
    });
};

// --- User Functions ---

export const findUserByEmailInDb = async (email: string): Promise<BaseUser | null> => {
    const database = await getDb();
    const result = resultsToObjectArray(database.exec(`SELECT * FROM users WHERE email = ?`, [email]));
    return result.length > 0 ? result[0] : null;
};

export const findUserByIdInDb = async (id: string): Promise<BaseUser | null> => {
    const database = await getDb();
    const result = resultsToObjectArray(database.exec(`SELECT * FROM users WHERE id = ?`, [id]));
    return result.length > 0 ? result[0] : null;
};

export const checkPasswordInDb = async (userId: string, passwordToCheck: string): Promise<boolean> => {
    const database = await getDb();
    const res = database.exec('SELECT password FROM users WHERE id = ?', [userId]);
    if (res.length > 0 && res[0].values.length > 0) {
        const dbPassword = res[0].values[0][0];
        return dbPassword === passwordToCheck;
    }
    return false;
};

export const createUserInDb = async (name: string, email: string, password: string, role: 'patient' | 'clinician'): Promise<BaseUser> => {
    const database = await getDb();
    const existingUser = await findUserByEmailInDb(email);
    if (existingUser) {
        throw new Error("A user with this email already exists.");
    }
    const newUser: BaseUser = {
        id: `user-${Date.now()}`,
        name,
        email,
        role,
        profileId: null,
    };
    database.run('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)', [newUser.id, name, email, password, role]);
    saveDb();
    return newUser;
};

export const linkProfileToUserInDb = async (userId: string, profileId: string) => {
    const database = await getDb();
    database.run('UPDATE users SET profileId = ? WHERE id = ?', [profileId, userId]);
    saveDb();
}

export const getUserProfileInDb = async (user: BaseUser): Promise<Patient | Clinician | null> => {
    if (!user.profileId) return null;
    const database = await getDb();
    const tableName = user.role === 'patient' ? 'patients' : 'clinicians';
    
    if (user.role === 'patient') {
         return (await getPatientDataForDateDb(user.profileId, getTodayDateString()));
    }

    const result = resultsToObjectArray(database.exec(`SELECT * FROM ${tableName} WHERE id = ?`, [user.profileId]));
    return result.length > 0 ? result[0] : null;
};

// --- Patient Functions ---

export const getPatientsFromDb = async (): Promise<Patient[]> => {
    const database = await getDb();
    const patientRows = resultsToObjectArray(database.exec("SELECT * FROM patients"));
    // For the clinician view, we always want today's summary data for each patient
    return Promise.all(patientRows.map(async (p: any) => {
        return (await getPatientDataForDateDb(p.id, getTodayDateString()))!;
    }));
};

/**
 * Gets a complete Patient object with reminders populated for a specific date.
 * @param patientId The ID of the patient.
 * @param dateString The date in 'YYYY-MM-DD' format.
 * @returns A promise resolving to the Patient object or null.
 */
export const getPatientDataForDateDb = async (patientId: string, dateString: string): Promise<Patient | null> => {
    const database = await getDb();
    const patientRows = resultsToObjectArray(database.exec(`SELECT * FROM patients WHERE id = ?`, [patientId]));
    if (patientRows.length === 0) return null;
    
    const p = patientRows[0];

    // Get reminders for the selected date
    const reminderTemplates = resultsToObjectArray(database.exec(`SELECT id, title, time, type FROM reminders WHERE patient_id = ?`, [p.id]));
    const reminderIds = reminderTemplates.map(r => `'${r.id}'`).join(',') || "''";
    const dateLogEntries = resultsToObjectArray(database.exec(`SELECT reminder_id, completed FROM task_log WHERE date = ? AND reminder_id IN (${reminderIds})`, [dateString]));
    const dateLogMap = new Map(dateLogEntries.map(log => [log.reminder_id, !!log.completed]));
    const reminders = reminderTemplates.map(template => ({
        ...template,
        completed: dateLogMap.get(template.id) || false,
    }));
    
    // --- Construct a rolling 7-day adherence history ---
    const today = new Date();
    const historyDateStrings: string[] = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        historyDateStrings.push(getApiDateString(date));
    }

    const historyPlaceholders = historyDateStrings.map(() => '?').join(',');
    const dbHistory = resultsToObjectArray(database.exec(`SELECT date, value FROM adherence_history WHERE patient_id = ? AND date IN (${historyPlaceholders})`, [patientId, ...historyDateStrings]));
    const dbHistoryMap = new Map<string, number>(dbHistory.map(h => [h.date, h.value]));

    const finalAdherenceHistory = historyDateStrings.map(apiDateStr => {
        // Format YYYY-MM-DD for display in the chart
        const [year, month, day] = apiDateStr.split('-').map(Number);
        const dateForChart = new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        return {
            date: dateForChart,
            value: dbHistoryMap.get(apiDateStr) || 0,
        };
    });
    // --- End of adherence history logic ---

    const clinicianMessages = resultsToObjectArray(database.exec(`SELECT * FROM clinician_messages WHERE patient_id = ? ORDER BY timestamp DESC`, [p.id])).map(m => ({ ...m, read: !!m.read }));

    return {
        ...p,
        reminders,
        adherenceHistory: finalAdherenceHistory,
        clinicianMessages,
    };
};


/**
 * Recalculates patient adherence for a specific date and updates the database.
 */
const recalculateAdherenceForDateInDb = async (patientId: string, dateString: string, database: any) => {
    const allReminders = resultsToObjectArray(database.exec(`SELECT id FROM reminders WHERE patient_id = ?`, [patientId]));
    const totalCount = allReminders.length;
    
    const completedResult = resultsToObjectArray(database.exec(`SELECT COUNT(*) as count FROM task_log WHERE reminder_id IN (SELECT id FROM reminders WHERE patient_id = ?) AND date = ? AND completed = 1`, [patientId, dateString]));
    const completedCount = completedResult.length > 0 ? completedResult[0].count : 0;
    
    const newAdherence = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

    // Only update the main patient adherence score if the change is for today.
    if (dateString === getTodayDateString()) {
        database.run('UPDATE patients SET adherence = ? WHERE id = ?', [newAdherence, patientId]);
    }
    
    // Update the 7-day history chart data for the corresponding day, using YYYY-MM-DD date.
    const historyEntry = resultsToObjectArray(database.exec(`SELECT id FROM adherence_history WHERE patient_id = ? AND date = ?`, [patientId, dateString]));

    if (historyEntry.length > 0) {
        database.run('UPDATE adherence_history SET value = ? WHERE id = ?', [newAdherence, historyEntry[0].id]);
    } else {
        // This case is less likely for past dates unless data was wiped, but handles it.
        // For future dates, we don't add to history.
        if (new Date(dateString) <= new Date()) {
             database.run('INSERT INTO adherence_history (patient_id, date, value) VALUES (?, ?, ?)', [patientId, dateString, newAdherence]);
        }
    }
};

export const updateTaskStatusForDateInDb = async (patientId: string, reminderId: string, completed: boolean, dateString: string): Promise<Patient> => {
    const database = await getDb();
    
    database.run(
      'INSERT OR REPLACE INTO task_log (reminder_id, date, completed) VALUES (?, ?, ?)',
      [reminderId, dateString, completed ? 1 : 0]
    );
    
    await recalculateAdherenceForDateInDb(patientId, dateString, database);

    saveDb();
    return (await getPatientDataForDateDb(patientId, dateString))!;
};

export const updateAllTasksForDateInDb = async (patientId: string, completed: boolean, dateString: string): Promise<Patient> => {
    const database = await getDb();
    const reminders = resultsToObjectArray(database.exec(`SELECT id FROM reminders WHERE patient_id = ?`, [patientId]));
    
    database.exec("BEGIN TRANSACTION;");
    reminders.forEach(reminder => {
        database.run(
            'INSERT OR REPLACE INTO task_log (reminder_id, date, completed) VALUES (?, ?, ?)',
            [reminder.id, dateString, completed ? 1 : 0]
        );
    });
    database.exec("COMMIT;");
    
    await recalculateAdherenceForDateInDb(patientId, dateString, database);

    saveDb();
    return (await getPatientDataForDateDb(patientId, dateString))!;
};

export const addMessageInDb = async (patientId: string, message: string): Promise<Patient> => {
    const database = await getDb();
    const newMessage = {
        id: `msg-${Date.now()}`,
        text: message,
        timestamp: new Date().toISOString(),
        read: 0,
    };
    database.run('INSERT INTO clinician_messages (id, patient_id, text, timestamp, read) VALUES (?, ?, ?, ?, ?)', [newMessage.id, patientId, newMessage.text, newMessage.timestamp, newMessage.read]);
    saveDb();
    return (await getPatientDataForDateDb(patientId, getTodayDateString()))!;
};

export const markMessageAsReadInDb = async (patientId: string, messageId: string): Promise<Patient> => {
    const database = await getDb();
    database.run('UPDATE clinician_messages SET read = 1 WHERE id = ? AND patient_id = ?', [messageId, patientId]);
    saveDb();
    return (await getPatientDataForDateDb(patientId, getTodayDateString()))!;
};

export const createPatientInDb = async (data: PrescriptionData, patientName: string, userId: string): Promise<Patient> => {
    const database = await getDb();
    
    const medicationReminders = data.medications.map((med, i) => ({
        id: `med-${i}-${Date.now()}`,
        title: `Take ${med.name} ${med.dosage}`,
        time: med.frequency,
        type: 'medication' as const,
    }));

    const activityReminders = (await generateActivityReminders(data.diseaseProfile)).map((activity, i) => ({
        id: `activity-${i}-${Date.now()}`,
        title: activity.title,
        time: activity.time,
        type: 'activity' as const,
    }));

    const allReminders = [...medicationReminders, ...activityReminders];

    const adherenceHistory = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = getApiDateString(date);
        // New patients start with 0% adherence for past days, and 100% for today.
        const value = i === 0 ? 100 : 0;
        adherenceHistory.push({ date: dateString, value: value });
    }

    const newPatient: any = {
        id: `p-${Date.now()}`,
        name: patientName,
        risk: 'Medium',
        adherence: 100,
        clinicianMessages: [],
        adherenceHistory: adherenceHistory,
    };

    database.run('INSERT INTO patients (id, name, risk, adherence) VALUES (?, ?, ?, ?)', [newPatient.id, newPatient.name, newPatient.risk, newPatient.adherence]);
    allReminders.forEach(r => {
        database.run('INSERT INTO reminders (id, patient_id, title, time, type) VALUES (?, ?, ?, ?, ?)', [r.id, newPatient.id, r.title, r.time, r.type]);
    });
    newPatient.adherenceHistory.forEach(h => {
        database.run('INSERT INTO adherence_history (patient_id, date, value) VALUES (?, ?, ?)', [newPatient.id, h.date, h.value]);
    });

    await linkProfileToUserInDb(userId, newPatient.id);
    saveDb();
    
    return (await getPatientDataForDateDb(newPatient.id, getTodayDateString()))!;
};

export const updatePatientPrescriptionInDb = async (patientId: string, data: PrescriptionData): Promise<Patient> => {
    const database = await getDb();

    // Start transaction
    database.exec("BEGIN TRANSACTION;");

    try {
        // Find old reminder IDs
        const oldReminderRows = resultsToObjectArray(database.exec(`SELECT id FROM reminders WHERE patient_id = ?`, [patientId]));
        const oldReminderIds = oldReminderRows.map(r => `'${r.id}'`).join(',') || "''";

        // Delete associated task logs
        if (oldReminderIds !== "''") {
            database.run(`DELETE FROM task_log WHERE reminder_id IN (${oldReminderIds})`);
        }
        
        // Delete old reminders
        database.run(`DELETE FROM reminders WHERE patient_id = ?`, [patientId]);

        // Create new reminders (medication + AI-generated activities)
        const medicationReminders = data.medications.map((med, i) => ({
            id: `med-upd-${i}-${Date.now()}`,
            title: `Take ${med.name} ${med.dosage}`,
            time: med.frequency,
            type: 'medication' as const,
        }));

        const activityReminders = (await generateActivityReminders(data.diseaseProfile)).map((activity, i) => ({
            id: `activity-upd-${i}-${Date.now()}`,
            title: activity.title,
            time: activity.time,
            type: 'activity' as const,
        }));

        const allNewReminders = [...medicationReminders, ...activityReminders];

        allNewReminders.forEach(r => {
            database.run('INSERT INTO reminders (id, patient_id, title, time, type) VALUES (?, ?, ?, ?, ?)', [r.id, patientId, r.title, r.time, r.type]);
        });
        
        await recalculateAdherenceForDateInDb(patientId, getTodayDateString(), database);

        // Commit transaction
        database.exec("COMMIT;");
        saveDb();

    } catch (e) {
        database.exec("ROLLBACK;");
        console.error("Failed to update prescription in DB, rolled back.", e);
        throw e; // re-throw the error
    }

    return (await getPatientDataForDateDb(patientId, getTodayDateString()))!;
};

// --- Clinician Functions ---

export const getCliniciansFromDb = async (): Promise<Clinician[]> => {
    const database = await getDb();
    return resultsToObjectArray(database.exec("SELECT * FROM clinicians"));
};

export const createClinicianInDb = async (name: string, userId: string): Promise<Clinician> => {
    const database = await getDb();
    const newClinician: Clinician = {
        id: `c-${Date.now()}`,
        name: name,
    };
    database.run('INSERT INTO clinicians (id, name) VALUES (?, ?)', [newClinician.id, newClinician.name]);
    await linkProfileToUserInDb(userId, newClinician.id);
    saveDb();
    return newClinician;
};
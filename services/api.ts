import { Patient, PrescriptionData, Clinician, BaseUser, AuthenticatedUser } from '../types';
import * as db from './db';

// Simulate network delay to mimic a real-world API call
const simulateNetworkDelay = (delay: number = 300) => new Promise(res => setTimeout(res, delay));

// --- Auth Functions ---

export const signup = async (name: string, email: string, password: string, role: 'patient' | 'clinician'): Promise<BaseUser> => {
    await simulateNetworkDelay();
    return await db.createUserInDb(name, email, password, role);
};

export const login = async (email: string, password: string): Promise<AuthenticatedUser | null> => {
    await simulateNetworkDelay();
    const user = await db.findUserByEmailInDb(email);
    if (!user) {
        return null; 
    }
    
    const passwordIsValid = await db.checkPasswordInDb(user.id, password);
    if (!passwordIsValid) {
        return null;
    }

    const profile = await db.getUserProfileInDb(user);
    return { user, profile };
};

export const getSession = async (userId: string): Promise<AuthenticatedUser | null> => {
    await simulateNetworkDelay(50);
    const user = await db.findUserByIdInDb(userId);
    if (!user) return null;

    const profile = await db.getUserProfileInDb(user);
    return { user, profile };
};

// --- Data Functions ---

export const getPatients = async (): Promise<Patient[]> => {
    await simulateNetworkDelay();
    return await db.getPatientsFromDb();
};

export const getPatientDataForDate = async (patientId: string, date: string): Promise<Patient> => {
    await simulateNetworkDelay();
    return (await db.getPatientDataForDateDb(patientId, date))!;
}

export const getClinicians = async (): Promise<Clinician[]> => {
    await simulateNetworkDelay();
    return await db.getCliniciansFromDb();
}

export const updateTaskStatusForDate = async (patientId: string, reminderId: string, completed: boolean, date: string): Promise<Patient> => {
    await simulateNetworkDelay(100);
    return await db.updateTaskStatusForDateInDb(patientId, reminderId, completed, date);
};

export const updateAllTasksForDate = async (patientId: string, completed: boolean, date: string): Promise<Patient> => {
    await simulateNetworkDelay(200);
    return await db.updateAllTasksForDateInDb(patientId, completed, date);
};

export const sendMessageToPatient = async (patientId: string, message: string): Promise<Patient> => {
    await simulateNetworkDelay();
    return await db.addMessageInDb(patientId, message);
}

export const markMessageAsRead = async (patientId: string, messageId: string): Promise<Patient> => {
    await simulateNetworkDelay(50);
    return await db.markMessageAsReadInDb(patientId, messageId);
}

export const createPatient = async (data: PrescriptionData, patientName: string, userId: string): Promise<Patient> => {
    await simulateNetworkDelay();
    return await db.createPatientInDb(data, patientName, userId);
}

export const createClinician = async (name: string, userId: string): Promise<Clinician> => {
    await simulateNetworkDelay();
    return await db.createClinicianInDb(name, userId);
}

export const updatePatientPrescription = async (patientId: string, data: PrescriptionData): Promise<Patient> => {
    await simulateNetworkDelay();
    return await db.updatePatientPrescriptionInDb(patientId, data);
};
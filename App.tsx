import React, { useState, useEffect, useCallback } from 'react';
import { Onboarding } from './components/Onboarding';
import { PatientDashboard } from './components/PatientDashboard';
import { ClinicianPortal } from './components/ClinicianPortal';
import { Auth } from './components/Auth';
import { Chatbot } from './components/Chatbot';
import { PrescriptionData, Patient, Clinician, AuthenticatedUser } from './types';
import * as api from './services/api';
import { PatientNav } from './components/PatientNav';
import { RemindersPage } from './components/RemindersPage';
import { HeartPulseIcon } from './components/icons/HeartPulseIcon';
import { OnboardingSuccess } from './components/OnboardingSuccess';

const SESSION_KEY = 'healthwise_user_session';

type PatientView = 'dashboard' | 'reminders';

// Helper to get today's date in YYYY-MM-DD format
const getTodayApiDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const App: React.FC = () => {
    const [authenticatedUser, setAuthenticatedUser] = useState<AuthenticatedUser | null>(null);
    const [patients, setPatients] = useState<Patient[]>([]); // For clinician view
    const [isLoading, setIsLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);
    const [patientView, setPatientView] = useState<PatientView>('dashboard');
    const [isUpdatingPrescription, setIsUpdatingPrescription] = useState(false);
    const [showOnboardingSuccess, setShowOnboardingSuccess] = useState(false);
    const [newlyCreatedUser, setNewlyCreatedUser] = useState<AuthenticatedUser | null>(null);
    
    useEffect(() => {
        const checkSession = async () => {
            const storedSession = sessionStorage.getItem(SESSION_KEY);
            if (storedSession) {
                try {
                    const { userId } = JSON.parse(storedSession);
                    const sessionData = await api.getSession(userId);
                    if (sessionData) {
                        setAuthenticatedUser(sessionData);
                        if (sessionData.user.role === 'clinician') {
                            fetchPatients();
                        }
                    } else {
                        sessionStorage.removeItem(SESSION_KEY);
                    }
                } catch (error) {
                    console.error("Session restore failed:", error);
                    sessionStorage.removeItem(SESSION_KEY);
                }
            }
            setIsLoading(false);
        };
        checkSession();
    }, []);

    const fetchPatients = async () => {
        const patientData = await api.getPatients();
        setPatients(patientData);
    };

    const handleSignUp = async (name: string, email: string, password: string, role: 'patient' | 'clinician') => {
        setAuthError(null);
        try {
            const newUser = await api.signup(name, email, password, role);
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId: newUser.id }));

            if (role === 'patient') {
                setAuthenticatedUser({ user: newUser, profile: null });
            } else {
                const newClinician = await api.createClinician(name, newUser.id);
                const fullUser: AuthenticatedUser = { user: { ...newUser, profileId: newClinician.id }, profile: newClinician };
                setAuthenticatedUser(fullUser);
                await fetchPatients();
            }
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : "An unknown error occurred.");
        }
    };
    
    const handleLogin = async (email: string, password: string) => {
        setAuthError(null);
        const loggedInUser = await api.login(email, password);
        if (loggedInUser) {
            setAuthenticatedUser(loggedInUser);
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId: loggedInUser.user.id }));
             if (loggedInUser.user.role === 'clinician') {
                await fetchPatients();
            }
        } else {
            setAuthError("Invalid email or password.");
        }
    };
    
    const handleLogout = () => {
        setAuthenticatedUser(null);
        sessionStorage.removeItem(SESSION_KEY);
        setPatientView('dashboard');
        setIsUpdatingPrescription(false);
    };
    
    const handleClearAuthError = useCallback(() => {
        setAuthError(null);
    }, []);

    const handlePrescriptionSubmit = async (data: PrescriptionData, patientName: string) => {
        if (!authenticatedUser || !authenticatedUser.user) return;
        
        if (isUpdatingPrescription) {
            const patientId = authenticatedUser.profile!.id;
            const updatedPatient = await api.updatePatientPrescription(patientId, data);
            setAuthenticatedUser({ ...authenticatedUser, profile: updatedPatient });
            setIsUpdatingPrescription(false);
        } else {
            const newPatient = await api.createPatient(data, patientName, authenticatedUser.user.id);
            const fullUser: AuthenticatedUser = { user: { ...authenticatedUser.user, profileId: newPatient.id }, profile: newPatient };
            setNewlyCreatedUser(fullUser);
            setShowOnboardingSuccess(true);
        }
    };

    const handleOnboardingSuccessFinish = () => {
        if (newlyCreatedUser) {
            setAuthenticatedUser(newlyCreatedUser);
        }
        setShowOnboardingSuccess(false);
        setNewlyCreatedUser(null);
    };
    
    const handleStartUpdatePrescription = () => setIsUpdatingPrescription(true);
    const handleCancelUpdatePrescription = () => setIsUpdatingPrescription(false);

    const handleUpdateTask = async (patientId: string, reminderId: string, completed: boolean, date: string) => {
        await api.updateTaskStatusForDate(patientId, reminderId, completed, date);
        
        // If the change was for today, refresh the main user state to keep the dashboard updated.
        if (date === getTodayApiDateString() && authenticatedUser) {
             const updatedPatient = await api.getPatientDataForDate(patientId, date);
             setAuthenticatedUser({ ...authenticatedUser, profile: updatedPatient });
        }
    };

    const handleUpdateAllTasks = async (patientId: string, completed: boolean, date: string) => {
        await api.updateAllTasksForDate(patientId, completed, date);
        
        // If the change was for today, refresh the main user state.
        if (date === getTodayApiDateString() && authenticatedUser) {
             const updatedPatient = await api.getPatientDataForDate(patientId, date);
             setAuthenticatedUser({ ...authenticatedUser, profile: updatedPatient });
        }
    };

    const handleSendMessage = async (patientId: string, message: string) => {
        const updatedPatient = await api.sendMessageToPatient(patientId, message);
        setPatients(patients.map(p => p.id === patientId ? updatedPatient : p));
    };

    const handleMarkMessageAsRead = async (patientId: string, messageId: string) => {
        const updatedPatient = await api.markMessageAsRead(patientId, messageId);
         if (authenticatedUser?.user.role === 'patient') {
            setAuthenticatedUser({ ...authenticatedUser, profile: updatedPatient });
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center items-center h-screen text-rose-500">Loading...</div>;
        }

        if (showOnboardingSuccess) {
            return <OnboardingSuccess onFinish={handleOnboardingSuccessFinish} />;
        }

        if (!authenticatedUser) {
            return <Auth onLogin={handleLogin} onSignUp={handleSignUp} error={authError} onClearError={handleClearAuthError} />;
        }
        
        const { user, profile } = authenticatedUser;
        
        if (user.role === 'patient' && (isUpdatingPrescription || !profile)) {
             return <Onboarding 
                onOnboardingComplete={handlePrescriptionSubmit}
                isUpdateMode={isUpdatingPrescription}
                onCancel={isUpdatingPrescription ? handleCancelUpdatePrescription : undefined}
                currentPatientName={isUpdatingPrescription ? (profile as Patient)?.name : undefined}
             />;
        }

        if (user.role === 'patient' && profile) {
            return (
                <div className="relative min-h-screen pb-24">
                    <main>
                        {patientView === 'dashboard' && (
                            <PatientDashboard
                                patient={profile as Patient}
                                onMarkMessageAsRead={handleMarkMessageAsRead}
                                onStartUpdatePrescription={handleStartUpdatePrescription}
                            />
                        )}
                        {patientView === 'reminders' && (
                            <RemindersPage
                                patient={profile as Patient}
                                onUpdateReminder={handleUpdateTask}
                                onUpdateAllReminders={handleUpdateAllTasks}
                            />
                        )}
                    </main>
                    <Chatbot />
                    <PatientNav activeView={patientView} onNavigate={setPatientView} />
                </div>
            );
        }

        if (user.role === 'clinician' && profile) {
            return <ClinicianPortal
                clinician={profile as Clinician}
                patients={patients}
                onSendMessage={handleSendMessage}
            />;
        }

        return <Auth onLogin={handleLogin} onSignUp={handleSignUp} error={authError} onClearError={handleClearAuthError} />;
    };
    
    const animationStyles = `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.5s ease-in-out forwards; }
        @keyframes fadeInUp { 
            from { opacity: 0; transform: translateY(20px); } 
            to { opacity: 1; transform: translateY(0); } 
        }
        .animate-fade-in-up { animation: fadeInUp 0.4s cubic-bezier(0.390, 0.575, 0.565, 1.000) forwards; }
        
        .confetti-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          z-index: 9999;
        }

        .confetti-piece {
          position: absolute;
          width: 8px;
          height: 16px;
          animation: fall ease-in-out forwards;
        }

        @keyframes fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
    `;

    return (
        <div className="min-h-screen bg-rose-50/50 text-rose-900/80">
            <style>{animationStyles}</style>
             {authenticatedUser && (
                <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-30 border-b border-rose-100/80">
                    <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <HeartPulseIcon className="h-8 w-8 text-rose-500" />
                            <span className="text-2xl font-bold text-rose-900">HealthWise</span>
                        </div>
                         <div className="flex items-center space-x-4">
                            <span className="text-rose-800/80 hidden sm:inline">
                                Welcome, <span className="font-semibold text-rose-900">{authenticatedUser.user.name}</span>
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-rose-800/80 hover:bg-rose-100/50 transition-colors"
                            >
                                Log Out
                            </button>
                        </div>
                    </nav>
                </header>
            )}
            <div className={!authenticatedUser ? "pt-0" : ""}>
                {renderContent()}
            </div>
        </div>
    );
};

export default App;
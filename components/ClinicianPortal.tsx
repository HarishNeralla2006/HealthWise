import React, { useState, useEffect } from 'react';
import { Patient, Clinician, Reminder } from '../types';
import { AdherenceChart } from './common/AdherenceChart';
import { UserIcon } from './icons/UserIcon';
import { PillIcon } from './icons/PillIcon';
import { ListTodoIcon } from './icons/ListTodoIcon';
import { MessageSquareIcon } from './icons/MessageSquareIcon';
import { ActivityIcon } from './icons/ActivityIcon';

const getRiskColorBorder = (risk: Patient['risk']) => {
    switch (risk) {
        case 'Low': return 'border-green-400';
        case 'Medium': return 'border-yellow-400';
        case 'High': return 'border-red-400';
        default: return 'border-rose-300';
    }
}

const getRiskColorTextBg = (risk: Patient['risk']) => {
    switch (risk) {
        case 'Low': return 'text-green-700 bg-green-100 ring-green-200/50';
        case 'Medium': return 'text-yellow-700 bg-yellow-100 ring-yellow-200/50';
        case 'High': return 'text-red-700 bg-red-100 ring-red-200/50';
        default: return 'text-gray-700 bg-gray-100 ring-gray-200/50';
    }
}

interface ClinicianPortalProps {
    clinician: Clinician;
    patients: Patient[];
    onSendMessage: (patientId: string, message: string) => void;
}

export const ClinicianPortal: React.FC<ClinicianPortalProps> = ({ clinician, patients, onSendMessage }) => {
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(patients.length > 0 ? patients[0] : null);
    const [message, setMessage] = useState('');
    
    useEffect(() => {
        if (!selectedPatient && patients.length > 0) {
            setSelectedPatient(patients[0]);
        }
        if (selectedPatient && !patients.find(p => p.id === selectedPatient.id)) {
            setSelectedPatient(patients.length > 0 ? patients[0] : null);
        }
    }, [patients, selectedPatient]);

    const handleSendMessage = () => {
        if (!selectedPatient || !message.trim()) return;
        onSendMessage(selectedPatient.id, message);
        setMessage('');
    };
    
    const currentMedications = selectedPatient?.reminders.filter(r => r.type === 'medication') || [];
    
    const renderReminder = (reminder: Reminder) => (
         <div key={reminder.id}
             className={`p-3 rounded-xl flex items-center justify-between transition-all duration-300 ${reminder.completed ? 'bg-green-50' : 'bg-rose-50/50'}`}>
            <div className="flex items-center">
                <div className={`mr-3 p-1.5 rounded-full ${reminder.type === 'medication' ? 'bg-rose-100' : 'bg-red-100'}`}>
                    {reminder.type === 'medication' ? <PillIcon className="h-5 w-5 text-rose-500" /> : <ActivityIcon className="h-5 w-5 text-red-500"/>}
                </div>
                <div>
                    <p className={`font-medium text-sm ${reminder.completed ? 'text-rose-500/80 line-through' : 'text-rose-800/90'}`}>{reminder.title}</p>
                    <p className={`text-xs ${reminder.completed ? 'text-rose-400/80' : 'text-rose-600/80'}`}>{reminder.time}</p>
                </div>
            </div>
            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${reminder.completed ? 'bg-green-500 border-green-500' : 'border-rose-200/80 bg-white'}`}>
                {reminder.completed && <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
            </div>
        </div>
    );

    return (
        <div className="flex h-[calc(100vh-69px)] bg-rose-50/50 font-sans">
            <aside className="w-1/3 max-w-sm bg-white/80 backdrop-blur-lg border-r border-rose-100/80 overflow-y-auto">
                <div className="p-4 border-b border-rose-100/80 sticky top-0 bg-white/90 backdrop-blur-lg z-10">
                    <h2 className="text-xl font-bold text-rose-900">My Patients ({patients.length})</h2>
                </div>
                <nav>
                    <ul className="p-2">
                        {patients.map(patient => (
                            <li key={patient.id}>
                                <a
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); setSelectedPatient(patient); }}
                                    className={`relative flex items-center p-3 my-1 rounded-xl transition-colors duration-200 ${selectedPatient?.id === patient.id ? 'bg-rose-100/70' : 'hover:bg-rose-50/50'}`}
                                >
                                    {selectedPatient?.id === patient.id && <div className="absolute left-0 top-2 bottom-2 w-1 bg-rose-400 rounded-r-full"></div>}
                                    <div className={`p-2 rounded-full mr-4 bg-rose-50/50 border-2 ${getRiskColorBorder(patient.risk)}`}>
                                        <UserIcon className="h-6 w-6 text-rose-700/80"/>
                                    </div>
                                    <div>
                                        <p className={`font-semibold ${selectedPatient?.id === patient.id ? 'text-rose-700' : 'text-rose-900/80'}`}>{patient.name}</p>
                                        <p className="text-sm text-rose-700/80">Adherence: {patient.adherence}%</p>
                                    </div>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>
            
            <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                {selectedPatient ? (
                    <div className="animate-fade-in max-w-6xl mx-auto">
                        <header className="mb-8">
                            <h1 className="text-4xl font-bold text-rose-900">{selectedPatient.name}</h1>
                            <div className="flex items-center mt-2 space-x-4">
                               <span className={`px-3 py-1 text-sm font-semibold rounded-full ring-2 ${getRiskColorTextBg(selectedPatient.risk)}`}>{selectedPatient.risk} Risk</span>
                               <span className="text-rose-700/80">30-Day Adherence: <span className="font-bold text-rose-600">{selectedPatient.adherence}%</span></span>
                            </div>
                        </header>
                        
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            <div className="space-y-8">
                                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30">
                                    <h3 className="text-xl font-semibold text-rose-800 mb-4">7-Day Adherence Trend</h3>
                                    <AdherenceChart data={selectedPatient.adherenceHistory} />
                                </div>
                                 <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30">
                                    <h3 className="text-xl font-semibold text-rose-800 mb-4 flex items-center"><ListTodoIcon className="h-6 w-6 mr-3 text-rose-500" />Today's Schedule</h3>
                                    <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                        {selectedPatient.reminders.length > 0 ? selectedPatient.reminders.map(renderReminder) : <p className="text-rose-600/80 text-center py-4">No tasks scheduled for today.</p>}
                                    </div>
                                </div>
                            </div>
                             <div className="space-y-8">
                                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30">
                                    <h3 className="text-xl font-semibold text-rose-800 mb-4 flex items-center"><PillIcon className="h-6 w-6 mr-3 text-rose-500" />Current Medications</h3>
                                    <div className="space-y-2">
                                        {currentMedications.length > 0 ? currentMedications.map(med => (
                                            <div key={med.id} className="p-3 bg-rose-50/50 rounded-xl">
                                                <p className="font-medium text-rose-800/90 text-sm">{med.title}</p>
                                                <p className="text-xs text-rose-600/80">{med.time}</p>
                                            </div>
                                        )) : <p className="text-rose-600/80 text-center py-4">No medications on schedule.</p>}
                                    </div>
                                </div>
                                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30">
                                    <h3 className="text-xl font-semibold text-rose-800 mb-4 flex items-center"><MessageSquareIcon className="h-6 w-6 mr-3 text-rose-500" />Messaging</h3>
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder={`Send encouragement to ${selectedPatient.name}...`}
                                        className="w-full p-3 bg-rose-50/70 border border-rose-200/80 rounded-xl shadow-inner text-rose-900 placeholder:text-rose-400/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition"
                                        rows={3}
                                    ></textarea>
                                    <div className="flex justify-end">
                                        <button onClick={handleSendMessage} className="mt-3 bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-bold py-2 px-6 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg hover:shadow-rose-500/30">Send</button>
                                    </div>
                                    <h4 className="text-md font-semibold text-rose-800 mt-6 mb-3 border-t border-rose-100 pt-4">Message History</h4>
                                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                        {selectedPatient.clinicianMessages.length > 0 ? selectedPatient.clinicianMessages.map(msg => (
                                            <div key={msg.id} className="p-3 rounded-xl bg-rose-50/50 border-l-4 border-rose-200">
                                                <p className="text-sm text-rose-800/90">{msg.text}</p>
                                                <p className="text-xs text-rose-600/80 mt-1">{new Date(msg.timestamp).toLocaleString()}</p>
                                            </div>
                                        )) : <p className="text-rose-600/80 text-center py-4 text-sm">No messages sent yet.</p>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                         {patients.length > 0 ? (
                            <p className="text-rose-600/80 text-lg">Select a patient to view details</p>
                         ) : (
                            <div className="text-center">
                                 <p className="text-rose-700 text-lg font-semibold">No patients yet</p>
                                 <p className="text-rose-600/80 mt-1">Once a patient completes onboarding, their details will appear here.</p>
                            </div>
                         )}
                    </div>
                )}
            </main>
        </div>
    );
};
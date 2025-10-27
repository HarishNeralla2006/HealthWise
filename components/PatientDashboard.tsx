import React from 'react';
import { Patient, HealthRisk } from '../types';
import { RefreshCwIcon } from './icons/RefreshCwIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { TargetIcon } from './icons/TargetIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { MessageSquareIcon } from './icons/MessageSquareIcon';


const getRiskStyling = (risk: HealthRisk) => {
  switch (risk) {
    case 'Low': return { text: 'text-green-700', bg: 'bg-green-100', ring: 'ring-green-200/50', gradient: 'from-green-50 to-emerald-50' };
    case 'Medium': return { text: 'text-yellow-700', bg: 'bg-yellow-100', ring: 'ring-yellow-200/50', gradient: 'from-yellow-50 to-amber-50' };
    case 'High': return { text: 'text-red-700', bg: 'bg-red-100', ring: 'ring-red-200/50', gradient: 'from-red-50 to-rose-50' };
    default: return { text: 'text-gray-700', bg: 'bg-gray-100', ring: 'ring-gray-200/50', gradient: 'from-slate-50 to-gray-50' };
  }
};

interface PatientDashboardProps {
    patient: Patient;
    onMarkMessageAsRead: (patientId: string, messageId: string) => void;
    onStartUpdatePrescription: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({ patient, onMarkMessageAsRead, onStartUpdatePrescription }) => {
    const completedCount = patient.reminders.filter(r => r.completed).length;
    const totalCount = patient.reminders.length;
    const dailyProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const riskStyling = getRiskStyling(patient.risk);
    
    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto animate-fade-in">
            <header className="mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-4xl font-bold text-rose-900">Hello, {patient.name}</h1>
                        <p className="text-rose-700/80 mt-1">Here is your health summary for today.</p>
                    </div>
                    <button 
                        onClick={onStartUpdatePrescription}
                        className="flex items-center space-x-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-rose-200/50 rounded-xl text-sm font-semibold text-rose-700 hover:bg-rose-50/50 transition-colors shadow-sm"
                    >
                        <RefreshCwIcon className="h-4 w-4" />
                        <span>Update Prescription</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Metric Cards */}
                <div className={`relative bg-gradient-to-br ${riskStyling.gradient} p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30 overflow-hidden`}>
                     <ShieldCheckIcon className="absolute top-1/2 -translate-y-1/2 right-4 h-20 w-20 opacity-30" />
                    <div className="relative z-10">
                        <h3 className="text-md font-semibold text-rose-900/70">Health Risk</h3>
                        <span className={`px-3 py-1 mt-2 inline-block rounded-full font-bold text-md ${riskStyling.text} ${riskStyling.bg} ring-2 ${riskStyling.ring}`}>
                            {patient.risk}
                        </span>
                    </div>
                </div>
                 <div className="relative bg-gradient-to-br from-rose-50 to-pink-100 p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30 overflow-hidden">
                    <TargetIcon className="absolute top-1/2 -translate-y-1/2 right-4 h-20 w-20 opacity-30" />
                    <div className="relative z-10">
                        <h3 className="text-md font-semibold text-rose-900/70">30-Day Adherence</h3>
                        <span className="text-4xl font-bold text-rose-600">{patient.adherence}%</span>
                    </div>
                </div>
                 <div className="relative bg-gradient-to-br from-emerald-50 to-green-100 p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30 overflow-hidden">
                    <CheckCircleIcon className="absolute top-1/2 -translate-y-1/2 right-4 h-20 w-20 opacity-30" />
                    <div className="relative z-10">
                        <h3 className="text-md font-semibold text-rose-900/70">Today's Progress</h3>
                         <span className="text-4xl font-bold text-green-600">{dailyProgress}%</span>
                    </div>
                 </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-lg shadow-rose-200/30 border border-rose-100/30">
                <h2 className="text-2xl font-bold text-rose-900 mb-4">Messages from your Clinician</h2>
                <div className="space-y-4">
                    {patient.clinicianMessages.length > 0 ? patient.clinicianMessages.map(msg => (
                         <div key={msg.id} onClick={() => !msg.read && onMarkMessageAsRead(patient.id, msg.id)} className={`p-4 rounded-2xl flex items-start space-x-4 transition-all duration-300 ${msg.read ? 'bg-white' : 'bg-rose-50/80 hover:bg-rose-100/50 cursor-pointer border-l-4 border-rose-400'}`}>
                            <div className="flex-shrink-0 mt-1">
                                <div className={`p-2 rounded-full ${msg.read ? 'bg-rose-100/50' : 'bg-rose-100'}`}>
                                    <MessageSquareIcon className={`h-6 w-6 ${msg.read ? 'text-rose-500/60' : 'text-rose-500'}`} />
                                </div>
                            </div>
                            <div>
                                <p className={`text-rose-900/90 ${!msg.read ? 'font-semibold' : ''}`}>{msg.text}</p>
                                <p className="text-xs text-rose-600/70 mt-1">{new Date(msg.timestamp).toLocaleString()}</p>
                            </div>
                         </div>
                    )) : (
                        <div className="bg-white p-4 rounded-2xl text-center text-rose-600/80">
                            You have no new messages.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
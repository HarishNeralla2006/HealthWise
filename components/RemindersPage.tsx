import React, { useState, useEffect } from 'react';
import { Patient, Reminder } from '../types';
import { PillIcon } from './icons/PillIcon';
import { ActivityIcon } from './icons/ActivityIcon';
import * as api from '../services/api';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface RemindersPageProps {
    patient: Patient;
    onUpdateReminder: (patientId: string, reminderId: string, completed: boolean, date: string) => void;
    onUpdateAllReminders: (patientId: string, completed: boolean, date: string) => void;
}

// Helper to get a date in YYYY-MM-DD format
const getApiDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getTodayApiDateString = () => getApiDateString(new Date());

const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}


export const RemindersPage: React.FC<RemindersPageProps> = ({ patient, onUpdateReminder, onUpdateAllReminders }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [displayedPatient, setDisplayedPatient] = useState<Patient>(patient);
    const [isLoading, setIsLoading] = useState(false);
    
    // Fetch data for the selected date when it changes
    useEffect(() => {
        const dateString = getApiDateString(selectedDate);

        // If the selected date is today, we can use the fresh data from the prop.
        if (isSameDay(selectedDate, new Date())) {
            setDisplayedPatient(patient);
            return;
        }

        const fetchDataForDate = async () => {
            setIsLoading(true);
            try {
                const data = await api.getPatientDataForDate(patient.id, dateString);
                setDisplayedPatient(data);
            } catch (error) {
                console.error("Failed to fetch data for date:", dateString, error);
                // Optionally, handle error state in UI
            } finally {
                setIsLoading(false);
            }
        };

        fetchDataForDate();
    }, [selectedDate, patient]); // Depend on `patient` prop to refresh if today's data is updated from App.tsx

    const handleDateChange = (days: number) => {
        setSelectedDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setDate(newDate.getDate() + days);
            return newDate;
        });
    };
    
    const handleGoToToday = () => {
        setSelectedDate(new Date());
    }

    const toggleReminder = (id: string, currentStatus: boolean) => {
        const dateString = getApiDateString(selectedDate);
        onUpdateReminder(patient.id, id, !currentStatus, dateString);
    };
    
    const handleUpdateAll = (completed: boolean) => {
        const dateString = getApiDateString(selectedDate);
        onUpdateAllReminders(patient.id, completed, dateString);
    };
    
    const { reminders } = displayedPatient;
    const medicationReminders = reminders.filter(r => r.type === 'medication');
    const activityReminders = reminders.filter(r => r.type === 'activity');
    const completedCount = reminders.filter(r => r.completed).length;
    const totalCount = reminders.length;

    const renderReminder = (reminder: Reminder) => (
         <div key={reminder.id}
             onClick={() => toggleReminder(reminder.id, reminder.completed)}
             className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 transform ${reminder.completed ? 'bg-green-100/60 opacity-80' : 'bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5'}`}>
            <div className="flex items-center">
                <div className={`mr-4 p-2.5 rounded-full ${reminder.type === 'medication' ? 'bg-rose-100' : 'bg-red-100'}`}>
                    {reminder.type === 'medication' ? <PillIcon className="h-6 w-6 text-rose-500" /> : <ActivityIcon className="h-6 w-6 text-red-500"/>}
                </div>
                <div>
                    <p className={`font-semibold ${reminder.completed ? 'text-rose-600/80 line-through' : 'text-rose-900/90'}`}>{reminder.title}</p>
                    <p className={`text-sm ${reminder.completed ? 'text-rose-500/80' : 'text-rose-700/80'}`}>{reminder.time}</p>
                </div>
            </div>
            <div className={`h-7 w-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${reminder.completed ? 'bg-green-500 border-green-500 scale-110' : 'border-rose-200/80 bg-rose-50/50'}`}>
                {reminder.completed && <svg className="h-5 w-5 text-white transition-transform duration-300 transform scale-100" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
            </div>
        </div>
    );
    
    const pageTitle = isSameDay(selectedDate, new Date()) ? "Today's Plan" : selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    const pageSubTitle = `You have ${totalCount} tasks scheduled for this day.`;


    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto animate-fade-in">
             <header className="mb-6">
                <h1 className="text-4xl font-bold text-rose-900">{pageTitle}</h1>
                <p className="text-rose-700/80 mt-1">{pageSubTitle}</p>
            </header>
            
            {/* Date Navigator */}
            <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-lg shadow-rose-200/30 border border-rose-100/30 mb-8">
                <button onClick={() => handleDateChange(-1)} className="p-2 rounded-full hover:bg-rose-100/50 transition"><ChevronLeftIcon className="h-6 w-6 text-rose-600/80" /></button>
                <div className="text-center">
                    <span className="text-lg font-semibold text-rose-800">{selectedDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    {!isSameDay(selectedDate, new Date()) && (
                        <button onClick={handleGoToToday} className="ml-2 text-sm font-semibold text-rose-600 hover:underline">Go to Today</button>
                    )}
                </div>
                <button onClick={() => handleDateChange(1)} className="p-2 rounded-full hover:bg-rose-100/50 transition"><ChevronRightIcon className="h-6 w-6 text-rose-600/80" /></button>
            </div>


            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-lg shadow-rose-200/30 border border-rose-100/30 mb-8">
                <div className="flex flex-col sm:flex-row items-center justify-between">
                    <p className="font-semibold text-lg text-rose-800/90 mb-4 sm:mb-0">
                        {totalCount > 0 ? `You've completed ${completedCount} of ${totalCount} tasks.` : 'No tasks for this day.'}
                    </p>
                    {totalCount > 0 && <div className="flex items-center space-x-2">
                        <button onClick={() => handleUpdateAll(true)} className="px-4 py-2 text-sm font-medium text-green-700 bg-green-100 rounded-xl hover:bg-green-200 transition">Mark All Complete</button>
                        <button onClick={() => handleUpdateAll(false)} className="px-4 py-2 text-sm font-medium text-rose-700 bg-rose-100/80 rounded-xl hover:bg-rose-100 transition">Reset All</button>
                    </div>}
                </div>
            </div>

            {isLoading ? <div className="text-center py-10 text-rose-500">Loading tasks...</div> :
            <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold text-rose-900 mb-4">Medication Schedule</h2>
                    <div className="space-y-3">
                        {medicationReminders.length > 0 ? medicationReminders.map(renderReminder) : <p className="text-rose-600/80 bg-white/60 p-4 rounded-2xl text-center">No medication reminders.</p>}
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-rose-900 mb-4">Healthy Habits</h2>
                    <div className="space-y-3">
                         {activityReminders.length > 0 ? activityReminders.map(renderReminder) : <p className="text-rose-600/80 bg-white/60 p-4 rounded-2xl text-center">No activity suggestions.</p>}
                    </div>
                </div>
            </div>
            }
        </div>
    );
};
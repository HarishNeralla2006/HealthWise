import React from 'react';
import { DashboardIcon } from './icons/DashboardIcon';
import { ListTodoIcon } from './icons/ListTodoIcon';

type PatientView = 'dashboard' | 'reminders';

interface PatientNavProps {
    activeView: PatientView;
    onNavigate: (view: PatientView) => void;
}

export const PatientNav: React.FC<PatientNavProps> = ({ activeView, onNavigate }) => {
    
    const navItems = [
        { view: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
        { view: 'reminders', label: 'Reminders', icon: ListTodoIcon },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-200 z-20">
            <div className="flex justify-around max-w-lg mx-auto">
                {navItems.map(item => {
                    const isActive = activeView === item.view;
                    return (
                        <button
                            key={item.view}
                            onClick={() => onNavigate(item.view as PatientView)}
                            className={`relative flex flex-col items-center justify-center w-full pt-3 pb-2 text-sm font-medium transition-colors duration-200 ${
                                isActive ? 'text-pink-600' : 'text-gray-500 hover:text-pink-500'
                            }`}
                        >
                            <item.icon className="h-6 w-6 mb-1" />
                            <span>{item.label}</span>
                             {isActive && (
                                <span className="absolute bottom-0 h-1 w-8 bg-pink-600 rounded-full"></span>
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};
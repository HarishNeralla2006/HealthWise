import React, { useEffect } from 'react';
import { Confetti } from './common/Confetti';
import { PartyPopperIcon } from './icons/PartyPopperIcon';

interface OnboardingSuccessProps {
    onFinish: () => void;
}

export const OnboardingSuccess: React.FC<OnboardingSuccessProps> = ({ onFinish }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onFinish();
        }, 3500); // Give the confetti a moment to fall

        return () => clearTimeout(timer);
    }, [onFinish]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-rose-50/50 p-4 text-center relative overflow-hidden">
            <Confetti />
            <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-lg border border-rose-100/80 animate-fade-in-up z-10">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
                     <PartyPopperIcon className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-rose-900">Profile Created!</h1>
                <p className="text-rose-700/80 mt-2 text-lg">Welcome to HealthWise. We're happy to have you.</p>
            </div>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { HeartPulseIcon } from './icons/HeartPulseIcon';

type AuthMode = 'signin' | 'signup';

interface AuthProps {
    onLogin: (email: string, password: string) => Promise<void>;
    onSignUp: (name: string, email: string, password: string, role: 'patient' | 'clinician') => Promise<void>;
    error: string | null;
    onClearError: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onSignUp, error, onClearError }) => {
    const [authMode, setAuthMode] = useState<AuthMode>('signin');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'patient' | 'clinician'>('patient');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Effect to clear errors on mount and when switching between sign-in/sign-up
    useEffect(() => {
        if (error) {
            onClearError();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authMode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        if (authMode === 'signin') {
            await onLogin(email, password);
        } else {
            await onSignUp(name, email, password, role);
        }
        setIsSubmitting(false);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-rose-50/50 p-4 animate-fade-in">
            <div className="w-full max-w-md">
                 <div className="flex flex-col items-center justify-center space-y-4 mb-8">
                    <HeartPulseIcon className="h-12 w-12 text-rose-500" />
                    <span className="text-4xl font-bold text-rose-900">HealthWise</span>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-rose-100/80">
                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-rose-100/50 rounded-xl mb-8">
                        <button
                            onClick={() => setAuthMode('signin')}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${authMode === 'signin' ? 'bg-white shadow-sm text-rose-600' : 'text-rose-700/60 hover:bg-rose-50/50'}`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => setAuthMode('signup')}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${authMode === 'signup' ? 'bg-white shadow-sm text-rose-600' : 'text-rose-700/60 hover:bg-rose-50/50'}`}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h2 className="text-3xl font-bold text-center text-rose-900 mb-2">
                            {authMode === 'signin' ? 'Welcome Back' : 'Create Your Account'}
                        </h2>
                        <p className="text-center text-rose-700/80 mb-6">
                            {authMode === 'signin' ? 'Please enter your details to continue.' : 'Let\'s get you set up.'}
                        </p>
                        
                        {authMode === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium text-rose-800/80 mb-1.5" htmlFor="name">Full Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 bg-rose-50/70 border border-rose-200/80 rounded-xl shadow-inner text-rose-900 placeholder:text-rose-400/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition"
                                    required
                                    autoComplete="name"
                                />
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-sm font-medium text-rose-800/80 mb-1.5" htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-rose-50/70 border border-rose-200/80 rounded-xl shadow-inner text-rose-900 placeholder:text-rose-400/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-rose-800/80 mb-1.5" htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                 className="w-full px-4 py-3 bg-rose-50/70 border border-rose-200/80 rounded-xl shadow-inner text-rose-900 placeholder:text-rose-400/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition"
                                required
                                autoComplete={authMode === 'signin' ? "current-password" : "new-password"}
                            />
                        </div>
                        
                        {authMode === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium text-rose-800/80 mb-2">I am a...</label>
                                <div className="grid grid-cols-2 gap-2 p-1.5 bg-rose-100/50 rounded-xl">
                                    <button type="button" onClick={() => setRole('patient')} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${role === 'patient' ? 'bg-white shadow-sm text-rose-600' : 'text-rose-700/60 hover:bg-rose-50/50'}`}>
                                        Patient
                                    </button>
                                    <button type="button" onClick={() => setRole('clinician')} className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${role === 'clinician' ? 'bg-white shadow-sm text-rose-600' : 'text-rose-700/60 hover:bg-rose-50/50'}`}>
                                        Clinician
                                    </button>
                                </div>
                            </div>
                        )}

                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full mt-4 bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:shadow-lg hover:shadow-rose-500/30 focus:outline-none focus:ring-4 focus:ring-rose-500/50 disabled:bg-rose-300 disabled:from-rose-300 disabled:to-rose-400 disabled:transform-none disabled:shadow-none disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Processing...' : (authMode === 'signin' ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
import React from 'react';

export const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        <path d="M18 12h-6" />
        <path d="M15 9h.01" />
        <path d="M15 15h.01" />
        <path d="M12 8.3V6.7c0-.3-.2-.5-.5-.5h-1c-.3 0-.5.2-.5.5v1.6c0 .3.2.5.5.5h1c.3 0 .5-.2.5-.5Z" />
        <path d="M8.5 4.5 7 3" />
        <path d="m12.3 12.3-.5.5a.7.7 0 0 0 0 1l.5.5" />
    </svg>
);

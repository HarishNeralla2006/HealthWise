import React from 'react';

// Simple, performant confetti using CSS animations.
export const Confetti: React.FC = () => {
    const confettiCount = 100;
    const colors = ['#fecdd3', '#fda4af', '#fb7185', '#f43f5e', '#fed7aa']; // Pinks, rose, and a touch of celebratory orange

    const confetti = Array.from({ length: confettiCount }).map((_, index) => {
        const style: React.CSSProperties = {
            left: `${Math.random() * 100}%`,
            backgroundColor: colors[Math.floor(Math.random() * colors.length)],
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
            opacity: 0,
        };
        return <div key={index} className="confetti-piece" style={style}></div>;
    });

    return <div className="confetti-container">{confetti}</div>;
};

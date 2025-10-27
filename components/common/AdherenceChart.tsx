import React, { useState, useEffect } from 'react';
import { Patient } from '../../types';

declare global {
    interface Window {
        Recharts: any;
    }
}

interface AdherenceChartProps {
    data: Patient['adherenceHistory'];
}

// A robust check to ensure the library and all its necessary components are ready.
const isRechartsReady = () => {
    const R = window.Recharts;
    return !!(
        R && R.ResponsiveContainer && R.BarChart && R.Bar && R.XAxis &&
        R.YAxis && R.CartesianGrid && R.Tooltip && R.Legend
    );
};


export const AdherenceChart: React.FC<AdherenceChartProps> = ({ data }) => {
    // A simpler, more standard state to track if the library is ready.
    const [isReady, setIsReady] = useState(isRechartsReady());

    useEffect(() => {
        // If the library is already ready on mount, we do nothing.
        if (isReady) {
            return;
        }

        // If not ready, we start a timer to check for it.
        const intervalId = setInterval(() => {
            if (isRechartsReady()) {
                setIsReady(true); // Once found, update state to trigger a re-render.
                clearInterval(intervalId); // Crucially, stop the timer.
            }
        }, 100); // Check every 100ms.

        // Cleanup function to clear the interval if the component unmounts before the library loads.
        return () => clearInterval(intervalId);
    }, [isReady]); // The effect depends on `isReady` to ensure it stops running once the library is found.

    if (!isReady) {
        return (
            <div style={{ width: '100%', height: 300 }} className="flex items-center justify-center text-rose-500/80">
                Loading chart...
            </div>
        );
    }
    
    // We can now be certain that the Recharts library and its components are available.
    const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = window.Recharts;

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart
                    data={data}
                    margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#fecdd3" />
                    <XAxis dataKey="date" tick={{ fill: '#881337' }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#881337' }} />
                    <Tooltip 
                        cursor={{fill: '#fff1f2'}}
                        contentStyle={{ 
                            backgroundColor: 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(4px)',
                            border: '1px solid #fecdd3',
                            borderRadius: '0.75rem',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                        }}
                    />
                    <Legend wrapperStyle={{ color: '#881337' }} />
                    <Bar dataKey="value" fill="#f43f5e" name="Adherence" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
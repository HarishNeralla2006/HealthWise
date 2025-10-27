import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getChatResponse } from '../services/aiService';
import { BotIcon } from './icons/BotIcon';
import { UserIcon } from './icons/UserIcon';

export const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'assistant', content: "Hello! I'm HealthWise, your AI assistant. How can I help you today?" }
    ]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim()) return;

        const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userInput }];
        setMessages(newMessages);
        setUserInput('');
        setIsLoading(true);
        
        // The API expects a conversation to start with a 'user' message after the system prompt.
        // We filter out the initial 'assistant' greeting, which is for UI display purposes only.
        const messagesForApi = newMessages.filter((msg, index) => {
            if (index === 0 && msg.role === 'assistant') {
                return false;
            }
            return true;
        });
        
        const response = await getChatResponse(messagesForApi.slice(-5));
        
        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
        setIsLoading(false);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-gradient-to-br from-pink-500 to-rose-600 text-white rounded-full p-4 shadow-xl hover:from-pink-600 hover:to-rose-700 transition transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-pink-500/50 z-50"
                aria-label="Open Chat"
            >
                <BotIcon className="h-8 w-8" />
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 w-full max-w-md h-[70vh] max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-40 animate-fade-in-up border border-slate-200">
                    <header className="bg-gradient-to-r from-pink-500 to-pink-600 text-white p-4 rounded-t-2xl flex justify-between items-center">
                        <h3 className="font-bold text-lg">HealthWise Assistant</h3>
                         <button onClick={() => setIsOpen(false)} className="text-white text-2xl leading-none hover:opacity-80 transition-opacity">&times;</button>
                    </header>
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex items-start gap-3 my-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                {msg.role === 'assistant' && <div className="bg-slate-200 p-2 rounded-full flex-shrink-0"><BotIcon className="h-5 w-5 text-gray-600" /></div>}
                                <div className={`px-4 py-2.5 rounded-2xl max-w-xs text-sm ${msg.role === 'user' ? 'bg-pink-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none border border-slate-200'}`}>
                                    {msg.content}
                                </div>
                                 {msg.role === 'user' && <div className="bg-pink-100 p-2 rounded-full flex-shrink-0"><UserIcon className="h-5 w-5 text-pink-700" /></div>}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex items-start gap-3 my-4">
                                <div className="bg-slate-200 p-2 rounded-full"><BotIcon className="h-5 w-5 text-gray-600" /></div>
                                <div className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-gray-800 rounded-bl-none">
                                    <div className="flex items-center space-x-1.5">
                                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200">
                        <div className="flex items-center bg-slate-100 rounded-lg">
                            <input
                                type="text"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder="Ask a question..."
                                className="w-full bg-transparent p-3 focus:outline-none"
                                disabled={isLoading}
                            />
                            <button type="submit" className="p-3 text-pink-500 hover:text-pink-700 disabled:text-gray-400" disabled={isLoading || !userInput.trim()}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
};
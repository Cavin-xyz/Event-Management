import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hi there! I'm the Caraxes 2026 assistant. Ask me anything about the event!" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };
    useEffect(() => { if (isOpen) scrollToBottom(); }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        const userMsg = input.trim();
        setInput("");
        const history = messages.map(m => ({ role: m.role, content: m.content }));
        const newMessages = [...messages, { role: 'user', content: userMsg }];
        setMessages(newMessages);
        setIsLoading(true);
        try {
            const response = await axios.post('/api/chat', { message: userMsg, history });
            setMessages([...newMessages, { role: 'assistant', content: response.data.reply }]);
        } catch (error) {
            setMessages([...newMessages, { role: 'assistant', content: "Oops, something went wrong. Please contact the organizers!" }]);
        } finally { setIsLoading(false); }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 font-sans">
            {isOpen ? (
                <div className="w-[340px] h-[480px] bg-white rounded-2xl flex flex-col shadow-lg border border-stone-200 overflow-hidden">
                    {/* Header */}
                    <div className="bg-stone-800 p-4 flex justify-between items-center text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
                                <MessageSquare className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <span className="font-semibold text-sm block">AI Assistant</span>
                                <span className="text-xs text-stone-300">Always online</span>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1.5 rounded-full transition"><X className="w-4 h-4" /></button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                                    msg.role === 'user' ? 'bg-stone-800 text-white rounded-tr-sm' : 'bg-white text-stone-700 rounded-tl-sm border border-stone-200'
                                }`}>{msg.content}</div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] bg-white text-stone-500 rounded-tl-sm border border-stone-200 flex items-center gap-2">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" /> Thinking...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSend} className="p-3 bg-white border-t border-stone-200 flex gap-2">
                        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about Caraxes 2026..." className="flex-1 bg-stone-50 text-stone-800 border border-stone-200 rounded-full pl-4 pr-3 py-2.5 text-sm focus:outline-none focus:border-amber-400 placeholder:text-stone-300" />
                        <button type="submit" disabled={isLoading || !input.trim()} className="bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-white p-2.5 rounded-full transition flex items-center justify-center">
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            ) : (
                <button onClick={() => setIsOpen(true)} className="bg-stone-800 hover:bg-stone-700 text-white p-3.5 rounded-full shadow-md transition-all duration-200 hover:scale-105 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" />
                </button>
            )}
        </div>
    );
}

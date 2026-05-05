import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
    { question: "When and where is Caraxes 2026?", answer: "The symposium is scheduled for March 15th & 16th, 2026 at Veltech University, Chennai." },
    { question: "Is there any registration fee?", answer: "No, registration is completely FREE and open to all college students." },
    { question: "How do I participate in events?", answer: "First, register an account on our website. Then log in, go to the Events dashboard, and book your slots." },
    { question: "Will accommodation be provided?", answer: "Please contact the organizers directly regarding accommodation queries. Use the AI Chatbot to get contact details." }
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <div className="max-w-3xl mx-auto space-y-3 my-12">
            <h3 className="text-2xl font-bold text-center text-stone-800 mb-6">Frequently Asked Questions</h3>
            {faqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-xl overflow-hidden border border-stone-200 transition-all">
                    <button onClick={() => setOpenIndex(openIndex === idx ? null : idx)} className="w-full flex items-center justify-between p-4 text-left text-stone-800 hover:bg-stone-50 transition-colors">
                        <span className="font-medium">{faq.question}</span>
                        {openIndex === idx ? <ChevronUp className="w-4 h-4 text-amber-500" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ${openIndex === idx ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="p-4 pt-0 text-stone-500 text-sm">{faq.answer}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

import React from 'react';
import { MapPin } from 'lucide-react';

export default function MapEmbed() {
    return (
        <div className="max-w-5xl mx-auto my-16 space-y-6 text-center px-4">
            <div className="space-y-2">
                <h3 className="text-3xl font-bold text-stone-800 flex items-center justify-center gap-2">
                    <MapPin className="w-7 h-7 text-amber-500" /> Event Location
                </h3>
                <p className="text-stone-400 max-w-2xl mx-auto">
                    Veltech University, Morai, Avadi, Thiruvallur, 600055
                </p>
            </div>
            
            <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-white">
                <div className="h-[400px]">
                    <iframe 
                        src="https://maps.google.com/maps?q=Veltech%20University,%20Morai,%20Avadi,%20Thiruvallur,%20600055&t=&z=14&ie=UTF8&iwloc=&output=embed" 
                        width="100%" 
                        height="100%" 
                        style={{ border: 0 }} 
                        allowFullScreen="" 
                        loading="lazy" 
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </div>
            
            <a 
                href="https://maps.google.com/?q=Veltech+University,+Morai,+Avadi,+Thiruvallur,+600055" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-stone-800 hover:bg-stone-700 text-white rounded-full font-medium text-sm transition shadow-sm"
            >
                <MapPin className="w-4 h-4" /> Get Directions
            </a>
        </div>
    );
}

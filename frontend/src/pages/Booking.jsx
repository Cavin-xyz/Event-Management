import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../AuthContext';
import { Clock, MapPin, CalendarDays, Ticket, BookOpen, Users } from 'lucide-react';

const EVENT_RULES = {
    'Code Clash': { requiresTeam: false, rules: ["Individual participation only.","Bring your own laptop.","Internet access is restricted during the coding phase.","Plagiarism will lead to immediate disqualification."] },
    'Hackathon': { requiresTeam: true, maxMembers: 4, rules: ["Team size must be between 2 and 4 members.","All members must carry their ID cards.","Problem statements will be provided on the spot.","Final pitch must include a working prototype."] },
    'Paper Presentation': { requiresTeam: true, maxMembers: 2, rules: ["Maximum 2 members per team.","Papers must follow IEEE format.","Presentation time is strictly 10 minutes + 2 mins Q&A.","Submit softcopy on the day of the event."] },
    'Treasure Hunt': { requiresTeam: true, maxMembers: 5, rules: ["Teams can have up to 5 members.","Clues are hidden across the campus.","Use of external help or internet is prohibited.","First team to find the final treasure wins."] },
    'Quiz Mania': { requiresTeam: true, maxMembers: 2, rules: ["Teams of 2 members.","Prelims will be a written test.","Top 6 teams qualify for the finals.","Quiz master's decision is final."] },
    'Debugging Battle': { requiresTeam: false, rules: ["Individual event.","Languages allowed: C, C++, Java, Python.","Time limit for each round is strictly enforced.","Using IDE debuggers is allowed."] },
    'Web Design': { requiresTeam: false, rules: ["Individual event.","Only HTML, CSS, JS allowed (No frameworks unless specified).","Internet access allowed for assets only.","Judging based on UI/UX and responsiveness."] },
    'E-Sports': { requiresTeam: true, maxMembers: 5, rules: ["Squad of 5 members.","Bring your own devices and accessories.","Use of emulators or hacks is strictly banned.","Toxic behavior will result in disqualification."] }
};

export default function Booking() {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [teamName, setTeamName] = useState('');
    const [teamMembers, setTeamMembers] = useState(1);
    const [teamMemberNames, setTeamMemberNames] = useState('');
    const [contactEmail, setContactEmail] = useState(user?.email || '');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);

    useEffect(() => {
        axios.get('/api/events').then(res => { setEvent(res.data.events.find(e => e.id.toString() === eventId)); setLoading(false); }).catch(() => setLoading(false));
    }, [eventId]);

    const handleSendOtp = async () => {
        const r = event ? EVENT_RULES[event.title] : null;
        if (r?.requiresTeam && (!teamName || teamMembers < 2 || !teamMemberNames)) { toast.error("Please fill all team details."); return; }
        if (!contactEmail) { toast.error("Contact email is required."); return; }
        setBooking(true);
        try { await axios.post('/api/bookings/send-otp', { contact_email: contactEmail }); toast.success("OTP sent to " + contactEmail); setStep(2); } catch (err) { toast.error(err.response?.data?.message || 'Failed to send OTP'); } finally { setBooking(false); }
    };

    const handleConfirmBooking = async () => {
        if (!otp) { toast.error("Please enter the OTP."); return; }
        setBooking(true);
        try {
            const res = await axios.post('/api/bookings', { event_id: eventId, team_name: teamName || null, team_members: EVENT_RULES[event.title]?.requiresTeam ? teamMembers : 1, team_member_names: teamMemberNames || null, contact_email: contactEmail, otp });
            toast.success(res.data.message); navigate(`/ticket/${res.data.booking_id}`);
        } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); } finally { setBooking(false); }
    };

    if (loading) return <div className="flex justify-center h-64 items-center"><div className="animate-spin w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full"></div></div>;
    if (!event) return <div className="text-center py-20 text-xl text-stone-400">Event not found</div>;
    const rules = EVENT_RULES[event.title];

    return (
        <div className="max-w-2xl mx-auto pt-8 animate-fade-up">
            <div className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
                <div className="h-44 overflow-hidden relative">
                    <img src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'} alt={event.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
                    <div className="absolute bottom-4 left-6"><h2 className="text-2xl font-black text-stone-800">{event.title}</h2></div>
                </div>
                <div className="p-6 md:p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        {[{icon: CalendarDays, label:'Date', val: new Date(event.date).toLocaleDateString()},{icon: Clock, label:'Time', val: event.time},{icon: MapPin, label:'Location', val: event.location},{icon: Ticket, label:'Price', val: event.ticket_price > 0 ? `$${event.ticket_price}` : 'Free'}].map((d,i)=>(
                            <div key={i} className="bg-stone-50 p-3.5 rounded-xl flex items-center gap-3 border border-stone-100">
                                <d.icon className="w-5 h-5 text-amber-500" /><div><p className="text-xs text-stone-400">{d.label}</p><p className="font-semibold text-stone-800">{d.val}</p></div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-stone-50 border border-stone-100 p-5 rounded-xl">
                        <div className="flex items-center gap-2 mb-3"><BookOpen className="w-4 h-4 text-amber-600" /><h3 className="font-bold text-stone-800">Rulebook</h3></div>
                        <ul className="list-disc list-inside text-sm text-stone-500 space-y-1.5">{rules?.rules.map((r,i)=><li key={i}>{r}</li>)}</ul>
                    </div>
                    <div className="bg-amber-50/50 border border-amber-200/50 p-5 rounded-xl">
                        <h3 className="font-bold text-amber-700 text-center mb-1">Checkout</h3>
                        <p className="text-sm text-stone-400 text-center mb-4">Provide a contact email for the E-Ticket.</p>
                        {step === 1 ? (
                            <div className="space-y-4">
                                <div><label className="block text-sm font-medium text-stone-600 mb-1">Contact Email *</label><input type="email" placeholder="your@email.com" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 text-stone-800" /></div>
                                {rules?.requiresTeam && (<>
                                    <div className="flex items-center gap-2 mt-4"><Users className="w-4 h-4 text-amber-600" /><h4 className="font-bold text-stone-800 text-sm">Team Details</h4></div>
                                    <input type="text" placeholder="Team Name" value={teamName} onChange={e => setTeamName(e.target.value)} className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 text-stone-800" />
                                    <input type="number" min="2" max={rules.maxMembers} value={teamMembers} onChange={e => setTeamMembers(parseInt(e.target.value))} className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 text-stone-800" />
                                    <textarea placeholder="Member names..." value={teamMemberNames} onChange={e => setTeamMemberNames(e.target.value)} className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 text-stone-800 min-h-[80px]" />
                                </>)}
                                <button onClick={handleSendOtp} disabled={booking || event.available_seats <= 0} className={`w-full py-3.5 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 ${event.available_seats > 0 ? 'bg-stone-800 hover:bg-stone-700 text-white' : 'bg-stone-100 text-stone-400 cursor-not-allowed'}`}>
                                    {booking ? <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> : 'Next (Send OTP)'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-center"><p className="text-emerald-700 font-medium text-sm">OTP sent to {contactEmail}</p><button onClick={() => setStep(1)} className="text-xs text-stone-400 hover:text-stone-600 underline mt-1">Change Email</button></div>
                                <input type="text" maxLength="6" placeholder="000000" value={otp} onChange={e => setOtp(e.target.value)} className="w-full text-center tracking-[0.3em] text-2xl font-bold bg-white border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 text-stone-800" />
                                <button onClick={handleConfirmBooking} disabled={booking} className="w-full py-3.5 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex justify-center items-center gap-2">
                                    {booking ? <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" /> : 'Verify & Confirm Booking'}
                                </button>
                            </div>
                        )}
                    </div>
                    {!booking && <p className="text-center text-xs text-stone-400">An E-Ticket will be generated and emailed upon checkout.</p>}
                </div>
            </div>
        </div>
    );
}

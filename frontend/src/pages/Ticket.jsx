import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Clock, MapPin, CalendarDays, CheckCircle, XCircle, ShieldCheck } from 'lucide-react';

export default function TicketView() {
  const { bookingId } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/bookings/${bookingId}`).then(res => { setTicket(res.data.ticket); setLoading(false); }).catch(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-500 border-t-transparent"></div></div>;
  if (!ticket) return (
    <div className="text-center py-20 space-y-4">
      <h2 className="text-2xl font-bold text-stone-800">Ticket Not Found</h2>
      <p className="text-stone-400">The booking ID you provided is invalid or does not exist.</p>
      <Link to="/" className="inline-block px-6 py-2 bg-stone-100 rounded-lg hover:bg-stone-200 transition text-stone-600 font-medium">Return Home</Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-up py-8">
      <div className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
        <div className="bg-stone-50 p-6 md:p-8 border-b border-stone-200 flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div><h1 className="text-3xl font-black text-stone-800 uppercase tracking-tight">{ticket.event_name}</h1></div>
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm uppercase tracking-wider ${ticket.status === 'VALID' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>
            {ticket.status === 'VALID' ? <CheckCircle className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>} {ticket.status}
          </div>
        </div>
        <div className="p-6 md:p-8 md:flex gap-8 items-center">
          <div className="hidden md:block absolute left-2/3 top-0 bottom-0 border-l-2 border-dashed border-stone-200"></div>
          <div className="md:w-2/3 space-y-6">
            <div><p className="text-xs text-stone-400 uppercase tracking-widest font-bold">Attendee</p><p className="text-2xl font-bold text-stone-800">{ticket.user_name}</p><p className="text-stone-400 text-sm">{ticket.department} • {ticket.email}</p></div>
            <div className="grid grid-cols-2 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-100">
              <div><p className="text-xs text-stone-400 uppercase tracking-widest font-bold">Date</p><div className="flex items-center gap-2 text-stone-800 font-medium"><CalendarDays className="w-4 h-4 text-amber-500" />{new Date(ticket.date).toLocaleDateString()}</div></div>
              <div><p className="text-xs text-stone-400 uppercase tracking-widest font-bold">Time</p><div className="flex items-center gap-2 text-stone-800 font-medium"><Clock className="w-4 h-4 text-amber-500" />{ticket.time}</div></div>
              <div className="col-span-2"><p className="text-xs text-stone-400 uppercase tracking-widest font-bold">Location</p><div className="flex items-center gap-2 text-stone-800 font-medium"><MapPin className="w-4 h-4 text-stone-400" />{ticket.location}</div></div>
            </div>
            <div><p className="text-xs text-stone-400 uppercase tracking-widest font-bold">Booking Reference</p><p className="text-xl font-mono text-amber-600 font-bold bg-amber-50 w-fit px-4 py-2 rounded-lg border border-amber-200 mt-1">{ticket.booking_id}</p></div>
          </div>
          <div className="md:w-1/3 flex flex-col justify-center items-center border-t md:border-t-0 md:border-l border-stone-200 pt-6 md:pt-0 mt-6 md:mt-0 pl-0 md:pl-8">
            <div className="w-28 h-28 rounded-full border-4 border-stone-200 flex items-center justify-center bg-stone-50 relative">
              <ShieldCheck className="w-14 h-14 text-emerald-500" />
              <div className="absolute -bottom-3 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full whitespace-nowrap">Digital Pass</div>
            </div>
            <p className="text-xs text-stone-400 text-center mt-6 leading-relaxed">Show this digital pass<br/>along with your ID<br/>at the front desk.</p>
          </div>
        </div>
      </div>
      <div className="text-center mt-6 space-x-3">
        <Link to="/" className="inline-flex items-center text-sm text-stone-500 hover:text-stone-800 transition bg-white border border-stone-200 px-5 py-2.5 rounded-full">← Back to Dashboard</Link>
        <button onClick={() => window.print()} className="inline-flex items-center text-sm text-amber-600 hover:text-amber-700 transition bg-amber-50 border border-amber-200 px-5 py-2.5 rounded-full">🖨️ Print Ticket</button>
      </div>
    </div>
  );
}

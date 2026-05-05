import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Download, TextCursorInput, ClipboardList, CheckCircle, CalendarPlus, Users, Trash2, TrendingUp, Calendar, Users2 } from 'lucide-react';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('bookings');
  const [stats, setStats] = useState({ totalUsers: 0, totalEvents: 0, totalBookings: 0 });
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [eventForm, setEventForm] = useState({ title: '', description: '', image: '', date: '', time: '', location: '', ticket_price: '0.00', total_seats: '' });
  const [manualTicket, setManualTicket] = useState('');
  const fetchStats = () => axios.get('/api/admin/stats').then(res => setStats(res.data.stats)).catch(console.error);
  const fetchBookings = () => axios.get('/api/admin/bookings').then(res => setBookings(res.data.bookings)).catch(console.error);
  const fetchEvents = () => axios.get('/api/events').then(res => setEvents(res.data.events)).catch(console.error);
  const fetchUsers = () => axios.get('/api/admin/users').then(res => setUsers(res.data.users)).catch(console.error);

  useEffect(() => { fetchStats(); fetchBookings(); fetchEvents(); fetchUsers(); }, []);

  const handleManualScan = async (e) => { e.preventDefault(); if (!manualTicket) return; try { const res = await axios.post('/api/admin/scan', { booking_id: manualTicket.trim().toUpperCase() }); toast.success(res.data.message); setManualTicket(''); fetchBookings(); } catch(err) { toast.error(err.response?.data?.message || 'Invalid Ticket ID'); } };
  const addEvent = async (e) => { e.preventDefault(); try { await axios.post('/api/admin/events', eventForm); toast.success('Event Added!'); setEventForm({ title: '', description: '', image: '', date: '', time: '', location: '', ticket_price: '0.00', total_seats: '' }); fetchEvents(); fetchStats(); } catch(err) { toast.error('Failed to add event'); } };
  const deleteEvent = async (id) => { if(!window.confirm("Delete this event and all its bookings?")) return; try { await axios.delete(`/api/admin/events/${id}`); toast.success('Event Deleted'); fetchEvents(); fetchBookings(); fetchStats(); } catch(err) { toast.error('Failed'); } };
  const deleteUser = async (id) => { if(!window.confirm("Permanently delete this user and their bookings?")) return; try { await axios.delete(`/api/admin/users/${id}`); toast.success('User Deleted'); fetchUsers(); fetchBookings(); fetchStats(); } catch(err) { toast.error('Failed'); } };
  const exportCSV = () => { const h="Booking ID,Event,User,Email,Phone,Dept,Status,Date\n"; const csv=bookings.map(b=>`${b.booking_id},"${b.event_name}","${b.user_name}","${b.email}","${b.phone}","${b.department}",${b.status},${new Date(b.created_at).toLocaleString()}`).join("\n"); const blob=new Blob([h+csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=window.URL.createObjectURL(blob); a.download='caraxes_bookings.csv'; a.click(); };
  const inputCls = "w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800 text-sm";
  const TabBtn = ({id, icon: Icon, label}) => (
    <button onClick={() => setActiveTab(id)} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${activeTab === id ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'}`}><Icon className="w-4 h-4" /> {label}</button>
  );

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-stone-800">Admin Control</h1><p className="text-stone-400 mt-1 text-sm">Manage events, supervise users, and oversee entry gates.</p></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[{label:'Total Bookings',val:stats.totalBookings,icon:TrendingUp,color:'emerald'},{label:'Registered Users',val:stats.totalUsers,icon:Users2,color:'amber'},{label:'Live Events',val:stats.totalEvents,icon:Calendar,color:'stone'}].map((s,i)=>(
          <div key={i} className="bg-white p-5 rounded-xl border border-stone-200 flex items-center justify-between">
            <div><p className="text-stone-400 text-sm">{s.label}</p><h3 className="text-2xl font-bold text-stone-800 mt-1">{s.val}</h3></div>
            <div className={`p-3 bg-${s.color}-50 rounded-full border border-${s.color}-200`}><s.icon className={`w-6 h-6 text-${s.color}-500`} /></div>
          </div>
        ))}
      </div>

      <div className="border-b border-stone-200 pb-3"><div className="flex flex-wrap gap-2"><TabBtn id="bookings" icon={ClipboardList} label="Bookings" /><TabBtn id="scanner" icon={TextCursorInput} label="Validate Entry" /><TabBtn id="events" icon={CalendarPlus} label="Events Setup" /><TabBtn id="users" icon={Users} label="Auth Users" /></div></div>

      <div>
        {activeTab === 'bookings' && (
          <div className="bg-white rounded-xl overflow-hidden border border-stone-200">
            <div className="p-4 border-b border-stone-100 flex justify-between items-center">
              <h2 className="font-semibold text-stone-800">All Bookings</h2>
              <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-stone-800 hover:bg-stone-700 rounded-lg text-white"><Download className="w-4 h-4" /> Export CSV</button>
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-sm text-left text-stone-600">
                <thead className="text-xs uppercase bg-stone-50 sticky top-0 text-stone-400 border-b border-stone-100"><tr><th className="px-6 py-3">Booking ID</th><th className="px-6 py-3">Participant</th><th className="px-6 py-3">Event</th><th className="px-6 py-3">Status</th></tr></thead>
                <tbody className="divide-y divide-stone-100">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-6 py-3 font-mono text-amber-600">{b.booking_id}</td>
                      <td className="px-6 py-3"><div className="font-semibold text-stone-800">{b.user_name}</div><div className="text-xs text-stone-400">{b.email} • {b.department}</div></td>
                      <td className="px-6 py-3"><div className="text-stone-700">{b.event_name}</div><div className="text-xs text-stone-400">{new Date(b.created_at).toLocaleDateString()}</div></td>
                      <td className="px-6 py-3"><span className={`px-2.5 py-1 flex w-fit items-center gap-1.5 rounded-full text-xs font-bold ${b.status === 'VALID' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>{b.status === 'VALID' ? <CheckCircle className="w-3 h-3"/> : null} {b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {bookings.length === 0 && <div className="text-center py-10 text-stone-400">No bookings found.</div>}
            </div>
          </div>
        )}

        {activeTab === 'scanner' && (
          <div className="bg-white p-8 rounded-xl border border-stone-200 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-center mb-5 text-stone-800">Validate Ticket ID</h2>
            <form onSubmit={handleManualScan} className="space-y-4">
              <input type="text" required placeholder="e.g. TKT-ABC123XYZ" value={manualTicket} onChange={e => setManualTicket(e.target.value)} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-6 py-4 text-center font-mono text-lg text-amber-600 tracking-wider focus:outline-none focus:ring-1 focus:ring-amber-400 uppercase" />
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold tracking-wide uppercase py-3.5 rounded-xl transition">Check-in User</button>
            </form>
            <p className="text-center text-sm text-stone-400 mt-5">Type the Booking Reference to authorize entry.</p>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1 bg-white p-5 rounded-xl border border-stone-200">
              <h2 className="text-lg font-bold text-stone-800 mb-5">Create Event</h2>
              <form onSubmit={addEvent} className="space-y-3">
                <input required type="text" placeholder="Title" value={eventForm.title} onChange={e=>setEventForm({...eventForm, title: e.target.value})} className={inputCls} />
                <textarea required placeholder="Description" value={eventForm.description} onChange={e=>setEventForm({...eventForm, description: e.target.value})} className={inputCls + " h-20"} />
                <input type="text" placeholder="Image URL (Optional)" value={eventForm.image} onChange={e=>setEventForm({...eventForm, image: e.target.value})} className={inputCls} />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="date" value={eventForm.date} onChange={e=>setEventForm({...eventForm, date: e.target.value})} className={inputCls} />
                  <input required type="text" placeholder="Time" value={eventForm.time} onChange={e=>setEventForm({...eventForm, time: e.target.value})} className={inputCls} />
                </div>
                <input required type="text" placeholder="Location" value={eventForm.location} onChange={e=>setEventForm({...eventForm, location: e.target.value})} className={inputCls} />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="number" step="0.01" placeholder="Price ($)" value={eventForm.ticket_price} onChange={e=>setEventForm({...eventForm, ticket_price: e.target.value})} className={inputCls} />
                  <input required type="number" placeholder="Seats" value={eventForm.total_seats} onChange={e=>setEventForm({...eventForm, total_seats: e.target.value})} className={inputCls} />
                </div>
                <button type="submit" className="w-full bg-stone-800 hover:bg-stone-700 text-white font-semibold py-2.5 rounded-xl transition text-sm">Add Event</button>
              </form>
            </div>
            <div className="lg:col-span-2 bg-white rounded-xl overflow-hidden border border-stone-200">
              <div className="p-4 border-b border-stone-100"><h2 className="font-semibold text-stone-800">Manage Events ({events.length})</h2></div>
              <div className="divide-y divide-stone-100 max-h-[600px] overflow-y-auto">
                {events.map(e => (
                  <div key={e.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:bg-stone-50 transition">
                    <div><h3 className="font-semibold text-stone-800">{e.title}</h3><p className="text-sm text-stone-400">{new Date(e.date).toLocaleDateString()} at {e.time} • Seats: {e.available_seats}/{e.total_seats} • ${e.ticket_price}</p></div>
                    <button onClick={() => deleteEvent(e.id)} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 whitespace-nowrap border border-red-200 hover:border-red-500"><Trash2 className="w-3.5 h-3.5"/> Delete</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-xl overflow-hidden border border-stone-200">
            <div className="p-4 border-b border-stone-100"><h2 className="font-semibold text-stone-800">Registered Users ({users.length})</h2></div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-sm text-left text-stone-600">
                <thead className="text-xs uppercase bg-stone-50 sticky top-0 text-stone-400 border-b border-stone-100"><tr><th className="px-6 py-3">ID</th><th className="px-6 py-3">Name</th><th className="px-6 py-3">Role</th><th className="px-6 py-3 text-right">Action</th></tr></thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-stone-50 transition-colors group">
                      <td className="px-6 py-3 font-mono text-stone-400">{u.id}</td>
                      <td className="px-6 py-3"><div className="font-semibold text-stone-800">{u.name}</div><div className="text-xs text-stone-400">{u.email} • {u.department} • {u.phone}</div></td>
                      <td className="px-6 py-3 uppercase text-xs font-bold">{u.role === 'admin' ? <span className="text-amber-600">Admin</span> : <span className="text-stone-400">User</span>}</td>
                      <td className="px-6 py-3 text-right">{u.role !== 'admin' && (<button onClick={() => deleteUser(u.id)} className="opacity-0 group-hover:opacity-100 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white p-2 rounded-lg transition-all border border-red-200 hover:border-red-500"><Trash2 className="w-3.5 h-3.5"/></button>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

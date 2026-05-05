import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Users, Ticket as TicketIcon, CalendarDays } from 'lucide-react';
import CountdownTimer from '../components/CountdownTimer';
import FAQ from '../components/FAQ';
import MapEmbed from '../components/MapEmbed';

const coordinators = [
  { name: 'Cavin', role: 'Code Clash Head', dept: 'CSE', phone: '9787395081', email: 'cavincraxes@gmail.com' },
  { name: 'Zubaidah', role: 'Hackathon Organizer', dept: 'AI & DS', phone: '9123456780', email: 'zubaidahcraxes@gmail.com' },
  { name: 'Sriya', role: 'Paper Presentation', dept: 'IT', phone: '9988776655', email: 'sriyacraxes@gmail.com' },
  { name: 'Arnab', role: 'Debugging Battle', dept: 'CSE', phone: '9876543212', email: 'arnabcraxes@gmail.com' },
  { name: 'Naren', role: 'Web Design', dept: 'CSE', phone: '9443322110', email: 'narencraxes@gmail.com' },
  { name: 'Pranav', role: 'Treasure Hunt', dept: 'CSE', phone: '9554433221', email: 'pranavcraxes@gmail.com' },
  { name: 'Afra Sameena', role: 'E-Sports', dept: 'Mechatronics', phone: '9665544332', email: 'afracraxes@gmail.com' },
  { name: 'Hemanth', role: 'Tech Quiz', dept: 'AI & DS', phone: '9776655443', email: 'hemanthcraxes@gmail.com' },
  { name: 'Mithun', role: 'Hospitality', dept: 'IT', phone: '9654321098', email: 'mithuncraxes@gmail.com' },
  { name: 'Aravind', role: 'Entertainments', dept: 'CSE', phone: '9876123450', email: 'aravindcraxes@gmail.com' }
];

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visitors, setVisitors] = useState(0);

  useEffect(() => {
    // Visitor Count Logic
    let count = localStorage.getItem('caraxes_visitors');
    if (!count) {
      count = Math.floor(Math.random() * 50) + 100;
    } else {
      count = parseInt(count) + 1;
    }
    localStorage.setItem('caraxes_visitors', count);
    setVisitors(count);

    // Fetch Events
    axios.get('/api/events')
      .then(res => {
        setEvents(res.data.events);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-2 border-amber-500 border-t-transparent"></div></div>;
  }

  return (
    <div className="space-y-12 animate-fade-up pb-10">
      {/* Hero */}
      <div className="text-center space-y-5 py-8 md:py-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-amber-700 font-medium text-sm border border-amber-200">
          ✨ WELCOME TO THE DASHBOARD
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-stone-800">
          Participant <span className="text-amber-600">Dashboard</span>
        </h1>
        <p className="text-lg text-stone-400 max-w-2xl mx-auto px-4 font-light">
          Browse all available technical and non-technical events for Caraxes 2026. Book your seats before they sell out!
        </p>
        <div className="pt-6">
          <CountdownTimer />
        </div>
      </div>

      {/* About Section */}
      <div className="max-w-4xl mx-auto bg-white border border-stone-200 p-6 md:p-10 rounded-2xl text-center space-y-4 shadow-sm">
        <h3 className="text-2xl font-bold text-stone-800">About The Symposium</h3>
        <p className="text-stone-500 leading-relaxed font-light">
          Our objective is to bring together the brightest minds across colleges to ignite innovation, showcase technical prowess, and inspire excellence in the ever-evolving world of technology.
          Explore our massive roster of Technical and Non-Technical events and browse the Coordinators list below!
        </p>
      </div>

      {/* Events Grid */}
      <div>
        <h2 className="text-3xl font-bold text-center mb-8 text-stone-800">Available <span className="text-amber-600">Events</span></h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(event => (
            <div key={event.id} className="bg-white border border-stone-200 rounded-2xl flex flex-col overflow-hidden group hover:shadow-md transition-shadow duration-300">
              <div className="h-44 overflow-hidden relative">
                <img src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'} alt={event.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5 space-y-3 flex flex-col flex-grow">
                <div className="space-y-1 flex-grow">
                  <h3 className="text-xl font-bold text-stone-800">{event.title}</h3>
                  <p className="text-sm text-stone-400 font-light line-clamp-2">{event.description}</p>
                </div>

                <div className="space-y-1.5 text-sm text-stone-500 py-3 border-y border-stone-100">
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-amber-500" /> {new Date(event.date).toLocaleDateString()} at {event.time}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-stone-400" /> {event.location}</div>
                  <div className="flex items-center gap-2"><TicketIcon className="w-4 h-4 text-stone-400" /> {event.ticket_price > 0 ? `$${event.ticket_price}` : 'Free Entry'}</div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-emerald-500" /> {event.available_seats} / {event.total_seats} Seats Available</div>
                </div>

                <Link to={`/book/${event.id}`} className={`block w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-all mt-auto ${event.available_seats > 0 ? 'bg-stone-800 hover:bg-stone-700 text-white' : 'bg-stone-100 text-stone-400 cursor-not-allowed'}`}>
                  {event.available_seats > 0 ? 'Book Ticket' : 'Sold Out'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coordinators */}
      <div className="pt-16">
        <h2 className="text-3xl font-bold text-center mb-10 text-stone-800">Event <span className="text-amber-600">Coordinators</span></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {coordinators.map((c, i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-sm transition-shadow">
              <div className="w-14 h-14 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mb-3 text-amber-700 font-bold text-lg">
                {c.name.charAt(0)}
              </div>
              <h3 className="font-semibold text-sm text-stone-800">{c.name}</h3>
              <p className="text-amber-600 text-xs font-medium mt-0.5">{c.role}</p>
              <p className="text-stone-400 text-xs mt-0.5 mb-3">{c.dept}</p>
              <div className="mt-auto space-y-1 text-xs text-stone-500 w-full bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                <p className="flex items-center justify-center gap-1.5">📱 {c.phone}</p>
                <p className="flex items-center justify-center gap-1.5 truncate">✉️ {c.email.split('@')[0]}@...</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map Section */}
      <div className="mt-16">
        <MapEmbed />
      </div>

      {/* FAQ Section */}
      <div className="mt-8">
        <FAQ />
      </div>

      {/* Footer */}
      <footer className="text-center py-10 text-stone-400 border-t border-stone-200 flex flex-col items-center gap-4 mt-16">
        <div className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full text-sm font-medium border border-stone-200 shadow-sm">
          <Users className="w-4 h-4 text-amber-500" />
          <span>Total Visitors: <span className="text-stone-800 font-bold">{visitors}</span></span>
        </div>
        <p className="text-sm font-light">&copy; 2026 Caraxes Symposium. All rights reserved.</p>
      </footer>
    </div>
  );
}

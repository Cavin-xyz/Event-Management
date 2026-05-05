import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CalendarDays, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';

import { AuthProvider, AuthContext } from './AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Booking from './pages/Booking';
import TicketView from './pages/Ticket';
import Admin from './pages/Admin';
import Chatbot from './components/Chatbot';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <CalendarDays className="h-5 w-5 text-amber-600 group-hover:text-amber-700 transition-colors" />
            <span className="font-bold text-lg tracking-tight text-stone-800">Caraxes <span className="text-amber-600">2026</span></span>
          </Link>
          <div className="flex items-center space-x-5">
            {!user ? (
              <>
                <Link to="/register" className="text-sm font-semibold bg-stone-800 text-white hover:bg-stone-700 px-5 py-2 rounded-full transition shadow-sm">Register Now</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="text-sm font-medium text-stone-500 hover:text-stone-800 transition flex items-center gap-1.5">
                  <LayoutDashboard className="w-4 h-4"/> Events
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-sm font-medium text-amber-600 hover:text-amber-700 transition flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Admin
                  </Link>
                )}
                <button onClick={logout} className="text-sm font-medium text-stone-400 hover:text-red-500 transition flex items-center gap-1.5">
                  <LogOut className="w-4 h-4"/> Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const RequireAuth = ({ children, roleRequired }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div className="h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full"></div></div>;
    if (!user) return <Navigate to="/login" />;
    if (roleRequired && user.role !== roleRequired) return <Navigate to="/dashboard" />;
    return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#faf8f5] text-stone-800 font-sans selection:bg-amber-100">
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Navigate to="/" />} />
              <Route path="/register" element={<Register />} />
              <Route path="/ticket/:bookingId" element={<TicketView />} />
              
              {/* Protected User Routes */}
              <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route path="/book/:eventId" element={<RequireAuth><Booking /></RequireAuth>} />
              
              {/* Protected Admin Routes */}
              <Route path="/admin" element={<RequireAuth roleRequired="admin"><Admin /></RequireAuth>} />
            </Routes>
          </main>
          <Chatbot />
          <Toaster position="bottom-right" toastOptions={{ style: { background: '#ffffff', color: '#292524', border: '1px solid #e7e0d6', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}} />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;

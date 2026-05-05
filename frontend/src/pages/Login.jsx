import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export default function Login() {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('/api/auth/login', credentials);
            login(res.data.user, res.data.token);
            toast.success('Logged in successfully');
            if(res.data.user.role === 'admin') navigate('/admin');
            else navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex flex-col justify-center items-center space-y-10 animate-fade-up px-4">
            {/* Hero Section */}
            <div className="text-center space-y-4 w-full max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-amber-700 font-medium text-sm border border-amber-200">
                    🎓 SIGN IN TO EXPLORE
                </div>
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-stone-800 uppercase">
                    CARAXES <span className="text-amber-600">2026</span>
                </h1>
                <h2 className="text-lg md:text-xl font-light text-stone-400 tracking-wide mt-2">Ignite Innovation • Inspire Excellence</h2>
            </div>

            {/* Login Card */}
            <div className="w-full max-w-md mx-auto">
                <div className="bg-white rounded-2xl p-8 sm:p-10 border border-stone-200 shadow-sm">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-stone-800">Welcome Back</h2>
                        <p className="text-sm text-stone-400 mt-1">Sign in as User or Admin</p>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-stone-600 mb-1.5">Email Address</label>
                            <input 
                                required 
                                type="email" 
                                placeholder="name@college.edu"
                                value={credentials.email} 
                                onChange={e => setCredentials({...credentials, email: e.target.value})} 
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-stone-800 placeholder:text-stone-300 transition-all" 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-600 mb-1.5">Password</label>
                            <input 
                                required 
                                type="password" 
                                placeholder="••••••••"
                                value={credentials.password} 
                                onChange={e => setCredentials({...credentials, password: e.target.value})} 
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-stone-800 placeholder:text-stone-300 transition-all" 
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full mt-6 bg-stone-800 hover:bg-stone-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-sm flex justify-center items-center disabled:opacity-50"
                        >
                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Login"}
                        </button>
                        
                        <p className="text-center text-stone-400 text-sm mt-6">
                            Don't have an account? <Link to="/register" className="text-amber-600 hover:text-amber-700 font-medium transition-colors hover:underline">Register Now</Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}

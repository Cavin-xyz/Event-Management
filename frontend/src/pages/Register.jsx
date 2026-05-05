import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.phone.length < 10) {
            setError('Phone number must be at least 10 digits');
            toast.error('Phone number must be at least 10 digits');
            return;
        }

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters');
            toast.error('Password must be at least 6 characters');
            return;
        }

        try {
            await axios.post('/api/auth/register', form);
            toast.success('Registration complete! Please login.');
            navigate('/login');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Registration failed';
            setError(errorMsg);
            toast.error(errorMsg);
        }
    };

    return (
        <div className="max-w-md mx-auto pt-16 animate-fade-up">
            <div className="bg-white rounded-2xl p-8 border border-stone-200 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 text-stone-800">Create Account</h2>
                {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-stone-600">Full Name</label>
                        <input required type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full mt-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-stone-600">Email</label>
                        <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full mt-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-stone-600">Phone</label>
                            <input required type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full mt-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800" />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-stone-600">Department/Year</label>
                            <input required type="text" placeholder="e.g. CSE-3" value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full mt-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800" />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-stone-600">Password</label>
                        <input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full mt-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 text-stone-800" />
                    </div>
                    <button type="submit" className="w-full mt-6 bg-stone-800 hover:bg-stone-700 text-white font-semibold py-3 rounded-xl transition shadow-sm">Register Account</button>
                    <p className="text-center text-stone-400 text-sm mt-4">Already have an account? <Link to="/login" className="text-amber-600 hover:underline font-medium">Login</Link></p>
                </form>
            </div>
        </div>
    );
}

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Lock, Mail, ArrowRight } from 'lucide-react';
import { useToast } from '../components/Toast';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        addToast('error', 'Please enter both email and password.');
        return;
    }

    setIsSubmitting(true);
    try {
      await login(email);
      addToast('success', 'Welcome back to Reef-Watch.');
      navigate(from, { replace: true });
    } catch (error) {
      addToast('error', 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = (roleEmail: string) => {
      setEmail(roleEmail);
      setPassword('password');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-brand-600 p-8 text-center">
            <div className="flex justify-center mb-4">
                <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <Activity className="text-white h-10 w-10" />
                </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Reef-Watch Monitor</h1>
            <p className="text-brand-100 mt-2 text-sm">Secure Cold Chain Logistics Platform</p>
        </div>

        <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                            placeholder="user@reefwatch.com"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
                    {!isSubmitting && <ArrowRight size={18} />}
                </button>
            </form>

            <div className="mt-8">
                <p className="text-xs text-center text-slate-400 uppercase tracking-wide mb-3">Quick Demo Access</p>
                <div className="grid grid-cols-3 gap-2">
                    <button onClick={() => handleDemoLogin('admin@reefwatch.com')} className="px-2 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50 text-slate-600">Admin</button>
                    <button onClick={() => handleDemoLogin('operator@reefwatch.com')} className="px-2 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50 text-slate-600">Operator</button>
                    <button onClick={() => handleDemoLogin('viewer@reefwatch.com')} className="px-2 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50 text-slate-600">Viewer</button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

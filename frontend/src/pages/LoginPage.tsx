import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      const role = loggedInUser.role === 'faculty_mentor' ? 'faculty' : loggedInUser.role;
      navigate(`/dashboard/${role}`);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (quickEmail: string) => {
    setError(null);
    setLoading(true);
    try {
      const loggedInUser = await login(quickEmail, 'password123');
      const role = loggedInUser.role === 'faculty_mentor' ? 'faculty' : loggedInUser.role;
      navigate(`/dashboard/${role}`);
    } catch (err: any) {
      setError('Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decoration elements */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-cyan-600/10 blur-3xl"></div>
      
      <div className="w-full max-w-md space-y-8 glass-dark p-8 rounded-2xl border border-white/10 z-10">
        <div>
          <Link to="/" className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent flex justify-center">
            CareerHub
          </Link>
          <h2 className="mt-6 text-center text-xl font-bold tracking-tight text-white">
            Sign in to your account
          </h2>
        </div>
        
        {error && (
          <div className="flex items-center space-x-2 bg-red-900/30 border border-red-500/50 p-3 rounded-lg text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md">
            <div>
              <label className="text-xs font-semibold text-gray-300">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-white/10 bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="name@college.edu"
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-white/10 bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quick login testers widget */}
        <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
          <p className="text-center text-xs font-semibold text-gray-400">Quick Login for Evaluation (Password: password123)</p>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <button 
              onClick={() => handleQuickLogin('student_a@college.edu')}
              className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded text-left text-gray-200 flex flex-col justify-between"
            >
              <span className="font-semibold text-brand-400">Student A (GPA 9.1)</span>
              <span className="text-[8px] text-gray-400 mt-0.5">student_a@college.edu</span>
            </button>
            <button 
              onClick={() => handleQuickLogin('student_b@college.edu')}
              className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded text-left text-gray-200 flex flex-col justify-between"
            >
              <span className="font-semibold text-brand-400">Student B (GPA 7.2)</span>
              <span className="text-[8px] text-gray-400 mt-0.5">student_b@college.edu</span>
            </button>
            <button 
              onClick={() => handleQuickLogin('tpo@college.edu')}
              className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded text-left text-gray-200 flex flex-col justify-between"
            >
              <span className="font-semibold text-violet-400">TPO Officer</span>
              <span className="text-[8px] text-gray-400 mt-0.5">tpo@college.edu</span>
            </button>
            <button 
              onClick={() => handleQuickLogin('recruiter@techcorp.com')}
              className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded text-left text-gray-200 flex flex-col justify-between"
            >
              <span className="font-semibold text-cyan-400">TechCorp Recruiter</span>
              <span className="text-[8px] text-gray-400 mt-0.5">recruiter@techcorp.com</span>
            </button>
            <button 
              onClick={() => handleQuickLogin('faculty@college.edu')}
              className="py-1.5 px-2 col-span-2 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded text-left text-gray-200 flex items-center justify-between"
            >
              <div className="flex flex-col">
                <span className="font-semibold text-emerald-400">Faculty Mentor</span>
                <span className="text-[8px] text-gray-400 mt-0.5">faculty@college.edu</span>
              </div>
              <span className="text-[8px] text-brand-400 font-bold px-1.5 py-0.5 bg-brand-950/50 border border-brand-800/30 rounded-full">Assign & Review Logs</span>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-gray-400">
          Need a recruiter account?{' '}
          <Link to="/register" className="font-semibold text-brand-400 hover:underline">
            Register Company
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

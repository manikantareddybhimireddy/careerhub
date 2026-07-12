import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { User, Mail, Lock, UserCheck, ShieldAlert, ArrowLeft, Building } from 'lucide-react';

const RegisterPage: React.FC = () => {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'student' | 'recruiter'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Company fields for Recruiter registration
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const roleId = role === 'student' ? 5 : 4;
      await registerUser(email, name, password, roleId);
      
      // If recruiter, register the company too
      if (role === 'recruiter') {
        // Log in programmatically to get a real valid JWT token
        const loginData = await api.post('/auth/login', {
          username: email,
          password: password
        });
        
        localStorage.setItem('careerhub_access_token', loginData.access_token);
        localStorage.setItem('careerhub_current_user', JSON.stringify(loginData.user));
        
        await api.post('/companies/', {
          name: companyName,
          industry,
          website,
          reg_number: regNumber,
          official_email: officialEmail
        });
        
        // Remove temporary mock session keys
        localStorage.removeItem('careerhub_access_token');
        localStorage.removeItem('careerhub_current_user');
      }

      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-cyan-600/10 blur-3xl"></div>

      <div className="w-full max-w-md space-y-8 glass-dark p-8 rounded-2xl border border-white/10 z-10">
        <div>
          <Link to="/" className="inline-flex items-center text-xs font-semibold text-gray-400 hover:text-white transition-colors duration-200">
            <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to home
          </Link>
          <h2 className="mt-4 text-left text-2xl font-extrabold text-white">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-gray-400">Join the smart campus placement network</p>
        </div>

        {success ? (
          <div className="bg-emerald-900/30 border border-emerald-500/50 p-4 rounded-xl text-sm text-emerald-200 text-center space-y-2">
            <UserCheck className="mx-auto h-8 w-8 text-emerald-400" />
            <p className="font-semibold text-base">Registration Successful!</p>
            <p className="text-xs">Redirection to login...</p>
          </div>
        ) : (
          <>
            {/* Toggle Role Selector */}
            <div className="flex bg-slate-900/80 p-1.5 rounded-lg border border-white/5">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${
                  role === 'student' 
                    ? 'bg-brand-600 text-white shadow' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                I am a Student
              </button>
              <button
                type="button"
                onClick={() => setRole('recruiter')}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-200 ${
                  role === 'recruiter' 
                    ? 'bg-brand-600 text-white shadow' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                I am a Recruiter
              </button>
            </div>

            {error && (
              <div className="flex items-center space-x-2 bg-red-900/30 border border-red-500/50 p-3 rounded-lg text-xs text-red-200">
                <ShieldAlert className="h-4 w-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-300">Full Name</label>
                  <div className="relative mt-1">
                    <User className="absolute top-3 left-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full rounded-lg border border-white/10 bg-slate-900/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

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
                      placeholder={role === 'student' ? 'johndoe@college.edu' : 'hiring@company.com'}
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

                {/* Recruiter specific fields (Pending Company Creation) */}
                {role === 'recruiter' && (
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <p className="text-xs font-bold text-brand-400 flex items-center">
                      <Building className="h-4 w-4 mr-1.5" /> Company Credentials (Pending TPO Review)
                    </p>
                    
                    <div>
                      <label className="text-xs font-semibold text-gray-300">Company Name</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="block w-full mt-1 rounded-lg border border-white/10 bg-slate-900/50 py-2.5 px-4 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        placeholder="Google Inc"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-semibold text-gray-300">Industry</label>
                        <input
                          type="text"
                          required
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className="block w-full mt-1 rounded-lg border border-white/10 bg-slate-900/50 py-2.5 px-4 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          placeholder="Technology"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-300">Website</label>
                        <input
                          type="url"
                          required
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          className="block w-full mt-1 rounded-lg border border-white/10 bg-slate-900/50 py-2.5 px-4 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          placeholder="https://google.com"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-semibold text-gray-300">Reg Number</label>
                        <input
                          type="text"
                          required
                          value={regNumber}
                          onChange={(e) => setRegNumber(e.target.value)}
                          className="block w-full mt-1 rounded-lg border border-white/10 bg-slate-900/50 py-2.5 px-4 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          placeholder="REG-GOOG-091"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-300">Official Email</label>
                        <input
                          type="email"
                          required
                          value={officialEmail}
                          onChange={(e) => setOfficialEmail(e.target.value)}
                          className="block w-full mt-1 rounded-lg border border-white/10 bg-slate-900/50 py-2.5 px-4 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          placeholder="hr@google.com"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-colors"
                >
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    'Register Account'
                  )}
                </button>
              </div>
            </form>
            
            <div className="text-center text-xs text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-400 hover:underline">
                Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;

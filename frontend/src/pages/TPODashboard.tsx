import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Building, UserCheck, Users, Briefcase, FileText, AlertCircle,
  Check, X, Plus, Calendar, ShieldCheck, HelpCircle, ArrowDown,
  TrendingUp, Download, Eye, Terminal, BookOpen
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TPODashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'companies' | 'students' | 'drives' | 'logs' | 'faqs'>('overview');
  
  // Dashboard states
  const [metrics, setMetrics] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [drives, setDrives] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = location.pathname;
    if (path.endsWith('/tpo') || path.endsWith('/tpo/')) {
      setActiveTab('overview');
    } else if (path.includes('/tpo/companies')) {
      setActiveTab('companies');
    } else if (path.includes('/tpo/students')) {
      setActiveTab('students');
    } else if (path.includes('/tpo/drives')) {
      setActiveTab('drives');
    } else if (path.includes('/tpo/faqs')) {
      setActiveTab('faqs');
    } else if (path.includes('/tpo/audit')) {
      setActiveTab('logs');
    }
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    const tabPaths: Record<string, string> = {
      overview: '/dashboard/tpo',
      companies: '/dashboard/tpo/companies',
      students: '/dashboard/tpo/students',
      drives: '/dashboard/tpo/drives',
      faqs: '/dashboard/tpo/faqs',
      logs: '/dashboard/tpo/audit',
    };
    navigate(tabPaths[tab]);
  };

  // Drive creator states
  const [driveTitle, setDriveTitle] = useState('');
  const [driveDesc, setDriveDesc] = useState('');
  const [driveCompId, setDriveCompId] = useState<number>(1);
  const [driveDeadline, setDriveDeadline] = useState('');
  const [driveDate, setDriveDate] = useState('');
  const [driveVenue, setDriveVenue] = useState('Auditorium 1');

  // Announcement states
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCat, setAnnCat] = useState('placement');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const metricsData = await api.get('/analytics/tpo/dashboard-metrics');
        setMetrics(metricsData);

        const compList = await api.get('/companies');
        setCompanies(compList);

        const studList = await api.get('/tpos/students');
        setStudents(studList);

        const drivesList = await api.get('/jobs/drives');
        setDrives(drivesList);

        const auditsList = await api.get('/tpos/audit-logs');
        setAuditLogs(auditsList);

        const activitiesList = await api.get('/tpos/activity-logs');
        setActivityLogs(activitiesList);

        const faqsList = await api.get('/tpos/faqs');
        setFaqs(faqsList);
      } catch (err) {
        console.error('Failed to fetch TPO metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading || !metrics) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
      </div>
    );
  }

  const handleVerifyCompany = async (compId: number, approve: boolean) => {
    try {
      const statusStr = approve ? 'Approved' : 'Rejected';
      await api.put(`/companies/${compId}`, { status: statusStr });
      setCompanies(prev => prev.map(c => c.id === compId ? { ...c, status: statusStr } : c));
      
      const metricsData = await api.get('/analytics/tpo/dashboard-metrics');
      setMetrics(metricsData);
    } catch (err) {
      alert('Failed to update company verification');
    }
  };

  const handleVerifyStudent = async (studentId: number, verify: boolean) => {
    try {
      await api.put(`/tpos/students/${studentId}/verify?verify=${verify}`);
      setStudents(prev => prev.map(s => s.user_id === studentId ? { ...s, user: { ...s.user, is_verified: verify } } : s));
    } catch (err) {
      alert('Failed to verify student profile');
    }
  };

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/jobs/drives', {
        company_id: driveCompId,
        title: driveTitle,
        description: driveDesc,
        registration_deadline: driveDeadline,
        drive_date: driveDate,
        venue: driveVenue
      });
      setDrives(prev => [...prev, res]);
      setDriveTitle('');
      setDriveDesc('');
      alert('Placement Drive successfully scheduled!');
    } catch (err: any) {
      alert(err.message || 'Failed to create placement drive');
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tpos/announcements', {
        title: annTitle,
        content: annContent,
        category: annCat
      });
      setAnnTitle('');
      setAnnContent('');
      alert('Announcement successfully broadcasted to student portals!');
    } catch (err) {
      alert('Failed to post announcement');
    }
  };

  // CSV Export Mock generator
  const exportReport = (filename: string, dataset: any[]) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + Object.keys(dataset[0] || {}).join(",") + "\n"
      + dataset.map(row => Object.values(row).map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Overview Header and Tab select */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Training & Placement Cell Portal</h1>
          <p className="text-sm text-gray-500">Oversee verifications, configure drives, audit trails, and college analytics.</p>
        </div>
        <div className="flex overflow-x-auto space-x-1 p-1 bg-gray-200/60 rounded-xl">
          {(['overview', 'companies', 'students', 'drives', 'faqs', 'logs'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-all duration-200 shrink-0 ${
                activeTab === tab 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'companies' ? 'Verify Recruiters' : tab === 'students' ? 'Verify Students' : tab === 'drives' ? 'Placement Drives' : tab === 'faqs' ? 'FAQ Manager' : tab === 'logs' ? 'Audit System Logs' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metrics tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Global Placed %</span>
              <span className="text-2xl font-bold text-brand-600 block mt-1">{metrics.placement_percentage}%</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Highest Offer</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.highest_package_lpa} LPA</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Avg Package</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.average_package_lpa} LPA</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Approved Companies</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.total_companies}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left relative">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Pending approvals</span>
              <span className="text-2xl font-bold text-amber-600 block mt-1">{metrics.pending_companies}</span>
              {metrics.pending_companies > 0 && (
                <span className="absolute top-4 right-4 flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span></span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart widget */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left">
              <h3 className="font-bold text-gray-900 text-sm mb-4">Branch-wise Placements Status</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.branch_wise_placements}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="branch" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="percentage" name="Placement %" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Broadcast announcements */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left space-y-4">
              <h3 className="font-bold text-gray-900 text-sm">Broadcast Announcement</h3>
              <form onSubmit={handlePostAnnouncement} className="space-y-3">
                <div>
                  <label className="text-[10px] font-semibold text-gray-500">Topic Title</label>
                  <input type="text" required value={annTitle} onChange={e => setAnnTitle(e.target.value)} className="block w-full mt-1 border rounded p-2 text-xs" placeholder="e.g. TCS recruitment criteria change" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500">Description content</label>
                  <textarea required value={annContent} onChange={e => setAnnContent(e.target.value)} rows={3} className="block w-full mt-1 border rounded p-2 text-xs" placeholder="Attention student..." />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500">Category Tag</label>
                  <select value={annCat} onChange={e => setAnnCat(e.target.value)} className="block w-full mt-1 border rounded p-2 text-xs">
                    <option value="placement">Placement</option>
                    <option value="internship">Internship</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded text-xs">Broadcast</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* VERIFY RECRUITERS TAB */}
      {activeTab === 'companies' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Recruiter Company Verifications</h3>
              <p className="text-xs text-gray-400 mt-0.5">Validate business credentials before company postings go active.</p>
            </div>
            <button 
              onClick={() => exportReport("Verified_Companies.csv", companies)}
              className="text-xs text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-xs divide-y divide-gray-100">
              <thead className="bg-gray-50 font-bold text-gray-500 text-left">
                <tr>
                  <th className="p-3">Company Name</th>
                  <th className="p-3">Industry</th>
                  <th className="p-3">Official Email</th>
                  <th className="p-3">Reg Number</th>
                  <th className="p-3">Website</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {companies.map(c => (
                  <tr key={c.id}>
                    <td className="p-3 font-semibold text-gray-900">{c.name}</td>
                    <td className="p-3 text-gray-500">{c.industry}</td>
                    <td className="p-3 text-gray-500">{c.official_email}</td>
                    <td className="p-3 text-gray-500">{c.reg_number}</td>
                    <td className="p-3 text-cyan-600"><a href={c.website} target="_blank" rel="noreferrer">{c.website}</a></td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        c.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                        c.status === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-200' :
                        'bg-yellow-50 text-yellow-600 border border-yellow-200'
                      }`}>{c.status}</span>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      {c.status === 'Pending' && (
                        <>
                          <button onClick={() => handleVerifyCompany(c.id, true)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold p-1 rounded"><Check className="h-3.5 w-3.5" /></button>
                          <button onClick={() => handleVerifyCompany(c.id, false)} className="bg-red-600 hover:bg-red-500 text-white font-bold p-1 rounded"><X className="h-3.5 w-3.5" /></button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VERIFY STUDENTS TAB */}
      {activeTab === 'students' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Student Profile Approvals</h3>
              <p className="text-xs text-gray-400 mt-0.5">Verify student GPA indices and branch registration documents.</p>
            </div>
            <button 
              onClick={() => exportReport("Verified_Students.csv", students)}
              className="text-xs text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-xs divide-y divide-gray-100">
              <thead className="bg-gray-50 font-bold text-gray-500 text-left">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Roll Number</th>
                  <th className="p-3">CGPA Cutoff</th>
                  <th className="p-3">Placement Readiness</th>
                  <th className="p-3">Graduation Year</th>
                  <th className="p-3">Verified Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map(s => (
                  <tr key={s.user_id}>
                    <td className="p-3 font-semibold text-gray-900">{s.user.name}</td>
                    <td className="p-3 text-gray-500">{s.roll_number}</td>
                    <td className="p-3 text-gray-500 font-bold">{s.cgpa}</td>
                    <td className="p-3 font-semibold text-brand-600">{s.dsa_score ? Math.round((s.cgpa/10*100)*0.2 + s.projects_score*0.25) : 30}%</td>
                    <td className="p-3 text-gray-500">{s.graduation_year}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        s.user.is_verified ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'
                      }`}>{s.user.is_verified ? 'Verified' : 'Pending'}</span>
                    </td>
                    <td className="p-3 text-right">
                      <button 
                        onClick={() => handleVerifyStudent(s.user_id, !s.user.is_verified)}
                        className={`text-xs font-bold px-2 py-1 rounded transition-colors ${
                          s.user.is_verified ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                        }`}
                      >
                        {s.user.is_verified ? 'Revoke Approval' : 'Approve Profile'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PLACEMENT DRIVES TAB */}
      {activeTab === 'drives' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Drives list */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Active Placement Drives</h3>
              <p className="text-xs text-gray-400 mt-0.5">Drives configured in the database.</p>
            </div>
            
            <div className="space-y-3">
              {drives.map(drive => (
                <div key={drive.id} className="p-5 border border-gray-100 rounded-xl space-y-3 hover:border-brand-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-sm text-gray-900 block">{drive.title}</span>
                      <span className="text-xs text-gray-500 block mt-0.5">{drive.company.name} • Venue: {drive.venue}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-brand-50 text-brand-600 border border-brand-200 rounded text-[9px] font-extrabold uppercase">
                      {drive.status}
                    </span>
                  </div>
                  <div className="flex text-[10px] text-gray-400 space-x-6 border-t border-gray-100 pt-2">
                    <span>Deadline: {drive.registration_deadline.split('T')[0]}</span>
                    <span>Date: {drive.drive_date.split('T')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Create drive form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Schedule Placement Drive</h3>
            <form onSubmit={handleCreateDrive} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Drive Title</label>
                <input 
                  type="text" 
                  required
                  value={driveTitle}
                  onChange={(e) => setDriveTitle(e.target.value)}
                  placeholder="e.g. Amazon Off-Campus Drive 2026"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Host Company</label>
                <select
                  value={driveCompId}
                  onChange={(e) => setDriveCompId(Number(e.target.value))}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none"
                >
                  {companies.filter(c => c.status === 'Approved').map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Registration Cutoff Deadline</label>
                <input 
                  type="datetime-local" 
                  required
                  value={driveDeadline}
                  onChange={(e) => setDriveDeadline(e.target.value)}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Drive Execution Date</label>
                <input 
                  type="datetime-local" 
                  required
                  value={driveDate}
                  onChange={(e) => setDriveDate(e.target.value)}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Venue</label>
                <input 
                  type="text" 
                  required
                  value={driveVenue}
                  onChange={(e) => setDriveVenue(e.target.value)}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Description</label>
                <textarea 
                  value={driveDesc}
                  onChange={(e) => setDriveDesc(e.target.value)}
                  placeholder="Drives outline..."
                  rows={2}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold"
              >
                Schedule Drive
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SYSTEM AUDIT LOGS TAB */}
      {activeTab === 'logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left font-sans text-xs">
          {/* Audit log (Security verifications) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-1.5"><Terminal className="h-5 w-5 text-gray-600" /> Admin System Audit Logs</h3>
            <div className="space-y-2.5 max-h-[400px] overflow-y-auto">
              {auditLogs.map(aud => (
                <div key={aud.id} className="p-3 bg-slate-900 text-gray-200 rounded-lg font-mono text-[10px]">
                  <div className="flex justify-between items-center border-b border-white/5 pb-1 mb-1">
                    <span className="text-cyan-400 font-bold">{aud.action}</span>
                    <span className="text-gray-400">{new Date(aud.time).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-gray-300">{aud.status}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Activity log (Users operations) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-1.5"><Users className="h-5 w-5 text-brand-600" /> User Activity History</h3>
            <div className="space-y-2.5 max-h-[400px] overflow-y-auto">
              {activityLogs.map(act => (
                <div key={act.id} className="p-3 bg-gray-50 border border-gray-100 rounded-lg flex flex-col space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-gray-400">
                    <span className="font-bold text-gray-700">User ID: {act.user_id}</span>
                    <span>{new Date(act.time).toLocaleTimeString()}</span>
                  </div>
                  <span className="font-bold text-gray-900 text-xs">{act.action}</span>
                  <p className="text-gray-600 text-[10px]">{act.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* FAQ MANAGER TAB */}
      {activeTab === 'faqs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* FAQs List */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">FAQ Database</h3>
              <p className="text-xs text-gray-400 mt-0.5">Manage frequently asked questions displayed to students.</p>
            </div>
            
            <div className="space-y-4">
              {faqs.map(faq => (
                <div key={faq.id} className="p-4 border border-gray-100 rounded-xl space-y-2">
                  <span className="font-bold text-xs text-gray-900 block">Q: {faq.question}</span>
                  <p className="text-xs text-gray-600">A: {faq.answer}</p>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-bold uppercase inline-block">
                    {faq.category}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Add FAQ Form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 h-fit">
            <h3 className="font-bold text-gray-900 text-base">Add New FAQ</h3>
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.target as any;
                const question = form.elements.question.value;
                const answer = form.elements.answer.value;
                const category = form.elements.category.value;
                try {
                  const res = await api.post('/tpos/faqs', { question, answer, category });
                  setFaqs(prev => [...prev, res]);
                  form.reset();
                  alert('FAQ created successfully!');
                } catch (err) {
                  alert('Failed to create FAQ');
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-semibold text-gray-500">Question</label>
                <input name="question" type="text" required placeholder="Question text..." className="block w-full mt-1 border rounded p-2 text-xs" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Answer</label>
                <textarea name="answer" required placeholder="Answer content..." rows={3} className="block w-full mt-1 border rounded p-2 text-xs" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Category</label>
                <select name="category" className="block w-full mt-1 border rounded p-2 text-xs">
                  <option value="General">General</option>
                  <option value="Placement">Placement Process</option>
                  <option value="Internship">Internship Policy</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded text-xs">Save FAQ</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TPODashboard;

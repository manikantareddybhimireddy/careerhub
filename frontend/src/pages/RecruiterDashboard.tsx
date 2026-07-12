import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, Users, Briefcase, Calendar, BarChart3, ChevronRight,
  TrendingUp, Clock, Check, X, ShieldAlert, Award, FileText,
  BookmarkCheck, Mail, Video, ShieldCheck
} from 'lucide-react';

const RecruiterDashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'pipeline' | 'interviews'>('overview');

  useEffect(() => {
    const path = location.pathname;
    if (path.endsWith('/recruiter') || path.endsWith('/recruiter/')) {
      setActiveTab('overview');
    } else if (path.includes('/recruiter/jobs')) {
      setActiveTab('jobs');
    } else if (path.includes('/recruiter/pipeline')) {
      setActiveTab('pipeline');
    } else if (path.includes('/recruiter/calendar')) {
      setActiveTab('interviews');
    }
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    const tabPaths: Record<string, string> = {
      overview: '/dashboard/recruiter',
      jobs: '/dashboard/recruiter/jobs',
      pipeline: '/dashboard/recruiter/pipeline',
      interviews: '/dashboard/recruiter/calendar',
    };
    navigate(tabPaths[tab]);
  };
  
  // States
  const [metrics, setMetrics] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [drives, setDrives] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Job states
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobDesc, setNewJobDesc] = useState('');
  const [newJobReqs, setNewJobReqs] = useState('');
  const [newJobPackage, setNewJobPackage] = useState(6.0);
  const [newJobLocation, setNewJobLocation] = useState('Remote');
  const [newJobType, setNewJobType] = useState('full-time');
  const [newJobCgpa, setNewJobCgpa] = useState(7.0);
  const [selectedDriveId, setSelectedDriveId] = useState<number>(1);

  // Schedule Interview states
  const [schedulingAppId, setSchedulingAppId] = useState<number | null>(null);
  const [intDate, setIntDate] = useState('');
  const [intTime, setIntTime] = useState('');
  const [intRound, setIntRound] = useState('Technical Round 1');
  const [intLink, setIntLink] = useState('https://meet.google.com/abc-defg-hij');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const metricsData = await api.get('/analytics/recruiter/dashboard-metrics');
        setMetrics(metricsData);

        const jobsList = await api.get('/jobs/listings');
        setJobs(jobsList);

        const drivesList = await api.get('/jobs/drives');
        setDrives(drivesList);

        const appsList = await api.get('/applications/');
        setApplications(appsList);

        const intList = await api.get('/interviews/');
        setInterviews(intList);
      } catch (err) {
        console.error('Failed to load recruiter dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  useEffect(() => {
    if (activeTab === 'interviews') {
      const fetchInterviews = async () => {
        try {
          const intList = await api.get('/interviews/');
          setInterviews(intList);
        } catch (err) {
          console.error('Failed to load interviews', err);
        }
      };
      fetchInterviews();
    }
  }, [activeTab]);

  if (loading || !metrics) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
      </div>
    );
  }

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/jobs/listings', {
        drive_id: selectedDriveId,
        title: newJobTitle,
        description: newJobDesc,
        requirements: newJobReqs,
        package_lpa: newJobPackage,
        location: newJobLocation,
        job_type: newJobType,
        eligibility_cgpa: newJobCgpa
      });
      setJobs(prev => [res, ...prev]);
      setNewJobTitle('');
      setNewJobDesc('');
      setNewJobReqs('');
      alert('Job listing posted successfully!');
    } catch (err) {
      alert('Failed to post job listing.');
    }
  };

  const handleUpdateStatus = async (appId: number, status: string) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      
      const metricsData = await api.get('/analytics/recruiter/dashboard-metrics');
      setMetrics(metricsData);
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingAppId) return;
    try {
      await api.post('/interviews/', {
        application_id: schedulingAppId,
        date: intDate,
        time: intTime,
        meet_link: intLink,
        round_name: intRound
      });
      alert('Interview scheduled and student notified!');
      setSchedulingAppId(null);
      
      // Refresh interviews immediately
      const intList = await api.get('/interviews/');
      setInterviews(intList);
    } catch (err) {
      alert('Failed to schedule interview');
    }
  };

  // Kanban status stages
  const STAGES = [
    "Applied", "Eligible", "OA Scheduled", "OA Cleared", "Technical", "HR", "Offer", "Joined"
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Head and Tab selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Cell Portal</h1>
          <p className="text-sm text-gray-500">Manage drives, jobs, interview rounds, and candidates.</p>
        </div>
        <div className="flex space-x-1 p-1 bg-gray-200/60 rounded-xl">
          {(['overview', 'jobs', 'pipeline', 'interviews'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-all duration-200 ${
                activeTab === tab 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'pipeline' ? 'Applicants Pipeline' : tab === 'jobs' ? 'Jobs & Drives' : tab === 'interviews' ? 'Interviews Calendar' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Warning Alert */}
      {user.recruiter_profile?.company?.status === 'Pending' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center space-x-3 text-amber-800 text-xs">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <strong>Company verification pending!</strong> Your company "{user.recruiter_profile.company.name}" has been registered, but a Training & Placement Officer (TPO) needs to approve your registration documents before jobs can be active.
          </div>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Open Listings</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.open_jobs}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Total Applicants</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.total_applications}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Offers Issued</span>
              <span className="text-2xl font-bold text-gray-900 block mt-1">{metrics.total_offers}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-left">
              <span className="text-[10px] text-gray-400 font-semibold uppercase">Offer Success Rate</span>
              <span className="text-2xl font-bold text-brand-600 block mt-1">{metrics.offer_acceptance_rate}%</span>
            </div>
          </div>

          {/* Quick list of applicants */}
          <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Recent Applications</h3>
            {applications.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6 bg-gray-50 border border-gray-100 rounded-xl">No active applications found.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {applications.slice(0, 5).map(app => (
                  <div key={app.id} className="py-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-gray-900 block">{app.student_id ? 'Rohan Verma' : 'Neha Sen'}</span>
                      <span className="text-gray-400 mt-0.5 block">{app.job.title}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-700 font-semibold rounded">{app.status}</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Company Drive metrics */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-left space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Company Drives</h3>
            {drives.map(drive => (
              <div key={drive.id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl space-y-2">
                <span className="font-bold text-xs text-gray-900 block">{drive.title}</span>
                <span className="text-[10px] text-gray-400 block">Date: {drive.drive_date.split('T')[0]}</span>
                <span className="px-2 py-0.5 bg-brand-50 text-brand-600 border border-brand-200 rounded text-[9px] font-extrabold uppercase inline-block">
                  {drive.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOBS & DRIVES TAB */}
      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Post job opening */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Active Openings</h3>
              <p className="text-xs text-gray-400 mt-0.5">Job postings list for students.</p>
            </div>
            
            <div className="space-y-3">
              {jobs.map(job => (
                <div key={job.id} className="p-4 border border-gray-100 rounded-xl hover:border-brand-200 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-sm text-gray-900 block">{job.title}</span>
                    <span className="text-xs text-gray-500 block mt-0.5">Drive: {job.placement_drive.title} • Cutoff: {job.eligibility_cgpa}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[9px] font-extrabold uppercase rounded border ${
                    job.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'
                  }`}>{job.status}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Post Job Listing</h3>
            <form onSubmit={handlePostJob} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Job Title</label>
                <input 
                  type="text" 
                  required
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  placeholder="e.g. SDE Backend Developer"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Placement Drive</label>
                <select
                  value={selectedDriveId}
                  onChange={(e) => setSelectedDriveId(Number(e.target.value))}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none"
                >
                  {drives.map(d => (
                    <option key={d.id} value={d.id}>{d.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-gray-500">LPA Package</label>
                  <input 
                    type="number" 
                    required
                    step={0.1}
                    value={newJobPackage}
                    onChange={(e) => setNewJobPackage(Number(e.target.value))}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Cutoff CGPA</label>
                  <input 
                    type="number" 
                    required
                    step={0.1}
                    value={newJobCgpa}
                    onChange={(e) => setNewJobCgpa(Number(e.target.value))}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Job Description</label>
                <textarea 
                  required
                  value={newJobDesc}
                  onChange={(e) => setNewJobDesc(e.target.value)}
                  placeholder="Responsibilities..."
                  rows={3}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Requirements</label>
                <input 
                  type="text" 
                  required
                  value={newJobReqs}
                  onChange={(e) => setNewJobReqs(e.target.value)}
                  placeholder="Python, SQL, AWS"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <button 
                type="submit"
                disabled={user.recruiter_profile?.company?.status === 'Pending'}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold disabled:opacity-50"
              >
                Post Opening
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PIPELINE KANBAN TAB */}
      {activeTab === 'pipeline' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 text-left overflow-x-auto">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Applicants Kanban Pipeline</h3>
            <p className="text-xs text-gray-400 mt-0.5">Move candidates through recruitment stages. Schedule interview rounds.</p>
          </div>
          
          {/* Scheduling interview panel */}
          {schedulingAppId && (
            <div className="p-4 bg-brand-50 border border-brand-100 rounded-xl space-y-4">
              <h4 className="font-bold text-brand-800 text-sm">Schedule Interview for Candidate</h4>
              <form onSubmit={handleScheduleInterview} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="text-[10px] font-semibold text-brand-700">Interview Date</label>
                  <input type="date" required value={intDate} onChange={e => setIntDate(e.target.value)} className="block w-full mt-1 border rounded py-1.5 px-3 text-xs" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-brand-700">Interview Time</label>
                  <input type="text" required placeholder="e.g. 10:00 AM" value={intTime} onChange={e => setIntTime(e.target.value)} className="block w-full mt-1 border rounded py-1.5 px-3 text-xs" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-brand-700">Round Name</label>
                  <input type="text" required value={intRound} onChange={e => setIntRound(e.target.value)} className="block w-full mt-1 border rounded py-1.5 px-3 text-xs" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-brand-700">Meet Link</label>
                  <input type="text" required value={intLink} onChange={e => setIntLink(e.target.value)} className="block w-full mt-1 border rounded py-1.5 px-3 text-xs" />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold py-2 px-4 rounded">Schedule</button>
                  <button type="button" onClick={() => setSchedulingAppId(null)} className="text-xs text-gray-500 underline py-2">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Kanban columns */}
          <div className="flex space-x-4 min-w-[1200px] h-[500px]">
            {STAGES.map(stage => {
              const stageApps = applications.filter(a => a.status === stage);
              return (
                <div key={stage} className="flex-1 bg-gray-50 rounded-xl p-3 flex flex-col max-h-full border border-gray-200/50">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-xs text-gray-700 uppercase tracking-wider">{stage}</span>
                    <span className="px-2 py-0.5 bg-gray-200 text-gray-700 text-[10px] font-bold rounded-full">{stageApps.length}</span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-2.5">
                    {stageApps.map(app => (
                      <div key={app.id} className="p-3 bg-white border border-gray-200 rounded-lg shadow-sm space-y-2 hover:border-brand-300">
                        <div>
                          <span className="font-bold text-xs text-gray-900 block">{app.student_id === 3 ? 'Rohan Verma' : 'Neha Sen'}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">{app.job.title}</span>
                          <span className="text-[10px] text-brand-600 block mt-0.5 font-bold">CGPA: {app.student_id === 3 ? '9.1' : '7.2'}</span>
                        </div>
                        
                        <div className="flex justify-between items-center pt-2 border-t border-gray-100 gap-1.5">
                          <button 
                            onClick={() => setSchedulingAppId(app.id)}
                            className="p-1 text-brand-600 hover:bg-brand-50 rounded text-[10px] font-bold flex items-center gap-0.5 border border-brand-100"
                          >
                            <Video className="h-3 w-3" /> Schedule
                          </button>
                          
                          <select 
                            value={app.status}
                            onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                            className="text-[9px] font-semibold border rounded bg-gray-50 py-0.5 px-1.5 outline-none"
                          >
                            {STAGES.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* INTERVIEWS CALENDAR TAB */}
      {activeTab === 'interviews' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 text-left">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Scheduled Interviews Calendar</h3>
            <p className="text-xs text-gray-400 mt-0.5">Manage and review all your upcoming candidate interview rounds.</p>
          </div>
          
          <div className="space-y-4">
            {interviews.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 border border-gray-100 rounded-xl">No interviews currently scheduled.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {interviews.map((item: any) => (
                  <div key={item.id} className="p-4 border border-gray-100 rounded-xl hover:border-brand-200 bg-slate-50/50 space-y-2 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-xs text-gray-900">{item.round_name}</span>
                        <span className="px-2 py-0.5 bg-brand-50 text-brand-600 border border-brand-200 rounded text-[9px] font-bold uppercase shrink-0">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-medium">
                        Candidate: {applications.find(a => a.id === item.application_id)?.student_id === 4 || applications.find(a => a.id === item.application_id)?.student_id === 3 ? 'Rohan Verma' : 'Neha Sen'} (ID: {applications.find(a => a.id === item.application_id)?.student_id || item.application_id})
                      </p>
                      <p className="text-[10px] text-gray-400">
                        Position: {applications.find(a => a.id === item.application_id)?.job?.title || 'Software Development Engineer'}
                      </p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" /> {new Date(item.date).toLocaleDateString()} at {item.time}</p>
                    </div>
                    {item.meet_link && (
                      <div className="pt-2 border-t border-gray-100 mt-2">
                        <a 
                          href={item.meet_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-full justify-center items-center gap-1 text-[10px] text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-2.5 py-1.5 rounded"
                        >
                          <Video className="h-3.5 w-3.5" /> Start Meet Call
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;

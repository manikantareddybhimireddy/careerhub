import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Briefcase, Star, FileText, Award, Calendar, MessageSquare, 
  CheckSquare, Check, X, Shield, FileCheck, ArrowRight, Play,
  Plus, Trash2, AwardIcon, ShieldAlert, Sparkles, HelpCircle, 
  MapPin, DollarSign, CalendarCheck, Clock, Bookmark, BookmarkCheck
} from 'lucide-react';

const StudentDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'jobs' | 'saved' | 'resumes' | 'certificates' | 'logs' | 'calendar' | 'experiences'>('overview');

  useEffect(() => {
    const path = location.pathname;
    if (path.endsWith('/student') || path.endsWith('/student/')) {
      setActiveTab('overview');
    } else if (path.includes('/student/profile')) {
      setActiveTab('profile');
    } else if (path.includes('/student/drives')) {
      setActiveTab('jobs');
    } else if (path.includes('/student/saved')) {
      setActiveTab('saved');
    } else if (path.includes('/student/resumes')) {
      setActiveTab('resumes');
    } else if (path.includes('/student/certificates')) {
      setActiveTab('certificates');
    } else if (path.includes('/student/internship')) {
      setActiveTab('logs');
    } else if (path.includes('/student/calendar')) {
      setActiveTab('calendar');
    } else if (path.includes('/student/experiences')) {
      setActiveTab('experiences');
    }
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    const tabPaths: Record<string, string> = {
      overview: '/dashboard/student',
      profile: '/dashboard/student/profile',
      jobs: '/dashboard/student/drives',
      saved: '/dashboard/student/saved',
      resumes: '/dashboard/student/resumes',
      certificates: '/dashboard/student/certificates',
      logs: '/dashboard/student/internship',
      calendar: '/dashboard/student/calendar',
      experiences: '/dashboard/student/experiences',
    };
    navigate(tabPaths[tab]);
  };
  
  // Dashboard states
  const [metrics, setMetrics] = useState<any>(null);
  const [readiness, setReadiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Resume Manager states
  const [resumes, setResumes] = useState<any[]>([]);
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Cert uploader states
  const [certificates, setCertificates] = useState<any[]>([]);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);

  // Jobs states
  const [jobs, setJobs] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [submittingAppId, setSubmittingAppId] = useState<number | null>(null);
  const [interviews, setInterviews] = useState<any[]>([]);

  // Logs states
  const [logs, setLogs] = useState<any[]>([]);
  const [newLogWeek, setNewLogWeek] = useState(1);
  const [newLogTasks, setNewLogTasks] = useState('');
  const [newLogProblems, setNewLogProblems] = useState('');
  const [newLogSkills, setNewLogSkills] = useState('');
  const [newLogHours, setNewLogHours] = useState(40);
  const [activeInternship, setActiveInternship] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Experiences states
  const [experiences, setExperiences] = useState<any[]>([]);
  const [newExpRole, setNewExpRole] = useState('');
  const [newExpQuestions, setNewExpQuestions] = useState('');
  const [newExpTips, setNewExpTips] = useState('');
  const [newExpDifficulty, setNewExpDifficulty] = useState('Medium');
  const [newExpResult, setNewExpResult] = useState('Selected');

  // Profile Form States
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [profileName, setProfileName] = useState('');
  const [profileRollNumber, setProfileRollNumber] = useState('');
  const [profileBranch, setProfileBranch] = useState('');
  const [profileYear, setProfileYear] = useState(1);
  const [profileSection, setProfileSection] = useState('');
  const [profileCgpa, setProfileCgpa] = useState<number | string>(0.0);
  const [profilePhone, setProfilePhone] = useState('');
  const [profileDob, setProfileDob] = useState('');
  const [profileGender, setProfileGender] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [profileSkills, setProfileSkills] = useState('');
  
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Change Password States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const metricsData = await api.get('/analytics/student/dashboard-metrics');
      setMetrics(metricsData);
      
      const readinessData = await api.get('/students/readiness');
      setReadiness(readinessData);
      
      const resumesData = await api.get('/students/resumes');
      setResumes(resumesData);

      const certsData = await api.get('/students/certificates');
      setCertificates(certsData);

      const jobsList = await api.get('/jobs/listings');
      setJobs(jobsList);

      const savedList = await api.get('/students/saved-jobs');
      setSavedJobs(savedList);

      const appsList = await api.get('/applications/');
      setApplications(appsList);

      const internshipsList = await api.get('/internships/');
      if (internshipsList && internshipsList.length > 0) {
        setActiveInternship(internshipsList[0]);
        const logsList = await api.get(`/internships/${internshipsList[0].id}/logs`);
        setLogs(logsList);
      } else {
        setActiveInternship(null);
        setLogs([]);
      }

      const expList = await api.get('/experiences/');
      setExperiences(expList);

      const intList = await api.get('/interviews/');
      setInterviews(intList);

      const profileData = await api.get('/students/me');
      setStudentProfile(profileData);

      const notifsList = await api.get('/notifications/');
      setNotifications(notifsList);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Load student profile once fetched
  useEffect(() => {
    if (studentProfile) {
      setProfileName(studentProfile.user?.name || '');
      setProfileRollNumber(studentProfile.roll_number || '');
      setProfileBranch(studentProfile.branch || '');
      setProfileYear(studentProfile.year || 1);
      setProfileSection(studentProfile.section || '');
      setProfileCgpa(studentProfile.cgpa || 0.0);
      setProfilePhone(studentProfile.phone_number || '');
      setProfileDob(studentProfile.dob || '');
      setProfileGender(studentProfile.gender || '');
      setProfileAddress(studentProfile.address || '');
      setProfileBio(studentProfile.bio || '');
      setProfilePhoto(studentProfile.profile_photo || '');
      setProfileSkills(studentProfile.skills?.map((s: any) => s.name).join(', ') || '');
    }
  }, [studentProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess(null);
    setProfileError(null);
    try {
      const skillsArray = profileSkills.split(',').map((s: string) => s.trim()).filter((s: string) => s !== '');
      const res = await api.put('/students/me', {
        name: profileName,
        cgpa: parseFloat(profileCgpa.toString()),
        branch: profileBranch,
        year: parseInt(profileYear.toString()),
        section: profileSection,
        phone_number: profilePhone,
        dob: profileDob || null,
        gender: profileGender || null,
        address: profileAddress || null,
        bio: profileBio || null,
        profile_photo: profilePhoto || null,
        skills: skillsArray
      });
      setStudentProfile(res);
      setProfileSuccess('Profile updated successfully!');
      
      // Refresh eligibility badges, drives, and dashboard metrics
      const metricsData = await api.get('/analytics/student/dashboard-metrics');
      setMetrics(metricsData);
      
      const readinessData = await api.get('/students/readiness');
      setReadiness(readinessData);
      
      // Refresh user context
      if (refreshUser) {
        await refreshUser();
      }
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile. Make sure CGPA is 0.0 - 10.0 and phone format is valid.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    try {
      setSavingProfile(true);
      const res = await api.post('/students/profile-photo', formData);
      setProfilePhoto(res.path);
      setProfileSuccess('Profile photo uploaded successfully!');
    } catch (err: any) {
      setProfileError(err.message || 'Failed to upload profile photo.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    
    // Client validations
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setPasswordError("New password must contain at least one uppercase letter.");
      return;
    }
    if (!/[a-z]/.test(newPassword)) {
      setPasswordError("New password must contain at least one lowercase letter.");
      return;
    }
    if (!/[0-9]/.test(newPassword)) {
      setPasswordError("New password must contain at least one number.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError("New password cannot be the same as the current password.");
      return;
    }
    
    try {
      setChangingPassword(true);
      await api.put('/students/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmNewPassword
      });
      setPasswordSuccess("Password changed successfully!");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setPasswordError(err.message || 'Failed to change password. Please verify your current password.');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading || !metrics || !readiness) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
      </div>
    );
  }

  // Handle Resume Upload
  const handleResumeUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) return;
    try {
      await api.upload('/students/resumes', resumeFile, { title: newResumeTitle });
      setNewResumeTitle('');
      setResumeFile(null);
      
      await fetchDashboardData();
      refreshUser();
    } catch (err) {
      alert('Failed to upload resume');
    }
  };

  const setPrimaryResume = async (id: number) => {
    try {
      await api.put(`/students/resumes/${id}/primary`);
      await fetchDashboardData();
      refreshUser();
    } catch (err) {
      alert('Failed to set primary resume');
    }
  };

  const deleteResume = async (id: number) => {
    try {
      await api.delete(`/students/resumes/${id}`);
      await fetchDashboardData();
      refreshUser();
    } catch (err) {
      alert('Failed to delete resume');
    }
  };

  // Handle Cert upload
  const handleCertUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certFile) return;
    try {
      await api.upload('/students/certificates', certFile, {
        title: certTitle,
        issuer: certIssuer,
        issue_date: certDate
      });
      setCertTitle('');
      setCertIssuer('');
      setCertDate('');
      setCertFile(null);
      const certsData = await api.get('/students/certificates');
      setCertificates(certsData);
      
      const readinessData = await api.get('/students/readiness');
      setReadiness(readinessData);

      const metricsData = await api.get('/analytics/student/dashboard-metrics');
      setMetrics(metricsData);
    } catch (err) {
      alert('Failed to upload certificate');
    }
  };

  // Handle Saved Job Star toggle
  const toggleSaveJob = async (jobId: number) => {
    const isSaved = savedJobs.some(s => s.job_id === jobId);
    try {
      if (isSaved) {
        await api.delete(`/students/saved-jobs/${jobId}`);
        setSavedJobs(prev => prev.filter(s => s.job_id !== jobId));
      } else {
        const res = await api.post(`/students/saved-jobs/${jobId}`);
        setSavedJobs(prev => [...prev, res]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Apply to Job
  const handleApply = async (jobId: number, resumeId: number) => {
    try {
      const res = await api.post('/applications/', { job_id: jobId, resume_id: resumeId });
      setApplications(prev => [...prev, res]);
      setSubmittingAppId(null);
      
      const metricsData = await api.get('/analytics/student/dashboard-metrics');
      setMetrics(metricsData);
    } catch (err: any) {
      alert(err.message || 'Failed to apply to job');
    }
  };

  // Submit log
  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInternship) return;
    try {
      const res = await api.post(`/internships/${activeInternship.id}/logs`, {
        internship_id: activeInternship.id,
        week_number: newLogWeek,
        tasks_done: newLogTasks,
        problems_faced: newLogProblems,
        skills_learned: newLogSkills,
        hours_worked: newLogHours
      });
      setLogs(prev => [...prev, res]);
      setNewLogTasks('');
      setNewLogProblems('');
      setNewLogSkills('');
    } catch (err: any) {
      alert(err.message || 'Failed to submit log');
    }
  };

  // Submit Exp
  const handleExpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/experiences/', {
        company_id: 1,
        role: newExpRole,
        questions: newExpQuestions,
        difficulty: newExpDifficulty,
        tips: newExpTips,
        result: newExpResult
      });
      setExperiences(prev => [res, ...prev]);
      setNewExpRole('');
      setNewExpQuestions('');
      setNewExpTips('');
    } catch (err) {
      alert('Failed to submit experience post');
    }
  };

  // Render Placement Timeline Step-bar helper
  const renderTimeline = (status: string) => {
    const steps = [
      "Applied", "Eligible", "OA Scheduled", "OA Cleared", "Technical", "HR", "Offer", "Joined"
    ];
    const currentIndex = steps.indexOf(status);
    
    return (
      <div className="flex flex-col md:flex-row md:items-center justify-between mt-4 p-4 bg-slate-900/30 border border-white/5 rounded-xl text-left overflow-x-auto space-y-4 md:space-y-0">
        {steps.map((step, idx) => {
          const isPassed = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <div key={step} className="flex flex-1 items-center relative md:last:flex-initial">
              <div className="flex flex-col items-center z-10">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 ring-slate-950 ${
                  isPassed 
                    ? 'bg-brand-600 text-white' 
                    : 'bg-slate-800 text-slate-400'
                } ${isCurrent ? 'ring-brand-500 animate-pulse' : ''}`}>
                  {isPassed ? <Check className="h-4 w-4" /> : idx + 1}
                </div>
                <span className={`text-[10px] mt-2 font-semibold ${isPassed ? 'text-brand-400' : 'text-slate-400'}`}>
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`hidden md:block absolute left-4 right-0 top-4 h-0.5 -z-0 ${
                  idx < currentIndex ? 'bg-brand-600' : 'bg-slate-800'
                }`}></div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Overview Head & Tab selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back, {user.name}!</h1>
          <p className="text-sm text-gray-500">Track and prepare for your upcoming placement opportunities.</p>
        </div>
        <div className="flex overflow-x-auto space-x-1 p-1 bg-gray-200/60 rounded-xl max-w-full">
          {(['overview', 'jobs', 'saved', 'resumes', 'certificates', 'logs', 'calendar', 'experiences'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-all duration-200 shrink-0 ${
                activeTab === tab 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'jobs' ? 'Placement Drives' : tab === 'saved' ? 'Saved Jobs' : tab === 'logs' ? 'Internship logs' : tab === 'calendar' ? 'Interview Calendar' : tab === 'experiences' ? 'Experiences' : tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Analytics Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Total Applications</span>
                <span className="text-3xl font-extrabold text-gray-900 block group-hover:text-brand-600 transition-colors">{metrics.applications_count}</span>
                <span className="text-[11px] text-gray-400 block">Submitted across drives</span>
              </div>
              <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl group-hover:bg-brand-100 transition-colors">
                <FileText className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Active Interviews</span>
                <span className="text-3xl font-extrabold text-gray-900 block group-hover:text-brand-600 transition-colors">{metrics.active_interviews_count || 0}</span>
                <span className="text-[11px] text-gray-400 block">Scheduled round slots</span>
              </div>
              <div className="p-3 bg-cyan-50 text-cyan-600 rounded-2xl group-hover:bg-cyan-100 transition-colors">
                <Calendar className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Placement Offers</span>
                <span className="text-3xl font-extrabold text-gray-900 block group-hover:text-brand-600 transition-colors">{metrics.offers_count || 0}</span>
                <span className="text-[11px] text-gray-400 block">Offered or accepted contracts</span>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-100 transition-colors">
                <Award className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Internship Status</span>
                <span className={`text-xs font-black mt-2 inline-block px-3 py-1 rounded-full ${
                  metrics.internship_status === 'Active' 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                    : 'bg-amber-50 text-amber-600 border border-amber-100'
                }`}>
                  {metrics.internship_status === 'Active' ? 'Active' : 'No Internship'}
                </span>
                <span className="text-[11px] text-gray-400 block mt-1">Assigned company role</span>
              </div>
              <div className="p-3 bg-violet-50 text-violet-600 rounded-2xl group-hover:bg-violet-100 transition-colors">
                <Briefcase className="h-6 w-6" />
              </div>
            </div>
          </div>

          {/* Main 12-Column Responsive SaaS Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column (8 cols): Placement Journey & Stepper Tracker */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Placement Statistics & Upcoming Activities (2-column layout) */}
              {(() => {
                // Calculate dynamic statistics
                const totalApps = applications.length;
                const shortlistedApps = applications.filter(a => a.status === 'Shortlisted').length;
                const scheduledInterviews = interviews.filter(i => i.status === 'Scheduled').length;
                const offersReceived = metrics?.offers_count ?? 0;
                const rejectedApps = applications.filter(a => a.status === 'Rejected').length;

                // Build upcoming activities array
                const upcomingActivities = [];

                // 1. Add scheduled interviews
                interviews
                  .filter(i => i && i.status === 'Scheduled')
                  .forEach(i => {
                    const matchApp = applications.find(app => app.id === i.application_id);
                    const compName = matchApp?.job?.placement_drive?.company?.name ?? "No Company";
                    const jobTitle = matchApp?.job?.title ?? "Role";

                    upcomingActivities.push({
                      type: 'interview',
                      title: `${compName} - ${i.round_name ?? "Interview"}`,
                      subtitle: `${jobTitle} • Time slot: ${i.time ?? "TBD"}`,
                      badgeText: 'Interview',
                      badgeColor: 'bg-indigo-50 border-indigo-150 text-indigo-700',
                      iconColor: 'bg-indigo-50 text-indigo-600',
                      dateStr: i.date ? new Date(i.date).toLocaleDateString() : 'TBD',
                    });
                  });

                // 2. Add eligible open drives
                jobs
                  .filter(j => j && !applications.some(a => a.job_id === j.id) && studentProfile && studentProfile.cgpa >= j.eligibility_cgpa)
                  .slice(0, 2)
                  .forEach(j => {
                    upcomingActivities.push({
                      type: 'drive',
                      title: `${j.placement_drive?.company?.name ?? "No Company"} - ${j.title ?? "Drive"}`,
                      subtitle: `CTC: ${j.package_lpa ?? 0} LPA`,
                      badgeText: 'Drive Deadline',
                      badgeColor: 'bg-violet-50 border-violet-150 text-violet-700',
                      iconColor: 'bg-violet-50 text-violet-600',
                      dateStr: 'Apply Soon',
                    });
                  });

                // 3. Add resume review deadline if needed
                if (!resumes.some(r => r && r.is_primary)) {
                  upcomingActivities.push({
                    type: 'resume',
                    title: 'Upload Primary Resume',
                    subtitle: 'Required to start applying for jobs',
                    badgeText: 'Action Required',
                    badgeColor: 'bg-amber-50 border-amber-150 text-amber-700',
                    iconColor: 'bg-amber-50 text-amber-600',
                    dateStr: 'Urgent',
                  });
                }

                // 4. Add internship logs due dates
                if (activeInternship) {
                  const compName = applications.find(app => app.id === activeInternship.application_id)?.job?.placement_drive?.company?.name ?? "No Company";
                  upcomingActivities.push({
                    type: 'log',
                    title: `Internship Weekly Log - Week ${logs.length + 1}`,
                    subtitle: `${compName} Internship Portal`,
                    badgeText: 'Submission Due',
                    badgeColor: 'bg-emerald-50 border-emerald-150 text-emerald-700',
                    iconColor: 'bg-emerald-50 text-emerald-600',
                    dateStr: 'Weekly Sunday',
                  });
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Card: Placement Statistics */}
                    <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm space-y-4 text-left hover:shadow-md transition-shadow duration-300">
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">Placement Statistics</h3>
                        <p className="text-xs text-gray-400 mt-0.5">Summary of placement application funnels.</p>
                      </div>

                      <div className="space-y-3.5 text-xs">
                        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-indigo-500" />
                            <span className="text-gray-600 font-medium">Total Applications</span>
                          </div>
                          <span className="font-extrabold text-sm text-gray-900">{totalApps}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-cyan-500" />
                            <span className="text-gray-600 font-medium">Shortlisted Applications</span>
                          </div>
                          <span className="font-extrabold text-sm text-gray-900">{shortlistedApps}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-blue-500" />
                            <span className="text-gray-600 font-medium">Interviews Scheduled</span>
                          </div>
                          <span className="font-extrabold text-sm text-gray-900">{scheduledInterviews}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="text-gray-600 font-medium">Offers Received</span>
                          </div>
                          <span className="font-extrabold text-sm text-emerald-600">{offersReceived}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl hover:bg-gray-100/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-red-500" />
                            <span className="text-gray-600 font-medium">Rejected Applications</span>
                          </div>
                          <span className="font-extrabold text-sm text-red-500">{rejectedApps}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Card: Upcoming Activities */}
                    <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm space-y-4 text-left hover:shadow-md transition-shadow duration-300 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">Upcoming Activities</h3>
                        <p className="text-xs text-gray-400 mt-0.5">Tasks, deadlines, and schedule reminders.</p>
                      </div>

                      {upcomingActivities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center space-y-2 my-auto">
                          <Calendar className="h-10 w-10 text-gray-300 animate-bounce" />
                          <p className="text-sm font-bold text-gray-500">No upcoming activities.</p>
                          <p className="text-xs text-gray-400">You are completely caught up!</p>
                        </div>
                      ) : (
                        <div className="space-y-3.5 my-auto overflow-y-auto max-h-[280px] pr-1">
                          {upcomingActivities.map((act, index) => (
                            <div key={index} className="p-3 border border-gray-100 rounded-xl flex items-center justify-between gap-3 hover:bg-gray-50 transition-all group duration-300">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg shrink-0 ${act.iconColor}`}>
                                  {act.type === 'interview' && <CalendarCheck className="h-4 w-4" />}
                                  {act.type === 'drive' && <Briefcase className="h-4 w-4" />}
                                  {act.type === 'resume' && <FileText className="h-4 w-4" />}
                                  {act.type === 'log' && <CheckSquare className="h-4 w-4" />}
                                </div>
                                <div>
                                  <span className="font-bold text-xs text-gray-900 block group-hover:text-brand-600 transition-colors">{act.title}</span>
                                  <span className="text-[10px] text-gray-400 block mt-0.5">{act.subtitle}</span>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase border ${act.badgeColor} block text-center`}>
                                  {act.badgeText}
                                </span>
                                <span className="text-[10px] text-gray-500 font-bold block mt-1 text-center">{act.dateStr}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Active Job Application Tracker */}
              {(() => {
                const activeApp = applications.length > 0 ? applications[0] : null;
                return activeApp ? (
                  <div className="bg-white p-6 rounded-[18px] border border-gray-100 shadow-sm space-y-4 text-left">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-50">
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">Application Tracker: {activeApp?.job?.title ?? "No Active Role"}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{activeApp?.job?.placement_drive?.company?.name ?? "No Company"}</p>
                      </div>
                      <span className="px-3 py-1 bg-brand-50 border border-brand-100 text-brand-700 rounded-full text-xs font-black uppercase tracking-wider">
                        {activeApp?.status ?? "Applied"}
                      </span>
                    </div>
                    <div className="pt-2">
                      {renderTimeline(activeApp?.status ?? "Applied")}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-[18px] border border-gray-100 shadow-sm text-center py-8">
                    <HelpCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">No active applications. Browse jobs to apply and track status.</p>
                  </div>
                );
              })()}
            </div>

            {/* Right Column (4 cols): Current Placement Status, Resume/Profile Summary, Recent Activity Feed */}
            <div className="lg:col-span-4 space-y-6 text-left">
              
              {/* Current Placement Status Card */}
              {(() => {
                const activeApp = applications.length > 0 ? applications[0] : null;
                const stages = ["Applied", "Eligible", "OA Scheduled", "OA Cleared", "Technical", "HR", "Offer", "Joined"];
                const currentStageIndex = activeApp ? stages.indexOf(activeApp.status) : -1;
                const progressPercent = activeApp ? Math.round(((currentStageIndex + 1) / stages.length) * 100) : 0;
                
                const getNextAction = (status: string) => {
                  switch (status) {
                    case "Applied": return "Awaiting TPO validation of criteria.";
                    case "Eligible": return "Keep track of OA scheduling updates.";
                    case "OA Scheduled": return "Complete online coding assessment.";
                    case "OA Cleared": return "Prepare for technical round evaluations.";
                    case "Technical": return "Prepare for final HR background review.";
                    case "HR": return "Examine official offer contract details.";
                    case "Offer": return "Coordinate letter acceptance with TPO.";
                    case "Joined": return "Submit weekly internship logsheets.";
                    default: return "Browse drives and submit primary resume.";
                  }
                };

                return (
                  <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                      <Star className="h-4.5 w-4.5 text-brand-600" /> Placement Status
                    </h3>
                    
                    <div className="space-y-3.5 text-xs">
                      <div className="grid grid-cols-2 py-2 border-b border-gray-50">
                        <span className="text-gray-400 font-medium">Company</span>
                        <span className="font-bold text-gray-900 text-right truncate">
                          {activeApp ? (activeApp?.job?.placement_drive?.company?.name ?? "No Company") : "Not Applied Yet"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 py-2 border-b border-gray-50">
                        <span className="text-gray-400 font-medium">Role</span>
                        <span className="font-bold text-gray-900 text-right truncate">
                          {activeApp ? (activeApp?.job?.title ?? "N/A") : "N/A"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 py-2 border-b border-gray-50">
                        <span className="text-gray-400 font-medium">Current Stage</span>
                        <span className="font-bold text-brand-600 text-right truncate">
                          {activeApp ? (activeApp?.status ?? "None") : "None"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 py-2 border-b border-gray-50">
                        <span className="text-gray-400 font-medium">Next Action</span>
                        <span className="text-right text-gray-600 font-medium max-w-[130px] ml-auto">
                          {activeApp ? getNextAction(activeApp.status ?? "Applied") : "Browse jobs."}
                        </span>
                      </div>

                      {/* Progress Line Bar */}
                      <div className="pt-2 space-y-1.5">
                        <div className="flex justify-between text-[11px] text-gray-400">
                          <span>Timeline Stage Progress</span>
                          <span className="font-bold text-gray-700">
                            {activeApp ? `${currentStageIndex + 1}/${stages.length}` : "0/8"}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-brand-500 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${activeApp ? progressPercent : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Upcoming Interview slot */}
                      <div className="pt-3 border-t border-gray-50 space-y-2">
                        <span className="text-gray-400 font-semibold block uppercase text-[9px] tracking-wider">Next Scheduled Interview</span>
                        {metrics?.upcoming_interview ? (
                          <div className="p-3 bg-slate-900 text-white rounded-xl space-y-1.5 shadow-sm border border-slate-800 hover:bg-slate-950 transition-colors">
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-brand-400 block">{metrics?.upcoming_interview?.company ?? "No Company"}</span>
                              <span className="px-2 py-0.5 bg-brand-600 text-white text-[9px] font-black rounded uppercase tracking-wider">
                                {metrics?.upcoming_interview?.round ?? "Interview"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-gray-300">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{metrics?.upcoming_interview?.date ?? "TBD"} at {metrics?.upcoming_interview?.time ?? "TBD"}</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500 font-medium italic block text-[11px]">No interviews scheduled.</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Resume & Profile Summary Card */}
              <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Shield className="h-4.5 w-4.5 text-brand-600" /> Credentials & Credentials Summary
                </h3>
                <div className="space-y-3.5 text-xs">
                  <div className="py-2.5 border-b border-gray-50">
                    <span className="text-gray-400 font-medium block">Primary Resume</span>
                    <span className="font-bold text-emerald-600 mt-1 block truncate max-w-[220px]" title={resumes.find(r => r.is_primary)?.file.name}>
                      {resumes.find(r => r.is_primary) ? resumes.find(r => r.is_primary).file.name : "No primary resume uploaded."}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center pt-2">
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                      <span className="text-[10px] text-gray-400 font-bold block">CGPA</span>
                      <span className="font-extrabold text-sm text-gray-900 block mt-1">{studentProfile?.cgpa || '0.0'}</span>
                    </div>
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                      <span className="text-[10px] text-gray-400 font-bold block">SKILLS</span>
                      <span className="font-extrabold text-sm text-gray-900 block mt-1">{studentProfile?.skills?.length || 0}</span>
                    </div>
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                      <span className="text-[10px] text-gray-400 font-bold block">CERTS</span>
                      <span className="font-extrabold text-sm text-gray-900 block mt-1">{certificates.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Feed Card */}
              <div className="bg-white p-5 rounded-[18px] border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 text-brand-600" /> Recent Activity Feed
                </h3>
                {notifications.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4 bg-gray-50 border border-gray-100 rounded-xl">No recent dashboard updates.</p>
                ) : (
                  <div className="space-y-3">
                    {notifications.slice(0, 5).map(notif => (
                      <div key={notif.id} className="flex gap-3 text-xs py-2 border-b border-gray-50 last:border-b-0 last:pb-0 hover:translate-x-0.5 transition-transform duration-200">
                        <span className="h-2 w-2 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                        <div className="flex-1 space-y-0.5">
                          <p className="text-gray-700 leading-relaxed font-medium">{notif.message}</p>
                          <span className="text-[10px] text-gray-400 block">{new Date(notif.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* JOBS TAB LIST */}
      {(activeTab === 'jobs' || activeTab === 'saved') && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 text-left">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">
              {activeTab === 'saved' ? 'Bookmarked Placement Drives' : 'Active Job Listings'}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {activeTab === 'saved' ? 'Browse your saved placement and internship opportunities.' : 'Apply for jobs matching your eligibility cutoff.'}
            </p>
          </div>
          
          <div className="space-y-4">
            {(activeTab === 'saved' ? jobs.filter(j => savedJobs.some(s => s.job_id === j.id)) : jobs).map(job => {
              const isApplied = applications.some(a => a.job_id === job.id);
              const isSaved = savedJobs.some(s => s.job_id === job.id);
              const isEligible = user.student_profile.cgpa >= job.eligibility_cgpa;
              const hasPrimaryResume = resumes.some(r => r.is_primary);
              const primaryResume = resumes.find(r => r.is_primary);
              
              return (
                <div key={job.id} className={`p-6 border rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-200 ${
                  isApplied ? 'border-emerald-200 bg-emerald-50/10' : 'border-gray-200 hover:border-brand-300'
                }`}>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-gray-900 text-base">{job.title}</h4>
                      <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wider ${
                        job.job_type === 'internship' ? 'bg-cyan-50 text-cyan-600 border border-cyan-200' : 'bg-violet-50 text-violet-600 border border-violet-200'
                      }`}>{job.job_type}</span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium">{job?.placement_drive?.company?.name ?? "No Company"}</p>
                    
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                      <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {job.package_lpa} LPA</span>
                      <span className="flex items-center gap-1 font-semibold text-gray-500">Cutoff CGPA: {job.eligibility_cgpa}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    {/* Star bookmark */}
                    <button 
                      onClick={() => toggleSaveJob(job.id)}
                      className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-yellow-500"
                    >
                      {isSaved ? <BookmarkCheck className="h-5 w-5 text-yellow-500 fill-yellow-500" /> : <Bookmark className="h-5 w-5" />}
                    </button>

                    {isApplied ? (
                      <span className="px-4 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200 flex items-center gap-1">
                        <Check className="h-4 w-4" /> Applied
                      </span>
                    ) : !isEligible ? (
                      <span className="px-4 py-2 bg-red-50 text-red-700 text-xs font-bold rounded-lg border border-red-200 flex items-center gap-1">
                        <ShieldAlert className="h-4 w-4" /> Ineligible
                      </span>
                    ) : submittingAppId === job.id ? (
                      <div className="flex items-center gap-2">
                        {hasPrimaryResume ? (
                          <button 
                            onClick={() => handleApply(job.id, primaryResume.id)}
                            className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md shadow-brand-600/10"
                          >
                            Confirm with Primary Resume
                          </button>
                        ) : (
                          <span className="text-xs text-red-500 font-semibold">Upload a primary resume first!</span>
                        )}
                        <button onClick={() => setSubmittingAppId(null)} className="text-xs text-gray-400 hover:underline">Cancel</button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setSubmittingAppId(job.id)}
                        className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md shadow-brand-600/10"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RESUMES TAB */}
      {activeTab === 'resumes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* List of resumes */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Resumes Manager</h3>
              <p className="text-xs text-gray-400 mt-0.5">Manage tailored versions. Mark one primary for placement shortlists.</p>
            </div>
            
            <div className="space-y-3">
              {resumes.map(res => (
                <div key={res.id} className="p-4 border border-gray-200 rounded-xl flex justify-between items-center hover:border-brand-200">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-red-50 text-red-600 border border-red-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-gray-900">{res.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          res.is_primary 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}>
                          {res.is_primary ? 'Primary' : 'Secondary'}
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400 space-y-0.5 mt-1">
                        <span className="block font-medium text-gray-600 truncate max-w-[200px]" title={res.file.name}>
                          File: {res.file.name}
                        </span>
                        <span className="block">
                          Uploaded: {new Date(res.created_at).toLocaleDateString()} • Version {res.version}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <a 
                      href={res.file.path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-brand-600 hover:text-brand-800 font-semibold px-2.5 py-1 border border-brand-100 rounded-lg bg-brand-50/50 hover:bg-brand-50"
                    >
                      View
                    </a>
                    {!res.is_primary && (
                      <button 
                        onClick={() => setPrimaryResume(res.id)}
                        className="text-xs text-brand-600 hover:text-brand-800 font-semibold px-2 py-1"
                      >
                        Set Primary
                      </button>
                    )}
                    <button 
                      onClick={() => deleteResume(res.id)}
                      className="text-red-500 hover:text-red-700 p-1.5"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Upload card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Upload Tailored Resume</h3>
            <form onSubmit={handleResumeUpload} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Resume Title</label>
                <input 
                  type="text" 
                  required
                  value={newResumeTitle}
                  onChange={(e) => setNewResumeTitle(e.target.value)}
                  placeholder="e.g. Amazon Backend Resume, TCS Drive"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-brand-500" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">PDF File</label>
                <input 
                  type="file" 
                  required
                  accept=".pdf"
                  onChange={(e) => setResumeFile(e.target.files ? e.target.files[0] : null)}
                  className="block w-full mt-1 text-xs text-gray-500" 
                />
              </div>
              <button 
                type="submit"
                disabled={!resumeFile || !newResumeTitle}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold shadow-md shadow-brand-600/10 disabled:opacity-50"
              >
                Upload & Scan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CERTIFICATES TAB */}
      {activeTab === 'certificates' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Certificates ({certificates.length})</h3>
              <p className="text-xs text-gray-400 mt-0.5">Upload AWS, GCP, Java or SQL credentials to boost your score.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map(cert => (
                <div key={cert.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50 flex justify-between items-start relative">
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-gray-900 block">{cert.title}</span>
                    <span className="text-xs text-gray-500 block">{cert.issuer}</span>
                    <span className="text-[10px] text-gray-400 block">Issued: {cert.issue_date.split('T')[0]}</span>
                  </div>
                  <button 
                    onClick={async () => {
                      await api.delete(`/students/certificates/${cert.id}`);
                      setCertificates(prev => prev.filter(c => c.id !== cert.id));
                      const readinessData = await api.get('/students/readiness');
                      setReadiness(readinessData);
                    }}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 text-base">Add Technical Certificate</h3>
            <form onSubmit={handleCertUpload} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Certificate Name</label>
                <input 
                  type="text" 
                  required
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  placeholder="AWS Solutions Architect"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Issuer Authority</label>
                <input 
                  type="text" 
                  required
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                  placeholder="Amazon Web Services"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Issue Date</label>
                <input 
                  type="date" 
                  required
                  value={certDate}
                  onChange={(e) => setCertDate(e.target.value)}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Certificate PDF</label>
                <input 
                  type="file" 
                  required
                  accept=".pdf"
                  onChange={(e) => setCertFile(e.target.files ? e.target.files[0] : null)}
                  className="block w-full mt-1 text-xs text-gray-500" 
                />
              </div>
              <button 
                type="submit"
                disabled={!certFile || !certTitle || !certIssuer || !certDate}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold disabled:opacity-50"
              >
                Save Certificate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INTERNSHIP WEEKLY LOGS TAB */}
      {activeTab === 'logs' && (
        !activeInternship ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-gray-200 shadow-sm text-center space-y-4">
            <div className="p-3 bg-brand-50 text-brand-600 rounded-full">
              <Briefcase className="h-8 w-8" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg">No active internship assigned yet</h3>
            <p className="text-sm text-gray-500 max-w-sm">Once the TPO assigns you to an active internship placement, your weekly logbook and submission forms will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            {/* Logs feed */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Internship Weekly Logbook</h3>
                <p className="text-xs text-gray-400 mt-0.5">Submit weekly logsheets. Review ratings, feedback comments, and grades.</p>
              </div>
              
              <div className="space-y-4">
                {logs.map(log => (
                  <div key={log.id} className="p-5 border border-gray-100 rounded-xl bg-gray-50/50 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                      <span className="font-bold text-sm text-gray-900">Week {log.week_number} Logsheet</span>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          log.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                          log.status === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-200' :
                          'bg-yellow-50 text-yellow-600 border border-yellow-200'
                        }`}>{log.status}</span>
                        {log.grade && (
                          <span className="px-2 py-0.5 bg-brand-50 text-brand-600 border border-brand-200 rounded text-[9px] font-extrabold">Grade: {log.grade}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-xs space-y-2 text-gray-700 leading-relaxed">
                      <p><strong className="text-gray-900">Tasks Done:</strong> {log.tasks_done}</p>
                      {log.problems_faced && <p><strong className="text-gray-900">Problems Faced:</strong> {log.problems_faced}</p>}
                      {log.skills_learned && <p><strong className="text-gray-900">Skills Learned:</strong> {log.skills_learned}</p>}
                      <p><strong className="text-gray-900">Hours Worked:</strong> {log.hours_worked} hrs</p>
                    </div>
                    
                    {log.comment && (
                      <div className="p-3 bg-violet-50/50 border border-violet-100 rounded-lg text-xs text-violet-700">
                        <strong>Mentor Feedback:</strong> {log.comment}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Submit form */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 text-base">Submit Weekly Logsheet</h3>
              <form onSubmit={handleLogSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500">Week Number</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    value={newLogWeek}
                    onChange={(e) => setNewLogWeek(Number(e.target.value))}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Tasks Done</label>
                  <textarea 
                    required
                    value={newLogTasks}
                    onChange={(e) => setNewLogTasks(e.target.value)}
                    placeholder="What did you build/learn this week?"
                    rows={3}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Problems Faced</label>
                  <textarea 
                    value={newLogProblems}
                    onChange={(e) => setNewLogProblems(e.target.value)}
                    placeholder="Any blockers or bugs?"
                    rows={2}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Skills Learned</label>
                  <input 
                    type="text" 
                    value={newLogSkills}
                    onChange={(e) => setNewLogSkills(e.target.value)}
                    placeholder="e.g. React hooks, SQL indexing"
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Hours Worked</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    value={newLogHours}
                    onChange={(e) => setNewLogHours(Number(e.target.value))}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold"
                >
                  Submit Logsheet
                </button>
              </form>
            </div>
          </div>
        )
      )}

      {/* CALENDAR TAB */}
      {activeTab === 'calendar' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 text-left">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Interview & Drive Calendar</h3>
            <p className="text-xs text-gray-400 mt-0.5">Keep track of your scheduled interviews, online assessments, and drive deadlines.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interviews Section */}
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <CalendarCheck className="h-5 w-5 text-brand-600" /> Scheduled Interviews
              </h4>
              
              {interviews.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 border border-gray-100 rounded-xl">No interviews currently scheduled.</p>
              ) : (
                <div className="space-y-3">
                  {interviews.map((item: any) => (
                    <div key={item.id} className="p-4 border border-gray-100 rounded-xl hover:border-brand-200 bg-slate-50/50 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-xs text-gray-900 block">{item.round_name}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">Application ID: {item.application_id}</span>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded text-[9px] font-extrabold uppercase">
                          {item.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500 pt-1">
                        <span className="flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" /> {new Date(item.date).toLocaleDateString()} at {item.time}</span>
                      </div>
                      {item.meet_link && (
                        <div className="pt-2">
                          <a 
                            href={item.meet_link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-2.5 py-1 rounded"
                          >
                            <Play className="h-3 w-3 fill-current" /> Join Google Meet
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Drive Deadlines Section */}
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-2 flex items-center gap-1.5">
                <Briefcase className="h-5 w-5 text-violet-600" /> Drive Registration Deadlines
              </h4>
              
              {jobs.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center bg-gray-50 border border-gray-100 rounded-xl">No active drives found.</p>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job: any) => (
                    <div key={job.id} className="p-4 border border-gray-100 rounded-xl hover:border-brand-200 space-y-1">
                      <span className="font-bold text-xs text-gray-900 block">{job?.placement_drive?.title ?? "No Title"}</span>
                      <span className="text-[10px] text-gray-400 block">{job?.placement_drive?.company?.name ?? "No Company"} • {job?.title ?? "Job"}</span>
                      <div className="flex text-[9px] text-red-500 font-semibold gap-1 pt-1.5">
                        <span>Reg Cutoff: {job?.placement_drive?.registration_deadline ? new Date(job.placement_drive.registration_deadline).toLocaleString() : "TBD"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EXPERIENCES FORUM TAB */}
      {activeTab === 'experiences' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Experiences list */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Interview Experiences</h3>
              <p className="text-xs text-gray-400 mt-0.5">Read past interview questions, tips, and guidelines from your peers.</p>
            </div>
            
            <div className="space-y-4">
              {experiences.map(exp => (
                <div key={exp.id} className="p-5 border border-gray-100 rounded-xl bg-gray-50/50 space-y-3">
                  <div className="flex justify-between items-start pb-2 border-b border-gray-100">
                    <div>
                      <span className="font-bold text-sm text-gray-900">{exp.role}</span>
                      <span className="text-xs text-gray-500 block mt-0.5">{exp?.company?.name ?? "No Company"}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[9px] font-extrabold uppercase">
                      <span className={`px-2 py-0.5 rounded-full ${
                        exp.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                        exp.difficulty === 'Hard' ? 'bg-red-50 text-red-600 border border-red-200' :
                        'bg-yellow-50 text-yellow-600 border border-yellow-200'
                      }`}>{exp.difficulty}</span>
                      <span className={`px-2 py-0.5 rounded ${
                        exp.result === 'Selected' ? 'bg-emerald-600 text-white font-bold' : 'bg-red-500 text-white font-bold'
                      }`}>{exp.result}</span>
                    </div>
                  </div>
                  
                  <div className="text-xs space-y-2 text-gray-700 leading-relaxed">
                    <p><strong className="text-gray-900 block mb-1">Questions Asked:</strong> <span className="whitespace-pre-line">{exp.questions}</span></p>
                    {exp.tips && <p><strong className="text-gray-900 block mb-1">Tips & Suggestions:</strong> <span className="whitespace-pre-line">{exp.tips}</span></p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 font-sans">
            <h3 className="font-bold text-gray-900 text-base">Share Your Interview Notes</h3>
            <form onSubmit={handleExpSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Role Title</label>
                <input 
                  type="text" 
                  required
                  value={newExpRole}
                  onChange={(e) => setNewExpRole(e.target.value)}
                  placeholder="e.g. SDE Intern, Backend Specialist"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-gray-500">Difficulty</label>
                  <select 
                    value={newExpDifficulty}
                    onChange={(e) => setNewExpDifficulty(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Result</label>
                  <select 
                    value={newExpResult}
                    onChange={(e) => setNewExpResult(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  >
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Questions Asked</label>
                <textarea 
                  required
                  value={newExpQuestions}
                  onChange={(e) => setNewExpQuestions(e.target.value)}
                  placeholder="1. Swap two numbers without third variable..."
                  rows={4}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500">Tips & Suggestions</label>
                <textarea 
                  value={newExpTips}
                  onChange={(e) => setNewExpTips(e.target.value)}
                  placeholder="Focus on database triggers and index mechanics."
                  rows={2}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold"
              >
                Post Experience
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MY PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Main Profile Info Card */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">My Student Profile</h3>
              <p className="text-xs text-gray-400 mt-0.5">View and update your personal academic profile details.</p>
            </div>

            {profileSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg">
                {profileSuccess}
              </div>
            )}
            
            {profileError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                {profileError}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              {/* Profile Photo Upload */}
              <div className="flex items-center space-x-6 pb-4 border-b border-gray-100">
                <div className="shrink-0 relative">
                  {profilePhoto ? (
                    <img 
                      src={profilePhoto.startsWith("http") ? profilePhoto : `${import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace("/api", "") : "http://localhost:8000"}${profilePhoto}`} 
                      alt="Profile Avatar" 
                      className="h-20 w-20 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 font-extrabold text-2xl">
                      {profileName ? profileName[0].toUpperCase() : 'S'}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700">Profile Photo</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleProfilePhotoChange}
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
                  />
                  <p className="text-[10px] text-gray-400">Supports PNG, JPG, or GIF up to 5MB.</p>
                </div>
              </div>

              {/* Grid of details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-brand-500" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-400">Email Address (Read-only)</label>
                  <input 
                    type="email" 
                    disabled
                    value={studentProfile?.user?.email || ''}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-100 py-2 px-3 text-xs text-gray-400 cursor-not-allowed outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Roll Number</label>
                  <input 
                    type="text" 
                    disabled
                    value={profileRollNumber}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-100 py-2 px-3 text-xs text-gray-400 cursor-not-allowed outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Branch</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Computer Engineering"
                    value={profileBranch}
                    onChange={(e) => setProfileBranch(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-brand-500" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-400">Department (Read-only)</label>
                  <input 
                    type="text" 
                    disabled
                    value={studentProfile?.department?.name || 'Computer Science & Engineering'}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-100 py-2 px-3 text-xs text-gray-400 cursor-not-allowed outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Year of Study</label>
                  <select 
                    value={profileYear}
                    onChange={(e) => setProfileYear(parseInt(e.target.value))}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-brand-500" 
                  >
                    <option value={1}>First Year</option>
                    <option value={2}>Second Year</option>
                    <option value={3}>Third Year</option>
                    <option value={4}>Fourth Year</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Section</label>
                  <input 
                    type="text" 
                    placeholder="e.g. A, B, C"
                    value={profileSection}
                    onChange={(e) => setProfileSection(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Cumulative GPA (CGPA)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={profileCgpa}
                    onChange={(e) => setProfileCgpa(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Phone Number</label>
                  <input 
                    type="tel" 
                    required
                    placeholder="e.g. +919876543210"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Date of Birth (Optional)</label>
                  <input 
                    type="date" 
                    value={profileDob}
                    onChange={(e) => setProfileDob(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Gender (Optional)</label>
                  <select 
                    value={profileGender}
                    onChange={(e) => setProfileGender(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Skills (Comma-separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. React, Python, SQL"
                    value={profileSkills}
                    onChange={(e) => setProfileSkills(e.target.value)}
                    className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">Address (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. 123 Main St, New Delhi"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">Bio / About Me</label>
                <textarea 
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Tell recruiters about yourself, your career interests, or accomplishments."
                  rows={4}
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>

              <button 
                type="submit"
                disabled={savingProfile}
                className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-2.5 rounded-lg text-xs transition duration-200 flex items-center justify-center gap-1.5"
              >
                {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 flex flex-col justify-start h-fit">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Change Password</h3>
              <p className="text-xs text-gray-400 mt-0.5">Secure your placement account credentials.</p>
            </div>

            {passwordSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg">
                {passwordSuccess}
              </div>
            )}
            
            {passwordError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                {passwordError}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500">Current Password</label>
                <input 
                  type="password" 
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>
              
              <div>
                <label className="text-xs font-semibold text-gray-500">New Password</label>
                <input 
                  type="password" 
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 upper, 1 lower, 1 digit"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">Confirm New Password</label>
                <input 
                  type="password" 
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full mt-1 rounded-lg border border-gray-200 bg-gray-50 py-2 px-3 text-xs text-gray-900 focus:outline-none" 
                />
              </div>

              <button 
                type="submit"
                disabled={changingPassword}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-lg text-xs transition duration-200 flex items-center justify-center gap-1.5"
              >
                {changingPassword ? 'Updating Password...' : 'Update Account Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;

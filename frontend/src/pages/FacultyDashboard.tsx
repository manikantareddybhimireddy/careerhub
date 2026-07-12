import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Users, CheckSquare, Award, Clock, Star, MessageSquare,
  Check, X, FileText, ChevronRight, BookmarkCheck, RefreshCw, AlertCircle
} from 'lucide-react';

const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');

  useEffect(() => {
    const path = location.pathname;
    if (path.endsWith('/faculty') || path.endsWith('/faculty/') || path.includes('/faculty/students')) {
      setActiveTab('overview');
    } else if (path.includes('/faculty/reviews')) {
      setActiveTab('reviews');
    }
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    const tabPaths: Record<string, string> = {
      overview: '/dashboard/faculty/students',
      reviews: '/dashboard/faculty/reviews',
    };
    navigate(tabPaths[tab]);
  };
  
  // States
  const [internships, setInternships] = useState<any[]>([]);
  const [pendingLogs, setPendingLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Review states
  const [reviewingLogId, setReviewingLogId] = useState<number | null>(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewGrade, setReviewGrade] = useState('A+');

  // Feedback states
  const [evalInternshipId, setEvalInternshipId] = useState<number | null>(null);
  const [evalType, setEvalType] = useState('Mid-term');
  const [evalRating, setEvalRating] = useState(5);
  const [evalComment, setEvalComment] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const internsList = await api.get('/internships/');
        setInternships(internsList);

        const allPendingLogs: any[] = [];
        for (const intern of internsList) {
          try {
            const logsList = await api.get(`/internships/${intern.id}/logs`);
            const pending = logsList.filter((l: any) => l.status === 'Pending');
            allPendingLogs.push(...pending);
          } catch (e) {
            console.error(`Failed to fetch logs for internship ${intern.id}`, e);
          }
        }
        setPendingLogs(allPendingLogs);
      } catch (err) {
        console.error('Failed to load faculty metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
      </div>
    );
  }

  const handleReviewLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingLogId) return;
    try {
      await api.put(`/internships/logs/${reviewingLogId}/review`, {
        status: reviewStatus,
        comment: reviewComment,
        grade: reviewGrade
      });
      alert('Weekly log reviewed and student notified!');
      setPendingLogs(prev => prev.filter(l => l.id !== reviewingLogId));
      setReviewingLogId(null);
      setReviewComment('');
    } catch (err) {
      alert('Failed to submit review');
    }
  };

  const handleEvaluationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalInternshipId) return;
    try {
      await api.post(`/internships/${evalInternshipId}/feedback`, {
        internship_id: evalInternshipId,
        review_type: evalType,
        rating: evalRating,
        comments: evalComment
      });
      alert('Evaluation rubric submitted successfully!');
      setEvalInternshipId(null);
      setEvalComment('');
    } catch (err) {
      alert('Failed to submit evaluation');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Head and tab select */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Faculty Mentorship Portal</h1>
          <p className="text-sm text-gray-500">Track assigned student internships, weekly logsheets, and submit evaluation rubrics.</p>
        </div>
        <div className="flex space-x-1 p-1 bg-gray-200/60 rounded-xl">
          {(['overview', 'reviews'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition-all duration-200 ${
                activeTab === tab 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab === 'reviews' ? 'Pending Reviews' : 'Assigned Students'}
            </button>
          ))}
        </div>
      </div>

      {/* ASSIGNED STUDENTS TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          {/* Interns list */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Assigned Student Internships ({internships.length})</h3>
              <p className="text-xs text-gray-400 mt-0.5">List of students you are mentoring during their active internship program.</p>
            </div>
            
            <div className="divide-y divide-gray-100">
              {internships.map(intern => (
                <div key={intern.id} className="py-4 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-sm text-gray-900 block">Rohan Verma (CSE-2023-042)</span>
                    <span className="text-gray-500 mt-1 block">TechCorp Technologies • Active</span>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => setEvalInternshipId(intern.id)}
                      className="text-xs text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-3 py-1.5 rounded-lg flex items-center gap-1"
                    >
                      <Award className="h-4 w-4" /> Evaluate Rubrics
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Evaluate rubrics panel */}
          {evalInternshipId && (
            <div className="bg-white p-6 rounded-2xl border border-brand-500 shadow-sm space-y-4 h-fit">
              <h3 className="font-bold text-gray-900 text-base">Submit Evaluation Rubric</h3>
              <form onSubmit={handleEvaluationSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500">Evaluation Type</label>
                  <select 
                    value={evalType} 
                    onChange={e => setEvalType(e.target.value)} 
                    className="block w-full mt-1 border rounded p-2 text-xs"
                  >
                    <option value="Mid-term">Mid-term Evaluation</option>
                    <option value="Final">Final Grade Rubric</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block">Rating Rating Score (1-5 Stars)</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button 
                        key={star} 
                        type="button" 
                        onClick={() => setEvalRating(star)}
                        className={`p-1.5 rounded hover:bg-gray-100 ${star <= evalRating ? 'text-yellow-500' : 'text-gray-300'}`}
                      >
                        <Star className="h-5 w-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Comments & Rubrics Feedback</label>
                  <textarea 
                    required 
                    value={evalComment} 
                    onChange={e => setEvalComment(e.target.value)}
                    placeholder="Describe student performance, punctuality, and technical output..." 
                    rows={4} 
                    className="block w-full mt-1 border rounded p-2 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded text-xs">Submit</button>
                  <button type="button" onClick={() => setEvalInternshipId(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded text-xs">Cancel</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* PENDING REVIEWS TAB */}
      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Pending Logsheet reviews ({pendingLogs.length})</h3>
              <p className="text-xs text-gray-400 mt-0.5">Students weekly reports waiting for review validation.</p>
            </div>
            
            {pendingLogs.length === 0 ? (
              <div className="text-xs text-gray-400 py-6 text-center bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center gap-1.5">
                <BookmarkCheck className="h-5 w-5 text-emerald-600" />
                All student logs reviewed and verified!
              </div>
            ) : (
              <div className="space-y-4">
                {pendingLogs.map(log => (
                  <div key={log.id} className="p-5 border border-gray-200 rounded-xl space-y-3 bg-gray-50/50">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                      <span className="font-bold text-xs text-gray-900">Student: Rohan Verma • Week {log.week_number} Logsheet</span>
                      <button 
                        onClick={() => setReviewingLogId(log.id)}
                        className="text-xs text-brand-600 font-bold border border-brand-200 hover:bg-brand-50 px-3 py-1 rounded"
                      >
                        Review Log
                      </button>
                    </div>
                    <div className="text-xs space-y-2 text-gray-700">
                      <p><strong>Tasks Done:</strong> {log.tasks_done}</p>
                      {log.problems_faced && <p><strong>Problems Faced:</strong> {log.problems_faced}</p>}
                      <p><strong>Hours Worked:</strong> {log.hours_worked} hrs</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Log Review panel */}
          {reviewingLogId && (
            <div className="bg-white p-6 rounded-2xl border border-brand-500 shadow-sm space-y-4 h-fit">
              <h3 className="font-bold text-gray-900 text-base">Review & Grade Logsheet</h3>
              <form onSubmit={handleReviewLog} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500">Status Verification</label>
                  <select 
                    value={reviewStatus} 
                    onChange={e => setReviewStatus(e.target.value)} 
                    className="block w-full mt-1 border rounded p-2 text-xs"
                  >
                    <option value="Approved">Approve Logsheet</option>
                    <option value="Rejected">Reject Logsheet</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Week Grade Letter</label>
                  <select 
                    value={reviewGrade} 
                    onChange={e => setReviewGrade(e.target.value)} 
                    className="block w-full mt-1 border rounded p-2 text-xs"
                  >
                    <option value="A+">A+ (Outstanding)</option>
                    <option value="A">A (Very Good)</option>
                    <option value="B">B (Satisfactory)</option>
                    <option value="C">C (Pass)</option>
                    <option value="F">F (Fail)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">Mentor Comments</label>
                  <textarea 
                    required 
                    value={reviewComment} 
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Enter review comments for student..." 
                    rows={3} 
                    className="block w-full mt-1 border rounded p-2 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded text-xs">Verify</button>
                  <button type="button" onClick={() => setReviewingLogId(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 rounded text-xs">Cancel</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FacultyDashboard;

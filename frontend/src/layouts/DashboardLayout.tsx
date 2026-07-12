import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  LayoutDashboard, Briefcase, Calendar, FileText, CheckSquare, 
  Bell, LogOut, Menu, X, Award, ShieldAlert, Star, UserCheck, 
  MessageSquare, Users, BookOpen, AlertCircle
} from 'lucide-react';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<any>;
}

const DashboardLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Fetch notifications
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications/');
        setNotifications(res);
        setUnreadCount(res.filter((n: any) => !n.is_read).length);
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000); // refresh every 10s
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  const role = user.role;

  // Define sidebar links based on role
  const getSidebarItems = (): SidebarItem[] => {
    switch (role) {
      case 'student':
        return [
          { name: 'Dashboard', path: '/dashboard/student', icon: LayoutDashboard },
          { name: 'My Profile', path: '/dashboard/student/profile', icon: UserCheck },
          { name: 'Placement Drives', path: '/dashboard/student/drives', icon: Briefcase },
          { name: 'Saved Jobs', path: '/dashboard/student/saved', icon: Star },
          { name: 'Resume Manager', path: '/dashboard/student/resumes', icon: FileText },
          { name: 'Certificates', path: '/dashboard/student/certificates', icon: Award },
          { name: 'Internship logs', path: '/dashboard/student/internship', icon: CheckSquare },
          { name: 'Interview Calendar', path: '/dashboard/student/calendar', icon: Calendar },
          { name: 'Experiences Forum', path: '/dashboard/student/experiences', icon: MessageSquare },
        ];
      case 'recruiter':
        return [
          { name: 'Dashboard', path: '/dashboard/recruiter', icon: LayoutDashboard },
          { name: 'Jobs & Drives', path: '/dashboard/recruiter/jobs', icon: Briefcase },
          { name: 'Applicants Pipeline', path: '/dashboard/recruiter/pipeline', icon: Users },
          { name: 'Interviews Calendar', path: '/dashboard/recruiter/calendar', icon: Calendar },
        ];
      case 'tpo':
      case 'admin':
        return [
          { name: 'TPO Dashboard', path: '/dashboard/tpo', icon: LayoutDashboard },
          { name: 'Verify Recruiters', path: '/dashboard/tpo/companies', icon: UserCheck },
          { name: 'Verify Students', path: '/dashboard/tpo/students', icon: Users },
          { name: 'Placement Drives', path: '/dashboard/tpo/drives', icon: Briefcase },
          { name: 'FAQ Manager', path: '/dashboard/tpo/faqs', icon: BookOpen },
          { name: 'Audit Logs', path: '/dashboard/tpo/audit', icon: ShieldAlert },
        ];
      case 'faculty_mentor':
        return [
          { name: 'Faculty Dashboard', path: '/dashboard/faculty', icon: LayoutDashboard },
          { name: 'Assigned Students', path: '/dashboard/faculty/students', icon: Users },
          { name: 'Internship Reviews', path: '/dashboard/faculty/reviews', icon: CheckSquare },
        ];
      default:
        return [];
    }
  };

  const menuItems = getSidebarItems();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleLabel = () => {
    switch (role) {
      case 'student': return 'Student';
      case 'recruiter': return 'Recruiter';
      case 'tpo': return 'TPO Officer';
      case 'admin': return 'Administrator';
      case 'faculty_mentor': return 'Faculty Mentor';
      default: return 'User';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-slate-900 text-white">
        <div className="flex h-16 items-center px-6 border-b border-slate-800">
          <Link to="/" className="text-xl font-bold tracking-tight bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
            CareerHub
          </Link>
          <span className="ml-2 text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">v1.0</span>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </div>
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors duration-200"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setMobileMenuOpen(false)}></div>
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-slate-900 text-white pt-5 pb-4">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button onClick={() => setMobileMenuOpen(false)} className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="flex flex-shrink-0 items-center px-6">
              <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">CareerHub</span>
            </div>
            <div className="mt-5 h-0 flex-1 overflow-y-auto px-4 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-brand-600 text-white shadow-lg' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
            <div className="p-4 border-t border-slate-800">
              <button 
                onClick={handleLogout}
                className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-400 hover:bg-slate-800 hover:text-white rounded-lg"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Top Bar */}
        <header className="flex h-16 items-center justify-between px-6 bg-white border-b border-gray-200 z-10">
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="hidden md:flex items-center space-x-1">
            <span className="text-sm font-medium text-gray-500">Workspace /</span>
            <span className="text-sm font-semibold text-gray-900">{getRoleLabel()} Panel</span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200"
              >
                <Bell className="h-6 w-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Drawer */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 py-2 z-50 max-h-[400px] overflow-y-auto">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                    <span className="font-semibold text-sm text-gray-900">Notifications</span>
                    <button 
                      onClick={markAllRead}
                      className="text-xs text-brand-600 hover:text-brand-800 font-medium"
                    >
                      Mark all as read
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-gray-400">
                        <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div key={notif.id} className={`px-4 py-3 text-xs transition-colors duration-200 ${notif.is_read ? 'bg-white' : 'bg-brand-50/50'}`}>
                          <div className="flex justify-between items-start mb-0.5">
                            <span className={`font-semibold ${notif.is_read ? 'text-gray-700' : 'text-gray-900'}`}>{notif.title}</span>
                            <span className="text-[10px] text-gray-400">{new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <p className="text-gray-600 leading-relaxed">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-semibold text-gray-900 leading-none">{user.name}</span>
                <span className="text-xs text-gray-400 mt-1">{user.email}</span>
              </div>
              <div className="h-9 w-9 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-brand-600/10">
                {user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Router Views */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

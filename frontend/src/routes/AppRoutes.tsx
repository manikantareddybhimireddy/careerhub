import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import Pages
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import StudentDashboard from '../pages/StudentDashboard';
import RecruiterDashboard from '../pages/RecruiterDashboard';
import TPODashboard from '../pages/TPODashboard';
import FacultyDashboard from '../pages/FacultyDashboard';

// Sidebar Layout Wrapper
import DashboardLayout from '../layouts/DashboardLayout';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard based on role
    return <Navigate to={`/dashboard/${user.role === 'faculty_mentor' ? 'faculty' : user.role}`} replace />;
  }

  return children;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Dashboards wrapped with layouts */}
      <Route
        path="/dashboard/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="profile" element={<StudentDashboard />} />
        <Route path="drives" element={<StudentDashboard />} />
        <Route path="saved" element={<StudentDashboard />} />
        <Route path="resumes" element={<StudentDashboard />} />
        <Route path="certificates" element={<StudentDashboard />} />
        <Route path="internship" element={<StudentDashboard />} />
        <Route path="calendar" element={<StudentDashboard />} />
        <Route path="experiences" element={<StudentDashboard />} />
      </Route>
      
      <Route
        path="/dashboard/recruiter"
        element={
          <ProtectedRoute allowedRoles={['recruiter']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RecruiterDashboard />} />
        <Route path="jobs" element={<RecruiterDashboard />} />
        <Route path="pipeline" element={<RecruiterDashboard />} />
        <Route path="calendar" element={<RecruiterDashboard />} />
      </Route>
      
      <Route
        path="/dashboard/tpo"
        element={
          <ProtectedRoute allowedRoles={['tpo', 'admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TPODashboard />} />
        <Route path="companies" element={<TPODashboard />} />
        <Route path="students" element={<TPODashboard />} />
        <Route path="drives" element={<TPODashboard />} />
        <Route path="faqs" element={<TPODashboard />} />
        <Route path="audit" element={<TPODashboard />} />
      </Route>
      
      <Route
        path="/dashboard/faculty"
        element={
          <ProtectedRoute allowedRoles={['faculty_mentor']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<FacultyDashboard />} />
        <Route path="students" element={<FacultyDashboard />} />
        <Route path="reviews" element={<FacultyDashboard />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;

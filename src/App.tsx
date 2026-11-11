import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import PreTest from './pages/PreTest';
import PreTestResult from './pages/PreTestResult';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Assessment from './pages/Assessment';
import Challenge from './pages/Challenge';
import Education from './pages/Education';
import WeeklyReport from './pages/WeeklyReport';
import Profile from './pages/Profile';
import NotificationPage from './pages/NotificationPage';
import { getCurrentRole, type UserRole } from './services/auth';

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: UserRole }) {
  const location = useLocation();
  const currentRole = getCurrentRole();
  if (!currentRole) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && currentRole !== role) return <Navigate to={currentRole === 'admin' ? '/admin-dashboard' : '/dashboard'} replace />;
  return <>{children}</>;
}

function UserRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute role="user">{children}</ProtectedRoute>;
}
function AdminRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute role="admin">{children}</ProtectedRoute>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pre-test" element={<UserRoute><PreTest /></UserRoute>} />
        <Route path="/pre-test-result" element={<UserRoute><PreTestResult /></UserRoute>} />
        <Route path="/dashboard" element={<UserRoute><Dashboard /></UserRoute>} />
        <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin-education" element={<AdminRoute><Education /></AdminRoute>} />
        <Route path="/admin-challenge" element={<AdminRoute><Challenge /></AdminRoute>} />
        <Route path="/assessment" element={<UserRoute><Assessment /></UserRoute>} />
        <Route path="/challenge" element={<UserRoute><Challenge /></UserRoute>} />
        <Route path="/education" element={<UserRoute><Education /></UserRoute>} />
        <Route path="/weekly-report" element={<UserRoute><WeeklyReport /></UserRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/notifications" element={<UserRoute><NotificationPage /></UserRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

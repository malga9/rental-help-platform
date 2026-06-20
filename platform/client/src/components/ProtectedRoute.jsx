import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="text-brand-500">加载中...</div></div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return children;
}

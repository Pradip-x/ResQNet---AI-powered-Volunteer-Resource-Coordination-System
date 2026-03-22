import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Skeleton from './ui/Skeleton';

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="space-y-4 w-64">
          <Skeleton className="h-8" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4 w-3/4" />
          <p className="text-dark-500 text-xs text-center mt-4">Connecting...</p>
        </div>
      </div>
    );
  }

  // Not logged in → send to login
  if (!user) return <Navigate to="/login" replace />;

  // User is logged in but profile hasn't loaded from Firestore yet
  // Instead of redirect-looping, just render the dashboard with whatever we have
  if (!userProfile) {
    return children;
  }

  // Role mismatch → redirect to the correct dashboard
  if (requiredRole && userProfile.role !== requiredRole) {
    const redirect = userProfile.role === 'admin' ? '/admin' : '/volunteer';
    return <Navigate to={redirect} replace />;
  }

  return children;
}

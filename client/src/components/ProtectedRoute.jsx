import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import Spinner from './Spinner';

export default function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0a1a]">
        <Spinner className="h-6 w-6 text-violet-400" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

function RoleCheck({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && !allowedRoles.includes(user.role)) {
      router.push('/');
    }
  }, [loading, user, allowedRoles, router]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="spinner text-brand-600" />
      </div>
    );
  }

  return children;
}

export default function RoleGuard({ allowedRoles, children }) {
  return (
    <ProtectedRoute>
      <RoleCheck allowedRoles={allowedRoles}>{children}</RoleCheck>
    </ProtectedRoute>
  );
}

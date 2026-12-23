import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/useAuth';

export function StaffRoute({ children }: { children: ReactNode }) {
  const { user, loading, isStaff } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center text-gray-500">
        Checking your login…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-5xl">🔐</p>
        <h2 className="mt-4 text-2xl font-semibold text-gray-800">
          Please log in
        </h2>
        <p className="mt-2 text-gray-600">
          Use <b>Continue with Google</b> at the top right.
        </p>
      </main>
    );
  }

  if (!isStaff) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-5xl">👔</p>
        <h2 className="mt-4 text-2xl font-semibold text-gray-800">
          Staff only
        </h2>
        <p className="mt-2 text-gray-600">
          This page is for shop staff.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-rose-600 px-5 py-2 font-medium text-white hover:bg-rose-700"
        >
          Back to New Arrivals
        </Link>
      </main>
    );
  }

  return <>{children}</>;
}

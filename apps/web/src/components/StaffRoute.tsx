import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { Message } from './Message';

export function StaffRoute({ children }: { children: ReactNode }) {
  const { user, loading, isStaff } = useAuth();

  if (loading) {
    return (
      <main className="px-4 py-20 text-center text-lg text-muted">
        Checking your login…
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <Message title="Please sign in">
          Use the Google button at the top right, then you can add dresses.
        </Message>
      </main>
    );
  }

  if (!isStaff) {
    return (
      <main>
        <Message
          title="This page is for shop staff"
          action={
            <Link to="/" className="btn btn-primary">
              See new arrivals
            </Link>
          }
        />
      </main>
    );
  }

  return <>{children}</>;
}

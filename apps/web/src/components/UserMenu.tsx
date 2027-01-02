import { GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { AccountMenu } from './AccountMenu';
import { Icon } from './Icon';

export function UserMenu() {
  const { user, loading, isStaff, loginWithGoogle, logout } = useAuth();
  const [error, setError] = useState<string | null>(null);

  // Checking a saved login...
  if (loading) {
    return <div className="h-10 w-28 animate-pulse rounded-full bg-line" />;
  }

  // Not logged in → show the Google button
  if (!user) {
    return (
      <div className="relative flex min-h-10 shrink-0 items-center">
        <GoogleLogin
          onSuccess={async (response) => {
            if (!response.credential) {
              setError('Google did not return a login token');
              return;
            }
            try {
              setError(null);
              await loginWithGoogle(response.credential);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Login failed');
            }
          }}
          onError={() => setError('Google login was cancelled or failed')}
          size="large"
          text="signin"
        />
        {error ? (
          <p
            role="alert"
            className="absolute right-0 top-full mt-2 w-60 rounded-md bg-rose-dark p-3 text-sm text-white shadow-lg"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  // Logged in → staff button and the account menu
  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
      {isStaff ? (
        <Link
          to="/staff/new"
          aria-label="Add dress"
          className="group flex h-12 items-center gap-2.5 rounded-full bg-plum p-1.5 font-bold text-white shadow-lg shadow-plum/25 transition hover:-translate-y-0.5 hover:bg-rose sm:pr-5"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-zari text-plum transition-transform duration-300 group-hover:rotate-90">
            <Icon name="plus" />
          </span>
          <span className="hidden sm:inline">Add dress</span>
        </Link>
      ) : null}

      <AccountMenu user={user} onLogout={logout} />
    </div>
  );
}

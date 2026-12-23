import { GoogleLogin } from '@react-oauth/google';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/useAuth';

export function UserMenu() {
  const { user, loading, isStaff, loginWithGoogle, logout } = useAuth();
  const [error, setError] = useState<string | null>(null);

  // Checking a saved login...
  if (loading) {
    return <div className="h-9 w-36 animate-pulse rounded-full bg-gray-200" />;
  }

  // Not logged in → show the Google button
  if (!user) {
    return (
      <div className="flex flex-col items-end gap-1">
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
          shape="pill"
          size="medium"
          text="continue_with"
        />
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    );
  }

  // Logged in → staff link, photo, name, role, Log out
  const displayName = user.name ?? user.email;

  return (
    <div className="flex items-center gap-3">
      {isStaff ? (
        <Link
          to="/staff/new"
          className="rounded-full bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
        >
          ➕ Add dress
        </Link>
      ) : null}

      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="h-9 w-9 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 font-semibold text-rose-700">
          {displayName.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium text-gray-800">{displayName}</p>
        {user.role !== 'CUSTOMER' ? (
          <p className="text-xs text-rose-600">
            {user.role === 'OWNER' ? '👑 Owner' : '👔 Staff'}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={logout}
        className="rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
      >
        Log out
      </button>
    </div>
  );
}

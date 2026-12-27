import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';

export interface AuthBarProps {
  user: User | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  authError: string | null;
  onSignIn: () => void | Promise<void>;
  onSignOut: () => void | Promise<void>;
}

function GoogleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthBar({
  user,
  loading,
  isFirebaseConfigured,
  authError,
  onSignIn,
  onSignOut,
}: AuthBarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [user?.photoURL]);

  const initials = (user?.displayName || user?.email || 'CA')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col items-end gap-1.5 font-mono">
      <div className="flex items-center gap-2">
        {loading ? (
          <div className="flex items-center gap-2 border-2 border-amber-400/70 bg-zinc-950 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 shadow-[3px_3px_0_0_rgba(0,0,0,0.85)]">
            <span className="inline-block h-2 w-2 animate-pulse bg-amber-400" />
            <span>Loading...</span>
          </div>
        ) : user ? (
          <div className="flex items-center gap-2 border-2 border-zinc-200 bg-zinc-950 px-2 py-1 text-zinc-100 shadow-[3px_3px_0_0_rgba(0,0,0,0.9)]">
            {user.photoURL && !imgError ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Player avatar'}
                onError={() => setImgError(true)}
                className="h-7 w-7 border-2 border-amber-400 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center border-2 border-amber-400 bg-amber-500/20 text-[11px] font-bold text-amber-300">
                {initials}
              </div>
            )}

            <span className="max-w-[140px] truncate px-1 text-xs font-bold tracking-tight text-zinc-100 sm:max-w-[180px]">
              {user.displayName || 'Cloud Architect'}
            </span>

            <button
              type="button"
              onClick={onSignOut}
              className="cursor-pointer border-2 border-rose-400 bg-rose-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white transition-transform hover:bg-rose-500 active:translate-x-[2px] active:translate-y-[2px]"
            >
              Sign out
            </button>
          </div>
        ) : isFirebaseConfigured ? (
          <button
            type="button"
            onClick={onSignIn}
            className="flex cursor-pointer items-center gap-2 border-2 border-zinc-950 bg-white px-3.5 py-2 text-xs font-bold tracking-tight text-zinc-950 shadow-[3px_3px_0_0_#facc15] transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0_0_#facc15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <GoogleIcon />
            <span>Sign in with Google</span>
          </button>
        ) : (
          <div
            title="Firebase is not configured. Your progress is saved in this browser."
            className="flex items-center gap-1.5 border-2 border-cyan-400/80 bg-zinc-950 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 shadow-[3px_3px_0_0_rgba(0,0,0,0.85)]"
          >
            <span className="inline-block h-2 w-2 bg-cyan-400" />
            <span>Local Mode</span>
          </div>
        )}
      </div>

      {authError && (
        <div
          role="alert"
          className="max-w-xs border-2 border-rose-400 bg-rose-950/95 px-2.5 py-1 text-right text-[11px] font-semibold leading-snug text-rose-100 shadow-[2px_2px_0_0_rgba(0,0,0,0.85)]"
        >
          {authError}
        </div>
      )}
    </div>
  );
}

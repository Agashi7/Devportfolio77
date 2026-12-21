import { useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  Moon,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import type { ThemeMode } from '../utils/storage';

interface AdminLoginPageProps {
  brandName: string;
  fullName: string;
  theme: ThemeMode;
  authLoading: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  onThemeChange: (theme: ThemeMode) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onEnterPortal: () => void;
  onBackToSite: () => void;
}

export function AdminLoginPage({
  brandName,
  fullName,
  theme,
  authLoading,
  user,
  isAuthorizedAdmin,
  onThemeChange,
  onSignIn,
  onSignOut,
  onEnterPortal,
  onBackToSite,
}: AdminLoginPageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  const initials = brandName
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleGoogleLogin = async () => {
    setError('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        setError('Sign-in was cancelled before finishing.');
      } else if (msg.includes('popup-blocked')) {
        setError('Your browser blocked the sign-in popup. Allow popups and try again.');
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOutClick = async () => {
    setError('');
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Minimal Top Bar */}
      <header className="h-16 px-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-sm flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {brandName}</span>
        </button>

        <button
          type="button"
          onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-slate-600" />
              <span>Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Centered Dedicated Admin Login Card */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-7 sm:p-8 space-y-6">
          {/* Brand Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                {initials || 'AA'}
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {brandName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Portfolio Admin Access
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
              {authLoading ? (
                <div className="py-6 flex flex-col items-center gap-3 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8] dark:text-blue-400" />
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Checking administrator session…
                  </p>
                </div>
              ) : user && !isAuthorizedAdmin ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 text-red-600 dark:text-red-400">
                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                        Access Restricted
                      </h1>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        You are signed in as{' '}
                        <span className="font-medium text-slate-900 dark:text-white">
                          {user.email}
                        </span>
                        , which does not have administrator permission for this portfolio.
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-3 leading-relaxed">
                    Sign out and switch to the authorized administrator account (
                    <span className="font-mono text-slate-700 dark:text-slate-200">
                      {PRIMARY_ADMIN_EMAIL}
                    </span>
                    ).
                  </p>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleSignOutClick}
                      disabled={signingOut}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                    >
                      {signingOut ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogOut className="w-4 h-4" />
                      )}
                      Sign Out &amp; Switch Account
                    </button>
                    <button
                      type="button"
                      onClick={onBackToSite}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl transition-colors cursor-pointer"
                    >
                      Return to Public Website
                    </button>
                  </div>
                </div>
              ) : user && isAuthorizedAdmin ? (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                      Welcome back, {fullName}
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Signed in as{' '}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {user.email}
                      </span>
                      .
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={onEnterPortal}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
                    >
                      Open Admin Portal
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOutClick}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Protected Workspace</span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                      Admin Portal Sign In
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      Sign in with your verified Google account to edit portfolio content, update skills and services, and review client inquiries across devices.
                    </p>
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-xl px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={signingIn}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                  >
                    {signingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Google Sign-In…</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4 shrink-0"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            fill="#FFFFFF"
                            d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.18c1.86-1.71 2.93-4.24 2.93-7.24 0-.41-.04-.82-.11-1.21h-.12Z"
                          />
                          <path
                            fill="#E2E8F0"
                            d="M12.17 21c2.66 0 4.89-.88 6.52-2.39l-3.18-2.48c-.88.59-2.01.94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.36v2.55A9.83 9.83 0 0 0 12.17 21Z"
                          />
                          <path
                            fill="#CBD5E1"
                            d="M6.65 13.01a5.88 5.88 0 0 1 0-3.77V6.69H3.36a9.83 9.83 0 0 0 0 8.87l3.29-2.55Z"
                          />
                          <path
                            fill="#FFFFFF"
                            d="M12.17 6.93c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.05 3.98 14.82 3 12.17 3a9.83 9.83 0 0 0-8.81 5.44l3.29 2.55c.78-2.33 2.95-4.06 5.52-4.06Z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-relaxed">
                    Restricted to authorized administrator{' '}
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {PRIMARY_ADMIN_EMAIL}
                    </span>
                    . Public visitors do not need an account to browse or send project briefs.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

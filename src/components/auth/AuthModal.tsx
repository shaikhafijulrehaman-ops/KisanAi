import React, { useState } from 'react';
import { X, Lock, Mail, User, AlertTriangle, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAfterLogout?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAfterLogout }) => {
  const { user, supabaseReady, supabaseStatusReason, signUp, signIn, signOut, sendPasswordReset } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    let res: { ok: boolean; message: string };
    if (mode === 'signup') {
      res = await signUp(email, password, fullName);
    } else if (mode === 'reset') {
      res = await sendPasswordReset(email);
    } else {
      res = await signIn(email, password);
    }
    setBusy(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok && mode === 'login') {
      setTimeout(() => onClose(), 500);
    }
  };

  const handleLogout = async () => {
    await signOut();
    if (onAfterLogout) onAfterLogout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border-medium bg-surface-1 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-brand" />
            <h2 className="font-editorial text-xl font-bold text-text-primary">
              {user ? 'Farmer Account' : mode === 'signup' ? 'Create Farmer Account' : mode === 'reset' ? 'Reset Password' : 'Farmer Sign In'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-2 text-text-muted">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!supabaseReady && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Cloud Database Disconnected:</strong> {supabaseStatusReason || 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud authentication and persistence.'}
              </div>
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
                <div className="font-semibold text-emerald-700 dark:text-emerald-300">Authenticated Session Active</div>
                <div className="font-mono text-text-primary">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-rose-500/20"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out &amp; Clear Session</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              {mode === 'signup' && (
                <div>
                  <label className="block font-mono text-text-muted mb-1">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Farmer Name"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border-strong bg-surface-0 text-text-primary"
                    />
                    <User className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-mono text-text-muted mb-1">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border-strong bg-surface-0 text-text-primary"
                  />
                  <Mail className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block font-mono text-text-muted mb-1">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2.5 rounded-xl border border-border-strong bg-surface-0 text-text-primary"
                  />
                </div>
              )}

              {feedback && (
                <div
                  className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                    feedback.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy || !supabaseReady}
                className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-semibold"
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'signup'
                  ? 'Create Account'
                  : mode === 'reset'
                  ? 'Send Recovery Email'
                  : 'Sign In'}
              </button>

              <div className="flex items-center justify-between pt-2 text-[11px] text-brand">
                {mode === 'login' ? (
                  <>
                    <button type="button" onClick={() => setMode('signup')} className="hover:underline">
                      New farmer? Create account
                    </button>
                    <button type="button" onClick={() => setMode('reset')} className="hover:underline text-text-muted">
                      Forgot password?
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setMode('login')} className="hover:underline">
                    Back to Sign In
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

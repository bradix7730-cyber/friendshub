import React, { useState } from 'react';
import { Logo } from './Logo';
import { UserProfile } from '../types';
import { api, setToken, errorMessage } from '../utils/api';

interface AuthScreenProps {
  onAuthed: (user: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthed }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignup = mode === 'signup';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const body = isSignup ? { name, email, password } : { email, password };
      const data = await api<{ token: string; user: UserProfile }>('POST', isSignup ? '/api/auth/signup' : '/api/auth/login', body);
      setToken(data.token);
      onAuthed(data.user);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl p-7 shadow-sm border border-slate-200/80">
        <div className="flex justify-center mb-5">
          <Logo size="lg" showTagline />
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-5">
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                mode === m ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              {m === 'login' ? 'Log in' : 'Sign up'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {isSignup && (
            <div>
              <label htmlFor="auth-name" className="text-[11px] font-semibold text-slate-600">Full name</label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={40}
                autoComplete="name"
                className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
              />
            </div>
          )}
          <div>
            <label htmlFor="auth-email" className="text-[11px] font-semibold text-slate-600">Email</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="text-[11px] font-semibold text-slate-600">Password</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder={isSignup ? 'At least 8 characters' : ''}
              className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 mt-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
};

import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    setError('');
    setIsSubmitting(true);
    try {
      onLogin(await api(isNew ? '/auth/register' : '/auth/login', 'POST', data));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <form onSubmit={submit} className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">I</div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{isNew ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-2 text-sm text-slate-500">{isNew ? 'Get started managing incidents in one place.' : 'Sign in to continue to your workspace.'}</p>
        </div>
        <div className="space-y-4">
          {isNew && (
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Name
              <input name="name" placeholder="Your name" required minLength={2} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
          )}
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Email
            <input name="email" type="email" placeholder="you@example.com" required className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Password
            <input name="password" type="password" placeholder="At least 8 characters" required minLength={8} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
          </label>
        </div>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
        <div className="space-y-3">
          <button disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}
          </button>
          <button type="button" onClick={() => { setIsNew(!isNew); setError(''); }} className="w-full rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-700">
            {isNew ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </button>
        </div>
      </form>
    </main>
  );
}
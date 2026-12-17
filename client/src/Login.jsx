import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(isNew ? '/auth/register' : '/auth/login', 'POST', data));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-20 p-4 flex flex-col gap-3">
      <h1 className="text-2xl font-bold">{isNew ? 'Register' : 'Login'}</h1>
      {isNew && <input name="name" placeholder="Name" required minLength={2} />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required minLength={8} />
      <p className="text-red-600">{error}</p>
      <button>Submit</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>{isNew ? 'I have an account' : 'Create account'}</button>
    </form>
  );
}
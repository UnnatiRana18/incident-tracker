import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Details from './Details.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const queries = useQueryClient();

  function login(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }
  function logout() {
    localStorage.clear();
    queries.clear();
    setUser(null);
  }

  if (!user) return <Login onLogin={login} />;
  return (
    <main className="max-w-3xl mx-auto p-4 space-y-4">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Incident Tracker</h1>
        <button onClick={logout}>Logout ({user.name})</button>
      </header>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/incidents/:id" element={<Details user={user} />} />
      </Routes>
    </main>
  );
}
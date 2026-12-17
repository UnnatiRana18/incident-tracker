import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api.js';

export default function Dashboard() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const queries = useQueryClient();
  const list = useQuery({
    queryKey: ['incidents', search, status],
    queryFn: () => api('/incidents?' + new URLSearchParams({ search, status })),
  });
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => api('/stats') });
  const create = useMutation({
    mutationFn: (form) => api('/incidents', 'POST', Object.fromEntries(new FormData(form))),
    onSuccess: (data, form) => {
      form.reset();
      queries.invalidateQueries();
    },
  });

  return (
    <>
      <p>{stats.data?.map((s) => `${s._id}: ${s.count}`).join(' | ')}</p>
      <form onSubmit={(e) => { e.preventDefault(); create.mutate(e.target); }} className="flex flex-col gap-2">
        <input name="title" placeholder="Title" required minLength={3} />
        <textarea name="description" placeholder="Description" required minLength={5} />
        <select name="priority"><option>Low</option><option>Medium</option><option>High</option></select>
        <button disabled={create.isPending}>Add incident</button>
        <p className="text-red-600">{create.error?.message}</p>
      </form>
      <div className="flex gap-2">
        <input placeholder="Search title" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option><option>Open</option><option>In Progress</option><option>Resolved</option>
        </select>
      </div>
      {list.isPending && <p>Loading...</p>}
      {list.error && <p className="text-red-600">{list.error.message}</p>}
      {list.data?.length === 0 && <p>No incidents found.</p>}
      {list.data?.map((i) => (
        <Link key={i._id} to={'/incidents/' + i._id} className="block border rounded p-3">
          <b>{i.title}</b> ({i.priority}, {i.status}, {i.assignee?.name || 'Unassigned'})
        </Link>
      ))}
    </>
  );
}
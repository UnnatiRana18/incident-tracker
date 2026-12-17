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

  const statCards = [
    { label: 'Open', value: stats.data?.find((item) => item._id === 'Open')?.count ?? 0, style: 'bg-blue-50 text-blue-700' },
    { label: 'In Progress', value: stats.data?.find((item) => item._id === 'In Progress')?.count ?? 0, style: 'bg-amber-50 text-amber-700' },
    { label: 'Resolved', value: stats.data?.find((item) => item._id === 'Resolved')?.count ?? 0, style: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Incident overview</h2>
          <p className="mt-1 text-sm text-slate-500">Create, track, and resolve issues across your team.</p>
        </div>
        {stats.error ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Could not load incident statistics: {stats.error.message}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {statCards.map((card) => (
              <article key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">{card.label} incidents</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-3xl font-bold tracking-tight text-slate-900">{stats.isPending ? '—' : card.value}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${card.style}`}>{card.label}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.7fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-900">Create an incident</h3>
            <p className="mt-1 text-sm text-slate-500">Add the details so your team can take action.</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); create.mutate(e.target); }} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Title
              <input name="title" placeholder="e.g. Checkout is unavailable" required minLength={3} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Description
              <textarea name="description" placeholder="Describe what happened…" required minLength={5} rows={4} className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Priority
              <select name="priority" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </label>
            {create.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{create.error.message}</p>}
            <button disabled={create.isPending} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
              {create.isPending ? 'Adding incident…' : 'Add incident'}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">All incidents</h3>
              <p className="mt-1 text-sm text-slate-500">Browse and filter your team's work.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input aria-label="Search title" placeholder="Search title" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:w-48" />
              <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
                <option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option>
              </select>
            </div>
          </div>
          {list.isPending && <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">Loading incidents…</p>}
          {list.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Could not load incidents: {list.error.message}</p>}
          {list.data?.length === 0 && <div className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center"><p className="font-medium text-slate-800">No incidents found</p><p className="mt-1 text-sm text-slate-500">Try another search or create a new incident.</p></div>}
          <div className="divide-y divide-slate-100">
            {list.data?.map((i) => (
              <Link key={i._id} to={'/incidents/' + i._id} className="flex flex-col gap-3 py-4 transition first:pt-0 last:pb-0 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-3 sm:-mx-3">
                <div className="min-w-0">
                  <h4 className="truncate font-semibold text-slate-900">{i.title}</h4>
                  <p className="mt-1 text-sm text-slate-500">Assigned to {i.assignee?.name || 'Unassigned'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{i.priority} priority</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${i.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : i.status === 'In Progress' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>{i.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
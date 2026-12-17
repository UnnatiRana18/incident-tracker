import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api.js';

export default function Details({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const queries = useQueryClient();
  const url = '/incidents/' + id;
  const incident = useQuery({ queryKey: ['incident', id], queryFn: () => api(url) });
  const users = useQuery({ queryKey: ['users'], queryFn: () => api('/users') });
  const update = useMutation({
    mutationFn: (body) => api(url, 'PATCH', body),
    onSuccess: () => queries.invalidateQueries(),
  });
  const remove = useMutation({
    mutationFn: () => api(url, 'DELETE'),
    onSuccess: () => { queries.removeQueries(); navigate('/'); },
  });

  if (incident.isPending) return <p className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm">Loading incident…</p>;
  if (incident.error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">Could not load this incident: {incident.error.message}</p>;
  const i = incident.data;
  const next = { Open: 'In Progress', 'In Progress': 'Resolved' }[i.status];

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 transition hover:text-blue-800">← Back to incidents</Link>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <p className="text-sm font-medium text-slate-500">Incident details</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{i.title}</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${i.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : i.status === 'In Progress' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>{i.status}</span>
          </div>
          <div className="py-6">
            <h3 className="text-sm font-semibold text-slate-900">Description</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{i.description}</p>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">{i.priority} priority</span>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">{i.assignee?.name || 'Unassigned'}</span>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-semibold text-slate-900">Manage incident</h3>
            <div className="mt-4 space-y-4">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                Assignee
                <select value={i.assignee?._id || i.assignee || ''} onChange={(e) => update.mutate({ assignee: e.target.value || null })} disabled={users.isPending} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-50">
                  <option value="">Unassigned</option>
                  {users.data?.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                </select>
              </label>
              {users.isPending && <p className="text-xs text-slate-500">Loading team members…</p>}
              {users.error && <p role="alert" className="text-sm text-red-700">Could not load team members: {users.error.message}</p>}
              {next && <button disabled={update.isPending} onClick={() => update.mutate({ status: next })} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">{update.isPending ? 'Updating…' : `Mark ${next}`}</button>}
              {user.role === 'admin' && <button disabled={remove.isPending} onClick={() => remove.mutate()} className="w-full rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">{remove.isPending ? 'Deleting…' : 'Delete incident'}</button>}
              {(update.error || remove.error) && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{update.error?.message || remove.error?.message}</p>}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-semibold text-slate-900">Activity</h3>
            {i.activity.length === 0 ? (
              <p className="mt-4 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No activity yet.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {i.activity.map((a) => (
                  <li key={a._id} className="border-l-2 border-blue-200 pl-4">
                    <p className="text-sm text-slate-700">{a.text}</p>
                    <p className="mt-1 text-xs text-slate-500">{a.by} · {new Date(a.at).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
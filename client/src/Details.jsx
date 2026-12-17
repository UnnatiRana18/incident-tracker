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

  if (incident.isPending) return <p>Loading...</p>;
  if (incident.error) return <p>{incident.error.message}</p>;
  const i = incident.data;
  const next = { Open: 'In Progress', 'In Progress': 'Resolved' }[i.status];

  return (
    <section className="space-y-3">
      <Link to="/">Back</Link>
      <h2 className="text-xl font-bold">{i.title}</h2>
      <p>{i.description}</p>
      <p>{i.priority} | {i.status}</p>
      <select value={i.assignee || ''} onChange={(e) => update.mutate({ assignee: e.target.value || null })}>
        <option value="">Unassigned</option>
        {users.data?.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
      </select>
      {next && <button onClick={() => update.mutate({ status: next })}>Mark {next}</button>}
      {user.role === 'admin' && <button onClick={() => remove.mutate()}>Delete</button>}
      <p className="text-red-600">{update.error?.message || remove.error?.message}</p>
      <ul>{i.activity.map((a) => <li key={a._id}>{a.text} by {a.by}, {new Date(a.at).toLocaleString()}</li>)}</ul>
    </section>
  );
}
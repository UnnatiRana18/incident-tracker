export async function api(path, method = 'GET', body) {
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (res.status === 401 && localStorage.getItem('token')) {
    localStorage.clear();
    location.reload();
  }
  if (!res.ok) throw new Error(data.message);
  return data;
}
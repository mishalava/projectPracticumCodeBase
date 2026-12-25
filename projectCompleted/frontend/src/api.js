export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function request(path, options = {}, token) {
  const response = await fetch(API_URL + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(typeof body.detail === 'string' ? body.detail : 'Проверьте введённые данные');
  return body;
}

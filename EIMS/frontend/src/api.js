import axios from 'axios';

// Empty base URL — all requests are relative (e.g. /users/) so they go
// through the Vite dev-server proxy and avoid CORS issues.
const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Incidents ───────────────────────────────────────────
export const getIncidents = (params = {}) =>
  api.get('/incidents/', { params }).then((r) => r.data);

export const getIncident = (id) =>
  api.get(`/incidents/${id}`).then((r) => r.data);

export const createIncident = (data) =>
  api.post('/incidents/', data).then((r) => r.data);

export const updateIncident = (id, data) =>
  api.patch(`/incidents/${id}`, data).then((r) => r.data);

export const deleteIncident = (id) =>
  api.delete(`/incidents/${id}`);

export const getDashboardStats = () =>
  api.get('/incidents/stats/dashboard').then((r) => r.data);

// ─── Users ───────────────────────────────────────────────
export const getUsers = () =>
  api.get('/users/').then((r) => r.data);

export const createUser = (data) =>
  api.post('/users/', data).then((r) => r.data);

export const updateUser = (id, data) =>
  api.patch(`/users/${id}`, data).then((r) => r.data);

export const deactivateUser = (id) =>
  api.delete(`/users/${id}`);

export const reactivateUser = (id) =>
  api.patch(`/users/${id}`, { is_active: true }).then((r) => r.data);

// ─── Reports ─────────────────────────────────────────────
export const exportCSV = () =>
  api.post('/reports/export-csv').then((r) => r.data);

export const getDownloadUrl = (filename) =>
  `/reports/download-csv/${filename}`;

export default api;

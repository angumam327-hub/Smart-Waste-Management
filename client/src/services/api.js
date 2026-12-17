import { API_BASE_URL, AUTH_MODE, IS_LOCAL_TEST_MODE } from '../config.js';

// Expected backend endpoints (adjust here to match the actual backend when available).
export const ENDPOINTS = {
  register: '/api/auth/register',
  login: '/api/auth/login',
  me: '/api/auth/me',
  reports: '/api/reports',
  reportById: (id) => `/api/reports/${encodeURIComponent(id)}`,
  reportStatus: (id) => `/api/reports/${encodeURIComponent(id)}/status`,
};

function getStoredToken() {
  try {
    const raw = localStorage.getItem('swms_session');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, { method = 'GET', body, token, headers = {} } = {}) {
  if (IS_LOCAL_TEST_MODE) {
    throw new Error('API request attempted while VITE_AUTH_MODE=local. Switch to VITE_AUTH_MODE=api to use the backend.');
  }
  const url = `${API_BASE_URL}${path}`;
  const authToken = token ?? getStoredToken();
  const finalHeaders = { ...headers };
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json';
  if (authToken) finalHeaders.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    const error = new Error('Unable to connect to the server. Please make sure the backend is running and try again.');
    error.cause = err;
    error.isNetworkError = true;
    throw error;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && (payload.message || payload.error)) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export const api = {
  register: (data) => apiRequest(ENDPOINTS.register, { method: 'POST', body: data }),
  login: (data) => apiRequest(ENDPOINTS.login, { method: 'POST', body: data }),
  me: (token) => apiRequest(ENDPOINTS.me, { method: 'GET', token }),
  getReports: () => apiRequest(ENDPOINTS.reports, { method: 'GET' }),
  createReport: (data) => apiRequest(ENDPOINTS.reports, { method: 'POST', body: data }),
  updateReport: (id, data) => apiRequest(ENDPOINTS.reportById(id), { method: 'PUT', body: data }),
  deleteReport: (id) => apiRequest(ENDPOINTS.reportById(id), { method: 'DELETE' }),
  updateReportStatus: (id, status) => apiRequest(ENDPOINTS.reportStatus(id), { method: 'PATCH', body: { status } }),
};

export { API_BASE_URL, AUTH_MODE, IS_LOCAL_TEST_MODE };

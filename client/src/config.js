export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// Local test auth is allowed ONLY in development builds.
// Even if VITE_AUTH_MODE=local is set, production builds force API mode.
const requestedMode = (import.meta.env.VITE_AUTH_MODE || 'api').toLowerCase();
export const AUTH_MODE = requestedMode === 'local' && import.meta.env.DEV ? 'local' : 'api';
export const IS_LOCAL_TEST_MODE = AUTH_MODE === 'local';

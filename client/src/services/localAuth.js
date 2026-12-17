const USERS_KEY = 'swms_local_users';
const SESSION_KEY = 'swms_session';
const LEGACY_KEYS = ['swms_demo_users', 'swms_demo_session', 'swms_demo_reports'];

function bytesToBase64(bytes) {
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}

function base64ToBytes(str) {
  const binary = atob(str);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function hashPassword(password, saltBase64) {
  const enc = new TextEncoder();
  const salt = saltBase64 ? base64ToBytes(saltBase64) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return { salt: bytesToBase64(salt), hash: bytesToBase64(new Uint8Array(bits)) };
}

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

export function cleanupLegacyKeys() {
  try { LEGACY_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
}

export function loadLocalSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user?.email) return null;
    // Ensure the session user still exists locally
    const users = readUsers();
    const match = users.find((u) => u.email === normalizeEmail(parsed.user.email));
    if (!match) return null;
    return { user: publicUser(match), token: 'local-test-session', mode: 'local' };
  } catch {
    return null;
  }
}

export function saveLocalSession(session) {
  if (!session?.user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    user: session.user,
    token: 'local-test-session',
    mode: 'local',
  }));
}

export function clearLocalSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function registerLocalUser({ name, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = normalizeEmail(email);
  if (!cleanName) throw new Error('Name is required.');
  if (!cleanEmail) throw new Error('Email is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Enter a valid email address.');
  if (!password || String(password).length < 6) throw new Error('Password must be at least 6 characters.');

  const users = readUsers();
  const exists = users.some((u) => normalizeEmail(u.email) === cleanEmail);
  if (exists) {
    const err = new Error('An account with this email already exists. Please log in.');
    err.status = 409;
    throw err;
  }

  const { salt, hash } = await hashPassword(String(password));
  const user = {
    id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: cleanName,
    email: cleanEmail,
    role: 'user',
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  return { ok: true, message: 'Registration successful. Please log in.', user: publicUser(user) };
}

export async function loginLocalUser({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const users = readUsers();
  const user = users.find((u) => normalizeEmail(u.email) === cleanEmail);
  // Use same message for missing user / wrong password to avoid leaking account existence
  const invalid = () => {
    const err = new Error('Incorrect email or password.');
    err.status = 401;
    throw err;
  };
  if (!user) invalid();
  const { hash } = await hashPassword(String(password || ''), user.salt);
  if (hash !== user.passwordHash) invalid();
  const session = { user: publicUser(user), token: 'local-test-session', mode: 'local' };
  saveLocalSession(session);
  return { ok: true, user: publicUser(user), token: session.token };
}

export async function initLocalAdmin({ name = 'Local Admin', email = 'admin@smartwaste.local', password = 'Admin123!' } = {}) {
  const cleanEmail = normalizeEmail(email);
  const users = readUsers();
  const existing = users.find((u) => normalizeEmail(u.email) === cleanEmail);
  if (existing) {
    // Ensure it's an admin; do not expose password.
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      existing.name = name;
      writeUsers(users);
    }
    return { ok: true, created: false, email: cleanEmail, passwordHint: 'Use the password you set when this admin was first initialized.' , user: publicUser(existing) };
  }
  const { salt, hash } = await hashPassword(String(password));
  const user = {
    id: `adm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: String(name || 'Local Admin').trim(),
    email: cleanEmail,
    role: 'admin',
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  return { ok: true, created: true, email: cleanEmail, password: String(password), user: publicUser(user) };
}

export function hasLocalAdmin() {
  return readUsers().some((u) => u.role === 'admin');
}

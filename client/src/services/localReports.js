const REPORTS_KEY = 'swms_local_reports';

function readReports() {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeReports(reports) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
}

function makeId() {
  const n = Date.now().toString().slice(-6);
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `WR-${n}-${r}`;
}

function todayISO() {
  const d = new Date();
  const pad = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function normalizeReport(r) {
  return {
    id: r.id,
    reportedBy: r.reportedBy || '',
    reportedByEmail: (r.reportedByEmail || '').toLowerCase(),
    area: r.area || '',
    landmark: r.landmark || '',
    description: r.description || '',
    wasteType: r.wasteType || '',
    status: r.status || 'Reported',
    date: r.date || todayISO(),
    createdAt: r.createdAt || new Date().toISOString(),
  };
}

export async function listLocalReports({ user }) {
  const all = readReports().map(normalizeReport);
  if (user?.role === 'admin') return all.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const email = (user?.email || '').toLowerCase();
  return all.filter((r) => r.reportedByEmail === email).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function createLocalReport({ user, data }) {
  const reports = readReports();
  const report = normalizeReport({
    id: makeId(),
    reportedBy: user?.name || 'User',
    reportedByEmail: user?.email || '',
    area: String(data.area || '').trim(),
    landmark: String(data.landmark || '').trim(),
    description: String(data.description || '').trim(),
    wasteType: String(data.wasteType || '').trim(),
    status: 'Reported',
    date: todayISO(),
    createdAt: new Date().toISOString(),
  });
  reports.unshift(report);
  writeReports(reports);
  return report;
}

export async function updateLocalReport({ user, id, data }) {
  const reports = readReports();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found.');
  const r = reports[idx];
  const isOwner = (r.reportedByEmail || '').toLowerCase() === (user?.email || '').toLowerCase();
  if (!isOwner && user?.role !== 'admin') {
    const err = new Error('You do not have permission to update this report.');
    err.status = 403; throw err;
  }
  if (r.status !== 'Reported') {
    throw new Error('Only reports with status Reported can be edited.');
  }
  const updated = {
    ...r,
    area: String(data.area || '').trim(),
    landmark: String(data.landmark || '').trim(),
    description: String(data.description || '').trim(),
    wasteType: String(data.wasteType || '').trim(),
  };
  reports[idx] = updated;
  writeReports(reports);
  return normalizeReport(updated);
}

export async function deleteLocalReport({ user, id }) {
  const reports = readReports();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found.');
  const r = reports[idx];
  const isOwner = (r.reportedByEmail || '').toLowerCase() === (user?.email || '').toLowerCase();
  const isAdmin = user?.role === 'admin';
  if (!isOwner && !isAdmin) {
    const err = new Error('You do not have permission to delete this report.'); err.status = 403; throw err;
  }
  // Users can only delete their own Reported reports; admins can delete any (for dashboard management).
  if (!isAdmin && r.status !== 'Reported') {
    throw new Error('Only reports with status Reported can be deleted.');
  }
  reports.splice(idx, 1);
  writeReports(reports);
  return { ok: true };
}

export async function updateLocalReportStatus({ user, id, status }) {
  if (user?.role !== 'admin') {
    const err = new Error('Only admins can update report status.'); err.status = 403; throw err;
  }
  const allowed = { Reported: 'In Progress', 'In Progress': 'Collected' };
  const reports = readReports();
  const idx = reports.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('Report not found.');
  const r = reports[idx];
  if (allowed[r.status] !== status) {
    throw new Error(`Invalid status transition from ${r.status} to ${status}.`);
  }
  const updated = { ...r, status };
  reports[idx] = updated;
  writeReports(reports);
  return normalizeReport(updated);
}

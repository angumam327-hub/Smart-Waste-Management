import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '../services/api.js';
import { IS_LOCAL_TEST_MODE } from '../config.js';
import {
  listLocalReports,
  createLocalReport,
  updateLocalReport,
  deleteLocalReport,
  updateLocalReportStatus,
} from '../services/localReports.js';
import { useAuth } from './AuthContext.jsx';

const ReportsContext = createContext(null);

function normalizeReport(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id ?? raw._id ?? raw.reportId ?? '';
  const reportedBy = raw.reportedBy?.name || raw.reportedByName || raw.reportedBy || raw.userName || 'Unknown';
  const reportedByEmail = (raw.reportedBy?.email || raw.reportedByEmail || raw.userEmail || raw.email || '').toLowerCase();
  const dateRaw = raw.date || raw.createdAt || raw.reportedDate || '';
  const date = typeof dateRaw === 'string' ? dateRaw.slice(0, 10) : '';
  return {
    id: String(id),
    reportedBy,
    reportedByEmail,
    area: raw.area || '',
    landmark: raw.landmark || '',
    description: raw.description || '',
    wasteType: raw.wasteType || raw.type || '',
    status: raw.status || 'Reported',
    date,
  };
}

export function ReportsProvider({ children }) {
  const { isAuthenticated, currentUser } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshReports = useCallback(async () => {
    if (!isAuthenticated) {
      setReports([]);
      setError('');
      return { ok: true, data: [] };
    }
    setLoading(true);
    setError('');
    try {
      if (IS_LOCAL_TEST_MODE) {
        const list = await listLocalReports({ user: currentUser });
        const normalized = list.map(normalizeReport).filter(Boolean);
        setReports(normalized);
        return { ok: true, data: normalized };
      }
      const res = await api.getReports();
      const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : (Array.isArray(res?.reports) ? res.reports : []));
      const normalized = list.map(normalizeReport).filter(Boolean);
      setReports(normalized);
      return { ok: true, data: normalized };
    } catch (err) {
      const msg = err?.message || 'Failed to load reports.';
      setError(msg);
      setReports([]);
      return { ok: false, message: msg, error: err };
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, currentUser]);

  useEffect(() => {
    refreshReports();
  }, [refreshReports]);

  const addReport = async ({ area, landmark, description, wasteType }) => {
    if (IS_LOCAL_TEST_MODE) {
      const created = await createLocalReport({ user: currentUser, data: { area, landmark, description, wasteType } });
      const normalized = normalizeReport(created);
      setReports((prev) => [normalized, ...prev]);
      return { ok: true, report: normalized };
    }
    const res = await api.createReport({
      area: area.trim(),
      landmark: landmark.trim(),
      description: description.trim(),
      wasteType,
    });
    const container = res?.data && typeof res.data === 'object' ? res.data : res;
    const created = normalizeReport(container?.report || container);
    if (created && created.id) {
      setReports((prev) => [created, ...prev]);
      return { ok: true, report: created };
    }
    await refreshReports();
    return { ok: true, report: created };
  };

  const updateReport = async (id, updates) => {
    if (IS_LOCAL_TEST_MODE) {
      const updated = await updateLocalReport({ user: currentUser, id, data: updates });
      const normalized = normalizeReport(updated);
      setReports((prev) => prev.map((r) => (r.id === String(id) ? { ...r, ...normalized } : r)));
      return { ok: true, report: normalized };
    }
    const res = await api.updateReport(id, {
      area: updates.area.trim(),
      landmark: updates.landmark.trim(),
      description: updates.description.trim(),
      wasteType: updates.wasteType,
    });
    const container = res?.data && typeof res.data === 'object' ? res.data : res;
    const updated = normalizeReport(container?.report || container);
    if (updated && updated.id) {
      setReports((prev) => prev.map((r) => (r.id === String(id) ? { ...r, ...updated } : r)));
      return { ok: true, report: updated };
    }
    await refreshReports();
    return { ok: true };
  };

  const deleteReport = async (id) => {
    if (IS_LOCAL_TEST_MODE) {
      await deleteLocalReport({ user: currentUser, id });
      setReports((prev) => prev.filter((r) => r.id !== String(id)));
      return { ok: true };
    }
    await api.deleteReport(id);
    setReports((prev) => prev.filter((r) => r.id !== String(id)));
    return { ok: true };
  };

  const updateStatus = async (id, newStatus) => {
    if (IS_LOCAL_TEST_MODE) {
      const updated = await updateLocalReportStatus({ user: currentUser, id, status: newStatus });
      const normalized = normalizeReport(updated);
      setReports((prev) => prev.map((r) => (r.id === String(id) ? { ...r, ...normalized } : r)));
      return { ok: true, report: normalized };
    }
    const res = await api.updateReportStatus(id, newStatus);
    const container = res?.data && typeof res.data === 'object' ? res.data : res;
    const updated = normalizeReport(container?.report || container);
    if (updated && updated.id) {
      setReports((prev) => prev.map((r) => (r.id === String(id) ? { ...r, ...updated } : r)));
      return { ok: true, report: updated };
    }
    setReports((prev) => prev.map((r) => (r.id === String(id) ? { ...r, status: newStatus } : r)));
    return { ok: true };
  };

  const stats = useMemo(() => {
    const total = reports.length;
    const reported = reports.filter((r) => r.status === 'Reported').length;
    const inProgress = reports.filter((r) => r.status === 'In Progress').length;
    const collected = reports.filter((r) => r.status === 'Collected').length;
    return { total, reported, inProgress, collected };
  }, [reports]);

  const getReportsByUser = useCallback(
    (email) => {
      const target = (email || currentUser?.email || '').toLowerCase();
      if (!target) return [];
      // In local mode we already filtered by user for non-admins, but keep this safe.
      if (currentUser?.role === 'admin') return reports.filter((r) => (r.reportedByEmail || '').toLowerCase() === target);
      return reports.filter((r) => (r.reportedByEmail || '').toLowerCase() === target);
    },
    [reports, currentUser]
  );

  const value = useMemo(
    () => ({ reports, stats, loading, error, refreshReports, addReport, updateReport, deleteReport, updateStatus, getReportsByUser }),
    [reports, stats, loading, error, refreshReports, getReportsByUser]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used within ReportsProvider');
  return ctx;
}

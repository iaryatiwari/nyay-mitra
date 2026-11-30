import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  CalendarClock,
  Plus,
  Trash2,
  Edit2,
  Download,
  Play,
  Loader2,
} from 'lucide-react';
import { ODISHA_DISTRICTS, getDistrictLabel } from '../data/lawsData.js';
import { computePriorityScore, runConstraintScheduler } from '../utils/scheduler.js';
import { downloadCauseListPdf } from '../utils/pdfGenerator.js';

export default function AdminDashboard({ adminUser, adminToken, onLogout, language = 'en' }) {
  const [districtFilter, setDistrictFilter] = useState('All Odisha Districts');
  const [hallsCount, setHallsCount] = useState(3);
  const [adminCases, setAdminCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [scheduleResult, setScheduleResult] = useState(null);
  const [newCase, setNewCase] = useState({
    title: '',
    details: '',
    district: ODISHA_DISTRICTS[0],
    courtHall: 'Pending Triage',
    caseCategory: 'Women Safety / DV',
    urgencyLevel: 'high',
    vulnerableGroup: 'women',
    durationMinutes: 30,
  });

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  function authHeaders() {
    const token = adminToken || localStorage.getItem('nyay_mitra_admin_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  useEffect(() => {
    let active = true;
    async function loadCases() {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await fetch('/api/admin/cases', { headers: authHeaders() });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
          onLogout();
          return;
        }
        if (!res.ok) throw new Error(data.error || 'Failed to load admin cases.');
        if (active) setAdminCases(Array.isArray(data.cases) ? data.cases : []);
      } catch (err) {
        if (active) setErrorMsg(err.message || 'Unable to load cases.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCases();
    return () => {
      active = false;
    };
  }, [adminToken]);

  const filteredCases = useMemo(() => {
    if (districtFilter === 'All Odisha Districts') return adminCases;
    return adminCases.filter((c) => c.district === districtFilter);
  }, [adminCases, districtFilter]);

  async function handleRunOptimizer() {
    const output = runConstraintScheduler(filteredCases, hallsCount);
    setScheduleResult(output);
    const updatedList = [...output.scheduledCases, ...output.overflowCases];
    const byId = new Map(updatedList.map((c) => [c.id, c]));
    setAdminCases((prev) => prev.map((c) => byId.get(c.id) || c));

    try {
      await fetch('/api/admin/cases/bulk-schedule', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ cases: updatedList }),
      });
    } catch {
      // Keep optimistic schedule view
    }
  }

  async function handleAddCase(e) {
    e.preventDefault();
    if (!newCase.title.trim()) return;
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/cases', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(newCase),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to add case.');
      setAdminCases(Array.isArray(data.cases) ? data.cases : adminCases);
      setNewCase({
        title: '',
        details: '',
        district: ODISHA_DISTRICTS[0],
        courtHall: 'Pending Triage',
        caseCategory: 'Women Safety / DV',
        urgencyLevel: 'high',
        vulnerableGroup: 'women',
        durationMinutes: 30,
      });
      setScheduleResult(null);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save case.');
    }
  }

  async function handleDeleteCase(id) {
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/cases/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete case.');
      setAdminCases(Array.isArray(data.cases) ? data.cases : adminCases.filter((c) => c.id !== id));
      setScheduleResult(null);
    } catch (err) {
      setErrorMsg(err.message || 'Could not delete case.');
    }
  }

  function handleStartEdit(c) {
    setEditingId(c.id);
    setEditForm({
      title: c.title || '',
      details: c.details || '',
      district: c.district || ODISHA_DISTRICTS[0],
      caseCategory: c.caseCategory || 'Women Safety / DV',
      urgencyLevel: c.urgencyLevel || 'high',
      durationMinutes: c.durationMinutes || 30,
      courtHall: c.courtHall || 'Pending Triage',
      scheduledSlot: c.scheduledSlot || 'Pending',
      status: c.status || 'queued',
    });
  }

  async function handleSaveEdit(id) {
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/cases/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(editForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update case.');
      setAdminCases(
        Array.isArray(data.cases)
          ? data.cases
          : adminCases.map((c) => (c.id === id ? { ...c, ...editForm } : c))
      );
      setEditingId(null);
      setScheduleResult(null);
    } catch (err) {
      setErrorMsg(err.message || 'Could not update case.');
    }
  }

  const displayedRows = scheduleResult
    ? [...scheduleResult.scheduledCases, ...scheduleResult.overflowCases]
    : [...filteredCases].sort((a, b) => computePriorityScore(b) - computePriorityScore(a));

  return (
    <div className="min-h-screen bg-[#FBF7F0] text-[#18181B] flex flex-col">
      {/* Tricolor top bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808] sticky top-0 z-50" />

      {/* Admin Header */}
      <header className="sticky top-1.5 z-40 bg-[#1E3A8A] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#F08A24]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight">
                Nyay Mitra · Admin Control Panel
              </h1>
              <p className="text-xs text-white/80">
                Logged in as <strong className="text-white">{adminUser?.email || 'admin@nyaymitra.in'}</strong> (Full Admin Privilege)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-white/10 text-white hover:bg-white/20 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout Admin</span>
          </button>
        </div>
      </header>

      {/* Admin Dashboard Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white border border-[#E4E0D8] rounded-2xl p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A] mb-1">
              Odisha District Court Legal Aid Triage and Dynamic Cause-List Scheduling
            </p>
            <h2 className="text-2xl font-semibold text-[#18181B]">
              Administrative Case Record & Triage Management
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] mt-1">
              Add case titles, write and edit case details, manage district court halls, update schedule slots, and oversee dynamic cause lists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="District Filter"
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setScheduleResult(null);
              }}
              className="px-3.5 py-2 text-xs font-medium bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl text-[#18181B]"
            >
              <option value="All Odisha Districts">All Odisha Districts</option>
              {ODISHA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {getDistrictLabel(d, language)}
                </option>
              ))}
            </select>

            <select
              aria-label="Halls Count"
              value={hallsCount}
              onChange={(e) => setHallsCount(Number(e.target.value))}
              className="px-3.5 py-2 text-xs font-medium bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl text-[#18181B]"
            >
              <option value={2}>2 Court Halls</option>
              <option value={3}>3 Court Halls</option>
            </select>

            <button
              type="button"
              onClick={handleRunOptimizer}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Cause-List Optimizer</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Admin Case Creation Form */}
          <form
            onSubmit={handleAddCase}
            className="lg:col-span-4 bg-white border border-[#E4E0D8] rounded-2xl p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#E4E0D8] pb-3">
              <CalendarClock className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <h3 className="text-base font-semibold text-[#18181B]">Add / Register New Case</h3>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Case Title *
              </label>
              <input
                type="text"
                required
                value={newCase.title}
                onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                placeholder="e.g., Senior Citizen Maintenance Claim"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Case Details
              </label>
              <textarea
                rows={3}
                value={newCase.details}
                onChange={(e) => setNewCase({ ...newCase, details: e.target.value })}
                placeholder="Summarize case facts, parties, or court instructions..."
                className="w-full px-3.5 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Odisha District
                </label>
                <select
                  value={newCase.district}
                  onChange={(e) => setNewCase({ ...newCase, district: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
                >
                  {ODISHA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {getDistrictLabel(d, language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  District Court Hall
                </label>
                <input
                  type="text"
                  value={newCase.courtHall}
                  onChange={(e) => setNewCase({ ...newCase, courtHall: e.target.value })}
                  placeholder="e.g., Hall 1"
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">Category</label>
                <select
                  value={newCase.caseCategory}
                  onChange={(e) => setNewCase({ ...newCase, caseCategory: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
                >
                  <option value="Women Safety / DV">Women Safety / DV</option>
                  <option value="Bail & Custody">Bail & Custody</option>
                  <option value="Tenant & Housing">Tenant & Housing</option>
                  <option value="Labour & Wages">Labour & Wages</option>
                  <option value="Maintenance & Custody">Maintenance & Custody</option>
                  <option value="Consumer / Civil Aid">Consumer / Civil Aid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">Urgency</label>
                <select
                  value={newCase.urgencyLevel}
                  onChange={(e) => setNewCase({ ...newCase, urgencyLevel: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="standard">Standard</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">Priority Group</label>
                <select
                  value={newCase.vulnerableGroup}
                  onChange={(e) => setNewCase({ ...newCase, vulnerableGroup: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl"
                >
                  <option value="women">Women / Child</option>
                  <option value="custody">In Custody</option>
                  <option value="senior">Senior Citizen</option>
                  <option value="general">General</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">Duration (min)</label>
                <input
                  type="number"
                  min="10"
                  max="90"
                  step="5"
                  value={newCase.durationMinutes}
                  onChange={(e) => setNewCase({ ...newCase, durationMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#18181B] text-white rounded-xl hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Case Title & Schedule</span>
            </button>
          </form>

          {/* Admin Cause List Management Table */}
          <div className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E0D8]">
              <div>
                <h3 className="text-base font-semibold text-[#18181B]">
                  Managed Case Records ({displayedRows.length})
                </h3>
                <p className="text-xs text-[#57534E]">Full Admin CRUD Access</p>
              </div>
              <button
                type="button"
                onClick={() => downloadCauseListPdf(districtFilter, displayedRows)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E0D8] bg-[#F8F6F1] text-[#18181B] rounded-xl hover:bg-[#EFECE4] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Cause-List PDF</span>
              </button>
            </div>

            {loading ? (
              <div className="p-10 flex items-center justify-center gap-2 text-xs text-[#57534E]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading protected case records...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E0D8] bg-[#F8F6F1] text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                      <th className="py-3 px-4">Case # & Title</th>
                      <th className="py-3 px-4">District / Hall</th>
                      <th className="py-3 px-4">Slot</th>
                      <th className="py-3 px-4 text-right">Score</th>
                      <th className="py-3 px-4 text-right">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E0D8] text-xs">
                    {displayedRows.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F8F6F1]/70 align-top">
                        <td className="py-3.5 px-4 space-y-1">
                          {editingId === c.id ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                className="w-full px-2 py-1 text-xs bg-white border border-[#1E3A8A] rounded-lg"
                              />
                              <textarea
                                rows={2}
                                value={editForm.details}
                                onChange={(e) => setEditForm({ ...editForm, details: e.target.value })}
                                placeholder="Case details..."
                                className="w-full px-2 py-1 text-[11px] bg-white border border-[#E4E0D8] rounded-lg"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="font-semibold text-[#18181B]">{c.title}</div>
                              {c.details && (
                                <p className="text-[11px] text-[#3F3F46] line-clamp-2">{c.details}</p>
                              )}
                              <div className="text-[11px] text-[#57534E] font-mono-tabular">{c.caseNumber}</div>
                            </>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {editingId === c.id ? (
                            <div className="space-y-1.5">
                              <select
                                value={editForm.district}
                                onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                                className="w-full px-2 py-1 text-[11px] bg-white border border-[#E4E0D8] rounded-lg"
                              >
                                {ODISHA_DISTRICTS.map((d) => (
                                  <option key={d} value={d}>
                                    {getDistrictLabel(d, language)}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                value={editForm.courtHall}
                                onChange={(e) => setEditForm({ ...editForm, courtHall: e.target.value })}
                                placeholder="Court Hall"
                                className="w-full px-2 py-1 text-[11px] bg-white border border-[#E4E0D8] rounded-lg"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="font-medium text-[#18181B]">
                                {getDistrictLabel(c.district, language)}
                              </div>
                              <div className="text-[11px] text-[#57534E]">
                                {c.courtHall || 'Pending Triage'}
                              </div>
                            </>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono-tabular text-[#1E3A8A]">
                          {editingId === c.id ? (
                            <input
                              type="text"
                              value={editForm.scheduledSlot}
                              onChange={(e) => setEditForm({ ...editForm, scheduledSlot: e.target.value })}
                              className="w-28 px-2 py-1 text-[11px] bg-white border border-[#E4E0D8] rounded-lg"
                            />
                          ) : (
                            c.scheduledSlot || 'Pending'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold">
                          {computePriorityScore(c)}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          {editingId === c.id ? (
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(c.id)}
                              className="px-2.5 py-1 bg-[#15803D] text-white rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(c)}
                              className="p-1.5 text-[#57534E] hover:text-[#1E3A8A] cursor-pointer inline-block"
                              title="Edit Case"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteCase(c.id)}
                            className="p-1.5 text-[#78716C] hover:text-[#B91C1C] cursor-pointer inline-block"
                            title="Delete Case"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

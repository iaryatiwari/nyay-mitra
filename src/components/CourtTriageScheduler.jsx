import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Plus, Download, CheckCircle, Play } from 'lucide-react';
import {
  getLocalizedLawsData,
  getDistrictLabel,
  ODISHA_DISTRICTS,
} from '../data/lawsData.js';
import { computePriorityScore, runConstraintScheduler } from '../utils/scheduler.js';
import { downloadCauseListPdf } from '../utils/pdfGenerator.js';

export default function CourtTriageScheduler({
  t,
  language = 'en',
  user,
  userCases,
  prefillCase,
  onAddCourtCase,
  onSaveTriageSchedule,
  onMarkHeard,
}) {
  const [districtFilter, setDistrictFilter] = useState('All Odisha Districts');
  const [hallsCount, setHallsCount] = useState(3);
  const [localSeedCases, setLocalSeedCases] = useState(
    () => getLocalizedLawsData(language).initialTriageCases
  );
  const [scheduleResult, setScheduleResult] = useState(null);
  const [newCase, setNewCase] = useState({
    title: '',
    district: ODISHA_DISTRICTS[0],
    caseCategory: 'Women Safety / DV',
    urgencyLevel: 'high',
    vulnerableGroup: 'women',
    durationMinutes: 25,
  });

  useEffect(() => {
    const localizedSeeds = getLocalizedLawsData(language).initialTriageCases;
    setLocalSeedCases((prev) => {
      const customLocal = prev.filter((c) => !String(c.id).startsWith('seed-'));
      return [...customLocal, ...localizedSeeds];
    });
    setScheduleResult(null);
  }, [language]);

  useEffect(() => {
    if (prefillCase) {
      setNewCase((prev) => ({
        ...prev,
        title: prefillCase.title || prev.title,
        district: prefillCase.district || prev.district,
        caseCategory: prefillCase.caseCategory || prev.caseCategory,
        urgencyLevel: prefillCase.urgencyLevel || prev.urgencyLevel,
        durationMinutes: prefillCase.durationMinutes || prev.durationMinutes,
      }));
    }
  }, [prefillCase]);

  const combinedCases = useMemo(() => {
    const merged = [...(userCases || []), ...localSeedCases];
    if (districtFilter === 'All Odisha Districts') return merged;
    return merged.filter((c) => c.district === districtFilter);
  }, [userCases, localSeedCases, districtFilter]);

  function translateHallName(hall) {
    if (!hall || hall === 'Pending Triage' || hall === 'प्रतीक्षारत' || hall === 'ଅପେକ୍ଷାରତ') {
      return t.triageStatusPendingTriage;
    }
    if (hall === 'Deferred (Next Day)' || hall === 'Next Day Priority Queue') {
      return t.triageStatusDeferred;
    }
    if (hall === 'Completed') return t.triageStatusHeard;
    const match = String(hall).match(/Hall (\d+)/i);
    if (match) return `${t.triageCourtHallPrefix} ${match[1]}`;
    return hall;
  }

  function translateSlot(slot) {
    if (!slot || slot === 'Pending' || slot === 'प्रतीक्षारत' || slot === 'ଅପେକ୍ଷାରତ') {
      return t.triageStatusPending;
    }
    if (slot === 'Heard') return t.triageStatusHeard;
    if (slot === 'Deferred (Next Day)' || slot === 'Deferred (Capacity Full)') {
      return t.triageStatusDeferred;
    }
    return slot;
  }

  function translateCategory(cat) {
    const keys = [
      'Women Safety / DV',
      'Bail & Custody',
      'Tenant & Housing',
      'Labour & Wages',
      'Maintenance & Custody',
      'Consumer / Civil Aid',
    ];
    const idx = keys.indexOf(cat);
    if (idx >= 0 && t.triageCategoryOptions?.[idx]) {
      return t.triageCategoryOptions[idx];
    }
    return cat;
  }

  function handleRunOptimizer() {
    const output = runConstraintScheduler(combinedCases, hallsCount);
    setScheduleResult(output);

    const byId = new Map();
    [...output.scheduledCases, ...output.overflowCases].forEach((c) => byId.set(c.id, c));
    setLocalSeedCases((prev) => prev.map((c) => byId.get(c.id) || c));

    if (user && onSaveTriageSchedule) {
      onSaveTriageSchedule(output, districtFilter);
    }
  }

  async function handleCreateCase(e) {
    e.preventDefault();
    if (!newCase.title.trim()) return;

    const generated = {
      id: `local-${Date.now()}`,
      caseNumber: `2026-${String(Math.floor(100 + Math.random() * 899))}`,
      ...newCase,
      courtHall: 'Pending Triage',
      scheduledSlot: 'Pending',
      status: 'queued',
    };

    if (user && onAddCourtCase) {
      await onAddCourtCase(generated);
    } else {
      setLocalSeedCases((prev) => [generated, ...prev]);
    }

    setNewCase((prev) => ({ ...prev, title: '' }));
  }

  const displayedRows = scheduleResult
    ? [...scheduleResult.scheduledCases, ...scheduleResult.overflowCases]
    : [...combinedCases].sort((a, b) => computePriorityScore(b) - computePriorityScore(a));

  return (
    <section id="triage-section" className="py-8 sm:py-10 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#57534E] mb-2">
              {t.triageKicker}
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#18181B] headline-balance mb-3">
              {t.triageTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">{t.triageSubtitle}</p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
            <select
              aria-label={t.triageDistrictLabel}
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setScheduleResult(null);
              }}
              className="px-3.5 py-2.5 min-h-[42px] text-xs font-medium bg-white border border-[#E4E0D8] rounded-lg text-[#18181B] w-full sm:w-auto"
            >
              <option value="All Odisha Districts">{t.triageAllDistricts}</option>
              {ODISHA_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {getDistrictLabel(d, language)}
                </option>
              ))}
            </select>

            <select
              aria-label={t.triageHalls3}
              value={hallsCount}
              onChange={(e) => setHallsCount(Number(e.target.value))}
              className="px-3.5 py-2.5 min-h-[42px] text-xs font-medium bg-white border border-[#E4E0D8] rounded-lg text-[#18181B] w-full sm:w-auto"
            >
              <option value={2}>{t.triageHalls2}</option>
              <option value={3}>{t.triageHalls3}</option>
            </select>

            <button
              type="button"
              onClick={handleRunOptimizer}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>{t.triageRunBtn}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Intake Triage Form */}
          <form
            onSubmit={handleCreateCase}
            className="lg:col-span-4 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#E4E0D8] pb-3">
              <CalendarClock className="w-4 h-4 text-[#1E3A8A] shrink-0" />
              <h3 className="text-base font-semibold text-[#18181B]">{t.triageFormTitle}</h3>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                {t.triageCaseTitleLabel}
              </label>
              <input
                type="text"
                required
                value={newCase.title}
                onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                placeholder={t.triageCaseTitlePlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                {t.triageDistrictLabel}
              </label>
              <select
                value={newCase.district}
                onChange={(e) => setNewCase({ ...newCase, district: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
              >
                {ODISHA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {getDistrictLabel(d, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.triageCategoryLabel}
                </label>
                <select
                  value={newCase.caseCategory}
                  onChange={(e) => setNewCase({ ...newCase, caseCategory: e.target.value })}
                  className="w-full px-2.5 py-2 min-h-[40px] text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  {[
                    'Women Safety / DV',
                    'Bail & Custody',
                    'Tenant & Housing',
                    'Labour & Wages',
                    'Maintenance & Custody',
                    'Consumer / Civil Aid',
                  ].map((val, idx) => (
                    <option key={val} value={val}>
                      {t.triageCategoryOptions?.[idx] || val}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.triageUrgencyLabel}
                </label>
                <select
                  value={newCase.urgencyLevel}
                  onChange={(e) => setNewCase({ ...newCase, urgencyLevel: e.target.value })}
                  className="w-full px-2.5 py-2 min-h-[40px] text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  <option value="critical">{t.triageUrgencyOptions.critical}</option>
                  <option value="high">{t.triageUrgencyOptions.high}</option>
                  <option value="standard">{t.triageUrgencyOptions.standard}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.triageGroupLabel}
                </label>
                <select
                  value={newCase.vulnerableGroup}
                  onChange={(e) => setNewCase({ ...newCase, vulnerableGroup: e.target.value })}
                  className="w-full px-2.5 py-2 min-h-[40px] text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  <option value="women">{t.triageGroupOptions.women}</option>
                  <option value="custody">{t.triageGroupOptions.custody}</option>
                  <option value="senior">{t.triageGroupOptions.senior}</option>
                  <option value="general">{t.triageGroupOptions.general}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.triageDurationLabel}
                </label>
                <input
                  type="number"
                  min="10"
                  max="90"
                  step="5"
                  value={newCase.durationMinutes}
                  onChange={(e) =>
                    setNewCase({ ...newCase, durationMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 min-h-[40px] text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-[#18181B] text-white rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{t.triageAddBtn}</span>
            </button>

            {scheduleResult && (
              <div className="pt-3 border-t border-[#E4E0D8] space-y-2">
                <p className="text-xs font-semibold text-[#18181B]">{t.triageHallSummary}</p>
                {scheduleResult.hallUtilization.map((hall) => (
                  <div
                    key={hall.hallName}
                    className="flex items-center justify-between text-xs text-[#57534E]"
                  >
                    <span className="truncate pr-2">{translateHallName(hall.hallName)}</span>
                    <span className="font-mono-tabular text-[#18181B] shrink-0">
                      {hall.caseCount} {t.triageCasesWord} · {t.triageEndsWord} {hall.lastSlotEnd}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Dynamic Cause-List Table / Mobile Cards */}
          <div className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-xl overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[#E4E0D8]">
              <div>
                <h3 className="text-base font-semibold text-[#18181B]">
                  {t.triageTableTitle} ({displayedRows.length})
                </h3>
                <p className="text-xs text-[#57534E]">{t.triageTableSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => downloadCauseListPdf(districtFilter, displayedRows)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium border border-[#E4E0D8] bg-[#F8F6F1] text-[#18181B] rounded-lg hover:bg-[#EFECE4] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{t.triageExportPdfBtn}</span>
              </button>
            </div>

            {/* Mobile Stacked Cause-List Cards */}
            <div className="md:hidden divide-y divide-[#E4E0D8]">
              {displayedRows.map((c) => (
                <div key={c.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                        {translateSlot(c.scheduledSlot)}
                      </span>
                      <span className="text-[#57534E] ml-2">
                        ({c.durationMinutes} {t.predictMinutesShort})
                      </span>
                    </div>
                    <span className="font-mono-tabular font-semibold text-[#18181B] shrink-0">
                      {t.triageColScore}: {computePriorityScore(c)}
                    </span>
                  </div>

                  <div>
                    <p className="font-semibold text-sm text-[#18181B] leading-snug">{c.title}</p>
                    <p className="text-[11px] text-[#57534E] mt-1">
                      <span className="font-mono-tabular">{c.caseNumber}</span>
                      <span className="mx-1.5">·</span>
                      <span>{getDistrictLabel(c.district, language)}</span>
                      <span className="mx-1.5">·</span>
                      <span
                        className={
                          c.urgencyLevel === 'critical'
                            ? 'text-[#B91C1C] font-semibold'
                            : c.urgencyLevel === 'high'
                            ? 'text-[#B45309] font-semibold'
                            : 'text-[#15803D] font-semibold'
                        }
                      >
                        {t.triageUrgencyOptions?.[c.urgencyLevel] || c.urgencyLevel}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E0D8]/70">
                    <div className="text-[#3F3F46]">
                      <span className="font-medium">{translateHallName(c.courtHall)}</span>
                      <span className="mx-1.5 text-[#57534E]">·</span>
                      <span className="text-[#57534E]">{translateCategory(c.caseCategory)}</span>
                    </div>

                    {c.status === 'heard' ? (
                      <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> {t.triageStatusHeard}
                      </span>
                    ) : String(c.id).startsWith('seed-') || String(c.id).startsWith('local-') ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLocalSeedCases((prev) =>
                            prev.map((item) =>
                              item.id === c.id ? { ...item, status: 'heard' } : item
                            )
                          )
                        }
                        className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#1E3A8A] bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg hover:border-[#1E3A8A] cursor-pointer"
                      >
                        {t.triageMarkHeardBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMarkHeard && onMarkHeard(c.id)}
                        className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-[#1E3A8A] bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg hover:border-[#1E3A8A] cursor-pointer"
                      >
                        {t.triageMarkHeardBtn}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Cause-List Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E0D8] bg-[#F8F6F1] text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                    <th className="py-3 px-4">{t.triageColSlot}</th>
                    <th className="py-3 px-4">{t.triageColCase}</th>
                    <th className="py-3 px-4">{t.triageColHall}</th>
                    <th className="py-3 px-4 text-right">{t.triageColScore}</th>
                    <th className="py-3 px-4 text-right">{t.triageColAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E0D8] text-xs">
                  {displayedRows.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8F6F1]/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono-tabular font-medium text-[#1E3A8A] whitespace-nowrap">
                        {translateSlot(c.scheduledSlot)}
                        <div className="text-[11px] text-[#57534E]">
                          {c.durationMinutes} {t.predictMinutesShort}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#18181B]">{c.title}</div>
                        <div className="text-[11px] text-[#57534E] mt-0.5">
                          <span className="font-mono-tabular">{c.caseNumber}</span>
                          <span className="mx-1.5">·</span>
                          <span>{getDistrictLabel(c.district, language)}</span>
                          <span className="mx-1.5">·</span>
                          <span
                            className={
                              c.urgencyLevel === 'critical'
                                ? 'text-[#B91C1C] font-semibold'
                                : c.urgencyLevel === 'high'
                                ? 'text-[#B45309] font-semibold'
                                : 'text-[#15803D] font-semibold'
                            }
                          >
                            {t.triageUrgencyOptions?.[c.urgencyLevel] || c.urgencyLevel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#3F3F46]">
                        <div>{translateHallName(c.courtHall)}</div>
                        <div className="text-[11px] text-[#57534E]">
                          {translateCategory(c.caseCategory)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-[#18181B]">
                        {computePriorityScore(c)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {c.status === 'heard' ? (
                          <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                            <CheckCircle className="w-3.5 h-3.5" /> {t.triageStatusHeard}
                          </span>
                        ) : String(c.id).startsWith('seed-') || String(c.id).startsWith('local-') ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLocalSeedCases((prev) =>
                                prev.map((item) =>
                                  item.id === c.id ? { ...item, status: 'heard' } : item
                                )
                              )
                            }
                            className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                          >
                            {t.triageMarkHeardBtn}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onMarkHeard && onMarkHeard(c.id)}
                            className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                          >
                            {t.triageMarkHeardBtn}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

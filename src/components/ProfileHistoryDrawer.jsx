import React, { useEffect, useState } from 'react';
import { X, LogOut, Trash2, Download, UserCheck, History } from 'lucide-react';
import { ODISHA_DISTRICTS, getDistrictLabel } from '../data/lawsData.js';
import { LANGUAGES } from '../data/translations.js';
import { downloadFirPdf } from '../utils/pdfGenerator.js';

export default function ProfileHistoryDrawer({
  open,
  onClose,
  t,
  language = 'en',
  user,
  profile,
  historyItems,
  firItems,
  onSaveProfile,
  onDeleteHistory,
  onLogout,
  onLanguageChange,
}) {
  const [form, setForm] = useState({
    displayName: '',
    preferredLanguage: 'en',
    district: ODISHA_DISTRICTS[0],
    phone: '',
    role: 'citizen',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [activeTab, setActiveTab] = useState('history');

  useEffect(() => {
    if (profile) {
      setForm({
        displayName: profile.displayName || user?.displayName || '',
        preferredLanguage: profile.preferredLanguage || 'en',
        district: profile.district || ODISHA_DISTRICTS[0],
        phone: profile.phone || '',
        role: profile.role || 'citizen',
      });
    }
  }, [profile, user]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await onSaveProfile(form);
      if (onLanguageChange) onLanguageChange(form.preferredLanguage);
      setSavedMsg(t.profileSavedMsg);
    } catch (err) {
      setSavedMsg(err.message || t.predictErrorFail);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35">
      <div className="w-full sm:max-w-lg bg-white h-full max-h-[100dvh] flex flex-col border-l border-[#E4E0D8]">
        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-4 border-b border-[#E4E0D8]">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-[#18181B] truncate">
              {profile?.displayName || user?.displayName || t.profileCitizenFallback}
            </h3>
            <p className="text-xs text-[#57534E] truncate">{user?.phoneNumber || user?.email}</p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-[#B91C1C] border border-[#FECACA] bg-[#FEF2F2] rounded-lg hover:bg-[#FEE2E2] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>{t.logout}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.profile}
              className="w-10 h-10 flex items-center justify-center text-[#57534E] hover:text-[#18181B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex border-b border-[#E4E0D8] px-4 sm:px-6 bg-[#F8F6F1] gap-5 sm:gap-6 overflow-x-auto whitespace-nowrap shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
              activeTab === 'history'
                ? 'border-[#1E3A8A] text-[#1E3A8A]'
                : 'border-transparent text-[#57534E]'
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.profileTabHistory} ({historyItems.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('firs')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === 'firs'
                ? 'border-[#1E3A8A] text-[#1E3A8A]'
                : 'border-transparent text-[#57534E]'
            }`}
          >
            {t.profileTabFirs} ({firItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
              activeTab === 'profile'
                ? 'border-[#1E3A8A] text-[#1E3A8A]'
                : 'border-transparent text-[#57534E]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{t.profileTabEdit}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'history' && (
            <div className="space-y-3">
              {historyItems.length === 0 ? (
                <p className="text-sm text-[#57534E] py-8 text-center">{t.profileEmptyHistory}</p>
              ) : (
                historyItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 border border-[#E4E0D8] rounded-xl bg-[#F8F6F1]/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-[#57534E] mb-1">
                          <span className="font-mono-tabular">{item.referenceNumber}</span>
                          <span className="mx-1.5">·</span>
                          <span>{getDistrictLabel(item.district, language)}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#18181B]">{item.title}</h4>
                        <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{item.summary}</p>
                        {Array.isArray(item.sections) && item.sections.length > 0 && (
                          <p className="text-[11px] font-mono-tabular text-[#3F3F46] mt-2">
                            {item.sections.join(' · ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteHistory(item.id)}
                        aria-label="Delete"
                        className="p-1.5 text-[#78716C] hover:text-[#B91C1C] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'firs' && (
            <div className="space-y-3">
              {firItems.length === 0 ? (
                <p className="text-sm text-[#57534E] py-8 text-center">{t.profileEmptyFirs}</p>
              ) : (
                firItems.map((fir) => (
                  <div key={fir.id} className="p-4 border border-[#E4E0D8] rounded-xl bg-white">
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <span className="text-xs font-mono-tabular font-semibold text-[#1E3A8A]">
                        {fir.referenceNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => downloadFirPdf(fir)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] hover:text-[#1E3A8A] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t.metricPdfValue}</span>
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-[#18181B]">
                      {fir.offenceCategory} — {fir.policeStation}
                    </p>
                    <p className="text-xs text-[#57534E] mt-1 line-clamp-2">{fir.narrative}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.profileLabelName}
                </label>
                <input
                  type="text"
                  required
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.profileLabelLang}
                </label>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.profileLabelDistrict}
                </label>
                <select
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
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
                  {t.profileLabelPhone}
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={t.profilePhonePlaceholder}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.profileLabelRole}
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  <option value="citizen">{t.profileRoleCitizen}</option>
                  <option value="volunteer">{t.profileRoleVolunteer}</option>
                </select>
              </div>

              {savedMsg && <p className="text-xs text-[#15803D] font-medium">{savedMsg}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
              >
                {saving ? t.profileSavingBtn : t.profileSaveBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

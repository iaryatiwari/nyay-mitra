import React, { useEffect, useState } from 'react';
import { Download, Sparkles, Send, CheckCircle2, Loader2, FileText, Scale } from 'lucide-react';
import { ODISHA_DISTRICTS, getDistrictLabel } from '../data/lawsData.js';
import {
  FIR_PROFILE_ORDER,
  FIR_REPORT_PROFILES,
  NOTICE_PROFILE_ORDER,
  NOTICE_REPORT_PROFILES,
  getAllDefaultNoticeDemands,
  getAllDefaultNoticeSubjects,
  isNoticeLikeCategory,
  resolveFirProfileKey,
  resolveNoticeProfileKey,
} from '../data/legalReportProfiles.js';
import {
  downloadFirPdf,
  downloadLegalNoticePdf,
  downloadWordDoc,
  fillLegalTemplate,
} from '../utils/pdfGenerator.js';

export default function FirAndNoticeBuilder({
  t,
  language,
  user,
  prefillData,
  onSubmitFir,
  onSaveNoticeHistory,
  onRequireSignIn,
}) {
  const [activeTab, setActiveTab] = useState('fir');
  const [firTemplateType, setFirTemplateType] = useState('fir');

  const langKey = language === 'hi' || language === 'or' ? language : 'en';

  // FIR State (includes category-specific extra fields for all 6 crime profiles)
  const [fir, setFir] = useState({
    referenceNumber: `101-${Date.now().toString().slice(-6)}`,
    complainantName: '',
    complainantContact: '',
    district: ODISHA_DISTRICTS[0],
    policeStation: '',
    incidentDate: new Date().toISOString().slice(0, 10),
    incidentPlace: '',
    suspectDetails: '',
    offenceCategory: t.firOffenceOptions[0],
    stolenProperty: '',
    estimatedValue: '',
    deviceDetails: '',
    imeiNumber: '',
    cyberAmount: '',
    transactionId: '',
    fraudChannel: '',
    relationshipOrContext: '',
    reliefSought: '',
    injuryMlcStatus: '',
    witnessDetails: '',
    fraudAmountOrDoc: '',
    evidenceList: '',
    narrative: '',
  });

  // Legal Notice State (includes category-specific extra fields for all 5 notice profiles)
  const [notice, setNotice] = useState(() => {
    const initialProfile = NOTICE_REPORT_PROFILES[NOTICE_PROFILE_ORDER[0]][langKey] || NOTICE_REPORT_PROFILES[NOTICE_PROFILE_ORDER[0]].en;
    return {
      referenceNumber: `201-${Date.now().toString().slice(-6)}`,
      noticeType: t.noticeOptions[0],
      district: ODISHA_DISTRICTS[0],
      senderName: '',
      senderAddress: '',
      recipientName: '',
      recipientAddress: '',
      subject: initialProfile.defaultSubject || t.noticeDefaultSubject,
      claimAmount: '',
      keyDate: '',
      propertyAddress: '',
      referenceDoc: '',
      facts: '',
      demand: initialProfile.defaultDemand || t.noticeDefaultDemand,
      cureDays: '15',
    };
  });

  const [polishing, setPolishing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Preserve selected FIR and Notice category index across language switches
  useEffect(() => {
    const allDefaultSubjects = new Set([...getAllDefaultNoticeSubjects(), t.noticeDefaultSubject]);
    const allDefaultDemands = new Set([...getAllDefaultNoticeDemands(), t.noticeDefaultDemand]);

    setFir((prev) => {
      const fKey = resolveFirProfileKey(prev.offenceCategory, firTemplateType);
      const idx = Math.max(0, FIR_PROFILE_ORDER.indexOf(fKey));
      return {
        ...prev,
        offenceCategory: t.firOffenceOptions[idx] || t.firOffenceOptions[0],
      };
    });

    setNotice((prev) => {
      const nKey = resolveNoticeProfileKey(prev.noticeType);
      const idx = Math.max(0, NOTICE_PROFILE_ORDER.indexOf(nKey));
      const nextProfile = NOTICE_REPORT_PROFILES[nKey][langKey] || NOTICE_REPORT_PROFILES[nKey].en;
      const currentSubject = String(prev.subject || '').trim();
      const currentDemand = String(prev.demand || '').trim();
      return {
        ...prev,
        noticeType: t.noticeOptions[idx] || t.noticeOptions[0],
        subject:
          !currentSubject || allDefaultSubjects.has(currentSubject)
            ? nextProfile.defaultSubject
            : prev.subject,
        demand:
          !currentDemand || allDefaultDemands.has(currentDemand)
            ? nextProfile.defaultDemand
            : prev.demand,
      };
    });
  }, [language, t, langKey]);

  // Route AI Situation Predictor prefill accurately in en/hi/or
  useEffect(() => {
    if (!prefillData) return;

    if (isNoticeLikeCategory(prefillData.category)) {
      const nKey = resolveNoticeProfileKey(prefillData.category);
      const idx = Math.max(0, NOTICE_PROFILE_ORDER.indexOf(nKey));
      const mappedNoticeType = t.noticeOptions[idx] || t.noticeOptions[0];
      const profile = NOTICE_REPORT_PROFILES[nKey][langKey] || NOTICE_REPORT_PROFILES[nKey].en;
      setActiveTab('notice');
      setNotice((prev) => ({
        ...prev,
        district: prefillData.district || prev.district,
        noticeType: mappedNoticeType,
        subject: profile.defaultSubject,
        demand: profile.defaultDemand,
        facts: prefillData.narrative || prev.facts,
      }));
    } else {
      const fKey = resolveFirProfileKey(prefillData.category);
      const idx = Math.max(0, FIR_PROFILE_ORDER.indexOf(fKey));
      const mappedOffence = t.firOffenceOptions[idx] || t.firOffenceOptions[0];
      setActiveTab('fir');
      setFirTemplateType((prevType) => {
        if (prevType === 'sp-complaint') return 'sp-complaint';
        return fKey === 'stolen_phone' ? 'stolen-phone-fir' : 'fir';
      });
      setFir((prev) => ({
        ...prev,
        district: prefillData.district || prev.district,
        offenceCategory: mappedOffence,
        narrative: prefillData.narrative || prev.narrative,
      }));
    }
  }, [prefillData, langKey, t]);

  useEffect(() => {
    if (user?.displayName) {
      setFir((prev) => ({ ...prev, complainantName: prev.complainantName || user.displayName }));
      setNotice((prev) => ({ ...prev, senderName: prev.senderName || user.displayName }));
    }
  }, [user]);

  const activeFirKey = resolveFirProfileKey(fir.offenceCategory, firTemplateType);
  const activeFirGroup = FIR_REPORT_PROFILES[activeFirKey];
  const activeFirProfile = activeFirGroup[langKey] || activeFirGroup.en;

  const activeNoticeKey = resolveNoticeProfileKey(notice.noticeType);
  const activeNoticeGroup = NOTICE_REPORT_PROFILES[activeNoticeKey];
  const activeNoticeProfile = activeNoticeGroup[langKey] || activeNoticeGroup.en;

  function handleFirTemplateChange(nextTemplateType) {
    setFirTemplateType(nextTemplateType);
    if (nextTemplateType === 'stolen-phone-fir') {
      const phoneIdx = FIR_PROFILE_ORDER.indexOf('stolen_phone');
      setFir((prev) => ({
        ...prev,
        offenceCategory: t.firOffenceOptions[phoneIdx] || prev.offenceCategory,
      }));
    }
  }

  function handleFirCategoryChange(nextCategory) {
    const fKey = resolveFirProfileKey(nextCategory);
    setFir((prev) => ({ ...prev, offenceCategory: nextCategory }));
    setFirTemplateType((prevType) => {
      if (prevType === 'sp-complaint') return 'sp-complaint';
      return fKey === 'stolen_phone' ? 'stolen-phone-fir' : 'fir';
    });
  }

  function handleNoticeCategoryChange(nextNoticeType) {
    const nKey = resolveNoticeProfileKey(nextNoticeType);
    const nextProfile = NOTICE_REPORT_PROFILES[nKey][langKey] || NOTICE_REPORT_PROFILES[nKey].en;
    const allDefaultSubjects = new Set([...getAllDefaultNoticeSubjects(), t.noticeDefaultSubject]);
    const allDefaultDemands = new Set([...getAllDefaultNoticeDemands(), t.noticeDefaultDemand]);

    setNotice((prev) => {
      const currentSubject = String(prev.subject || '').trim();
      const currentDemand = String(prev.demand || '').trim();
      return {
        ...prev,
        noticeType: nextNoticeType,
        subject:
          !currentSubject || allDefaultSubjects.has(currentSubject)
            ? nextProfile.defaultSubject
            : prev.subject,
        demand:
          !currentDemand || allDefaultDemands.has(currentDemand)
            ? nextProfile.defaultDemand
            : prev.demand,
      };
    });
  }

  async function handlePolish(type) {
    const raw = type === 'fir' ? fir.narrative : notice.facts;
    if (!raw.trim()) {
      setStatusMessage(t.firMsgNeedNotes);
      return;
    }
    setPolishing(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/polish-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docType: type,
          category: type === 'fir' ? fir.offenceCategory : notice.noticeType,
          templateType: type === 'fir' ? firTemplateType : 'notice',
          details: raw,
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t.predictErrorFail);
      if (type === 'fir') {
        setFir((prev) => ({ ...prev, narrative: data.draftedText }));
      } else {
        setNotice((prev) => ({ ...prev, facts: data.draftedText }));
      }
    } catch (err) {
      setStatusMessage(err.message || t.predictErrorFail);
    } finally {
      setPolishing(false);
    }
  }

  async function handleFirSubmit(e) {
    e.preventDefault();
    if (
      !fir.complainantName ||
      fir.complainantName.trim().length < 2 ||
      !fir.complainantContact ||
      fir.complainantContact.trim().length < 6 ||
      !fir.policeStation ||
      fir.policeStation.trim().length < 2 ||
      !fir.incidentPlace ||
      fir.incidentPlace.trim().length < 2 ||
      !fir.narrative ||
      fir.narrative.trim().length < 10
    ) {
      setStatusMessage(
        'Please fill all required fields: Name (2+ chars), Contact (6+ chars), Police Station (2+ chars), Place (2+ chars), and Narrative (10+ chars).'
      );
      return;
    }
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSubmitting(true);
    setStatusMessage('');
    try {
      // Merge only non-empty crime-specific extra fields into narrative so Firestore hasOnly(...) schema stays strict
      const extraLines = activeFirGroup.extraFieldKeys
        .map((key) => {
          const val = String(fir[key] || '').trim();
          if (!val) return null;
          const label = t.firFieldLabels?.[key]?.label || key;
          return `${label}: ${val}`;
        })
        .filter(Boolean);

      const enrichedNarrative =
        extraLines.length > 0
          ? `${fir.narrative.trim()}\n[${extraLines.join(' | ')}]`
          : fir.narrative.trim();

      const firestoreFirPayload = {
        referenceNumber: fir.referenceNumber,
        complainantName: fir.complainantName,
        complainantContact: fir.complainantContact,
        district: fir.district,
        policeStation: fir.policeStation,
        incidentDate: fir.incidentDate,
        incidentPlace: fir.incidentPlace,
        suspectDetails: fir.suspectDetails,
        offenceCategory: fir.offenceCategory,
        narrative: enrichedNarrative,
        status: 'submitted',
      };

      await onSubmitFir(firestoreFirPayload);
      setStatusMessage(`${t.firMsgSavedPrefix} ${fir.referenceNumber}`);
    } catch (err) {
      setStatusMessage(err.message || t.predictErrorFail);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNoticeSaveAndDownload(e) {
    e.preventDefault();
    if (!notice.senderName || !notice.recipientName || !notice.facts) {
      setStatusMessage(t.firMsgNoticeFields);
      return;
    }
    downloadLegalNoticePdf(notice);
    if (user && onSaveNoticeHistory) {
      const extraNoticeSummary = activeNoticeGroup.extraFieldKeys
        .map((key) => {
          const val = String(notice[key] || '').trim();
          if (!val) return null;
          const label = t.noticeFieldLabels?.[key]?.label || key;
          return `${label}: ${val}`;
        })
        .filter(Boolean)
        .join(' | ');

      const detailsText = extraNoticeSummary
        ? `${notice.facts.trim()}\n[${extraNoticeSummary}]`
        : notice.facts.trim();

      await onSaveNoticeHistory({
        type: 'notice',
        title: `${notice.noticeType} — ${notice.recipientName}`,
        summary: notice.subject,
        category: notice.noticeType,
        district: notice.district,
        referenceNumber: notice.referenceNumber,
        urgency: 'high',
        sections: [activeNoticeProfile.laws],
        detailsText,
      });
    }
    setStatusMessage(`${t.firMsgNoticeSavedPrefix} ${notice.referenceNumber}`);
  }

  const localizedFirData = { ...fir, district: getDistrictLabel(fir.district, language) };
  const localizedNoticeData = { ...notice, district: getDistrictLabel(notice.district, language) };
  const firPreviewText = fillLegalTemplate(firTemplateType, localizedFirData, language);
  const noticePreviewText = fillLegalTemplate('notice', localizedNoticeData, language);

  return (
    <section id="fir-section" className="py-8 sm:py-10 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-[#57534E] mb-2">
              {t.firKicker}
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#18181B] headline-balance mb-3">
              {t.firTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">{t.firSubtitle}</p>
          </div>

          <div className="inline-flex flex-wrap sm:flex-nowrap items-center p-1 bg-[#EFECE4] border border-[#E4E0D8] rounded-lg w-full md:w-auto shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                setActiveTab('fir');
                setStatusMessage('');
              }}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 min-h-[40px] text-xs font-semibold rounded-md transition-colors text-center cursor-pointer ${
                activeTab === 'fir'
                  ? 'bg-white text-[#18181B] shadow-sm'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {t.firTabPolice}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('notice');
                setStatusMessage('');
              }}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 min-h-[40px] text-xs font-semibold rounded-md transition-colors text-center cursor-pointer ${
                activeTab === 'notice'
                  ? 'bg-white text-[#18181B] shadow-sm'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {t.firTabNotice}
            </button>
          </div>
        </div>

        {activeTab === 'fir' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <form
              onSubmit={handleFirSubmit}
              className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.firTemplateLabel}
                </label>
                <select
                  value={firTemplateType}
                  onChange={(e) => handleFirTemplateChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                >
                  <option value="fir">{t.firTemplates.fir}</option>
                  <option value="stolen-phone-fir">{t.firTemplates['stolen-phone-fir']}</option>
                  <option value="sp-complaint">{t.firTemplates['sp-complaint']}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fir.complainantName}
                    onChange={(e) => setFir({ ...fir, complainantName: e.target.value })}
                    placeholder={t.firNamePlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firContactLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fir.complainantContact}
                    onChange={(e) => setFir({ ...fir, complainantContact: e.target.value })}
                    placeholder={t.firContactPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firDistrictLabel}
                  </label>
                  <select
                    value={fir.district}
                    onChange={(e) => setFir({ ...fir, district: e.target.value })}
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
                    {t.firStationLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fir.policeStation}
                    onChange={(e) => setFir({ ...fir, policeStation: e.target.value })}
                    placeholder={t.firStationPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firDateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={fir.incidentDate}
                    onChange={(e) => setFir({ ...fir, incidentDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firCategoryLabel}
                  </label>
                  <select
                    value={fir.offenceCategory}
                    onChange={(e) => handleFirCategoryChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  >
                    {t.firOffenceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Applicable Statutes Read-Only Box */}
              <div className="p-3 bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1E3A8A] mb-1">
                  <Scale className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.firApplicableLawsLabel}</span>
                </div>
                <p className="text-xs text-[#3F3F46] leading-relaxed">{activeFirProfile.laws}</p>
              </div>

              {/* Crime-specific Fields (ONLY activeFirGroup.extraFieldKeys) */}
              {activeFirGroup.extraFieldKeys.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg">
                  {activeFirGroup.extraFieldKeys.map((fieldKey, idx) => {
                    const meta = t.firFieldLabels?.[fieldKey] || { label: fieldKey, placeholder: '' };
                    const isFullRow =
                      activeFirGroup.extraFieldKeys.length === 3 && idx === 2;
                    return (
                      <div key={fieldKey} className={isFullRow ? 'sm:col-span-2' : ''}>
                        <label className="block text-xs font-medium text-[#18181B] mb-1">
                          {meta.label}
                        </label>
                        <input
                          type="text"
                          value={fir[fieldKey] || ''}
                          onChange={(e) => setFir({ ...fir, [fieldKey]: e.target.value })}
                          placeholder={meta.placeholder}
                          className={`w-full px-3 py-2 text-sm bg-white border border-[#E4E0D8] rounded-lg ${
                            fieldKey === 'imeiNumber' || fieldKey === 'transactionId'
                              ? 'font-mono-tabular'
                              : ''
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firPlaceLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fir.incidentPlace}
                    onChange={(e) => setFir({ ...fir, incidentPlace: e.target.value })}
                    placeholder={t.firPlacePlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.firSuspectLabel}
                  </label>
                  <input
                    type="text"
                    value={fir.suspectDetails}
                    onChange={(e) => setFir({ ...fir, suspectDetails: e.target.value })}
                    placeholder={t.firSuspectPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-medium text-[#18181B]">{t.firFactsLabel}</label>
                  <button
                    type="button"
                    disabled={polishing}
                    onClick={() => handlePolish('fir')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline py-1 cursor-pointer"
                  >
                    {polishing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{t.firPolishBtn}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={fir.narrative}
                  onChange={(e) => setFir({ ...fir, narrative: e.target.value })}
                  placeholder={t.firFactsPlaceholder}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                />
              </div>

              {statusMessage && (
                <div className="flex items-start gap-2 text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{submitting ? t.firSavingBtn : t.firSaveBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadFirPdf(fir, firTemplateType)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium border border-[#E4E0D8] bg-[#F8F6F1] text-[#18181B] rounded-lg hover:bg-[#EFECE4] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t.firPdfBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadWordDoc(
                      fir.referenceNumber,
                      firTemplateType === 'sp-complaint'
                        ? t.firHeadingSp
                        : firTemplateType === 'stolen-phone-fir'
                        ? t.firHeadingPhone
                        : t.firHeadingDefault,
                      firPreviewText
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium border border-[#E4E0D8] bg-white text-[#18181B] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{t.firWordBtn}</span>
                </button>
              </div>
            </form>

            {/* Live Formal FIR Template Preview */}
            <div className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 md:p-8 font-serif text-sm text-[#18181B] min-w-0">
              <div className="text-center border-b border-[#E4E0D8] pb-4 mb-5">
                <p className="text-xs font-sans uppercase tracking-wider text-[#57534E]">
                  {t.firLivePreviewLabel}
                </p>
                <h3 className="text-lg sm:text-xl font-semibold mt-1">
                  {firTemplateType === 'sp-complaint'
                    ? t.firHeadingSp
                    : firTemplateType === 'stolen-phone-fir'
                    ? t.firHeadingPhone
                    : t.firHeadingDefault}
                </h3>
              </div>

              <pre className="whitespace-pre-wrap break-words overflow-x-auto font-serif text-xs md:text-sm leading-relaxed text-[#27272A]">
                {firPreviewText}
              </pre>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <form
              onSubmit={handleNoticeSaveAndDownload}
              className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeCategoryLabel}
                  </label>
                  <select
                    value={notice.noticeType}
                    onChange={(e) => handleNoticeCategoryChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  >
                    {t.noticeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeDistrictLabel}
                  </label>
                  <select
                    value={notice.district}
                    onChange={(e) => setNotice({ ...notice, district: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  >
                    {ODISHA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {getDistrictLabel(d, language)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Applicable Statutes Read-Only Box for Notice */}
              <div className="p-3 bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1E3A8A] mb-1">
                  <Scale className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.firApplicableLawsLabel}</span>
                </div>
                <p className="text-xs text-[#3F3F46] leading-relaxed">{activeNoticeProfile.laws}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeSenderLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={notice.senderName}
                    onChange={(e) => setNotice({ ...notice, senderName: e.target.value })}
                    placeholder={t.noticeSenderPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeRecipientLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={notice.recipientName}
                    onChange={(e) => setNotice({ ...notice, recipientName: e.target.value })}
                    placeholder={t.noticeRecipientPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeSenderAddrLabel}
                  </label>
                  <input
                    type="text"
                    value={notice.senderAddress}
                    onChange={(e) => setNotice({ ...notice, senderAddress: e.target.value })}
                    placeholder={t.noticeSenderAddrPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeRecipientAddrLabel}
                  </label>
                  <input
                    type="text"
                    value={notice.recipientAddress}
                    onChange={(e) => setNotice({ ...notice, recipientAddress: e.target.value })}
                    placeholder={t.noticeRecipientAddrPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
              </div>

              {/* Notice-specific Fields (ONLY activeNoticeGroup.extraFieldKeys) */}
              {activeNoticeGroup.extraFieldKeys.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg">
                  {activeNoticeGroup.extraFieldKeys.map((fieldKey) => {
                    const meta = t.noticeFieldLabels?.[fieldKey] || { label: fieldKey, placeholder: '' };
                    return (
                      <div key={fieldKey}>
                        <label className="block text-xs font-medium text-[#18181B] mb-1">
                          {meta.label}
                        </label>
                        <input
                          type="text"
                          value={notice[fieldKey] || ''}
                          onChange={(e) => setNotice({ ...notice, [fieldKey]: e.target.value })}
                          placeholder={meta.placeholder}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E4E0D8] rounded-lg"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.noticeSubjectLabel}
                </label>
                <input
                  type="text"
                  value={notice.subject}
                  onChange={(e) => setNotice({ ...notice, subject: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-medium text-[#18181B]">{t.noticeFactsLabel}</label>
                  <button
                    type="button"
                    disabled={polishing}
                    onClick={() => handlePolish('notice')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline py-1 cursor-pointer"
                  >
                    {polishing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{t.firPolishBtn}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={notice.facts}
                  onChange={(e) => setNotice({ ...notice, facts: e.target.value })}
                  placeholder={t.noticeFactsPlaceholder}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeDemandLabel}
                  </label>
                  <input
                    type="text"
                    value={notice.demand}
                    onChange={(e) => setNotice({ ...notice, demand: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    {t.noticeDaysLabel}
                  </label>
                  <input
                    type="number"
                    min="7"
                    max="45"
                    value={notice.cureDays}
                    onChange={(e) => setNotice({ ...notice, cureDays: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg tabular-nums"
                  />
                </div>
              </div>

              {statusMessage && (
                <div className="flex items-start gap-2 text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t.noticeDownloadPdfBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadWordDoc(
                      notice.referenceNumber,
                      `${t.noticeLiveHeading} - ${notice.noticeType}`,
                      noticePreviewText
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium border border-[#E4E0D8] bg-white text-[#18181B] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{t.firWordBtn}</span>
                </button>
              </div>
            </form>

            {/* Live Legal Notice Preview */}
            <div className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 md:p-8 font-serif text-sm text-[#18181B] min-w-0">
              <div className="text-center border-b border-[#E4E0D8] pb-4 mb-5">
                <p className="text-xs font-sans uppercase tracking-wider text-[#57534E]">
                  {t.firLivePreviewLabel}
                </p>
                <h3 className="text-lg sm:text-xl font-semibold mt-1">{t.noticeLiveHeading}</h3>
              </div>

              <pre className="whitespace-pre-wrap break-words overflow-x-auto font-serif text-xs md:text-sm leading-relaxed text-[#27272A]">
                {noticePreviewText}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

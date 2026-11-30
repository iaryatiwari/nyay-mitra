import React, { useEffect, useState } from 'react';
import { X, Send, Loader2, MessageSquare, FileCheck2, Download, FileText, ExternalLink } from 'lucide-react';
import { downloadFirPdf, downloadWordDoc, fillLegalTemplate } from '../utils/pdfGenerator.js';
import { getDistrictLabel } from '../data/lawsData.js';

function getChatLanguages(uiLanguage) {
  const autoLabel =
    uiLanguage === 'hi'
      ? 'स्वतः पहचान (22 भाषाएं)'
      : uiLanguage === 'or'
      ? 'ସ୍ୱୟଂଚାଳିତ ଭାଷା (22 ଭାଷା)'
      : 'Auto-Detect (22 Languages + Hinglish)';
  const englishLabel =
    uiLanguage === 'hi' ? 'अंग्रेज़ी' : uiLanguage === 'or' ? 'ଇଂରାଜୀ' : 'English';

  return [
    { code: 'auto', label: autoLabel },
    { code: 'en', label: englishLabel },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'hinglish', label: 'हिंग्लिश' },
    { code: 'or', label: 'ଓଡ଼ିଆ' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'mr', label: 'मराठी' },
    { code: 'gu', label: 'ગુજરાતી' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'ml', label: 'മലയാളം' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ' },
    { code: 'ur', label: 'اردو' },
  ];
}

export default function AssistantDrawer({ open, onClose, t, language, district }) {
  const [chatLanguage, setChatLanguage] = useState(language || 'auto');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: t.assistantWelcome,
      sources: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick Inline Complaint Mini-Form (Stolen Phone / Immediate Draft)
  const [showMiniForm, setShowMiniForm] = useState(false);
  const [quickForm, setQuickForm] = useState({
    complainantName: '',
    incidentDate: new Date().toISOString().slice(0, 10),
    incidentPlace: '',
    policeStation: '',
    deviceDetails: '',
    imeiNumber: '',
  });
  const [generatedDraft, setGeneratedDraft] = useState(null);

  useEffect(() => {
    setChatLanguage(language || 'auto');
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', text: t.assistantWelcome, sources: [] }];
      }
      return prev;
    });
  }, [language, t.assistantWelcome]);

  if (!open) return null;

  async function sendMessage(textToSend) {
    const queryText = (textToSend ?? input).trim();
    if (!queryText || loading) return;

    const updatedMessages = [...messages, { role: 'user', text: queryText }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, text: m.text })),
          language: chatLanguage,
          district,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t.predictErrorFail);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply, sources: data.sources || [] },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `${err.message || t.predictErrorFail}`,
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleQuickDraftSubmit(e) {
    e.preventDefault();
    const firPayload = {
      referenceNumber: `101-${Date.now().toString().slice(-5)}`,
      complainantName: quickForm.complainantName,
      complainantContact: '-',
      district: getDistrictLabel(district, language),
      policeStation: quickForm.policeStation || t.firTemplates.fir,
      incidentDate: quickForm.incidentDate,
      incidentPlace: quickForm.incidentPlace,
      suspectDetails: '-',
      offenceCategory: t.firOffenceOptions?.[1] || 'Stolen Mobile Phone',
      deviceDetails: quickForm.deviceDetails,
      imeiNumber: quickForm.imeiNumber,
      narrative: `${quickForm.incidentDate} · ${quickForm.incidentPlace} · ${quickForm.deviceDetails} (${quickForm.imeiNumber})`,
    };
    const draftText = fillLegalTemplate('stolen-phone-fir', firPayload, language);
    setGeneratedDraft({ firPayload, draftText });
    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: draftText,
        sources: [],
      },
    ]);
    setShowMiniForm(false);
  }

  const chatLanguages = getChatLanguages(language);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35">
      <div className="w-full sm:max-w-lg bg-white h-full max-h-[100dvh] flex flex-col border-l border-[#E4E0D8]">
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E4E0D8]">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquare className="w-5 h-5 text-[#1E3A8A] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#18181B] truncate">{t.assistantTitle}</h3>
              <p className="text-xs text-[#57534E] truncate">{t.assistantSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.assistantTitle}
            className="w-10 h-10 flex items-center justify-center text-[#57534E] hover:text-[#18181B] rounded-lg shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language & Quick Complaint Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2.5 bg-[#F8F6F1] border-b border-[#E4E0D8]">
          <select
            aria-label={t.profileLabelLang}
            value={chatLanguage}
            onChange={(e) => setChatLanguage(e.target.value)}
            className="text-xs bg-white border border-[#E4E0D8] rounded-md px-2.5 py-1.5 min-h-[36px] text-[#18181B] flex-1 min-w-[140px] sm:max-w-[210px]"
          >
            {chatLanguages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowMiniForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium bg-white border border-[#E4E0D8] text-[#1E3A8A] rounded-md hover:border-[#1E3A8A] cursor-pointer whitespace-nowrap"
          >
            <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
            <span>{showMiniForm ? t.assistantFormHide : t.assistantFormShow}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F8F6F1]">
          {showMiniForm && (
            <form
              onSubmit={handleQuickDraftSubmit}
              className="bg-white border border-[#E4E0D8] rounded-xl p-4 space-y-3"
            >
              <p className="text-xs font-semibold text-[#18181B]">{t.assistantFormTitle}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder={t.assistantFormName}
                  value={quickForm.complainantName}
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, complainantName: e.target.value })
                  }
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md"
                />
                <input
                  type="date"
                  required
                  value={quickForm.incidentDate}
                  onChange={(e) => setQuickForm({ ...quickForm, incidentDate: e.target.value })}
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md tabular-nums"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder={t.assistantFormPlace}
                  value={quickForm.incidentPlace}
                  onChange={(e) => setQuickForm({ ...quickForm, incidentPlace: e.target.value })}
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md"
                />
                <input
                  type="text"
                  placeholder={t.assistantFormStation}
                  value={quickForm.policeStation}
                  onChange={(e) => setQuickForm({ ...quickForm, policeStation: e.target.value })}
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder={t.assistantFormDevice}
                  value={quickForm.deviceDetails}
                  onChange={(e) => setQuickForm({ ...quickForm, deviceDetails: e.target.value })}
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md"
                />
                <input
                  type="text"
                  required
                  placeholder={t.assistantFormImei}
                  value={quickForm.imeiNumber}
                  onChange={(e) => setQuickForm({ ...quickForm, imeiNumber: e.target.value })}
                  className="px-2.5 py-2 text-sm sm:text-xs bg-[#F8F6F1] border border-[#E4E0D8] rounded-md font-mono-tabular"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 min-h-[40px] text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] cursor-pointer"
              >
                {t.assistantFormSubmit}
              </button>
            </form>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                msg.role === 'user'
                  ? 'ml-auto bg-[#1E3A8A] text-white'
                  : 'mr-auto bg-white border border-[#E4E0D8] text-[#18181B]'
              }`}
            >
              {msg.text}
              {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#E4E0D8] space-y-1">
                  <p className="text-[11px] font-semibold text-[#57534E]">
                    {t.assistantSourcesLabel}
                  </p>
                  {msg.sources.map((src, sIdx) => (
                    <a
                      key={sIdx}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-[11px] text-[#1E3A8A] hover:underline truncate"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{src.title}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}

          {generatedDraft && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadFirPdf(generatedDraft.firPayload, 'stolen-phone-fir')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E4E0D8] rounded-lg hover:border-[#1E3A8A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.assistantDownloadPdf}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadWordDoc(
                    generatedDraft.firPayload.referenceNumber,
                    t.firHeadingPhone,
                    generatedDraft.draftText
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E4E0D8] rounded-lg hover:border-[#1E3A8A] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t.assistantDownloadWord}</span>
              </button>
            </div>
          )}

          {loading && (
            <div className="mr-auto bg-white border border-[#E4E0D8] rounded-xl px-4 py-3 text-xs text-[#57534E] inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1E3A8A]" />
              <span>{t.assistantLoading}</span>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 border-t border-[#E4E0D8] bg-white space-y-2.5 sm:space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {t.assistantStarterPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="text-[11px] text-left px-2.5 py-1.5 bg-[#F8F6F1] border border-[#E4E0D8] rounded-md text-[#3F3F46] hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistantInputPlaceholder}
              className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[44px] text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="w-11 h-11 flex items-center justify-center bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

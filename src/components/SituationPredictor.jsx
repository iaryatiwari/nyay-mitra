import React, { useState } from 'react';
import { Upload, Scale, FileCheck2, AlertTriangle, Loader2, X } from 'lucide-react';
import { ODISHA_DISTRICTS, getDistrictLabel } from '../data/lawsData.js';

export default function SituationPredictor({
  t,
  language,
  district,
  onSaveHistory,
  onSendToFir,
}) {
  const [situation, setSituation] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState(district || ODISHA_DISTRICTS[0]);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMimeType, setImageMimeType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError(t.predictErrorSize);
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImagePreview(dataUrl);
      const parts = dataUrl.split(',');
      setImageBase64(parts[1] || '');
      setImageMimeType(file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImagePreview(null);
    setImageBase64(null);
    setImageMimeType(null);
  }

  async function handlePredict(e) {
    e.preventDefault();
    if (!situation.trim() && !imageBase64) {
      setError(t.predictErrorEmpty);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/predict-laws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation: situation.trim(),
          language,
          district: selectedDistrict,
          imageBase64,
          imageMimeType,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || t.predictErrorFail);
      }

      setResult(data);

      if (onSaveHistory) {
        await onSaveHistory({
          type: 'prediction',
          title: `${data.category || t.navPredict} (${getDistrictLabel(selectedDistrict, language)})`,
          summary: data.summary || situation.slice(0, 200),
          category: data.category || t.navPredict,
          district: selectedDistrict,
          referenceNumber: `101-${Date.now().toString().slice(-6)}`,
          urgency: data.urgency || 'standard',
          sections: (data.predictedLaws || []).map((l) => `${l.act} · ${l.section}`),
          detailsText: situation.trim() || data.extractedText || '',
        });
      }
    } catch (err) {
      setError(err.message || t.predictErrorFail);
    } finally {
      setLoading(false);
    }
  }

  const urgencyDisplay =
    t.urgencyLabels?.[result?.urgency] || String(result?.urgency || '').toUpperCase();

  return (
    <section id="predict-section" className="py-8 sm:py-10 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <p className="text-xs font-medium tracking-wider uppercase text-[#57534E] mb-2">
            {t.predictKicker}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#18181B] headline-balance mb-3">
            {t.predictTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">{t.predictSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Input Form */}
          <form
            onSubmit={handlePredict}
            className="lg:col-span-5 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 space-y-5"
          >
            <div>
              <label
                htmlFor="predict-district"
                className="block text-sm font-medium text-[#18181B] mb-1.5"
              >
                {t.predictDistrictLabel}
              </label>
              <select
                id="predict-district"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              >
                {ODISHA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {getDistrictLabel(d, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="situation-input"
                className="block text-sm font-medium text-[#18181B] mb-1.5"
              >
                {t.predictInputLabel}
              </label>
              <textarea
                id="situation-input"
                rows={5}
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder={t.predictInputPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg text-[#18181B] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-[#57534E] mb-2">{t.predictExamplesLabel}</p>
              <div className="space-y-1.5">
                {t.predictQuickScenarios.map((example, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSituation(example)}
                    className="w-full text-left text-xs text-[#57534E] hover:text-[#1E3A8A] py-2 px-3 min-h-[38px] rounded-lg bg-[#F8F6F1] hover:bg-[#EFECE4] transition-colors leading-snug cursor-pointer"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#18181B] mb-1.5">
                {t.predictOcrLabel}
              </span>
              {!imagePreview ? (
                <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#D6D0C4] rounded-lg bg-[#F8F6F1] text-sm text-[#57534E] hover:border-[#1E3A8A] hover:text-[#1E3A8A] cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>{t.predictUploadBtn}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between gap-3 p-2.5 border border-[#E4E0D8] rounded-lg bg-[#F8F6F1]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imagePreview}
                      alt={t.predictAttachedLabel}
                      className="w-12 h-12 object-cover rounded border border-[#E4E0D8]"
                    />
                    <span className="text-xs text-[#18181B] truncate">
                      {t.predictAttachedLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Remove"
                    className="p-1.5 text-[#57534E] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{t.predictBtnLoading}</span>
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4 shrink-0" />
                  <span>{t.predictBtnSubmit}</span>
                </>
              )}
            </button>
          </form>

          {/* Results Panel */}
          <div className="lg:col-span-7 bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-6 md:p-8 lg:min-h-[420px] min-w-0">
            {!result && !loading && (
              <div className="h-full flex flex-col justify-center py-10 sm:py-12 text-center max-w-md mx-auto">
                <Scale className="w-10 h-10 text-[#1E3A8A]/70 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-[#18181B] mb-2">
                  {t.predictReadyTitle}
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">{t.predictReadyBody}</p>
              </div>
            )}

            {loading && (
              <div className="space-y-4 py-6">
                <div className="h-5 w-1/3 bg-[#EFECE4] rounded animate-pulse" />
                <div className="h-8 w-3/4 bg-[#EFECE4] rounded animate-pulse" />
                <div className="h-24 w-full bg-[#F8F6F1] rounded animate-pulse" />
                <div className="h-24 w-full bg-[#F8F6F1] rounded animate-pulse" />
              </div>
            )}

            {result && !loading && (
              <div className="space-y-6">
                <div className="border-b border-[#E4E0D8] pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                    <span className="font-medium text-[#1E3A8A]">{result.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        result.urgency === 'critical'
                          ? 'text-[#B91C1C] font-semibold'
                          : result.urgency === 'high'
                          ? 'text-[#B45309] font-semibold'
                          : 'text-[#15803D] font-semibold'
                      }
                    >
                      {t.predictUrgencyPrefix}: {urgencyDisplay}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {t.predictEstHearingPrefix}: {result.estimatedHearingMinutes || 20}{' '}
                      {t.predictMinutesShort}
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-[#18181B] mb-2">
                    {t.predictForumPrefix}: {result.recommendedForum}
                  </h3>
                  <p className="text-sm text-[#3F3F46] leading-relaxed">{result.summary}</p>
                </div>

                {result.extractedText && (
                  <div className="bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg p-4">
                    <p className="text-xs font-semibold text-[#57534E] mb-1">
                      {t.predictOcrHeading}
                    </p>
                    <p className="text-xs text-[#18181B] whitespace-pre-wrap leading-relaxed">
                      {result.extractedText}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-semibold text-[#18181B] mb-3">
                    {t.predictLawsHeading}
                  </h4>
                  <div className="divide-y divide-[#E4E0D8] border border-[#E4E0D8] rounded-lg">
                    {(result.predictedLaws || []).map((law, i) => (
                      <div key={i} className="p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1">
                          <span className="font-mono-tabular font-medium text-[#1E3A8A]">
                            {law.act}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular font-medium text-[#18181B]">
                            {law.section}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#18181B] mb-1">{law.title}</p>
                        <p className="text-xs text-[#57534E] leading-relaxed">{law.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#18181B] mb-2">
                    {t.predictStepsHeading}
                  </h4>
                  <ol className="space-y-2">
                    {(result.nextSteps || []).map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#3F3F46]">
                        <span className="font-mono-tabular text-xs font-semibold text-[#1E3A8A] mt-0.5">
                          0{i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 pt-2 border-t border-[#E4E0D8]">
                  <button
                    type="button"
                    onClick={() =>
                      onSendToFir({
                        district: selectedDistrict,
                        category: result.category,
                        narrative: situation || result.summary,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#18181B] text-white rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4 shrink-0" />
                    <span>{t.predictToFirBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

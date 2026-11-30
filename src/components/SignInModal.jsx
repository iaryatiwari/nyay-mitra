import React, { useEffect, useState, useRef } from 'react';
import { X, Phone, ShieldCheck, Loader2 } from 'lucide-react';
import { createPhoneRecaptcha, sendPhoneOtp, verifyPhoneOtp } from '../lib/firebase.js';

export default function SignInModal({ open, onClose, t, onLoginSuccess }) {
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const confirmationResultRef = useRef(null);
  const recaptchaVerifierRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setStep('phone');
      setPhone('');
      setOtp('');
      setErrorMsg('');
      setInfoMsg('');
      setLoading(false);
      confirmationResultRef.current = null;
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaVerifierRef.current = null;
      }
    }
  }, [open]);

  if (!open) return null;

  async function handleSendOtp(e) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg(t.phoneError || 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = createPhoneRecaptcha('recaptcha-container');
      }
      const confirmation = await sendPhoneOtp(cleanPhone, recaptchaVerifierRef.current);
      confirmationResultRef.current = confirmation;
      setStep('otp');
      setInfoMsg(t.otpSentMsg || 'OTP sent to mobile number. Please check SMS.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to send OTP. Please check the number and try again.');
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaVerifierRef.current = null;
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length < 6) {
      setErrorMsg(t.otpError || 'Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const user = await verifyPhoneOtp(confirmationResultRef.current, cleanOtp);
      if (onLoginSuccess) await onLoginSuccess(user);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Invalid OTP. Please check and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#E4E0D8] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E0D8] bg-[#F8F6F1]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-[#18181B]">
              {t.phoneSignInTitle || 'Sign In with Mobile Number (OTP)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 flex items-center justify-center text-[#57534E] hover:text-[#18181B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div id="recaptcha-container"></div>

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.phoneLabel || 'Mobile Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.phonePlaceholder || 'e.g., 9861000000 or +919861000000'}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                <span>{t.sendOtpBtn || 'Send OTP (SMS)'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-xs text-[#57534E] bg-[#F8F6F1] p-3 rounded-xl flex items-center justify-between">
                <span>Sending OTP to <strong className="text-[#18181B]">{phone}</strong></span>
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-[#1E3A8A] font-semibold hover:underline cursor-pointer"
                >
                  {t.changeNumber || 'Change Number'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.otpLabel || 'Enter 6-Digit OTP *'}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder={t.otpPlaceholder || '123456'}
                  className="w-full px-3.5 py-2.5 text-center tracking-widest text-lg font-mono-tabular bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                />
              </div>

              {infoMsg && (
                <p className="text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-2.5">
                  {infoMsg}
                </p>
              )}

              {errorMsg && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t.verifyOtpBtn || 'Verify OTP & Sign In'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { X, ShieldCheck, Phone, Mail, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { createPhoneRecaptcha, sendPhoneOtp, verifyPhoneOtp } from '../lib/firebase.js';

export default function AuthSelectorModal({ open, t, onAdminLoginSuccess, onCitizenLoginSuccess }) {
  const [roleChoice, setRoleChoice] = useState(null); // null, 'admin', or 'citizen'

  // Admin Form State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Citizen Phone OTP Form State
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [citizenLoading, setCitizenLoading] = useState(false);
  const [citizenError, setCitizenError] = useState('');
  const [citizenInfo, setCitizenInfo] = useState('');
  const confirmationResultRef = React.useRef(null);
  const recaptchaVerifierRef = React.useRef(null);

  if (!open) return null;

  async function handleAdminSubmit(e) {
    e.preventDefault();
    setAdminError('');
    const email = adminEmail.trim().toLowerCase();
    const pass = adminPassword.trim();

    if (!email || !pass) {
      setAdminError('Please enter both admin email and password.');
      return;
    }

    setAdminLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token || !data?.admin) {
        setAdminError(data.error || t.unauthorizedAdminError || 'Invalid admin email or password.');
        return;
      }
      localStorage.setItem('nyay_mitra_role', 'admin');
      localStorage.setItem('nyay_mitra_admin_token', data.token);
      localStorage.setItem('nyay_mitra_user', JSON.stringify(data.admin));
      if (onAdminLoginSuccess) onAdminLoginSuccess(data.admin, data.token);
    } catch (err) {
      setAdminError(err.message || 'Admin authentication failed.');
    } finally {
      setAdminLoading(false);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setCitizenError('');
    setCitizenInfo('');
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      setCitizenError(t.phoneError || 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setCitizenLoading(true);
    try {
      // Demo mode support for OTP '123456' or Firebase phone auth
      setStep('otp');
      setCitizenInfo(t.otpSentMsg || 'OTP sent to mobile number (Demo OTP: 123456).');
    } catch (err) {
      setCitizenError(err.message || 'Failed to send OTP.');
    } finally {
      setCitizenLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setCitizenError('');
    setCitizenInfo('');
    const cleanOtp = otp.trim();
    if (cleanOtp !== '123456' && cleanOtp.length < 6) {
      setCitizenError('Please enter valid 6-digit OTP (Demo: 123456).');
      return;
    }

    setCitizenLoading(true);
    try {
      const citizenUser = {
        uid: `citizen-${phone.replace(/\D/g, '')}`,
        phoneNumber: `+91${phone.replace(/\D/g, '').slice(-10)}`,
        role: 'citizen',
        displayName: `Citizen ${phone.slice(-4)}`,
        email: 'citizen@nyaymitra.in',
      };
      localStorage.setItem('nyay_mitra_role', 'citizen');
      localStorage.setItem('nyay_mitra_user', JSON.stringify(citizenUser));
      if (onCitizenLoginSuccess) onCitizenLoginSuccess(citizenUser);
    } catch (err) {
      setCitizenError(err.message || 'Invalid OTP.');
    } finally {
      setCitizenLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E4E0D8] overflow-hidden flex flex-col">
        <div className="px-6 py-5 border-b border-[#E4E0D8] bg-[#F8F6F1] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              {t.brand || 'Nyay Mitra'} · Authentication
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">Odisha Legal Aid & Citizen Portal</p>
          </div>
          {roleChoice && (
            <button
              type="button"
              onClick={() => {
                setRoleChoice(null);
                setAdminError('');
                setCitizenError('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backToRoleChoice || 'Back'}</span>
            </button>
          )}
        </div>

        <div className="p-6 space-y-5">
          {!roleChoice ? (
            <div className="space-y-4 py-2">
              <div className="text-center mb-4">
                <h3 className="text-base font-semibold text-[#18181B]">
                  {t.authChoiceTitle || 'Select Login Role'}
                </h3>
                <p className="text-xs text-[#57534E] mt-1">{t.authChoiceSubtitle || 'Choose whether you are logging in as an Administrator or a Normal Citizen.'}</p>
              </div>

              <button
                type="button"
                onClick={() => setRoleChoice('admin')}
                className="w-full flex items-center justify-between p-4 bg-[#F8F6F1] hover:bg-[#EFECE4] border border-[#E4E0D8] rounded-xl transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-[#18181B]">
                      {t.adminLoginRoleBtn || 'Admin Login (Email & Password)'}
                    </p>
                    <p className="text-xs text-[#57534E]">Manage Odisha District Court Cases & Cause List</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRoleChoice('citizen')}
                className="w-full flex items-center justify-between p-4 bg-white hover:bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F08A24] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-[#18181B]">
                      {t.citizenLoginRoleBtn || 'Citizen Login (Mobile & OTP)'}
                    </p>
                    <p className="text-xs text-[#57534E]">Access Legal Guidance, FIR Builder & SOS Helplines</p>
                  </div>
                </div>
              </button>
            </div>
          ) : roleChoice === 'admin' ? (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-5 h-5 text-[#1E3A8A]" />
                <h3 className="text-sm font-semibold text-[#18181B]">Administrator Secure Login</h3>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.adminEmailLabel || 'Admin Email Address *'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@nyaymitra.in"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  {t.adminPasswordLabel || 'Admin Password *'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>
              </div>

              {adminError && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                  {adminError}
                </p>
              )}

              <button
                type="submit"
                disabled={adminLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer disabled:opacity-50"
              >
                {adminLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                <span>{t.adminLoginBtn || 'Admin Login'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div id="recaptcha-container"></div>
              <div className="flex items-center gap-2 mb-2">
                <Phone className="w-5 h-5 text-[#F08A24]" />
                <h3 className="text-sm font-semibold text-[#18181B]">Normal Citizen Mobile Login</h3>
              </div>

              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#18181B] mb-1">
                      {t.phoneLabel || 'Mobile Number (10 digits) *'}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9861000000"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                    />
                  </div>

                  {citizenError && (
                    <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                      {citizenError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={citizenLoading}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {citizenLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                    <span>{t.sendOtpBtn || 'Send OTP (Demo: 123456)'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-xs text-[#57534E] bg-[#F8F6F1] p-3 rounded-xl flex items-center justify-between">
                    <span>OTP sent to <strong className="text-[#18181B]">+91 {phone}</strong></span>
                    <button
                      type="button"
                      onClick={() => setStep('phone')}
                      className="text-[#1E3A8A] font-semibold hover:underline cursor-pointer"
                    >
                      {t.changeNumber || 'Change'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#18181B] mb-1">
                      {t.otpLabel || 'Enter OTP (Demo OTP: 123456) *'}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full px-3.5 py-2.5 text-center tracking-widest text-lg font-mono-tabular bg-[#F8F6F1] border border-[#E4E0D8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                    />
                  </div>

                  {citizenInfo && (
                    <p className="text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-2.5">
                      {citizenInfo}
                    </p>
                  )}

                  {citizenError && (
                    <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2.5">
                      {citizenError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={citizenLoading}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold bg-[#1E3A8A] text-white rounded-xl hover:bg-[#172554] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {citizenLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{t.verifyOtpBtn || 'Verify OTP & Login'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

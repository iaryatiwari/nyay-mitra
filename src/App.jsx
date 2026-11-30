import React, { useEffect, useMemo, useState } from 'react';
import {
  Menu,
  X,
  Home,
  BookOpen,
  Sparkles,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  PhoneCall,
  Search,
  ChevronDown,
  MessageSquare,
  ShieldAlert,
  Copy,
  Check,
  LogOut,
  FileText,
} from 'lucide-react';
import {
  getLocalizedLawsData,
  getDistrictLabel,
  ODISHA_DISTRICTS,
  BNS_PDF_URL,
} from './data/lawsData.js';
import { LANGUAGES, TRANSLATIONS } from './data/translations.js';
import {
  listenToAuthChanges,
  logoutUser,
  ensureUserProfile,
  updateUserProfile,
  addHistoryEntry,
  subscribeUserHistory,
  deleteHistoryEntry,
  saveFirSubmission,
  subscribeUserFirs,
} from './lib/firebase.js';
import SituationPredictor from './components/SituationPredictor.jsx';
import FirAndNoticeBuilder from './components/FirAndNoticeBuilder.jsx';
import AssistantDrawer from './components/AssistantDrawer.jsx';
import ProfileHistoryDrawer from './components/ProfileHistoryDrawer.jsx';
import SignInModal from './components/SignInModal.jsx';
import AuthSelectorModal from './components/AuthSelectorModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [language, setLanguage] = useState('en');
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('women');
  const [lawSearch, setLawSearch] = useState('');
  const [lawCategory, setLawCategory] = useState('__ALL__');
  const [bnsChapter, setBnsChapter] = useState('__ALL__');
  const [lawsVisibleCount, setLawsVisibleCount] = useState(30);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [copiedSos, setCopiedSos] = useState(false);

  // Drawers, Left Sidebar & Cross-Section Prefills
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarInfoOpen, setSidebarInfoOpen] = useState('overview');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [adminToken, setAdminToken] = useState(
    () => localStorage.getItem('nyay_mitra_admin_token') || ''
  );
  const [userRole, setUserRole] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [authSelectorOpen, setAuthSelectorOpen] = useState(
    () => !localStorage.getItem('nyay_mitra_role')
  );
  const [firPrefill, setFirPrefill] = useState(null);

  // Firebase Auth & User State
  const [user, setUser] = useState(() => {
    try {
      const role = localStorage.getItem('nyay_mitra_role');
      const saved = localStorage.getItem('nyay_mitra_user');
      const parsed = saved ? JSON.parse(saved) : null;
      return role === 'citizen' && parsed ? parsed : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [firItems, setFirItems] = useState([]);
  const [authNotice, setAuthNotice] = useState('');

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const localizedData = useMemo(() => getLocalizedLawsData(language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    setLawCategory('__ALL__');
    setBnsChapter('__ALL__');
    setLawsVisibleCount(30);
  }, [language]);

  useEffect(() => {
    setLawsVisibleCount(30);
  }, [lawCategory, bnsChapter, lawSearch]);

  // Verify saved admin or citizen session on startup (prevents localStorage role tampering)
  useEffect(() => {
    const savedRole = localStorage.getItem('nyay_mitra_role');
    if (savedRole === 'admin') {
      const token = localStorage.getItem('nyay_mitra_admin_token') || '';
      fetch('/api/admin/session', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.authenticated && data?.admin) {
            setUserRole('admin');
            setAdminUser(data.admin);
            setAuthSelectorOpen(false);
          } else {
            localStorage.removeItem('nyay_mitra_role');
            localStorage.removeItem('nyay_mitra_admin_token');
            localStorage.removeItem('nyay_mitra_user');
            setUserRole(null);
            setAdminUser(null);
            setAuthSelectorOpen(true);
          }
        })
        .catch(() => {
          setUserRole(null);
          setAuthSelectorOpen(true);
        });
    } else if (savedRole === 'citizen') {
      setUserRole('citizen');
      setAuthSelectorOpen(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = listenToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userProf = await ensureUserProfile(firebaseUser, ODISHA_DISTRICTS[0]);
          setProfile(userProf);
          if (userProf?.preferredLanguage && TRANSLATIONS[userProf.preferredLanguage]) {
            setLanguage(userProf.preferredLanguage);
          }
          setAuthNotice('');
        } catch (err) {
          console.error('Profile init failed:', err);
          setAuthNotice(err.message || 'Failed to initialize user profile.');
        }
      } else {
        const savedRole = localStorage.getItem('nyay_mitra_role');
        if (savedRole !== 'citizen') {
          setUser(null);
        }
        setProfile(null);
        setHistoryItems([]);
        setFirItems([]);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !profile) return;
    const unsubHist = subscribeUserHistory(user.uid, setHistoryItems, (err) => {
      setAuthNotice(err?.message || 'History subscription error.');
    });
    const unsubFir = subscribeUserFirs(user.uid, setFirItems);
    return () => {
      unsubHist();
      unsubFir();
    };
  }, [user, profile]);

  function handleSignIn() {
    setAuthNotice('');
    setSignInModalOpen(true);
  }

  async function handleLogout() {
    await logoutUser();
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('nyay_mitra_role');
    localStorage.removeItem('nyay_mitra_admin_token');
    localStorage.removeItem('nyay_mitra_user');
    setUserRole(null);
    setAdminUser(null);
    setAdminToken('');
    setUser(null);
    setProfileOpen(false);
    setAuthSelectorOpen(true);
  }

  function isDemoUser(u) {
    return Boolean(u?.isDemo || String(u?.uid || '').startsWith('citizen-'));
  }

  async function handleSaveHistory(item) {
    if (!user) return;
    if (isDemoUser(user)) {
      setHistoryItems((prev) => [{ id: `demo-hist-${Date.now()}`, ...item }, ...prev]);
      return;
    }
    await addHistoryEntry(user.uid, item);
  }

  async function handleSubmitFir(firData) {
    if (!user) return;
    if (isDemoUser(user)) {
      setFirItems((prev) => [{ id: `demo-fir-${Date.now()}`, ...firData }, ...prev]);
      await handleSaveHistory({
        type: 'fir',
        title: `${t.firTabPolice}: ${firData.offenceCategory} (${firData.policeStation})`,
        summary: firData.narrative.slice(0, 240),
        category: firData.offenceCategory,
        district: firData.district,
        referenceNumber: firData.referenceNumber,
        urgency: 'high',
        sections: [firData.offenceCategory],
        detailsText: firData.narrative,
      });
      return;
    }
    await saveFirSubmission(user.uid, firData);
    await addHistoryEntry(user.uid, {
      type: 'fir',
      title: `${t.firTabPolice}: ${firData.offenceCategory} (${firData.policeStation})`,
      summary: firData.narrative.slice(0, 240),
      category: firData.offenceCategory,
      district: firData.district,
      referenceNumber: firData.referenceNumber,
      urgency: 'high',
      sections: [firData.offenceCategory],
      detailsText: firData.narrative,
    });
  }

  function switchTab(tabId) {
    setActiveTab(tabId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCopySosAlert() {
    const districtLabel = getDistrictLabel(profile?.district || ODISHA_DISTRICTS[0], language);
    const msg = t.sosCopyTemplate.replace('{district}', districtLabel);
    navigator.clipboard?.writeText(msg);
    setCopiedSos(true);
    setTimeout(() => setCopiedSos(false), 2500);
  }

  const activeSlide = localizedData.slides[slideIndex % localizedData.slides.length];
  const activeSection =
    localizedData.sections.find((s) => s.id === activeSectionId) || localizedData.sections[0];

  const lawCategories = [
    { value: '__ALL__', label: t.allCategories },
    ...Array.from(new Set(localizedData.commonLaws.map((l) => l.category))).map((cat) => ({
      value: cat,
      label: cat,
    })),
  ];
  const filteredLaws = useMemo(() => {
    const q = lawSearch.trim().toLowerCase();
    return localizedData.commonLaws.filter((law) => {
      const matchCat = lawCategory === '__ALL__' || law.category === lawCategory;
      const matchChapter = bnsChapter === '__ALL__' || law.chapterId === bnsChapter;
      const matchSearch =
        !q ||
        law.title.toLowerCase().includes(q) ||
        law.code.toLowerCase().includes(q) ||
        law.description.toLowerCase().includes(q) ||
        (law.chapter || '').toLowerCase().includes(q);
      return matchCat && matchChapter && matchSearch;
    });
  }, [localizedData.commonLaws, lawCategory, bnsChapter, lawSearch]);

  const visibleLaws = useMemo(
    () => filteredLaws.slice(0, lawsVisibleCount),
    [filteredLaws, lawsVisibleCount]
  );

  if (userRole === 'admin' && adminUser) {
    return (
      <AdminDashboard
        adminUser={adminUser}
        adminToken={adminToken}
        onLogout={handleLogout}
        t={t}
        language={language}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF7F0] text-[#18181B] overflow-x-clip">
      {/* Saffron, white and green tricolor strip at the very top */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808] sticky top-0 z-50" />

      {/* Top Bar Contract: Brand/Sidebar trigger & Primary Account Action */}
      <header className="sticky top-1.5 z-40 bg-[#FBF7F0]/95 backdrop-blur border-b border-[#E9DFCF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={t.sidebarMenuAria}
            aria-expanded={sidebarOpen}
            className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight text-[#18181B] hover:text-[#1E3A8A] transition-colors min-w-0 min-h-[44px] cursor-pointer"
          >
            <Menu className="w-5 h-5 shrink-0" />
            <span className="truncate">{t.brand}</span>
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Select Language"
              className="inline-flex items-center p-0.5 sm:p-1 bg-[#EFECE4] border border-[#E4E0D8] rounded-lg max-w-full overflow-x-auto"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2 sm:px-3 py-1 min-h-[32px] text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === lang.code
                      ? 'bg-white text-[#18181B] shadow-sm'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#18181B] text-white rounded-lg hover:bg-[#27272A] transition-colors whitespace-nowrap max-w-[165px] sm:max-w-none truncate cursor-pointer"
              >
                {t.profile}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Left-Hand Sidebar (Opens when pressing Nyay Mitra) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/35"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            aria-label={t.sidebarSubtitle}
            onClick={(e) => e.stopPropagation()}
            className="w-80 sm:w-96 max-w-[90vw] bg-white h-full max-h-[100dvh] border-r border-[#E4E0D8] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E0D8] bg-[#F8F6F1] shrink-0">
              <div>
                <p className="font-display text-lg font-bold text-[#18181B]">{t.brand}</p>
                <p className="text-xs text-[#57534E]">{t.sidebarSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label={t.sidebarMenuAria}
                className="p-2 text-[#57534E] hover:text-[#18181B] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <nav className="p-3 space-y-1">
                {[
                  { id: 'home', label: t.navHome, Icon: Home },
                  { id: 'laws', label: t.navLaws, Icon: BookOpen },
                  { id: 'predict', label: t.navPredict, Icon: Sparkles },
                  { id: 'fir', label: t.navFir, Icon: FileText },
                  { id: 'sos', label: t.navSos, Icon: ShieldAlert },
                ].map(({ id, label, Icon }) => {
                  const isActive = activeTab === id;
                  const isSos = id === 'sos';
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => switchTab(id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                        isActive
                          ? isSos
                            ? 'bg-[#FEF2F2] text-[#B91C1C] font-semibold'
                            : 'bg-[#1E3A8A] text-white font-semibold'
                          : isSos
                          ? 'text-[#B91C1C] hover:bg-[#FEF2F2]'
                          : 'text-[#3F3F46] hover:bg-[#F8F6F1] hover:text-[#18181B]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mx-4 my-2 border-t border-[#E4E0D8]" />

              <div className="px-3 py-1 space-y-1">
                <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  {t.sidebarQuickActions}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setAssistantOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-[#1E3A8A] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer text-left"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>{t.ctaAssistant}</span>
                </button>

                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setSidebarOpen(false);
                        setProfileOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-[#3F3F46] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer text-left"
                    >
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span>{t.profile}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSidebarOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-[#B91C1C] rounded-lg hover:bg-[#FEF2F2] transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{t.logout}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      handleSignIn();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-[#3F3F46] rounded-lg hover:bg-[#F8F6F1] transition-colors cursor-pointer text-left"
                  >
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>{t.signIn}</span>
                  </button>
                )}
              </div>

              <div className="mx-4 my-2 border-t border-[#E4E0D8]" />

              {/* Dedicated Sidebar Information Section with Distinct Headings */}
              <div className="px-3 pb-4 pt-1 space-y-2">
                <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  {t.sidebarInfoSection}
                </p>

                {/* Heading 1: Application Overview */}
                <div className="border border-[#E4E0D8] rounded-lg bg-[#F8F6F1]/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setSidebarInfoOpen((prev) => (prev === 'overview' ? null : 'overview'))
                    }
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#18181B] hover:bg-[#EFECE4]/60 transition-colors cursor-pointer"
                  >
                    <span>{t.sidebarOverviewTitle}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform ${
                        sidebarInfoOpen === 'overview' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {sidebarInfoOpen === 'overview' && (
                    <div className="px-3.5 pb-3 pt-1 text-xs text-[#3F3F46] leading-relaxed border-t border-[#E4E0D8]/70 bg-white">
                      {t.heroSubtitle}
                    </div>
                  )}
                </div>

                {/* Heading 2: Citizen FAQ & Top Questions */}
                <div className="border border-[#E4E0D8] rounded-lg bg-[#F8F6F1]/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSidebarInfoOpen((prev) => (prev === 'faq' ? null : 'faq'))}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#EFECE4]/60 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-[#57534E]">
                        {t.faqKicker}
                      </p>
                      <p className="text-xs font-semibold text-[#18181B]">{t.faqTitle}</p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform ${
                        sidebarInfoOpen === 'faq' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {sidebarInfoOpen === 'faq' && (
                    <div className="border-t border-[#E4E0D8]/70 bg-white px-3.5 py-3 space-y-2.5">
                      <p className="text-[11px] text-[#57534E] leading-relaxed">
                        {t.faqSubtitle}
                      </p>
                      <div className="divide-y divide-[#E4E0D8] border border-[#E4E0D8] rounded-lg bg-[#F8F6F1]/40">
                        {localizedData.topQuestions.map((item, idx) => {
                          const isOpen = openFaqIdx === idx;
                          return (
                            <div key={idx}>
                              <button
                                type="button"
                                onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                                className="w-full flex items-start justify-between gap-2 px-3 py-2.5 text-left cursor-pointer hover:bg-[#EFECE4]/50 transition-colors"
                              >
                                <span className="text-xs font-semibold text-[#18181B] leading-snug">
                                  {item.q}
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 text-[#57534E] shrink-0 mt-0.5 transition-transform ${
                                    isOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                              {isOpen && (
                                <div className="px-3 pb-3 text-[11px] text-[#57534E] leading-relaxed">
                                  {item.a}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Heading 3: About Us & Core Capabilities */}
                <div className="border border-[#E4E0D8] rounded-lg bg-[#F8F6F1]/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setSidebarInfoOpen((prev) => (prev === 'about' ? null : 'about'))
                    }
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#EFECE4]/60 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-[#57534E]">
                        {t.aboutKicker}
                      </p>
                      <p className="text-xs font-semibold text-[#18181B]">{t.aboutTitle}</p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform ${
                        sidebarInfoOpen === 'about' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {sidebarInfoOpen === 'about' && (
                    <div className="border-t border-[#E4E0D8]/70 bg-white px-3.5 py-3 space-y-3 text-xs">
                      <p className="text-[#3F3F46] leading-relaxed">{t.aboutText}</p>
                      <div className="pt-2 border-t border-[#E4E0D8] space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#18181B]">
                          {t.aboutCapTitle}
                        </p>
                        <ul className="space-y-1 text-[11px] text-[#3F3F46] leading-relaxed">
                          {t.aboutCaps.map((cap, idx) => (
                            <li key={idx}>{cap}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-[11px] text-[#57534E] leading-relaxed pt-2 border-t border-[#E4E0D8]">
                        {t.disclaimer}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E4E0D8] bg-[#F8F6F1] text-xs text-[#57534E] shrink-0">
              <p className="font-mono-tabular font-semibold text-[#18181B]">15100 · 112 · 181</p>
              <p className="mt-0.5">{t.freeLegalAid}</p>
            </div>
          </aside>
        </div>
      )}

      <main id="top">
        {authNotice && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3">
            <div className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-2.5 break-words">
              {authNotice}
            </div>
          </div>
        )}

        {/* TAB 1: HOME (Hero + Law Slides + FAQ + About Us) */}
        {activeTab === 'home' && (
          <>
            <section className="py-6 sm:py-10 md:py-14">
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  {/* Hero Copy */}
                  <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                    <div>
                      <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-[#18181B] leading-[1.15] headline-balance mt-[-24px] mb-[6px] text-center">
                        {t.heroTitle}
                      </h1>
                      <div className="h-1 w-16 bg-[#F08A24] rounded-full mx-auto mt-2 mb-4" />
                    </div>

                    <div className="space-y-6" style={{ textAlign: 'center', marginBottom: '12px', marginLeft: '19px', marginRight: '1px' }}>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3 mx-auto" style={{ justifyContent: 'center', margin: '0 auto' }}>
                        <button
                          type="button"
                          onClick={() => switchTab('predict')}
                          className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] text-sm font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
                        >
                          {t.ctaPredict}
                        </button>
                        <button
                          type="button"
                          onClick={() => switchTab('fir')}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold bg-white border border-[#E4E0D8] text-[#18181B] rounded-lg hover:bg-[#EFECE4] transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>{t.navFir}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => switchTab('sos')}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                        >
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          <span>{t.ctaSos}</span>
                        </button>
                      </div>

                      {/* Clean Operational Summary Strip */}
                      <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[#E9DFCF]">
                        <div className="bg-white rounded-2xl p-3.5 border border-[#E9DFCF] shadow-sm text-center">
                          <p className="font-mono-tabular text-base sm:text-lg font-semibold text-[#1E3A8A]">
                            {t.metricSectionsNum}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#57534E] leading-snug mt-0.5">
                            {t.metricSectionsLabel}
                          </p>
                        </div>
                        <div className="bg-white rounded-2xl p-3.5 border border-[#E9DFCF] shadow-sm text-center">
                          <p className="font-mono-tabular text-base sm:text-lg font-semibold text-[#1E3A8A]">
                            {t.metricPdfValue}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#57534E] leading-snug mt-0.5">
                            {t.metricPdfLabel}
                          </p>
                        </div>
                        <div className="bg-white rounded-2xl p-3.5 border border-[#E9DFCF] shadow-sm text-center">
                          <p className="font-mono-tabular text-base sm:text-lg font-semibold text-[#1E3A8A]">
                            {t.metricDistrictsNum}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#57534E] leading-snug mt-0.5">
                            {t.metricDistrictsLabel}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Information Slides on Common Laws */}
                  <div className="lg:col-span-6 bg-white border border-[#E9DFCF] rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="relative h-56 sm:h-72 bg-[#1C1917] overflow-hidden">
                      <img
                        src={activeSlide.image}
                        alt={activeSlide.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 text-white">
                        <p className="text-[11px] sm:text-xs text-white/90 mb-1">
                          {activeSlide.kicker}
                        </p>
                        <h2 className="text-lg sm:text-xl font-semibold leading-snug">
                          {activeSlide.title}
                        </h2>
                      </div>
                      {/* Dot indicators */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
                        {localizedData.slides.map((_, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => setSlideIndex(sIdx)}
                            className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                              sIdx === slideIndex ? 'bg-[#F08A24] w-4' : 'bg-white/60 hover:bg-white'
                            }`}
                            aria-label={`Slide ${sIdx + 1}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <p className="text-sm text-[#3F3F46] leading-relaxed mb-3">
                          {activeSlide.summary}
                        </p>
                        <p className="text-xs font-medium text-[#1E3A8A]">
                          {activeSlide.highlight}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4E0D8]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSlideIndex(
                                (prev) =>
                                  (prev - 1 + localizedData.slides.length) %
                                  localizedData.slides.length
                              )
                            }
                            aria-label={t.prevSlideAria}
                            className="w-9 h-9 flex items-center justify-center border border-[#E4E0D8] rounded-lg hover:bg-[#F8F6F1] cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSlideIndex((prev) => (prev + 1) % localizedData.slides.length)
                            }
                            aria-label={t.nextSlideAria}
                            className="w-9 h-9 flex items-center justify-center border border-[#E4E0D8] rounded-lg hover:bg-[#F8F6F1] cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-mono-tabular text-[#57534E] ml-1">
                            0{slideIndex + 1} / 0{localizedData.slides.length}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (activeSlide.actionTarget === 'fir-section') switchTab('fir');
                            else if (activeSlide.actionTarget === 'sos-section') switchTab('sos');
                            else switchTab('laws');
                          }}
                          className="text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          {activeSlide.actionLabel} →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: LAWS (6 Citizen Sections Hub + Searchable Common Laws Directory) */}
        {activeTab === 'laws' && (
          <section id="sections-hub" className="py-8 sm:py-10 bg-white min-h-[75vh]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-6 sm:mb-8">
              <p className="text-xs font-medium tracking-wider uppercase text-[#57534E] mb-2">
                {t.sectionsKicker}
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#18181B] headline-balance mb-3">
                {t.sectionsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">{t.sectionsSubtitle}</p>
            </div>

            {/* Interactive Section Switcher */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-6 sm:mb-8">
              {localizedData.sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`text-left px-3 sm:px-4 py-3 min-h-[56px] rounded-xl border transition-colors cursor-pointer ${
                    activeSectionId === sec.id
                      ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                      : 'bg-[#F8F6F1] border-[#E4E0D8] text-[#18181B] hover:border-[#1E3A8A]'
                  }`}
                >
                  <p
                    className={`text-[11px] mb-0.5 truncate ${
                      activeSectionId === sec.id ? 'text-white/80' : 'text-[#57534E]'
                    }`}
                  >
                    {sec.kicker.split('·')[0]}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold truncate">{sec.title}</p>
                </button>
              ))}
            </div>

            {/* Active Section Detail */}
            <div className="border border-[#E4E0D8] rounded-xl p-4 sm:p-6 md:p-8 bg-[#F8F6F1]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium text-[#1E3A8A] mb-1.5">
                    {activeSection.kicker}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#18181B] mb-3">
                    {activeSection.title}
                  </h3>
                  <p className="text-sm text-[#3F3F46] leading-relaxed mb-6">
                    {activeSection.summary}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => switchTab('predict')}
                      className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] text-xs font-semibold bg-[#1E3A8A] text-white rounded-lg hover:bg-[#172554] cursor-pointer"
                    >
                      {t.btnPredictThis}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('fir')}
                      className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] text-xs font-semibold bg-white border border-[#E4E0D8] text-[#18181B] rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                    >
                      {t.btnDraftFirNotice}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
                      {t.keyApplicableLaws}
                    </h4>
                    <ul className="space-y-2.5 text-sm text-[#18181B]">
                      {activeSection.keyLaws.map((item, idx) => (
                        <li key={idx} className="pb-2.5 border-b border-[#E4E0D8] last:border-none">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-3">
                      {t.recommendedSteps}
                    </h4>
                    <ol className="space-y-2.5 text-sm text-[#3F3F46]">
                      {activeSection.steps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-[#1E3A8A] mt-0.5">
                            0{idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            {/* Searchable Common Laws Reference */}
            <div className="mt-12 pt-10 border-t border-[#E4E0D8]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-semibold text-[#18181B]">{t.commonLawsTitle}</h3>
                  <p className="text-xs text-[#57534E] mt-1">{t.commonLawsSubtitle}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                  <a
                    href={BNS_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1E3A8A] bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg hover:border-[#1E3A8A] transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.bnsPdfLabel}</span>
                  </a>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={lawSearch}
                      onChange={(e) => setLawSearch(e.target.value)}
                      placeholder={t.searchLawsPlaceholder}
                      className="w-full pl-10 pr-4 py-2 text-sm bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
                <div className="flex flex-wrap gap-1.5">
                  {lawCategories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        setLawCategory(cat.value);
                        if (cat.value !== '__ALL__' && !cat.value.includes('2023')) {
                          setBnsChapter('__ALL__');
                        }
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        lawCategory === cat.value
                          ? 'bg-[#18181B] border-[#18181B] text-white'
                          : 'bg-[#F8F6F1] border-[#E4E0D8] text-[#57534E] hover:text-[#18181B]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <select
                    value={bnsChapter}
                    onChange={(e) => {
                      const nextChapter = e.target.value;
                      setBnsChapter(nextChapter);
                      if (nextChapter !== '__ALL__' && lawCategory !== '__ALL__' && !lawCategory.includes('2023')) {
                        setLawCategory('__ALL__');
                      }
                    }}
                    aria-label={t.allBnsChapters}
                    className="px-3 py-1.5 text-xs font-medium bg-[#F8F6F1] border border-[#E4E0D8] rounded-lg text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] max-w-full sm:max-w-xs"
                  >
                    <option value="__ALL__">{t.allBnsChapters}</option>
                    {(localizedData.bnsChapters || []).map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.label}
                      </option>
                    ))}
                  </select>

                  <span className="text-xs font-mono-tabular text-[#57534E] whitespace-nowrap">
                    {t.showingLawsLabel} {visibleLaws.length} {t.ofLabel} {filteredLaws.length} {t.lawsLabel}
                  </span>
                </div>
              </div>

              {filteredLaws.length === 0 ? (
                <div className="p-8 border border-[#E4E0D8] rounded-xl bg-[#F8F6F1]/50 text-center text-sm text-[#57534E]">
                  {t.noLawsFound}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {visibleLaws.map((law, i) => (
                      <div
                        key={law.sectionNumber ? `bns-${law.sectionNumber}` : `${law.code}-${i}`}
                        className="p-5 border border-[#E4E0D8] rounded-xl bg-[#F8F6F1]/50"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                          <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                            {law.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{law.category}</span>
                        </div>
                        {law.chapter && (
                          <p className="text-[11px] font-medium text-[#57534E] mb-1">
                            {law.chapter}
                          </p>
                        )}
                        <h4 className="text-base font-semibold text-[#18181B] mb-1.5">{law.title}</h4>
                        <p className="text-xs text-[#57534E] leading-relaxed">{law.description}</p>
                      </div>
                    ))}
                  </div>

                  {filteredLaws.length > visibleLaws.length && (
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setLawsVisibleCount((prev) => prev + 30)}
                        className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E4E0D8] bg-[#F8F6F1] text-[#18181B] hover:border-[#18181B] transition-colors cursor-pointer"
                      >
                        {t.loadMoreLawsBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLawsVisibleCount(filteredLaws.length)}
                        className="px-4 py-2 text-xs font-medium rounded-lg bg-[#18181B] text-white hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                      >
                        {t.showAllLawsBtn} ({filteredLaws.length})
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          </section>
        )}

        {/* TAB 3: SITUATION AI (Law Predictor + OCR Scan) */}
        {activeTab === 'predict' && (
          <SituationPredictor
            t={t}
            language={language}
            district={profile?.district || ODISHA_DISTRICTS[0]}
            onSaveHistory={handleSaveHistory}
            onSendToFir={(data) => {
              setFirPrefill(data);
              switchTab('fir');
            }}
          />
        )}

        {/* TAB 4: FIR & LEGAL NOTICE PDF/WORD BUILDER */}
        {activeTab === 'fir' && (
          <FirAndNoticeBuilder
            t={t}
            language={language}
            user={user}
            prefillData={firPrefill}
            onSubmitFir={handleSubmitFir}
            onSaveNoticeHistory={handleSaveHistory}
            onRequireSignIn={handleSignIn}
          />
        )}

        {/* TAB 5: SOS EMERGENCY HELPLINES & ODISHA DLSA CONTACTS */}
        {activeTab === 'sos' && (
          <section id="sos-section" className="py-8 sm:py-10 bg-white min-h-[75vh]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-medium tracking-wider uppercase text-[#B91C1C] mb-2">
                    {t.sosKicker}
                  </p>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#18181B] headline-balance">
                    {t.sosHeading}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleCopySosAlert}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg hover:bg-[#FEE2E2] transition-colors cursor-pointer w-full sm:w-auto self-start"
                >
                  {copiedSos ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
                  <span>{copiedSos ? t.sosCopiedBtn : t.sosCopyBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 mb-10 sm:mb-12">
                {localizedData.sosHelplines.map((sos) => (
                  <a
                    key={sos.number}
                    href={`tel:${sos.number}`}
                    className="flex items-center justify-between gap-3 p-4 sm:p-5 border border-[#E4E0D8] rounded-xl bg-[#F8F6F1] hover:border-[#B91C1C] transition-colors min-h-[72px]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#18181B]">{sos.name}</p>
                      <p className="text-xs text-[#57534E] mt-0.5 break-words">{sos.note}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#B91C1C] font-mono-tabular font-bold text-base sm:text-lg shrink-0">
                      <PhoneCall className="w-4 h-4 shrink-0" />
                      <span>{sos.number}</span>
                    </div>
                  </a>
                ))}
              </div>

              <h3 className="text-lg sm:text-xl font-semibold text-[#18181B] mb-4">
                {t.odishaContactsTitle}
              </h3>

              {/* Mobile Stacked Contact Cards */}
              <div className="md:hidden space-y-3">
                {localizedData.odishaContacts.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-4 border border-[#E4E0D8] rounded-xl bg-[#F8F6F1]/70 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-[#18181B]">{c.office}</p>
                      <span className="text-[#57534E] font-medium shrink-0">{c.city}</span>
                    </div>
                    <p className="text-[#3F3F46] leading-relaxed">{c.address}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4E0D8]">
                      <a
                        href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-[#1E3A8A] hover:underline"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{c.phone}</span>
                      </a>
                      <span className="text-[#57534E]">{c.hours}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto border border-[#E4E0D8] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8F6F1] border-b border-[#E4E0D8] text-[11px] uppercase tracking-wider text-[#57534E]">
                      <th className="py-3 px-4">{t.colAuthority}</th>
                      <th className="py-3 px-4">{t.colCity}</th>
                      <th className="py-3 px-4">{t.colAddress}</th>
                      <th className="py-3 px-4">{t.colPhone}</th>
                      <th className="py-3 px-4">{t.colHours}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E0D8]">
                    {localizedData.odishaContacts.map((c, idx) => (
                      <tr key={idx} className="hover:bg-[#F8F6F1]/70">
                        <td className="py-3.5 px-4 font-semibold text-[#18181B]">{c.office}</td>
                        <td className="py-3.5 px-4 text-[#57534E]">{c.city}</td>
                        <td className="py-3.5 px-4 text-[#3F3F46]">{c.address}</td>
                        <td className="py-3.5 px-4 font-mono-tabular font-medium text-[#1E3A8A] whitespace-nowrap">
                          {c.phone}
                        </td>
                        <td className="py-3.5 px-4 text-[#57534E] whitespace-nowrap">{c.hours}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Clean Institutional Footer (extra bottom padding clears floating AI bubble cleanly) */}
      <footer className="border-t border-[#E4E0D8] pt-8 pb-24 sm:pb-10 bg-[#F8F6F1]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {t.footerBrand}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => switchTab('home')}
              className="hover:text-[#18181B] py-1 cursor-pointer"
            >
              {t.footerHomeAbout}
            </button>
            <button
              type="button"
              onClick={() => {
                setSidebarInfoOpen('faq');
                setSidebarOpen(true);
              }}
              className="hover:text-[#18181B] py-1 cursor-pointer"
            >
              {t.footerFaqAbout}
            </button>
            <button
              type="button"
              onClick={() => switchTab('laws')}
              className="hover:text-[#18181B] py-1 cursor-pointer"
            >
              {t.navLaws}
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="hover:text-[#1E3A8A] py-1 cursor-pointer"
            >
              {t.footerAiAssistant}
            </button>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="text-[#B91C1C] hover:underline py-1 cursor-pointer"
              >
                {t.logout}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Circular Bubble */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label={t.ctaAssistant}
        title={t.ctaAssistant}
        className="group fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#1E3A8A] text-white shadow-lg ring-4 ring-[#F8F6F1]/90 hover:bg-[#172554] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
      >
        <MessageSquare className="w-6 h-6" />
        <span className="hidden md:block pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute right-16 bg-[#18181B] text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap">
          {t.ctaAssistant}
        </span>
      </button>

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        t={t}
        language={language}
        district={profile?.district || ODISHA_DISTRICTS[0]}
      />

      <ProfileHistoryDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        t={t}
        language={language}
        user={user}
        profile={profile}
        historyItems={historyItems}
        firItems={firItems}
        onSaveProfile={async (updates) => {
          if (!user) return;
          if (!isDemoUser(user)) {
            await updateUserProfile(user.uid, updates);
          }
          setProfile((prev) => ({ ...(prev || {}), ...updates }));
        }}
        onDeleteHistory={async (id) => {
          if (!user) return;
          if (isDemoUser(user)) {
            setHistoryItems((prev) => prev.filter((item) => item.id !== id));
            return;
          }
          await deleteHistoryEntry(user.uid, id);
        }}
        onLogout={handleLogout}
        onLanguageChange={(langCode) => setLanguage(langCode)}
      />

      <SignInModal
        open={signInModalOpen}
        onClose={() => setSignInModalOpen(false)}
        t={t}
        onLoginSuccess={async (loggedInUser) => {
          setUser(loggedInUser);
          const userProf = await ensureUserProfile(loggedInUser, ODISHA_DISTRICTS[0]);
          setProfile(userProf);
          if (userProf?.preferredLanguage && TRANSLATIONS[userProf.preferredLanguage]) {
            setLanguage(userProf.preferredLanguage);
          }
        }}
      />

      <AuthSelectorModal
        open={authSelectorOpen}
        t={t}
        onAdminLoginSuccess={(admin, token) => {
          setUserRole('admin');
          setAdminUser(admin);
          setAdminToken(token || '');
          setAuthSelectorOpen(false);
        }}
        onCitizenLoginSuccess={(citizen) => {
          setUserRole('citizen');
          setUser({ ...citizen, isDemo: true });
          setAuthSelectorOpen(false);
        }}
      />
    </div>
  );
}

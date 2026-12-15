import React, { useEffect, useState } from 'react';
import { Send, X, ExternalLink } from 'lucide-react';

const VALID_TABS = [
  'members',
  'about',
  'achievements',
  'gallery',
  'sponsors',
  'join',
];

const DEFAULT_TEAM_DATA = {
  startupPopup: null,
};

function isValidTab(tab) {
  return typeof tab === 'string' && VALID_TABS.includes(tab);
}

function getSafeExternalUrl(url, fallback = 'https://drive.google.com') {
  if (typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return fallback;
}

function SafeRenderBoundary({ children }) {
  if (!children) return null;
  return children;
}

export default function App() {
  const primaryColor = '#0f172a';

  const [activeTab, setActiveTab] = useState('members');
  const [teamData, setTeamData] = useState(DEFAULT_TEAM_DATA);

  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifModalTab, setNotifModalTab] = useState('manual');

  const [manualNotifForm, setManualNotifForm] = useState({
    title: '',
    body: '',
    targetAudience: 'all',
    targetTab: 'members',
    showBannerNow: false,
  });

  const [autoNotifRules, setAutoNotifRules] = useState({
    onNewPost: false,
    onNewAchievement: false,
    onNewGallery: false,
    onAccessApproved: false,
    targetAudience: 'all',
  });

  const [notificationHistory, setNotificationHistory] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showStartupPopupModal, setShowStartupPopupModal] = useState(false);

  useEffect(() => {
    if (!selectedPhoto && !showStartupPopupModal && !showNotifModal) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedPhoto) {
          setSelectedPhoto(null);
        } else if (showStartupPopupModal) {
          setShowStartupPopupModal(false);
        } else if (showNotifModal) {
          setShowNotifModal(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhoto, showStartupPopupModal, showNotifModal]);

  const handleSendManualNotification = (e) => {
    e.preventDefault();
    const title = (manualNotifForm.title || '').trim();
    const body = (manualNotifForm.body || '').trim();
    if (!title || !body) return;

    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mode: 'manual',
      title,
      body,
      targetAudience: manualNotifForm.targetAudience || 'all',
      targetTab: isValidTab(manualNotifForm.targetTab) ? manualNotifForm.targetTab : 'members',
      showBannerNow: Boolean(manualNotifForm.showBannerNow),
      sentAt: new Date().toLocaleString('ko-KR'),
    };

    setNotificationHistory((prev) => [newItem, ...prev]);
    setManualNotifForm((prev) => ({
      ...prev,
      title: '',
      body: '',
    }));
    setNotifModalTab('history');
  };

  const handleSaveAutoNotifRules = (e) => {
    e.preventDefault();
    setAutoNotifRules((prev) => ({
      onNewPost: Boolean(prev.onNewPost),
      onNewAchievement: Boolean(prev.onNewAchievement),
      onNewGallery: Boolean(prev.onNewGallery),
      onAccessApproved: Boolean(prev.onAccessApproved),
      targetAudience: prev.targetAudience || 'all',
    }));
    setShowNotifModal(false);
  };

  const handleClearNotificationHistory = () => {
    setNotificationHistory([]);
  };

  const safeDriveUrl = getSafeExternalUrl(selectedPhoto?.driveUrl);
  const startupCtaTab = isValidTab(teamData?.startupPopup?.ctaTab)
    ? teamData.startupPopup.ctaTab
    : null;

  return (
    <SafeRenderBoundary>
      <div className="min-h-screen bg-slate-50 text-slate-900 p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex flex-wrap gap-1.5">
              {VALID_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border"
                  style={
                    activeTab === tab
                      ? { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor }
                      : { backgroundColor: '#ffffff', color: '#475569', borderColor: '#e2e8f0' }
                  }
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedPhoto(null);
                  setShowStartupPopupModal(false);
                  setShowNotifModal(true);
                }}
                className="px-3.5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                알림 관리
              </button>
            </div>
          </header>

          <main className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <p className="text-xs font-bold text-slate-400">현재 선택된 탭</p>
            <h1 className="text-xl font-extrabold text-slate-900 mt-1">{activeTab}</h1>
          </main>

          {showNotifModal && (
            <div
              onClick={() => setShowNotifModal(false)}
              className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="웹앱 알림 관리"
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNotifModalTab('manual')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        notifModalTab === 'manual' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      수동 발송
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifModalTab('auto')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        notifModalTab === 'auto' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      자동 규칙
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifModalTab('history')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        notifModalTab === 'history' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      발송 내역
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="알림 모달 닫기"
                    onClick={() => setShowNotifModal(false)}
                    className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {notifModalTab === 'manual' && (
                  <form onSubmit={handleSendManualNotification} className="space-y-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">알림 제목 *</label>
                      <input
                        type="text"
                        required
                        value={manualNotifForm.title ?? ''}
                        onChange={(e) =>
                          setManualNotifForm((prev) => ({

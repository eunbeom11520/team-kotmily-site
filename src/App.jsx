import React, { useEffect } from 'react';
import { Send, X, ExternalLink } from 'lucide-react';

const VALID_TABS = [
  'members',
  'about',
  'achievements',
  'gallery',
  'sponsors',
  'join',
];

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

// 기존 컴포넌트 내부에서 아래 로직과 JSX를 연결해 사용하세요.
function NotificationAndModalsSection({
  notifModalTab,
  manualNotifForm,
  setManualNotifForm,
  handleSendManualNotification,
  autoNotifRules,
  setAutoNotifRules,
  handleSaveAutoNotifRules,
  notificationHistory,
  handleClearNotificationHistory,
  setShowNotifModal,
  selectedPhoto,
  setSelectedPhoto,
  showStartupPopupModal,
  setShowStartupPopupModal,
  teamData,
  setActiveTab,
  primaryColor,
}) {
  useEffect(() => {
    if (!selectedPhoto && !showStartupPopupModal) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedPhoto) setSelectedPhoto(null);
        if (showStartupPopupModal) setShowStartupPopupModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhoto, showStartupPopupModal, setSelectedPhoto, setShowStartupPopupModal]);

  const safeDriveUrl = getSafeExternalUrl(selectedPhoto?.driveUrl);
  const startupCtaTab = isValidTab(teamData?.startupPopup?.ctaTab)
    ? teamData.startupPopup.ctaTab
    : null;

  return (
    <>
      {notifModalTab === 'manual' && (
        <form onSubmit={handleSendManualNotification} className="space-y-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">알림 제목 *</label>
            <input
              type="text"
              required
              value={manualNotifForm.title ?? ''}
              onChange={(e) =>
                setManualNotifForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="예: 토요일 새벽 라이딩 집결지 변경 안내"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">알림 내용 *</label>
            <textarea
              rows={3}
              required
              value={manualNotifForm.body ?? ''}
              onChange={(e) =>
                setManualNotifForm((prev) => ({ ...prev, body: e.target.value }))
              }
              placeholder="팀원들에게 전달할 공지 내용을 입력하세요."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">수신 대상</label>
              <select
                value={manualNotifForm.targetAudience ?? 'all'}
                onChange={(e) =>
                  setManualNotifForm((prev) => ({
                    ...prev,
                    targetAudience: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
              >
                <option value="all">전체 방문자</option>
                <option value="members">승인 팀원 이상</option>
                <option value="admins">관리자 전용</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">클릭 시 이동 탭</label>
              <select
                value={manualNotifForm.targetTab ?? 'members'}
                onChange={(e) =>
                  setManualNotifForm((prev) => ({ ...prev, targetTab: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
              >
                <option value="members">팀원페이지</option>
                <option value="about">소개</option>
                <option value="achievements">입상</option>
                <option value="gallery">사진</option>
                <option value="sponsors">스폰서</option>
                <option value="join">입단</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={Boolean(manualNotifForm.showBannerNow)}
              onChange={(e) =>
                setManualNotifForm((prev) => ({
                  ...prev,
                  showBannerNow: e.target.checked,
                }))
              }
            />
            <span>발송 즉시 상단 웹앱 배너 및 홈 화면 기기 알림창 표시</span>
          </label>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            아이폰(iOS 16.4+)·안드로이드에서 홈 화면에 추가된 웹앱으로 실행 중일 때 알림 권한이 허용되어 있으면 핸드폰 알림창에도 알림이 표시됩니다.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowNotifModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <Send className="w-3.5 h-3.5" />
              <span>알림 발송</span>
            </button>
          </div>
        </form>
      )}

      {notifModalTab === 'auto' && (
        <form onSubmit={handleSaveAutoNotifRules} className="space-y-3">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <p className="font-extrabold text-slate-800">자동 이벤트 웹앱 알림 조건</p>
            <label className="flex items-center justify-between gap-2 font-bold text-slate-700 cursor-pointer">
              <span>새 팀원 게시글 등록 시 자동 알림</span>
              <input
                type="checkbox"
                checked={Boolean(autoNotifRules?.onNewPost)}
                onChange={(e) =>
                  setAutoNotifRules((prev) => ({ ...prev, onNewPost: e.target.checked }))
                }
              />
            </label>
            <label className="flex items-center justify-between gap-2 font-bold text-slate-700 cursor-pointer">
              <span>새 대회 입상 기록 추가 시 자동 알림</span>
              <input
                type="checkbox"
                checked={Boolean(autoNotifRules?.onNewAchievement)}
                onChange={(e) =>
                  setAutoNotifRules((prev) => ({
                    ...prev,
                    onNewAchievement: e.target.checked,
                  }))
                }
              />
            </label>
            <label className="flex items-center justify-between gap-2 font-bold text-slate-700 cursor-pointer">
              <span>새 라이딩 사진 앨범 등록 시 자동 알림</span>
              <input
                type="checkbox"
                checked={Boolean(autoNotifRules?.onNewGallery)}
                onChange={(e) =>
                  setAutoNotifRules((prev) => ({
                    ...prev,
                    onNewGallery: e.target.checked,
                  }))
                }
              />
            </label>
            <label className="flex items-center justify-between gap-2 font-bold text-slate-700 cursor-pointer">
              <span>새 팀원 승인/등록 시 자동 알림</span>
              <input
                type="checkbox"
                checked={Boolean(autoNotifRules?.onAccessApproved)}
                onChange={(e) =>
                  setAutoNotifRules((prev) => ({
                    ...prev,
                    onAccessApproved: e.target.checked,
                  }))
                }
              />
            </label>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">자동 알림 수신 대상</label>
            <select
              value={autoNotifRules?.targetAudience || 'all'}
              onChange={(e) =>
                setAutoNotifRules((prev) => ({ ...prev, targetAudience: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
            >
              <option value="all">전체 방문자</option>
              <option value="members">승인 팀원 이상</option>
              <option value="admins">관리자 전용</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowNotifModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              자동 규칙 저장
            </button>
          </div>
        </form>
      )}

      {notifModalTab === 'history' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700">
              최근 발송 내역 ({notificationHistory?.length ?? 0}건)
            </span>
            {(notificationHistory?.length ?? 0) > 0 && (
              <button
                type="button"
                onClick={handleClearNotificationHistory}
                className="px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 font-bold cursor-pointer"
              >
                기록 비우기
              </button>
            )}
          </div>

          {(notificationHistory?.length ?? 0) === 0 ? (
            <div className="py-8 text-center text-slate-400 font-semibold">
              아직 발송된 웹앱 알림이 없습니다.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {notificationHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white font-bold">
                      {item.mode === 'auto' ? '자동 알림' : '수동 알림'}
                    </span>
                    <span className="text-slate-400">{item.sentAt}</span>
                  </div>
                  <p className="font-extrabold text-slate-900">{item.title}</p>
                  <p className="text-slate-600">{item.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowNotifModal(false)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title || selectedPhoto.caption || '사진 상세'}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative bg-slate-900">
              <img
                src={selectedPhoto.image}
                alt={selectedPhoto.title || selectedPhoto.caption || '선택된 사진'}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                type="button"
                aria-label="사진 닫기"
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-blue-600">
                  #{selectedPhoto.category} · 대표 사진
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedPhoto.title || selectedPhoto.caption}
                </h3>
                {selectedPhoto.caption && selectedPhoto.title && (
                  <p className="text-xs text-slate-600 mt-0.5">{selectedPhoto.caption}</p>
                )}
                <p className="text-xs text-slate-400 mt-1">{selectedPhoto.date}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={safeDriveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs"
                  style={{ backgroundColor: primaryColor }}
                >
                  <span>구글 드라이브 폴더 열기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showStartupPopupModal && teamData?.startupPopup && (
        <div
          onClick={() => setShowStartupPopupModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={teamData.startupPopup.title || '공지 팝업'}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <span
              className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {teamData.startupPopup.badge || 'APP NOTICE'}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {teamData.startupPopup.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {teamData.startupPopup.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowStartupPopupModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  if (startupCtaTab) {
                    setActiveTab(startupCtaTab);
                  }
                  setShowStartupPopupModal(false);
                }}
                className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {teamData.startupPopup.ctaText || '바로가기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

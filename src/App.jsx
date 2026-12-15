import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  Bell,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  KeyRound,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  Shield,
  Sliders,
  Trash2,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  setDoc
} from 'firebase/firestore';

const DEFAULT_ADMIN_EMAIL = 'eunbeom11520@gmail.com';
const MEMBER_DEMO_EMAIL = 'member.demo@teamkotmily.kr';
const DEFAULT_TEAM_LEADER = '이현호';
const STORAGE_SAVE_KEY_NAME = 'team_velo_recovery_key_v1';
const PUBLIC_STATE_DOC_ID = 'state_PUBLIC_MAIN';

const INITIAL_TEAM_DATA = {
  teamName: 'team kotmily',
  tagline: '함께 달리고 성장하는 사이클링 크루',
  primaryColor: '#13193b',
  accentColor: '#e2ad17',
  logoImage: '',
  heroTitle: '바람을 가르는 즐거움, TEAM KOTMILY',
  heroSubtitle: '주말 정기 라이딩부터 그란폰도·대회 입상까지 함께하는 로드 사이클 팀입니다.',
  heroImage:
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1400&q=80',
  noticeBanner: '2026 시즌 신입 라이더 상시 모집 중 · 주말 정기 라이딩 매주 토/일 07:00 출발',
  aboutSections: [
    {
      id: 'sec-1',
      title: '팀 소개 & 라이딩 문화',
      body: '안전을 최우선으로 팩 라이딩 매너와 체계적인 훈련을 지향합니다. 초급자부터 상급자까지 그룹별로 편성해 모두가 즐겁게 달릴 수 있습니다.'
    },
    {
      id: 'sec-2',
      title: '정기 라이딩 안내',
      body: '매주 토요일 한강·남북콤 코스 및 중장거리 투어 라이딩을 진행하며, 일요일에는 리커버리 및 스킬업 세션을 운영합니다.'
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      year: '2026',
      title: '설악 그란폰도 메디오폰도 완주 및 팀 부문 입상',
      rank: '팀 종합 3위',
      rider: 'TEAM KOTMILY',
      image:
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'ach-2',
      year: '2025',
      title: '화천 DMZ 랠리 사이클 대회',
      rank: '연령부 2위',
      rider: '이현호',
      image:
        'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=80'
    }
  ],
  gallery: [
    {
      id: 'gal-1',
      title: '2026 봄 시즌 오프닝 한강-팔당 라이딩',
      caption: '전원 무사 완주 기념 단체 컷',
      driveUrl: 'https://drive.google.com',
      image:
        'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'gal-2',
      title: '북악·남산 업힐 정기 훈련 세션',
      caption: '새벽 공기를 가르며 달린 인터벌 훈련',
      driveUrl: 'https://drive.google.com',
      image:
        'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1000&q=80'
    }
  ],
  weeklySurvey: {
    title: '이번 주 주말 정기 라이딩 참석 조사',
    deadline: '매주 목요일 21:00 마감',
    url: 'https://forms.google.com'
  },
  joinRequirements: [
    '로드 사이클 및 헬멧·전조등·후미등 등 안전 장비 필수 착용',
    '월 2회 이상 정기 라이딩 참여 가능하신 분',
    '서로를 배려하고 안전 수칙을 준수하는 라이더'
  ],
  footerInfo: {
    leader: DEFAULT_TEAM_LEADER,
    region: '서울 · 경기 한강 권역',
    instagram: '@team_kotmily'
  }
};

// esbuild가 'es2015' 타겟으로 컴파일할 때 직접적인 import.meta 접근으로 발생하는
// [empty-import-meta] 경고를 피하면서 Vite/Node/전역 환경 변수를 안전하게 조회합니다.
function readEnvVar(key) {
  try {
    const metaEnv = new Function(
      'try { return typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {}; } catch (e) { return {}; }'
    )();
    if (metaEnv && metaEnv[key] !== undefined && metaEnv[key] !== '') {
      return metaEnv[key];
    }
  } catch {
    // 무시
  }

  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch {
    // 무시
  }

  try {
    const win = typeof window !== 'undefined' ? window : null;
    if (win) {
      if (win.__FIREBASE_CONFIG__ && win[key.replace(/^VITE_FIREBASE_/, '').toLowerCase()]) {
        return win.__FIREBASE_CONFIG__[key.replace(/^VITE_FIREBASE_/, '').toLowerCase()];
      }
      if (win[key]) {
        return win[key];
      }
    }
  } catch {
    // 무시
  }

  return '';
}

const firebaseConfig = {
  apiKey: readEnvVar('VITE_FIREBASE_API_KEY'),
  authDomain: readEnvVar('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnvVar('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readEnvVar('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnvVar('VITE_FIREBASE_APP_ID')
};

const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;

if (hasFirebaseConfig) {
  try {
    firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
    firebaseDb = getFirestore(firebaseApp);
  } catch (err) {
    console.error('Firebase initialization error:', err);
  }
}

function generateRecoveryKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `KOTMILY_${part()}_${part()}`;
}

function DefaultLogoMark({ primaryColor = '#13193b', accentColor = '#e2ad17', className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} rounded-xl shrink-0 shadow-xs`}
      aria-label="team kotmily logo"
    >
      <rect width="100" height="100" rx="22" fill={primaryColor} />
      <path
        d="M16 74 C15 52, 20 24, 28 24 C34 24, 44 41, 50 41 C56 41, 66 24, 72 24 C80 24, 85 52, 84 74 C82 77, 79 75, 78 68 C76 54, 72 45, 67 45 C61 45, 56 56, 50 56 C44 56, 39 45, 33 45 C28 45, 24 54, 22 68 C21 75, 18 77, 16 74 Z"
        fill={accentColor}
      />
    </svg>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('about');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [teamData, setTeamData] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_full_data_v1');
      if (!saved) return INITIAL_TEAM_DATA;
      const parsed = JSON.parse(saved);
      return {
        ...INITIAL_TEAM_DATA,
        ...parsed,
        weeklySurvey: { ...INITIAL_TEAM_DATA.weeklySurvey, ...(parsed.weeklySurvey || {}) },
        footerInfo: { ...INITIAL_TEAM_DATA.footerInfo, ...(parsed.footerInfo || {}) }
      };
    } catch {
      return INITIAL_TEAM_DATA;
    }
  });

  const [adminEmails, setAdminEmails] = useState([DEFAULT_ADMIN_EMAIL]);
  const [approvedMembers, setApprovedMembers] = useState([
    DEFAULT_ADMIN_EMAIL,
    MEMBER_DEMO_EMAIL
  ]);
  const [memberNicknames, setMemberNicknames] = useState(() => {
    const defaults = {
      [DEFAULT_ADMIN_EMAIL]: DEFAULT_TEAM_LEADER,
      [MEMBER_DEMO_EMAIL]: '라이더 멤버'
    };
    try {
      const saved = localStorage.getItem('team_velo_member_nicknames_v1');
      if (!saved) return defaults;
      return { ...defaults, ...JSON.parse(saved) };
    } catch {
      return defaults;
    }
  });
  const [roleTitles, setRoleTitles] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_role_titles_v1');
      return saved ? JSON.parse(saved) : ['팀장', '임원', '팀원', '포토', '운영진', '로드캡틴'];
    } catch {
      return ['팀장', '임원', '팀원', '포토', '운영진', '로드캡틴'];
    }
  });
  const [memberTitleMap, setMemberTitleMap] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_member_title_map_v1');
      return saved
        ? JSON.parse(saved)
        : {
            [DEFAULT_ADMIN_EMAIL]: '팀장',
            [MEMBER_DEMO_EMAIL]: '팀원'
          };
    } catch {
      return {
        [DEFAULT_ADMIN_EMAIL]: '팀장',
        [MEMBER_DEMO_EMAIL]: '팀원'
      };
    }
  });

  const memberNicknamesRef = useRef(memberNicknames);
  useEffect(() => {
    memberNicknamesRef.current = memberNicknames;
  }, [memberNicknames]);

  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_SAVE_KEY_NAME) || '';
    } catch {
      return '';
    }
  });
  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');

  const [directEditMode, setDirectEditMode] = useState(false);
  const [showAdminDrawer, setShowAdminDrawer] = useState(false);
  const [editorTab, setEditorTab] = useState('design');

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const [saveError, setSaveError] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [pushBanner, setPushBanner] = useState(null);
  const [showSurveyPopup, setShowSurveyPopup] = useState(false);

  // 입상 추가 폼 상태
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchRank, setNewAchRank] = useState('');
  const [newAchRider, setNewAchRider] = useState('');
  const [newAchImage, setNewAchImage] = useState('');

  // 갤러리(대표 사진 + 구글 드라이브 폴더) 추가 및 미리보기 상태
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoDriveUrl, setNewPhotoDriveUrl] = useState('');
  const [newPhotoImage, setNewPhotoImage] = useState('');
  const [galleryPage, setGalleryPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // 팀원 게시판 및 멤버 관리 상태
  const [memberPosts, setMemberPosts] = useState([
    {
      id: 'post-1',
      author: DEFAULT_TEAM_LEADER,
      authorEmail: DEFAULT_ADMIN_EMAIL,
      title: '이번 주말 정기 라이딩 코스 및 집결 안내',
      content: '토요일 오전 7시 반포 미니스톱 앞 집결입니다. 보급식과 예비 튜브 꼭 챙겨주세요!',
      date: '공지'
    }
  ]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberNickname, setNewMemberNickname] = useState('');
  const [newRoleTitleInput, setNewRoleTitleInput] = useState('');

  // 웹앱 알림 수동 발송 & 자동 발송 설정 상태
  const [manualPushTitle, setManualPushTitle] = useState('');
  const [manualPushBody, setManualPushBody] = useState('');
  const [manualPushTab, setManualPushTab] = useState('members');
  const [autoPushConfig, setAutoPushConfig] = useState(() => {
    const defaults = {
      onNewPost: true,
      onNewGallery: true,
      onNewAchievement: true,
      onWeeklySurveyUpdate: false
    };
    try {
      const saved = localStorage.getItem('team_velo_auto_push_v1');
      if (!saved) return defaults;
      return { ...defaults, ...JSON.parse(saved) };
    } catch {
      return defaults;
    }
  });

  // 입단 신청 폼 및 신청 내역
  const [accessRequests, setAccessRequests] = useState([]);
  const [joinForm, setJoinForm] = useState({
    name: '',
    email: '',
    bikeModel: '',
    experience: '',
    message: ''
  });
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  const isAdmin = Boolean(
    currentUser?.email && adminEmails.includes(currentUser.email.trim().toLowerCase())
  );
  const isApprovedMember = Boolean(
    currentUser?.email &&
      (isAdmin || approvedMembers.includes(currentUser.email.trim().toLowerCase()))
  );
  const currentUserRoleTitle = currentUser?.email
    ? memberTitleMap[currentUser.email.trim().toLowerCase()] || ''
    : '';
  const canViewSurveyPopup = ['팀원', '임원', '팀장', '포토'].includes(currentUserRoleTitle);
  const canUploadPhoto = Boolean(isAdmin || currentUserRoleTitle === '포토');

  const currentUserDisplayName = currentUser?.email
    ? memberNicknames[currentUser.email.trim().toLowerCase()] ||
      currentUser.nickname ||
      currentUser.email.split('@')[0]
    : '';

  const primaryColor = teamData.primaryColor || '#13193b';
  const accentColor = teamData.accentColor || '#e2ad17';

  const markEdited = () => {
    setHasUnsavedChanges(true);
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const applyFirestoreSnapshotData = (data) => {
    if (!data || typeof data !== 'object') return;
    if (data.teamData && typeof data.teamData === 'object') {
      setTeamData((prev) => ({
        ...prev,
        ...data.teamData,
        weeklySurvey: { ...prev.weeklySurvey, ...(data.teamData.weeklySurvey || {}) },
        footerInfo: { ...prev.footerInfo, ...(data.teamData.footerInfo || {}) }
      }));
      try {
        localStorage.setItem('team_velo_full_data_v1', JSON.stringify(data.teamData));
      } catch {
        // 무시
      }
    }
    if (Array.isArray(data.adminEmails) && data.adminEmails.length > 0) {
      setAdminEmails(data.adminEmails);
    }
    if (Array.isArray(data.approvedMembers)) {
      setApprovedMembers(data.approvedMembers);
    }
    if (data.memberNicknames && typeof data.memberNicknames === 'object') {
      setMemberNicknames((prev) => ({ ...prev, ...data.memberNicknames }));
      try {
        localStorage.setItem(
          'team_velo_member_nicknames_v1',
          JSON.stringify(data.memberNicknames)
        );
      } catch {
        // 무시
      }
    }
    if (Array.isArray(data.roleTitles)) {
      setRoleTitles(data.roleTitles);
    }
    if (data.memberTitleMap && typeof data.memberTitleMap === 'object') {
      setMemberTitleMap(data.memberTitleMap);
    }
    if (data.autoPushConfig && typeof data.autoPushConfig === 'object') {
      setAutoPushConfig((prev) => ({ ...prev, ...data.autoPushConfig }));
    }
    if (Array.isArray(data.accessRequests)) {
      setAccessRequests(data.accessRequests);
    }
    if (Array.isArray(data.memberPosts)) {
      setMemberPosts(data.memberPosts);
    }
  };

  // 초기 공용 데이터 로드 (로그아웃·일반 방문자 포함 항상 state_PUBLIC_MAIN 조회)
  useEffect(() => {
    if (!firebaseDb) return;
    let active = true;
    const loadPublicState = async () => {
      try {
        const snap = await getDoc(doc(firebaseDb, 'team_velo_public', PUBLIC_STATE_DOC_ID));
        if (active && snap.exists()) {
          applyFirestoreSnapshotData(snap.data());
        }
      } catch (err) {
        console.warn('Public state load skipped or quota limited:', err?.message || err);
      }
    };
    loadPublicState();
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth 상태 감지
  useEffect(() => {
    if (!firebaseAuth) return;
    const unsubAuth = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user?.email) {
        setCurrentUser((prev) => (prev?.provider === 'google' ? null : prev));
        return;
      }
      const normalized = user.email.trim().toLowerCase();
      const googleName = (user.displayName || '').trim();
      const existingNick = memberNicknamesRef.current[normalized];
      if (googleName && !existingNick?.trim()) {
        setMemberNicknames((prev) => {
          if (prev[normalized]?.trim()) return prev;
          const next = { ...prev, [normalized]: googleName };
          try {
            localStorage.setItem('team_velo_member_nicknames_v1', JSON.stringify(next));
          } catch {
            // 무시
          }
          return next;
        });
      }
      setCurrentUser({
        email: normalized,
        nickname: existingNick || googleName || normalized.split('@')[0],
        provider: 'google'
      });
    });
    return () => unsubAuth();
  }, []);

  // 팀원/임원/팀장/포토 호칭 계정 로그인 시 주간 설문 참여 팝업 표시
  useEffect(() => {
    if (canViewSurveyPopup && teamData.weeklySurvey?.url) {
      setShowSurveyPopup(true);
    } else {
      setShowSurveyPopup(false);
    }
  }, [canViewSurveyPopup, teamData.weeklySurvey?.url]);

  // 웹앱 알림 발송 유틸
  const triggerWebAppNotification = ({ title, body, targetTab = 'members', isAuto = false }) => {
    const cleanTitle = (title || '').trim() || `${teamData.teamName || 'team kotmily'} 새 알림`;
    const cleanBody = (body || '').trim();
    if (!cleanBody) return;

    setPushBanner({
      title: isAuto ? `[자동 알림] ${cleanTitle}` : cleanTitle,
      body: cleanBody,
      targetTab
    });

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification(cleanTitle, { body: cleanBody });
        } catch {
          // 무시
        }
      } else if (Notification.permission === 'default' && !isAuto) {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            try {
              new Notification(cleanTitle, { body: cleanBody });
            } catch {
              // 무시
            }
          }
        });
      }
    }
  };

  const handleSendManualPush = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!manualPushTitle.trim() && !manualPushBody.trim()) return;
    triggerWebAppNotification({
      title: manualPushTitle.trim() || `${teamData.teamName || 'team kotmily'} 공지`,
      body: manualPushBody.trim() || manualPushTitle.trim(),
      targetTab: manualPushTab,
      isAuto: false
    });
    setManualPushTitle('');
    setManualPushBody('');
    showToast('웹앱 알림이 발송되었습니다.');
  };

  const toggleAutoPushSetting = (key) => {
    if (!isAdmin) return;
    markEdited();
    setAutoPushConfig((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('team_velo_auto_push_v1', JSON.stringify(next));
      } catch {
        // 무시
      }
      return next;
    });
  };

  // 수동 저장 버튼 (로컬 + Firestore 공용 문서 및 복구 키 백업 동시 저장)
  const handleManualSave = async () => {
    setIsSaving(true);
    setSaveError('');
    setSaveProgress(20);

    try {
      const activeKey = recoveryKey || generateRecoveryKey();
      if (!recoveryKey) setRecoveryKey(activeKey);
      localStorage.setItem(STORAGE_SAVE_KEY_NAME, activeKey);
      localStorage.setItem('team_velo_full_data_v1', JSON.stringify(teamData));
      localStorage.setItem('team_velo_member_nicknames_v1', JSON.stringify(memberNicknames));
      localStorage.setItem('team_velo_role_titles_v1', JSON.stringify(roleTitles));
      localStorage.setItem('team_velo_member_title_map_v1', JSON.stringify(memberTitleMap));
      localStorage.setItem('team_velo_auto_push_v1', JSON.stringify(autoPushConfig));
      setSaveProgress(50);

      if (firebaseDb) {
        const payload = {
          teamData,
          adminEmails,
          approvedMembers,
          memberNicknames,
          roleTitles,
          memberTitleMap,
          autoPushConfig,
          accessRequests,
          memberPosts,
          updatedAt: new Date().toISOString()
        };

        await setDoc(doc(firebaseDb, 'team_velo_public', PUBLIC_STATE_DOC_ID), payload, {
          merge: true
        });
        setSaveProgress(80);

        if (activeKey) {
          await setDoc(doc(firebaseDb, 'team_velo_public', `state_${activeKey}`), payload, {
            merge: true
          });
        }
      }

      setSaveProgress(100);
      setHasUnsavedChanges(false);
      showToast('저장이 완료되었습니다. 로그아웃 상태에서도 변경 내용이 유지됩니다.');
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('Quota') || msg.includes('resource-exhausted')) {
        setSaveError('Firestore 일일 무료 할당량이 초과되었습니다. 로컬에는 저장되었습니다.');
      } else if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        setSaveError('Firestore 쓰기 권한이 없습니다. Firebase 규칙 또는 로그인 계정을 확인해 주세요.');
      } else {
        setSaveError('저장 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setTimeout(() => {
        setIsSaving(false);
        setSaveProgress(0);
      }, 400);
    }
  };

  // 복구 키 적용 (실제 Firestore 백업 문서 조회 및 복원)
  const handleApplyRecoveryKey = async (e) => {
    e.preventDefault();
    const cleaned = recoveryKeyInput.trim().toUpperCase();
    if (!cleaned) return;
    if (!firebaseDb) {
      setRecoveryKey(cleaned);
      localStorage.setItem(STORAGE_SAVE_KEY_NAME, cleaned);
      setShowKeyModal(false);
      showToast('복구 키가 로컬에 등록되었습니다.');
      return;
    }
    try {
      const snap = await getDoc(doc(firebaseDb, 'team_velo_public', `state_${cleaned}`));
      if (!snap.exists()) {
        showToast('해당 복구 키로 저장된 백업 데이터를 찾을 수 없습니다.');
        return;
      }
      applyFirestoreSnapshotData(snap.data());
      setRecoveryKey(cleaned);
      localStorage.setItem(STORAGE_SAVE_KEY_NAME, cleaned);
      setHasUnsavedChanges(true);
      setShowKeyModal(false);
      showToast('복구 키 백업을 불러왔습니다. [저장] 버튼을 누르면 공용 화면에도 반영됩니다.');
    } catch {
      showToast('복구 키 데이터를 불러오는 중 오류가 발생했습니다.');
    }
  };

  // Google 로그인 및 로그아웃
  const handleGoogleLogin = async () => {
    if (!firebaseAuth) {
      showToast('Firebase 설정이 연결되지 않아 데모 계정으로 로그인합니다.');
      setCurrentUser({
        email: DEFAULT_ADMIN_EMAIL,
        nickname: memberNicknames[DEFAULT_ADMIN_EMAIL] || DEFAULT_TEAM_LEADER,
        provider: 'demo'
      });
      setShowLoginModal(false);
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(firebaseAuth, provider);
      const email = (result.user?.email || '').trim().toLowerCase();
      setCurrentUser({
        email,
        nickname:
          memberNicknames[email] || result.user?.displayName || email.split('@')[0],
        provider: 'google'
      });
      setShowLoginModal(false);
      showToast('Google 계정으로 로그인되었습니다.');
    } catch (err) {
      console.error('Google login error:', err);
      showToast('구글 로그인 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    }
  };

  const handleLogout = async () => {
    try {
      if (firebaseAuth) await signOut(firebaseAuth);
    } catch {
      // 무시
    }
    setCurrentUser(null);
    setDirectEditMode(false);
    setShowAdminDrawer(false);
    showToast('로그아웃되었습니다.');
  };

  // 이미지 파일 리사이즈 변환기
  const handleImageUpload = (file, onLoaded) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          onLoaded(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          onLoaded(ev.target.result);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  // 입상 추가/삭제
  const handleAddAchievement = (e) => {
    e.preventDefault();
    if (!isAdmin || !newAchTitle.trim() || !newAchRank.trim()) return;
    const addedTitle = newAchTitle.trim();
    const addedRank = newAchRank.trim();
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      achievements: [
        {
          id: `ach-${Date.now()}`,
          year: '2026',
          title: addedTitle,
          rank: addedRank,
          rider: newAchRider.trim() || 'TEAM KOTMILY',
          image:
            newAchImage ||
            'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
        },
        ...prev.achievements
      ]
    }));
    setNewAchTitle('');
    setNewAchRank('');
    setNewAchRider('');
    setNewAchImage('');
    showToast('새 입상 기록이 추가되었습니다.');
    if (autoPushConfig.onNewAchievement) {
      triggerWebAppNotification({
        title: '새 대회 입상 기록 등록',
        body: `${addedTitle} (${addedRank})`,
        targetTab: 'achievements',
        isAuto: true
      });
    }
  };

  const handleDeleteAchievement = (id) => {
    if (!isAdmin) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id)
    }));
  };

  // 갤러리 앨범 추가/삭제 (대표 사진 + 구글 드라이브 폴더 연결)
  const handleAddGalleryPhoto = (e) => {
    e.preventDefault();
    if (!canUploadPhoto) return;
    if (!newPhotoTitle.trim() && !newPhotoImage) return;
    const finalTitle = newPhotoTitle.trim() || '정기 라이딩 앨범';
    const rawDrive = newPhotoDriveUrl.trim();
    const normalizedDrive =
      rawDrive && !/^https?:\/\//i.test(rawDrive) ? `https://${rawDrive}` : rawDrive;

    markEdited();
    setTeamData((prev) => ({
      ...prev,
      gallery: [
        {
          id: `gal-${Date.now()}`,
          title: finalTitle,
          caption: newPhotoCaption.trim() || '구글 드라이브 앨범 연결',
          driveUrl: normalizedDrive || 'https://drive.google.com',
          image:
            newPhotoImage ||
            'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=1000&q=80'
        },
        ...prev.gallery
      ]
    }));
    setNewPhotoTitle('');
    setNewPhotoCaption('');
    setNewPhotoDriveUrl('');
    setNewPhotoImage('');
    setGalleryPage(1);
    showToast('새 대표 사진과 구글 드라이브 폴더가 등록되었습니다.');
    if (autoPushConfig.onNewGallery) {
      triggerWebAppNotification({
        title: '새 라이딩 앨범 등록',
        body: `${finalTitle} 앨범이 갤러리에 추가되었습니다.`,
        targetTab: 'gallery',
        isAuto: true
      });
    }
  };

  const handleDeleteGalleryPhoto = (id) => {
    if (!canUploadPhoto) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id)
    }));
  };

  // 닉네임 변경 저장
  const handleSaveMyNickname = (e) => {
    if (e) e.preventDefault();
    if (!currentUser?.email) return;
    const trimmed = nicknameDraft.trim();
    if (!trimmed) return;
    const normalized = currentUser.email.trim().toLowerCase();
    markEdited();
    setMemberNicknames((prev) => {
      const next = { ...prev, [normalized]: trimmed };
      try {
        localStorage.setItem('team_velo_member_nicknames_v1', JSON.stringify(next));
      } catch {
        // 무시
      }
      return next;
    });
    setCurrentUser((prev) => (prev ? { ...prev, nickname: trimmed } : prev));
    if (normalized === DEFAULT_ADMIN_EMAIL) {
      setTeamData((prev) => ({
        ...prev,
        footerInfo: { ...prev.footerInfo, leader: trimmed }
      }));
    }
    setShowNicknameModal(false);
    showToast(
      `닉네임이 '${trimmed}'(으)로 변경되었습니다. [저장] 버튼을 누르면 클라우드에도 반영됩니다.`
    );
  };

  // 팀원 게시판 글 등록/삭제
  const handleAddPost = (e) => {
    e.preventDefault();
    if (!isApprovedMember) return;
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    const postTitle = newPostTitle.trim();
    const authorName = currentUserDisplayName;
    markEdited();
    setMemberPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        author: authorName,
        authorEmail: currentUser.email,
        title: postTitle,
        content: newPostContent.trim(),
        date: '방금 전'
      },
      ...prev
    ]);
    setNewPostTitle('');
    setNewPostContent('');
    if (autoPushConfig.onNewPost) {
      triggerWebAppNotification({
        title: '팀원 게시판 새 글 알림',
        body: `${authorName}: ${postTitle}`,
        targetTab: 'members',
        isAuto: true
      });
    }
  };

  const handleDeletePost = (id) => {
    const target = memberPosts.find((p) => p.id === id);
    if (!target) return;
    const isAuthor =
      currentUser?.email &&
      target.authorEmail &&
      target.authorEmail.trim().toLowerCase() === currentUser.email.trim().toLowerCase();
    if (!isAdmin && !isAuthor) return;

    markEdited();
    setMemberPosts((prev) => prev.filter((p) => p.id !== id));
    showToast('게시글이 삭제되었습니다.');
  };

  // 입단 신청 제출 및 승인
  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinForm.name.trim() || !joinForm.email.trim()) return;
    const reqItem = {
      id: `req-${Date.now()}`,
      name: joinForm.name.trim(),
      email: joinForm.email.trim().toLowerCase(),
      bikeModel: joinForm.bikeModel.trim(),
      experience: joinForm.experience.trim(),
      message: joinForm.message.trim(),
      submittedAt: new Date().toLocaleDateString('ko-KR')
    };
    markEdited();
    setAccessRequests((prev) => [reqItem, ...prev]);
    setJoinSubmitted(true);
    setJoinForm({ name: '', email: '', bikeModel: '', experience: '', message: '' });
    showToast('입단 신청서가 접수되었습니다.');
  };

  const handleApproveRequest = (reqItem) => {
    if (!isAdmin) return;
    markEdited();
    setApprovedMembers((prev) =>
      prev.includes(reqItem.email) ? prev : [...prev, reqItem.email]
    );
    setMemberTitleMap((prev) => {
      const next = { ...prev, [reqItem.email]: prev[reqItem.email] || '팀원' };
      try {
        localStorage.setItem('team_velo_member_title_map_v1', JSON.stringify(next));
      } catch {
        // 무시
      }
      return next;
    });
    setMemberNicknames((prev) => {
      const next = { ...prev, [reqItem.email]: reqItem.name };
      try {
        localStorage.setItem('team_velo_member_nicknames_v1', JSON.stringify(next));
      } catch {
        // 무시
      }
      return next;
    });
    setAccessRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
    showToast(`${reqItem.name} 님이 승인된 팀원으로 등록되었습니다.`);
  };

  // 갤러리 페이지네이션
  const itemsPerPage = 6;
  const totalGalleryPages = Math.max(1, Math.ceil(teamData.gallery.length / itemsPerPage));
  const paginatedGallery = teamData.gallery.slice(
    (galleryPage - 1) * itemsPerPage,
    galleryPage * itemsPerPage
  );

  const navItems = [
    { id: 'about', label: '소개' },
    { id: 'achievements', label: '입상' },
    { id: 'gallery', label: '사진' },
    { id: 'members', label: '팀원페이지' },
    { id: 'join', label: '입단' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* 웹앱 알림 배너 */}
      {pushBanner && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md rounded-2xl bg-slate-900 text-white p-4 shadow-2xl border border-slate-700 flex items-start justify-between gap-3">
          <div
            onClick={() => {
              if (pushBanner.targetTab) setActiveTab(pushBanner.targetTab);
              setPushBanner(null);
            }}
            className="flex items-start gap-3 cursor-pointer flex-1"
          >
            <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-amber-300">{pushBanner.title}</p>
              <p className="text-sm font-medium text-slate-100 mt-0.5">{pushBanner.body}</p>
              <p className="text-[11px] text-slate-400 mt-1">눌러서 해당 탭으로 이동 →</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPushBanner(null)}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 토스트 알림 */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-slate-900 text-white px-4 py-3 text-xs font-bold shadow-xl border border-slate-700">
          {toastMsg}
        </div>
      )}

      {/* 상단 공지 배너 */}
      {teamData.noticeBanner && (
        <div
          className="text-center text-xs font-bold py-2 px-4 text-white"
          style={{ backgroundColor: primaryColor }}
        >
          {teamData.noticeBanner}
        </div>
      )}

      {/* 저장 오류 배너 */}
      {saveError && (
        <div className="bg-rose-600 text-white text-xs font-bold px-4 py-2.5 flex flex-wrap items-center justify-center gap-3">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={handleManualSave}
            className="px-2.5 py-1 rounded-lg bg-white text-rose-700 font-extrabold cursor-pointer"
          >
            다시 저장
          </button>
        </div>
      )}

      {/* 헤더 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* 로고 */}
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            {teamData.logoImage ? (
              <img
                src={teamData.logoImage}
                alt={teamData.teamName}
                className="w-9 h-9 rounded-xl object-cover shadow-xs"
              />
            ) : (
              <DefaultLogoMark primaryColor={primaryColor} accentColor={accentColor} />
            )}
            <div>
              <span className="font-black tracking-tight text-base sm:text-lg block leading-none text-slate-900">
                {teamData.teamName}
              </span>
              <span className="text-[11px] font-medium text-slate-500 hidden sm:block mt-0.5">
                {teamData.tagline}
              </span>
            </div>
          </button>

          {/* 데스크톱 내비게이션 */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* 우측 컨트롤 */}
          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setDirectEditMode((v) => !v)}
                  className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    directEditMode
                      ? 'bg-amber-400 text-slate-950 border-amber-500'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{directEditMode ? '직접편집 ON' : '직접편집'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdminDrawer((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">관리자창</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRecoveryKeyInput(recoveryKey);
                    setShowKeyModal(true);
                  }}
                  title="복구 키 관리"
                  className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>키</span>
                </button>

                <button
                  type="button"
                  onClick={handleManualSave}
                  disabled={isSaving}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold text-white shadow-xs transition cursor-pointer ${
                    hasUnsavedChanges
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? `${saveProgress}%` : '저장'}</span>
                </button>
              </>
            )}

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setNicknameDraft(currentUserDisplayName);
                    setShowNicknameModal(true);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-800 cursor-pointer"
                  title="닉네임 변경"
                >
                  {currentUserDisplayName}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 cursor-pointer"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>로그인</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            <div className="grid grid-cols-5 gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDirectEditMode((v) => !v);
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold cursor-pointer"
                >
                  {directEditMode ? '직접편집 끄기' : '직접편집 켜기'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryKeyInput(recoveryKey);
                    setShowKeyModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-extrabold cursor-pointer"
                >
                  복구 키 설정
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 메인 레이아웃 + 관리자 사이드 패널 */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <main className="flex-1 min-w-0 space-y-6">
          {/* 1. 소개 탭 */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <section className="relative rounded-3xl overflow-hidden shadow-lg bg-slate-900 text-white">
                <img
                  src={teamData.heroImage}
                  alt={teamData.teamName}
                  className="w-full h-64 sm:h-80 object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-6 sm:p-8 flex flex-col justify-end">
                  <span
                    className="inline-block w-fit px-3 py-1 rounded-full text-xs font-black mb-2 text-slate-950"
                    style={{ backgroundColor: accentColor }}
                  >
                    ROAD CYCLING TEAM
                  </span>
                  {directEditMode && isAdmin ? (
                    <div className="space-y-2 max-w-xl">
                      <input
                        type="text"
                        value={teamData.heroTitle}
                        onChange={(e) => {
                          markEdited();
                          setTeamData((prev) => ({ ...prev, heroTitle: e.target.value }));
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-lg sm:text-2xl font-black"
                      />
                      <input
                        type="text"
                        value={teamData.heroSubtitle}
                        onChange={(e) => {
                          markEdited();
                          setTeamData((prev) => ({ ...prev, heroSubtitle: e.target.value }));
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-white/95 text-slate-800 text-xs sm:text-sm font-medium"
                      />
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                        {teamData.heroTitle}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-200 mt-2 max-w-2xl">
                        {teamData.heroSubtitle}
                      </p>
                    </>
                  )}
                </div>
              </section>

              <div className="grid sm:grid-cols-2 gap-4">
                {teamData.aboutSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 space-y-2"
                  >
                    {directEditMode && isAdmin ? (
                      <>
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              aboutSections: prev.aboutSections.map((item) =>
                                item.id === sec.id ? { ...item, title: e.target.value } : item
                              )
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-extrabold text-sm"
                        />
                        <textarea
                          rows={3}
                          value={sec.body}
                          onChange={(e) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              aboutSections: prev.aboutSections.map((item) =>
                                item.id === sec.id ? { ...item, body: e.target.value } : item
                              )
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </>
                    ) : (
                      <>
                        <h2 className="text-base font-black text-slate-900">{sec.title}</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. 입상 탭 */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">대회 입상 및 완주 기록</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    TEAM KOTMILY 라이더들의 주요 대회 성과입니다.
                  </p>
                </div>
              </div>

              {isAdmin && (
                <form
                  onSubmit={handleAddAchievement}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid sm:grid-cols-4 gap-2.5"
                >
                  <input
                    type="text"
                    value={newAchTitle}
                    onChange={(e) => setNewAchTitle(e.target.value)}
                    placeholder="대회명 입력"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={newAchRank}
                    onChange={(e) => setNewAchRank(e.target.value)}
                    placeholder="입상 순위 (예: 개인 1위)"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={newAchRider}
                    onChange={(e) => setNewAchRider(e.target.value)}
                    placeholder="라이더명"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>기록 추가</span>
                  </button>
                </form>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                {teamData.achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs flex flex-col"
                  >
                    <img
                      src={ach.image}
                      alt={ach.title}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-900">
                            {ach.year} · {ach.rank}
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAchievement(ach.id)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <h3 className="font-extrabold text-sm text-slate-900 mt-2">
                          {ach.title}
                        </h3>
                      </div>
                      <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        <span>{ach.rider}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. 사진 탭 (대표 사진 + 구글 드라이브 폴더 연결) */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">라이딩 앨범 갤러리</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  각 카드의 대표 사진을 누르거나 구글 드라이브 폴더 버튼을 눌러 전체 원본 사진을 확인하세요.
                </p>
              </div>

              {canUploadPhoto && (
                <form
                  onSubmit={handleAddGalleryPhoto}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3"
                >
                  <p className="text-xs font-extrabold text-slate-800">
                    새 라이딩 앨범 등록 (대표 사진 + 구글 드라이브 폴더 링크)
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={newPhotoTitle}
                      onChange={(e) => setNewPhotoTitle(e.target.value)}
                      placeholder="사진 앨범 제목 (예: 2026 설악 그란폰도)"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      value={newPhotoDriveUrl}
                      onChange={(e) => setNewPhotoDriveUrl(e.target.value)}
                      placeholder="구글 드라이브 폴더 URL (https://drive.google.com/...)"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2.5 items-center">
                    <input
                      type="text"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      placeholder="간단한 설명 (선택)"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <label className="px-3 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-bold text-slate-600 text-center cursor-pointer hover:bg-slate-50">
                      <span>{newPhotoImage ? '대표 사진 선택 완료 ✓' : '대표 사진 업로드'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) => setNewPhotoImage(url))
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>앨범 등록</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedGallery.map((photo) => (
                  <div
                    key={photo.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs flex flex-col"
                  >
                    <div
                      onClick={() => setSelectedPhoto(photo)}
                      className="relative h-48 bg-slate-200 cursor-pointer group overflow-hidden"
                    >
                      <img
                        src={photo.image}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-extrabold">
                        대표 사진
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        {directEditMode && canUploadPhoto ? (
                          <>
                            <input
                              type="text"
                              value={photo.title || ''}
                              onChange={(e) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.map((g) =>
                                    g.id === photo.id ? { ...g, title: e.target.value } : g
                                  )
                                }));
                              }}
                              className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs font-extrabold"
                            />
                            <input
                              type="url"
                              value={photo.driveUrl || ''}
                              onChange={(e) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.map((g) =>
                                    g.id === photo.id ? { ...g, driveUrl: e.target.value } : g
                                  )
                                }));
                              }}
                              placeholder="구글 드라이브 폴더 링크"
                              className="w-full px-2 py-1 rounded-lg border border-slate-300 text-[11px]"
                            />
                          </>
                        ) : (
                          <>
                            <h3 className="font-extrabold text-sm text-slate-900">
                              {photo.title || '라이딩 앨범'}
                            </h3>
                            <p className="text-xs text-slate-500">{photo.caption}</p>
                          </>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <a
                          href={photo.driveUrl || 'https://drive.google.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-white transition hover:opacity-90"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>구글 드라이브 폴더</span>
                        </a>
                        {canUploadPhoto && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryPhoto(photo.id)}
                            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totalGalleryPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={galleryPage <= 1}
                    onClick={() => setGalleryPage((p) => Math.max(1, p - 1))}
                    className="p-2 rounded-xl bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-extrabold text-slate-700">
                    {galleryPage} / {totalGalleryPages}
                  </span>
                  <button
                    type="button"
                    disabled={galleryPage >= totalGalleryPages}
                    onClick={() => setGalleryPage((p) => Math.min(totalGalleryPages, p + 1))}
                    className="p-2 rounded-xl bg-white border border-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 4. 팀원페이지 탭 */}
          {activeTab === 'members' && (
            <div className="space-y-6">
              {!isApprovedMember ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xs space-y-3">
                  <Shield className="w-10 h-10 mx-auto text-slate-400" />
                  <h2 className="text-lg font-black text-slate-900">승인된 팀원 전용 공간입니다</h2>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    승인된 팀원 Google 계정으로 로그인하면 주간 라이딩 참석 설문과 팀원 게시판을 이용할 수 있습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="px-4 py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    팀원 계정으로 로그인
                  </button>
                </div>
              ) : (
                <>
                  {/* 주간 라이딩 설문 카드 */}
                  <div
                    className="rounded-3xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                        WEEKLY RIDING SURVEY
                      </span>
                      <h2 className="text-lg font-black mt-1">{teamData.weeklySurvey.title}</h2>
                      <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{teamData.weeklySurvey.deadline}</span>
                      </p>
                    </div>
                    <a
                      href={teamData.weeklySurvey.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl text-xs font-black text-slate-950 inline-flex items-center justify-center gap-1.5 shrink-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      <span>설문 참여하기</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* 팀원 게시판 */}
                  <form
                    onSubmit={handleAddPost}
                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
                  >
                    <p className="text-xs font-extrabold text-slate-800">
                      팀원 게시판 새 글 작성 ({currentUserDisplayName})
                    </p>
                    <input
                      type="text"
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="제목을 입력하세요"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <textarea
                      rows={3}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="라이딩 번개, 정비 팁, 공지 등을 자유롭게 남겨주세요."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl text-white text-xs font-extrabold cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      게시글 등록
                    </button>
                  </form>

                  <div className="space-y-3">
                    {memberPosts.map((post) => {
                      const canDeletePost = Boolean(
                        isAdmin ||
                          (currentUser?.email &&
                            post.authorEmail &&
                            post.authorEmail.trim().toLowerCase() ===
                              currentUser.email.trim().toLowerCase())
                      );
                      return (
                        <div
                          key={post.id}
                          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                                {post.author}
                              </span>
                              <span className="text-[11px] text-slate-400">{post.date}</span>
                            </div>
                            {canDeletePost && (
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                title="게시글 삭제"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-[11px] font-bold cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>삭제</span>
                              </button>
                            )}
                          </div>
                          <h3 className="font-extrabold text-sm text-slate-900">{post.title}</h3>
                          <p className="text-xs text-slate-600 whitespace-pre-line">{post.content}</p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 5. 입단 탭 */}
          {activeTab === 'join' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-lg font-black text-slate-900">입단 안내 및 자격 요건</h2>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {teamData.joinRequirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <form
                onSubmit={handleJoinSubmit}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3"
              >
                <h2 className="text-lg font-black text-slate-900">입단 신청서 작성</h2>
                {joinSubmitted && (
                  <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">
                    신청서가 정상 접수되었습니다! 운영진 검토 후 승인해 드립니다.
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={joinForm.name}
                  onChange={(e) => setJoinForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="이름 또는 닉네임 *"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="email"
                  required
                  value={joinForm.email}
                  onChange={(e) => setJoinForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Google 이메일 주소 *"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={joinForm.bikeModel}
                  onChange={(e) => setJoinForm((p) => ({ ...p, bikeModel: e.target.value }))}
                  placeholder="보유 자전거 기종 (예: 에스웍스 타막 SL8)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={joinForm.experience}
                  onChange={(e) => setJoinForm((p) => ({ ...p, experience: e.target.value }))}
                  placeholder="라이딩 경력 및 주 활동 지역"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <textarea
                  rows={3}
                  value={joinForm.message}
                  onChange={(e) => setJoinForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="자기소개 및 각오"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  입단 신청 제출하기
                </button>
              </form>
            </div>
          )}
        </main>

        {/* 관리자 비주얼 에디터 사이드 패널 */}
        {isAdmin && showAdminDrawer && (
          <aside className="w-full lg:w-88 shrink-0 bg-white rounded-3xl border border-slate-200 shadow-lg p-4 space-y-3 h-fit text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900">관리자 비주얼 에디터</h3>
              <button
                type="button"
                onClick={() => setShowAdminDrawer(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 5개 편집 콘솔 탭 */}
            <div className="grid grid-cols-5 gap-1 bg-slate-100 p-1 rounded-xl font-bold">
              {[
                { id: 'design', label: '디자인' },
                { id: 'content', label: '콘텐츠' },
                { id: 'sections', label: '섹션' },
                { id: 'members', label: '멤버' },
                { id: 'push', label: '알림' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`py-1.5 rounded-lg transition cursor-pointer ${
                    editorTab === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 탭 1: 디자인 */}
            {editorTab === 'design' && (
              <div className="space-y-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">팀 이름</label>
                  <input
                    type="text"
                    value={teamData.teamName}
                    onChange={(e) => {
                      markEdited();
                      setTeamData((p) => ({ ...p, teamName: e.target.value }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">메인 컬러</label>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => {
                        markEdited();
                        setTeamData((p) => ({ ...p, primaryColor: e.target.value }));
                      }}
                      className="w-full h-9 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">포인트 컬러</label>
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => {
                        markEdited();
                        setTeamData((p) => ({ ...p, accentColor: e.target.value }));
                      }}
                      className="w-full h-9 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">커스텀 로고 이미지</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) => {
                        markEdited();
                        setTeamData((p) => ({ ...p, logoImage: url }));
                      })
                    }
                    className="w-full text-[11px]"
                  />
                  {teamData.logoImage && (
                    <button
                      type="button"
                      onClick={() => {
                        markEdited();
                        setTeamData((p) => ({ ...p, logoImage: '' }));
                      }}
                      className="mt-1.5 text-rose-600 font-bold underline cursor-pointer"
                    >
                      기본 M 로고로 되돌리기
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 탭 2: 콘텐츠 */}
            {editorTab === 'content' && (
              <div className="space-y-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">상단 공지 배너</label>
                  <input
                    type="text"
                    value={teamData.noticeBanner}
                    onChange={(e) => {
                      markEdited();
                      setTeamData((p) => ({ ...p, noticeBanner: e.target.value }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
                  />
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-extrabold text-slate-800">주간 정기 라이딩 설문 설정</p>
                  <input
                    type="text"
                    value={teamData.weeklySurvey.title}
                    onChange={(e) => {
                      markEdited();
                      setTeamData((p) => ({
                        ...p,
                        weeklySurvey: { ...p.weeklySurvey, title: e.target.value }
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="url"
                    value={teamData.weeklySurvey.url}
                    onChange={(e) => {
                      markEdited();
                      setTeamData((p) => ({
                        ...p,
                        weeklySurvey: { ...p.weeklySurvey, url: e.target.value }
                      }));
                    }}
                    placeholder="https://forms.google.com/..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  {autoPushConfig.onWeeklySurveyUpdate && (
                    <button
                      type="button"
                      onClick={() =>
                        triggerWebAppNotification({
                          title: '주간 정기 라이딩 설문 안내',
                          body: `${teamData.weeklySurvey.title} (${teamData.weeklySurvey.deadline})`,
                          targetTab: 'members',
                          isAuto: true
                        })
                      }
                      className="w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
                    >
                      설문 변경 자동 알림 즉시 발송
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 탭 3: 섹션 */}
            {editorTab === 'sections' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    markEdited();
                    setTeamData((p) => ({
                      ...p,
                      aboutSections: [
                        ...p.aboutSections,
                        {
                          id: `sec-${Date.now()}`,
                          title: '새 소개 섹션',
                          body: '내용을 입력해 주세요.'
                        }
                      ]
                    }));
                  }}
                  className="w-full py-2 rounded-xl bg-slate-900 text-white font-extrabold cursor-pointer"
                >
                  + 소개 섹션 추가
                </button>
                {teamData.aboutSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <span className="font-bold truncate">{sec.title}</span>
                    <button
                      type="button"
                      onClick={() => {
                        markEdited();
                        setTeamData((p) => ({
                          ...p,
                          aboutSections: p.aboutSections.filter((s) => s.id !== sec.id)
                        }));
                      }}
                      className="text-rose-600 font-bold cursor-pointer"
                    >
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 탭 4: 멤버 */}
            {editorTab === 'members' && (
              <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
                {accessRequests.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <p className="font-extrabold text-amber-900">
                      신규 입단 신청 ({accessRequests.length}건)
                    </p>
                    {accessRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-2 rounded-lg bg-white border border-amber-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold truncate">{req.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{req.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApproveRequest(req)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-extrabold shrink-0 cursor-pointer"
                        >
                          승인
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-extrabold text-slate-800">승인 멤버 직접 추가</p>
                  <input
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    placeholder="Google 이메일"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newMemberNickname}
                    onChange={(e) => setNewMemberNickname(e.target.value)}
                    placeholder="닉네임"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const mail = newMemberEmail.trim().toLowerCase();
                      if (!mail) return;
                      markEdited();
                      setApprovedMembers((p) => (p.includes(mail) ? p : [...p, mail]));
                      if (newMemberNickname.trim()) {
                        setMemberNicknames((p) => {
                          const next = { ...p, [mail]: newMemberNickname.trim() };
                          try {
                            localStorage.setItem(
                              'team_velo_member_nicknames_v1',
                              JSON.stringify(next)
                            );
                          } catch {
                            // 무시
                          }
                          return next;
                        });
                      }
                      setNewMemberEmail('');
                      setNewMemberNickname('');
                    }}
                    className="w-full py-1.5 rounded-lg bg-slate-900 text-white font-extrabold cursor-pointer"
                  >
                    멤버 추가
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="font-extrabold text-slate-800">승인된 멤버 목록</p>
                  {approvedMembers.map((mail) => (
                    <div
                      key={mail}
                      className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-extrabold truncate">
                          {memberNicknames[mail] || mail.split('@')[0]}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{mail}</p>
                      </div>
                      <select
                        value={memberTitleMap[mail] || ''}
                        onChange={(e) => {
                          markEdited();
                          setMemberTitleMap((p) => ({ ...p, [mail]: e.target.value }));
                        }}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold"
                      >
                        <option value="">일반</option>
                        {roleTitles.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* 호칭 추가 및 삭제 관리 */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-extrabold text-slate-800">호칭 관리</p>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newRoleTitleInput}
                      onChange={(e) => setNewRoleTitleInput(e.target.value)}
                      placeholder="새 호칭 (예: 총무)"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const title = newRoleTitleInput.trim();
                        if (!title || roleTitles.includes(title)) return;
                        markEdited();
                        setRoleTitles((prev) => {
                          const next = [...prev, title];
                          try {
                            localStorage.setItem('team_velo_role_titles_v1', JSON.stringify(next));
                          } catch {
                            // 무시
                          }
                          return next;
                        });
                        setNewRoleTitleInput('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-extrabold cursor-pointer"
                    >
                      추가
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {roleTitles.map((title) => (
                      <span
                        key={title}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-bold"
                      >
                        <span>{title}</span>
                        {!['팀장', '임원', '팀원', '포토'].includes(title) && (
                          <button
                            type="button"
                            onClick={() => {
                              markEdited();
                              setRoleTitles((prev) => {
                                const next = prev.filter((t) => t !== title);
                                try {
                                  localStorage.setItem(
                                    'team_velo_role_titles_v1',
                                    JSON.stringify(next)
                                  );
                                } catch {
                                  // 무시
                                }
                                return next;
                              });
                            }}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 탭 5: 웹앱 알림 발송창 및 자동 발송 창 */}
            {editorTab === 'push' && (
              <div className="space-y-3 max-h-[68vh] overflow-y-auto pr-1">
                <form
                  onSubmit={handleSendManualPush}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-extrabold text-slate-800">웹앱 알림 발송창 (즉시 발송)</p>
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold">
                      수동 발송
                    </span>
                  </div>
                  <input
                    type="text"
                    value={manualPushTitle}
                    onChange={(e) => setManualPushTitle(e.target.value)}
                    placeholder="알림 제목 (예: 내일 07:00 정기 라이딩 집결)"
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                  <textarea
                    rows={3}
                    value={manualPushBody}
                    onChange={(e) => setManualPushBody(e.target.value)}
                    placeholder="팀원들에게 보낼 알림 내용을 입력하세요."
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-bold text-slate-600">클릭 시 이동 탭</label>
                    <select
                      value={manualPushTab}
                      onChange={(e) => setManualPushTab(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
                    >
                      <option value="members">팀원페이지</option>
                      <option value="about">소개</option>
                      <option value="gallery">사진 갤러리</option>
                      <option value="achievements">입상 기록</option>
                      <option value="join">입단 신청</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>웹앱 알림 발송하기</span>
                  </button>
                </form>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="font-extrabold text-slate-800">웹앱 자동 발송 창</p>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                      이벤트 자동 트리거
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    아래 항목이 등록되거나 변경될 때 자동으로 웹앱 알림 배너와 브라우저 푸시가 발송됩니다.
                  </p>
                  {[
                    {
                      key: 'onNewPost',
                      label: '팀원 게시판 새 게시글 등록 시 자동 발송'
                    },
                    {
                      key: 'onNewGallery',
                      label: '갤러리 새 앨범(대표 사진) 등록 시 자동 발송'
                    },
                    {
                      key: 'onNewAchievement',
                      label: '새 대회 입상 기록 등록 시 자동 발송'
                    },
                    {
                      key: 'onWeeklySurveyUpdate',
                      label: '주간 정기 라이딩 설문 안내 발송 활성화'
                    }
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer"
                    >
                      <span className="font-bold text-slate-700">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(autoPushConfig[item.key])}
                        onChange={() => toggleAutoPushSetting(item.key)}
                        className="w-4 h-4 accent-blue-600 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* 푸터 */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span>{teamData.teamName}</span>
            <span>·</span>
            <span>{teamData.footerInfo.leader}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{teamData.footerInfo.region}</span>
            </span>
            <span>{teamData.footerInfo.instagram}</span>
          </div>
        </div>
      </footer>

      {/* 로그인 모달 */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900">팀 계정 로그인</h3>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Google 계정으로 로그인하면 등록된 관리자 및 승인 팀원 권한이 자동으로 적용됩니다.
            </p>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <LogIn className="w-4 h-4" />
              <span>Google 계정으로 로그인</span>
            </button>
          </div>
        </div>
      )}

      {/* 닉네임 변경 모달 */}
      {showNicknameModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMyNickname}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900">닉네임 변경</h3>
              <button
                type="button"
                onClick={() => setShowNicknameModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={nicknameDraft}
              onChange={(e) => setNicknameDraft(e.target.value)}
              placeholder="새 닉네임을 입력하세요"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              닉네임 저장
            </button>
          </form>
        </div>
      )}

      {/* 복구 키 모달 */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleApplyRecoveryKey}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-slate-900">백업 복구 키 관리</h3>
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              현재 복구 키: <strong className="text-slate-900">{recoveryKey || '미발급'}</strong>
            </p>
            <input
              type="text"
              value={recoveryKeyInput}
              onChange={(e) => setRecoveryKeyInput(e.target.value)}
              placeholder="복구할 키 입력 (예: KOTMILY_XXXX_XXXX)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const newKey = generateRecoveryKey();
                  setRecoveryKey(newKey);
                  setRecoveryKeyInput(newKey);
                  localStorage.setItem(STORAGE_SAVE_KEY_NAME, newKey);
                  showToast('새 복구 키가 발급되었습니다.');
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>새 키 발급</span>
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                복구 키 적용
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 대표 사진 미리보기 + 드라이브 링크 모달 */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={selectedPhoto.image}
              alt={selectedPhoto.title}
              className="w-full max-h-[65vh] object-cover"
            />
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-base text-slate-900">{selectedPhoto.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedPhoto.caption}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selectedPhoto.driveUrl || 'https://drive.google.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                  style={{ backgroundColor: primaryColor }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>구글 드라이브 폴더 열기</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 팀원/임원/팀장/포토 호칭 전용 주간 설문 참여 팝업창 */}
      {showSurveyPopup && canViewSurveyPopup && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-black text-slate-950"
                style={{ backgroundColor: accentColor }}
              >
                {currentUserRoleTitle} 전용 설문 안내
              </span>
              <button
                type="button"
                onClick={() => setShowSurveyPopup(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-black text-base text-slate-900">
                {teamData.weeklySurvey.title}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{teamData.weeklySurvey.deadline}</span>
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <a
                href={teamData.weeklySurvey.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowSurveyPopup(false)}
                className="flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                style={{ backgroundColor: primaryColor }}
              >
                <span>설문 참여하기</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setShowSurveyPopup(false)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  Edit3,
  ExternalLink,
  Eye,
  FolderOpen,
  Heart,
  Image as ImageIcon,
  KeyRound,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  setDoc
} from 'firebase/firestore';

const APP_VERSION = 'v0.0.4';
const DEFAULT_ADMIN_EMAIL = 'eunbeom11520@gmail.com';
const MEMBER_DEMO_EMAIL = 'member.demo@teamkotmily.kr';
const DEFAULT_TEAM_LEADER = '이현호';
const ALLOWED_SURVEY_ROLES = ['팀원', '임원', '팀장', '포토'];

const STORAGE_KEYS = {
  teamData: 'team_kotmily_data_v1',
  memberNicknames: 'team_velo_member_nicknames_v1',
  recoveryKey: 'team_kotmily_recovery_key_v1',
  applications: 'team_kotmily_applications_v1',
  approvedMembers: 'team_kotmily_approved_members_v1',
  boardPosts: 'team_kotmily_board_posts_v1',
  autoNotifications: 'team_kotmily_auto_notifications_v1',
  notificationLogs: 'team_kotmily_notification_logs_v1'
};

// 환경 변수를 안전하게 읽어오는 헬퍼 함수
const readEnvVar = (key) => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return String(import.meta.env[key]).trim();
    }
  } catch {
    // 무시
  }
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return String(process.env[key]).trim();
    }
  } catch {
    // 무시
  }
  return '';
};

const firebaseConfig = {
  apiKey: readEnvVar('VITE_FIREBASE_API_KEY'),
  authDomain: readEnvVar('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnvVar('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readEnvVar('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnvVar('VITE_FIREBASE_APP_ID')
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let firebaseApp = null;
let firebaseAuth = null;
let firestoreDb = null;

try {
  if (isFirebaseConfigured) {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
    firestoreDb = getFirestore(firebaseApp);
  }
} catch (initErr) {
  console.warn('Firebase initialization skipped:', initErr?.message || initErr);
}

const DEFAULT_TEAM_DATA = {
  teamName: 'team kotmily',
  logoImage: '',
  heroBadge: 'WEEKLY ROAD & GRAVEL CREW',
  heroTitle: '함께 달리고 함께 기록하는 라이딩 크루',
  heroSubtitle:
    '매주 정기 라이딩과 대회 도전, 사진 앨범 공유, 그리고 팀원 소통까지 한곳에서 이어지는 team kotmily 공식 웹앱입니다.',
  surveyUrl: 'https://forms.google.com',
  surveyTitle: '주간 정기 라이딩 참석 설문',
  surveyDescription: '이번 주 주말 라이딩 코스 및 출발 시간 조사를 진행 중입니다.',
  stats: [
    { id: 's1', label: '주간 평균 참여', value: '24명' },
    { id: 's2', label: '월간 주행 거리', value: '480km' },
    { id: 's3', label: '올해 대회 입상', value: '7회' },
    { id: 's4', label: '공식 앨범', value: '18개' }
  ],
  highlights: [
    {
      id: 'h1',
      tag: 'REGULAR RIDE',
      title: '토요일 아침 템포 & 투어 라이딩',
      desc: '페이스 그룹별로 나누어 안전하게 달리고, 라이딩 후 커피 타임과 기록을 남깁니다.'
    },
    {
      id: 'h2',
      tag: 'RACE & CHALLENGE',
      title: '시즌 대회 도전 및 기록 공유',
      desc: '그란폰도·크리테리움·마라톤 등 주요 대회에 함께 출전하고 준비 과정을 나눕니다.'
    },
    {
      id: 'h3',
      tag: 'PHOTO & ARCHIVE',
      title: '대표 사진 & 구글 드라이브 앨범',
      desc: '현장 대표 사진과 고화질 원본 구글 드라이브 폴더를 연결해 언제든 추억을 꺼내 봅니다.'
    }
  ],
  announcements: [
    {
      id: 'a1',
      date: '2026.12.14',
      tag: '공지',
      title: '12월 셋째 주 정기 라이딩 코스 안내',
      body: '토요일 오전 7시 30분 집결 예정입니다. 방한 장갑과 후미등을 반드시 지참해 주세요.'
    },
    {
      id: 'a2',
      date: '2026.12.08',
      tag: '안내',
      title: '겨울 시즌 안전 라이딩 수칙 공지',
      body: '노면 결빙 우려 구간에서는 감속 및 차간 거리 확보를 최우선으로 진행합니다.'
    }
  ],
  achievements: [
    {
      id: 'w1',
      year: '2026',
      event: '한강 오픈 사이클 챌린지',
      award: '팀 단체전 2위',
      rider: '이현호 외 3명'
    },
    {
      id: 'w2',
      year: '2026',
      event: '가을 산악 그란폰도 110km',
      award: '연령대 3위',
      rider: '김도윤'
    },
    {
      id: 'w3',
      year: '2025',
      event: '시티 라이드 크리테리움',
      award: '우승 (1위)',
      rider: '박서준'
    }
  ],
  gallery: [
    {
      id: 'g1',
      title: '2026 겨울 첫 서리 라이딩',
      caption: '새벽 공기 가르며 달렸던 주말 대표 컷',
      coverImage: '',
      driveFolderUrl: 'https://drive.google.com/drive/folders/1example_winter_ride'
    },
    {
      id: 'g2',
      title: '남산 북측 업힐 인터벌',
      caption: '그룹별 페이스 체크 후 단체 사진',
      coverImage: '',
      driveFolderUrl: 'https://drive.google.com/drive/folders/1example_namsan_uphill'
    },
    {
      id: 'g3',
      title: '가을 단풍 투어 스냅',
      caption: '라이딩 후 카페 휴식 모먼트',
      coverImage: '',
      driveFolderUrl: 'https://drive.google.com/drive/folders/1example_autumn_tour'
    }
  ],
  footerInfo: {
    leader: DEFAULT_TEAM_LEADER,
    instagram: '@team.kotmily'
  }
};

const DEFAULT_APPROVED_MEMBERS = [
  {
    email: DEFAULT_ADMIN_EMAIL,
    name: DEFAULT_TEAM_LEADER,
    roleTitle: '팀장',
    status: 'approved'
  },
  {
    email: MEMBER_DEMO_EMAIL,
    name: '정민호',
    roleTitle: '팀원',
    status: 'approved'
  }
];

const DEFAULT_BOARD_POSTS = [
  {
    id: 'p1',
    authorEmail: DEFAULT_ADMIN_EMAIL,
    authorName: DEFAULT_TEAM_LEADER,
    authorRole: '팀장',
    createdAt: '2026.12.14 20:15',
    title: '이번 주 토요일 라이딩 복귀 후 커피 모임 투표',
    content: '라이딩 끝나고 따뜻한 아메리카노 한 잔씩 하실 분들 댓글이나 설문에 남겨주세요!',
    likes: 6
  },
  {
    id: 'p2',
    authorEmail: MEMBER_DEMO_EMAIL,
    authorName: '정민호',
    authorRole: '팀원',
    createdAt: '2026.12.12 18:40',
    title: '타이어 공기압 체크 및 튜브 교체 팁 공유',
    content: '겨울철 기온이 내려가면 공기압이 평소보다 빨리 빠지니 출발 전 꼭 체크해 주세요.',
    likes: 4
  }
];

const DEFAULT_AUTO_NOTIFICATIONS = {
  newBoardPost: true,
  newGalleryAlbum: true,
  newAchievement: true,
  weeklySurveyReminder: true
};

// 로컬 스토리지 안전 읽기 헬퍼
const readStorageJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

// 로컬 스토리지 안전 쓰기 헬퍼
const writeStorageJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 용량 제한 또는 프라이빗 모드 무시
  }
};

// 네이비 & 골드 곡선 M 로고 SVG 컴포넌트
function KotmilyLogoMark({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="team kotmily 로고"
    >
      <rect width="100" height="100" rx="22" fill="#13193b" />
      <path
        d="M16 74 C15 52, 20 24, 28 24 C34 24, 44 41, 50 41 C56 41, 66 24, 72 24 C80 24, 85 52, 84 74 C82 77, 79 75, 78 68 C76 54, 72 45, 67 45 C61 45, 56 56, 50 56 C44 56, 39 45, 33 45 C28 45, 24 54, 22 68 C21 75, 18 77, 16 74 Z"
        fill="#e2ad17"
      />
    </svg>
  );
}

// 이미지 파일을 리사이즈된 Data URL로 변환하는 헬퍼
const readImageFileAsDataUrl = (file, maxSize = 900) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('이미지 파일만 선택할 수 있습니다.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || 1) * scale));
        const height = Math.max(1, Math.round((img.height || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [teamData, setTeamData] = useState(() => {
    const saved = readStorageJSON(STORAGE_KEYS.teamData, null);
    return saved ? { ...DEFAULT_TEAM_DATA, ...saved, footerInfo: { ...DEFAULT_TEAM_DATA.footerInfo, ...(saved.footerInfo || {}) } } : DEFAULT_TEAM_DATA;
  });

  const [memberNicknames, setMemberNicknames] = useState(() =>
    readStorageJSON(STORAGE_KEYS.memberNicknames, {
      [DEFAULT_ADMIN_EMAIL]: DEFAULT_TEAM_LEADER,
      [MEMBER_DEMO_EMAIL]: '정민호'
    })
  );
  const memberNicknamesRef = useRef(memberNicknames);
  useEffect(() => {
    memberNicknamesRef.current = memberNicknames;
  }, [memberNicknames]);

  const [recoveryKey, setRecoveryKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.recoveryKey) || '';
    } catch {
      return '';
    }
  });

  const [approvedMembers, setApprovedMembers] = useState(() =>
    readStorageJSON(STORAGE_KEYS.approvedMembers, DEFAULT_APPROVED_MEMBERS)
  );
  const [applications, setApplications] = useState(() =>
    readStorageJSON(STORAGE_KEYS.applications, [])
  );
  const [boardPosts, setBoardPosts] = useState(() =>
    readStorageJSON(STORAGE_KEYS.boardPosts, DEFAULT_BOARD_POSTS)
  );
  const [autoNotifications, setAutoNotifications] = useState(() =>
    readStorageJSON(STORAGE_KEYS.autoNotifications, DEFAULT_AUTO_NOTIFICATIONS)
  );
  const [notificationLogs, setNotificationLogs] = useState(() =>
    readStorageJSON(STORAGE_KEYS.notificationLogs, [])
  );

  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [directEdit, setDirectEdit] = useState(false);
  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);
  const [adminTab, setAdminTab] = useState('basic');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [activeBannerNotification, setActiveBannerNotification] = useState(null);
  const [dismissedSurveySession, setDismissedSurveySession] = useState(false);
  const [selectedPhotoAlbum, setSelectedPhotoAlbum] = useState(null);

  // 닉네임 변경 입력 상태
  const [nicknameInput, setNicknameInput] = useState('');

  // 관리자 알림 발송 폼 상태
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [pushTargetTab, setPushTargetTab] = useState('home');

  // 입단 지원 폼 상태
  const [applyName, setApplyName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [applyExperience, setApplyExperience] = useState('초보 / 입문 (1년 미만)');
  const [applyMessage, setApplyMessage] = useState('');

  // 팀원 게시판 글쓰기 상태
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  // 사진 앨범 추가 상태
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumCaption, setNewAlbumCaption] = useState('');
  const [newAlbumDriveUrl, setNewAlbumDriveUrl] = useState('');
  const [newAlbumCover, setNewAlbumCover] = useState('');

  // 입상 기록 추가 상태
  const [newAwardYear, setNewAwardYear] = useState('2026');
  const [newAwardEvent, setNewAwardEvent] = useState('');
  const [newAwardTitle, setNewAwardTitle] = useState('');
  const [newAwardRider, setNewAwardRider] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(''), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const normalizedEmail = (currentUser?.email || '').trim().toLowerCase();
  const isAdmin = normalizedEmail === DEFAULT_ADMIN_EMAIL.toLowerCase();

  const memberRecord = useMemo(() => {
    if (!normalizedEmail) return null;
    return approvedMembers.find((m) => (m.email || '').trim().toLowerCase() === normalizedEmail) || null;
  }, [approvedMembers, normalizedEmail]);

  const isApprovedMember = Boolean(isAdmin || memberRecord?.status === 'approved');
  const effectiveRoleTitle = isAdmin
    ? memberRecord?.roleTitle || '팀장'
    : memberRecord?.roleTitle || (isApprovedMember ? '팀원' : '방문자');

  const displayNickname = useMemo(() => {
    if (!currentUser) return '';
    const savedNick = memberNicknames[normalizedEmail];
    if (savedNick && savedNick.trim()) return savedNick.trim();
    if (isAdmin) return DEFAULT_TEAM_LEADER;
    if (currentUser.nickname && currentUser.nickname.trim()) return currentUser.nickname.trim();
    return normalizedEmail.split('@')[0] || '회원';
  }, [currentUser, memberNicknames, normalizedEmail, isAdmin]);

  useEffect(() => {
    setNicknameInput(displayNickname);
  }, [displayNickname]);

  // 웹앱 알림 발송(배너 + 브라우저 Notification + 기록 저장)
  const triggerWebAppNotification = (title, body, targetTab = 'home') => {
    const cleanTitle = (title || '').trim();
    const cleanBody = (body || '').trim();
    if (!cleanTitle && !cleanBody) return;

    const item = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle || 'team kotmily 알림',
      body: cleanBody || '',
      targetTab,
      createdAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    setActiveBannerNotification(item);
    setNotificationLogs((prev) => {
      const next = [item, ...prev].slice(0, 20);
      writeStorageJSON(STORAGE_KEYS.notificationLogs, next);
      return next;
    });

    try {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification(item.title, { body: item.body });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission().then((perm) => {
            if (perm === 'granted') {
              new Notification(item.title, { body: item.body });
            }
          });
        }
      }
    } catch {
      // 브라우저 알림 제한 무시
    }
  };

  // 공용 메인 문서(state_PUBLIC_MAIN) 초기 로드
  useEffect(() => {
    if (!firestoreDb) return;
    let active = true;

    const loadPublicState = async () => {
      try {
        const publicRef = doc(firestoreDb, 'team_velo_public', 'state_PUBLIC_MAIN');
        const snap = await getDoc(publicRef);
        if (!active || !snap.exists()) return;
        const data = snap.data() || {};
        if (data.teamData) {
          setTeamData((prev) => ({
            ...prev,
            ...data.teamData,
            footerInfo: {
              ...prev.footerInfo,
              ...(data.teamData.footerInfo || {})
            }
          }));
        }
        if (Array.isArray(data.approvedMembers) && data.approvedMembers.length > 0) {
          setApprovedMembers(data.approvedMembers);
        }
        if (Array.isArray(data.boardPosts)) {
          setBoardPosts(data.boardPosts);
        }
        if (data.autoNotifications) {
          setAutoNotifications((prev) => ({ ...prev, ...data.autoNotifications }));
        }
      } catch (err) {
        console.warn('Public state fetch skipped:', err?.message || err);
      }
    };

    loadPublicState();
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth 상태 감지 및 리디렉션 로그인 결과 처리
  useEffect(() => {
    if (!firebaseAuth) return;
    let active = true;

    const finalizeGoogleUser = (user) => {
      if (!active || !user?.email) return;
      const normalized = user.email.trim().toLowerCase();
      const googleName = (user.displayName || '').trim();
      const existingNick = memberNicknamesRef.current[normalized];
      if (googleName && !existingNick?.trim()) {
        setMemberNicknames((prev) => {
          if (prev[normalized]?.trim()) return prev;
          const next = { ...prev, [normalized]: googleName };
          writeStorageJSON(STORAGE_KEYS.memberNicknames, next);
          return next;
        });
      }
      setCurrentUser({
        email: normalized,
        nickname: existingNick || googleName || normalized.split('@')[0],
        provider: 'google'
      });
    };

    getRedirectResult(firebaseAuth)
      .then((res) => {
        if (res?.user) {
          finalizeGoogleUser(res.user);
          setShowLoginModal(false);
          showToast('Google 계정으로 로그인되었습니다.');
        }
      })
      .catch((err) => {
        console.warn('Redirect result check:', err?.message || err);
      });

    const unsubAuth = onAuthStateChanged(firebaseAuth, (user) => {
      if (!active) return;
      if (!user?.email) {
        setCurrentUser((prev) => (prev?.provider === 'google' ? null : prev));
        return;
      }
      finalizeGoogleUser(user);
    });

    return () => {
      active = false;
      unsubAuth();
    };
  }, []);

  // 팀원/임원/팀장/포토 호칭 계정 로그인 시 주간 설문 참여 팝업 표시
  const shouldShowSurveyPopup = useMemo(() => {
    if (!currentUser || dismissedSurveySession) return false;
    if (!teamData.surveyUrl || !teamData.surveyUrl.trim()) return false;
    return ALLOWED_SURVEY_ROLES.includes(effectiveRoleTitle);
  }, [currentUser, dismissedSurveySession, teamData.surveyUrl, effectiveRoleTitle]);

  // Google 로그인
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
      const googleName = (result.user?.displayName || '').trim();
      const existingNick = memberNicknamesRef.current[email];
      if (googleName && !existingNick?.trim()) {
        setMemberNicknames((prev) => {
          const next = { ...prev, [email]: googleName };
          writeStorageJSON(STORAGE_KEYS.memberNicknames, next);
          return next;
        });
      }
      setCurrentUser({
        email,
        nickname: existingNick || googleName || email.split('@')[0],
        provider: 'google'
      });
      setShowLoginModal(false);
      showToast('Google 계정으로 로그인되었습니다.');
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/cancelled-popup-request'
      ) {
        try {
          const redirectProvider = new GoogleAuthProvider();
          redirectProvider.setCustomParameters({ prompt: 'select_account' });
          await signInWithRedirect(firebaseAuth, redirectProvider);
          return;
        } catch (redirectErr) {
          console.error('Google redirect login error:', redirectErr);
        }
      }
      console.error('Google login error:', err);
      showToast('구글 로그인 중 문제가 발생했습니다. 팝업 차단이나 승인 도메인을 확인해 주세요.');
    }
  };

  // 데모 회원 빠른 로그인
  const handleDemoMemberLogin = () => {
    setCurrentUser({
      email: MEMBER_DEMO_EMAIL,
      nickname: memberNicknames[MEMBER_DEMO_EMAIL] || '정민호',
      provider: 'demo'
    });
    setShowLoginModal(false);
    showToast('팀원 데모 계정으로 로그인했습니다.');
  };

  // 로그아웃
  const handleLogout = async () => {
    try {
      if (firebaseAuth && currentUser?.provider === 'google') {
        await signOut(firebaseAuth);
      }
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setCurrentUser(null);
    setDirectEdit(false);
    setAdminDrawerOpen(false);
    setDismissedSurveySession(false);
    showToast('로그아웃되었습니다.');
  };

  // 수동 저장(로컬 + Firestore 공용 메인 및 복구 키 백업)
  const handleManualSave = async () => {
    setIsSaving(true);
    setSaveError('');

    const updatedTeamData =
      isAdmin && memberNicknames[normalizedEmail]?.trim()
        ? {
            ...teamData,
            footerInfo: {
              ...teamData.footerInfo,
              leader: memberNicknames[normalizedEmail].trim()
            }
          }
        : teamData;

    setTeamData(updatedTeamData);
    writeStorageJSON(STORAGE_KEYS.teamData, updatedTeamData);
    writeStorageJSON(STORAGE_KEYS.memberNicknames, memberNicknames);
    writeStorageJSON(STORAGE_KEYS.approvedMembers, approvedMembers);
    writeStorageJSON(STORAGE_KEYS.boardPosts, boardPosts);
    writeStorageJSON(STORAGE_KEYS.autoNotifications, autoNotifications);

    if (!firestoreDb) {
      setIsSaving(false);
      showToast('로컬 브라우저에 저장되었습니다.');
      return;
    }

    try {
      const payload = {
        teamData: updatedTeamData,
        approvedMembers,
        boardPosts,
        autoNotifications,
        updatedAt: new Date().toISOString()
      };
      await setDoc(doc(firestoreDb, 'team_velo_public', 'state_PUBLIC_MAIN'), payload, {
        merge: true
      });
      const cleanKey = (recoveryKey || '').trim();
      if (cleanKey) {
        await setDoc(doc(firestoreDb, 'team_velo_public', `state_${cleanKey}`), payload, {
          merge: true
        });
      }
      showToast('클라우드 및 로컬에 저장되었습니다.');
    } catch (err) {
      console.error('Save error:', err);
      setSaveError('Firestore 쓰기 권한이 없습니다. Firebase 규칙 또는 로그인 계정을 확인해 주세요.');
      showToast('로컬에는 저장되었으나 클라우드 저장에 실패했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  // 복구 키로 백업 불러오기
  const handleApplyRecoveryKey = async () => {
    const cleaned = recoveryInput.trim();
    if (!cleaned) {
      showToast('복구 키를 입력해 주세요.');
      return;
    }
    setRecoveryKey(cleaned);
    try {
      localStorage.setItem(STORAGE_KEYS.recoveryKey, cleaned);
    } catch {
      // 무시
    }

    if (!firestoreDb) {
      setShowRecoveryModal(false);
      showToast(`복구 키(${cleaned})가 설정되었습니다.`);
      return;
    }

    try {
      const backupSnap = await getDoc(doc(firestoreDb, 'team_velo_public', `state_${cleaned}`));
      if (!backupSnap.exists()) {
        setShowRecoveryModal(false);
        showToast('해당 복구 키의 백업 문서를 찾지 못했습니다. 저장 시 함께 백업됩니다.');
        return;
      }
      const backup = backupSnap.data() || {};
      if (backup.teamData) {
        setTeamData(backup.teamData);
        writeStorageJSON(STORAGE_KEYS.teamData, backup.teamData);
      }
      if (Array.isArray(backup.approvedMembers)) {
        setApprovedMembers(backup.approvedMembers);
        writeStorageJSON(STORAGE_KEYS.approvedMembers, backup.approvedMembers);
      }
      if (Array.isArray(backup.boardPosts)) {
        setBoardPosts(backup.boardPosts);
        writeStorageJSON(STORAGE_KEYS.boardPosts, backup.boardPosts);
      }
      if (backup.autoNotifications) {
        setAutoNotifications(backup.autoNotifications);
        writeStorageJSON(STORAGE_KEYS.autoNotifications, backup.autoNotifications);
      }
      setShowRecoveryModal(false);
      showToast('복구 키 백업 데이터를 불러왔습니다. 공용 반영을 위해 저장을 눌러주세요.');
    } catch (err) {
      console.error('Recovery key load error:', err);
      showToast('백업 불러오기 중 오류가 발생했습니다.');
    }
  };

  // 닉네임 저장
  const handleSaveNickname = (e) => {
    e.preventDefault();
    if (!currentUser || !normalizedEmail) return;
    const trimmed = nicknameInput.trim();
    if (!trimmed) {
      showToast('변경할 이름을 입력해 주세요.');
      return;
    }
    const nextMap = { ...memberNicknames, [normalizedEmail]: trimmed };
    setMemberNicknames(nextMap);
    writeStorageJSON(STORAGE_KEYS.memberNicknames, nextMap);

    setCurrentUser((prev) => (prev ? { ...prev, nickname: trimmed } : prev));
    setApprovedMembers((prev) => {
      const exists = prev.some((m) => (m.email || '').trim().toLowerCase() === normalizedEmail);
      const nextList = exists
        ? prev.map((m) =>
            (m.email || '').trim().toLowerCase() === normalizedEmail ? { ...m, name: trimmed } : m
          )
        : prev;
      writeStorageJSON(STORAGE_KEYS.approvedMembers, nextList);
      return nextList;
    });

    if (isAdmin) {
      setTeamData((prev) => {
        const nextTeam = {
          ...prev,
          footerInfo: { ...prev.footerInfo, leader: trimmed }
        };
        writeStorageJSON(STORAGE_KEYS.teamData, nextTeam);
        return nextTeam;
      });
    }
    showToast(`이름이 '${trimmed}'(으)로 변경되었습니다. 상단 저장 버튼으로 클라우드에도 반영하세요.`);
  };

  // 입단 지원서 제출
  const handleSubmitApplication = (e) => {
    e.preventDefault();
    if (!applyName.trim() || !applyEmail.trim()) {
      showToast('이름과 이메일을 입력해 주세요.');
      return;
    }
    const newApp = {
      id: `app_${Date.now()}`,
      name: applyName.trim(),
      email: applyEmail.trim().toLowerCase(),
      phone: applyPhone.trim(),
      experience: applyExperience,
      message: applyMessage.trim(),
      submittedAt: new Date().toLocaleDateString('ko-KR')
    };
    const nextApps = [newApp, ...applications];
    setApplications(nextApps);
    writeStorageJSON(STORAGE_KEYS.applications, nextApps);
    setApplyName('');
    setApplyEmail('');
    setApplyPhone('');
    setApplyMessage('');
    showToast('입단 지원서가 접수되었습니다. 관리자 승인을 기다려 주세요.');
  };

  // 입단 지원 승인
  const handleApproveApplication = (appItem) => {
    const targetEmail = (appItem.email || '').trim().toLowerCase();
    const nextMembers = [
      ...approvedMembers.filter((m) => (m.email || '').trim().toLowerCase() !== targetEmail),
      {
        email: targetEmail,
        name: appItem.name,
        roleTitle: '팀원',
        status: 'approved'
      }
    ];
    setApprovedMembers(nextMembers);
    writeStorageJSON(STORAGE_KEYS.approvedMembers, nextMembers);

    const nextNickMap = { ...memberNicknames, [targetEmail]: appItem.name };
    setMemberNicknames(nextNickMap);
    writeStorageJSON(STORAGE_KEYS.memberNicknames, nextNickMap);

    const nextApps = applications.filter((a) => a.id !== appItem.id);
    setApplications(nextApps);
    writeStorageJSON(STORAGE_KEYS.applications, nextApps);
    showToast(`${appItem.name} 님을 팀원으로 승인했습니다.`);
  };

  // 팀원 게시판 새 글 작성
  const handleAddBoardPost = (e) => {
    e.preventDefault();
    if (!isApprovedMember) {
      showToast('승인된 팀원만 게시글을 작성할 수 있습니다.');
      return;
    }
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      showToast('제목과 내용을 모두 입력해 주세요.');
      return;
    }
    const post = {
      id: `post_${Date.now()}`,
      authorEmail: normalizedEmail,
      authorName: displayNickname,
      authorRole: effectiveRoleTitle,
      createdAt: new Date().toLocaleString('ko-KR', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      title: newPostTitle.trim(),
      content: newPostContent.trim(),
      likes: 0
    };
    const nextPosts = [post, ...boardPosts];
    setBoardPosts(nextPosts);
    writeStorageJSON(STORAGE_KEYS.boardPosts, nextPosts);
    setNewPostTitle('');
    setNewPostContent('');
    showToast('게시글이 등록되었습니다.');

    if (autoNotifications.newBoardPost) {
      triggerWebAppNotification(
        `새 팀원 게시글: ${post.title}`,
        `${post.authorName}(${post.authorRole})님이 새 글을 남겼습니다.`,
        'member'
      );
    }
  };

  // 팀원 게시판 게시글 삭제(관리자 또는 작성자 본인)
  const handleDeleteBoardPost = (post) => {
    const canDelete =
      isAdmin || (normalizedEmail && (post.authorEmail || '').trim().toLowerCase() === normalizedEmail);
    if (!canDelete) {
      showToast('작성자 본인 또는 관리자만 삭제할 수 있습니다.');
      return;
    }
    const nextPosts = boardPosts.filter((p) => p.id !== post.id);
    setBoardPosts(nextPosts);
    writeStorageJSON(STORAGE_KEYS.boardPosts, nextPosts);
    showToast('게시글이 삭제되었습니다.');
  };

  // 사진 앨범 추가(대표 사진 + 구글 드라이브 폴더)
  const handleAddGalleryAlbum = (e) => {
    e.preventDefault();
    if (!newAlbumTitle.trim()) {
      showToast('사진 앨범 제목을 입력해 주세요.');
      return;
    }
    const album = {
      id: `gal_${Date.now()}`,
      title: newAlbumTitle.trim(),
      caption: newAlbumCaption.trim() || '구글 드라이브 폴더 연결 앨범',
      coverImage: newAlbumCover,
      driveFolderUrl: newAlbumDriveUrl.trim()
    };
    const nextGallery = [album, ...(teamData.gallery || [])];
    setTeamData((prev) => ({ ...prev, gallery: nextGallery }));
    setNewAlbumTitle('');
    setNewAlbumCaption('');
    setNewAlbumDriveUrl('');
    setNewAlbumCover('');
    showToast('새 사진 앨범이 추가되었습니다. 저장 버튼을 눌러 반영해 주세요.');

    if (autoNotifications.newGalleryAlbum) {
      triggerWebAppNotification(
        `새 사진 앨범: ${album.title}`,
        album.caption,
        'gallery'
      );
    }
  };

  // 입상 기록 추가
  const handleAddAchievement = (e) => {
    e.preventDefault();
    if (!newAwardEvent.trim() || !newAwardTitle.trim()) {
      showToast('대회명과 입상 내역을 입력해 주세요.');
      return;
    }
    const item = {
      id: `aw_${Date.now()}`,
      year: newAwardYear.trim() || '2026',
      event: newAwardEvent.trim(),
      award: newAwardTitle.trim(),
      rider: newAwardRider.trim() || displayNickname || DEFAULT_TEAM_LEADER
    };
    const nextAwards = [item, ...(teamData.achievements || [])];
    setTeamData((prev) => ({ ...prev, achievements: nextAwards }));
    setNewAwardEvent('');
    setNewAwardTitle('');
    setNewAwardRider('');
    showToast('입상 기록이 추가되었습니다. 저장 버튼을 눌러 반영해 주세요.');

    if (autoNotifications.newAchievement) {
      triggerWebAppNotification(
        `새 입상 소식: ${item.award}`,
        `${item.year} ${item.event} (${item.rider})`,
        'awards'
      );
    }
  };

  // 관리자 수동 웹앱 알림 발송
  const handleSendManualNotification = (e) => {
    e.preventDefault();
    if (!pushTitle.trim() && !pushBody.trim()) {
      showToast('알림 제목이나 내용을 입력해 주세요.');
      return;
    }
    triggerWebAppNotification(pushTitle.trim(), pushBody.trim(), pushTargetTab);
    setPushTitle('');
    setPushBody('');
    showToast('웹앱 알림을 발송했습니다.');
  };

  const navItems = [
    { id: 'home', label: '홈', icon: Sparkles },
    { id: 'announcements', label: '공지', icon: Bell },
    { id: 'awards', label: '입상', icon: Award },
    { id: 'gallery', label: '사진', icon: Camera },
    { id: 'join', label: '입단', icon: UserCheck },
    { id: 'member', label: '팀원페이지', icon: Users }
  ];

  const instagramHref = useMemo(() => {
    const raw = (teamData.footerInfo?.instagram || '').trim();
    if (!raw) return 'https://www.instagram.com/';
    if (/^https?:\/\//i.test(raw)) return raw;
    return `https://www.instagram.com/${raw.replace(/^@/, '')}/`;
  }, [teamData.footerInfo?.instagram]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* 토스트 알림 */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2">
          <Check className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 발송된 웹앱 알림 배너 */}
      {activeBannerNotification && (
        <div className="bg-indigo-950 text-white border-b border-indigo-800">
          <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0">
                알림
              </span>
              <p className="truncate font-semibold">{activeBannerNotification.title}</p>
              {activeBannerNotification.body && (
                <span className="hidden md:inline text-indigo-200 truncate">
                  — {activeBannerNotification.body}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab(activeBannerNotification.targetTab || 'home');
                  setActiveBannerNotification(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-xs"
              >
                이동
              </button>
              <button
                type="button"
                onClick={() => setActiveBannerNotification(null)}
                className="p-1 text-indigo-300 hover:text-white"
                aria-label="알림 닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 저장 오류 안내 배너 */}
      {saveError && (
        <div className="bg-red-600 text-white">
          <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span>{saveError}</span>
            <button
              type="button"
              onClick={handleManualSave}
              className="px-3 py-1 rounded-lg bg-white text-red-700 font-bold hover:bg-red-50"
            >
              다시 저장
            </button>
          </div>
        </div>
      )}

      {/* 상단 네비게이션 바 (버전 미표시) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* 로고 + 팀명 */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            {teamData.logoImage ? (
              <img
                src={teamData.logoImage}
                alt={teamData.teamName}
                className="w-9 h-9 rounded-xl object-cover border border-slate-200"
              />
            ) : (
              <KotmilyLogoMark className="w-9 h-9 shrink-0" />
            )}
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-indigo-950">
                {teamData.teamName}
              </span>
            </div>
          </button>

          {/* 주요 탭 */}
          <nav className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 로그인 / 저장 / 관리자 액션 */}
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setDirectEdit((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    directEdit
                      ? 'bg-amber-400 text-slate-950 border-amber-500'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>직접편집 {directEdit ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminDrawerOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-950 text-white hover:bg-indigo-900"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>관리</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRecoveryInput(recoveryKey);
                    setShowRecoveryModal(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                  title="복구 키 설정 및 백업 불러오기"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{recoveryKey ? `키:${recoveryKey.slice(0, 8)}` : '복구키'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleManualSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? '저장 중...' : '저장'}</span>
                </button>
              </>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-800">
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>{displayNickname}</span>
                  <span className="text-[11px] text-slate-500">({effectiveRoleTitle})</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-800 hover:bg-slate-300"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white hover:bg-slate-800"
              >
                <LogIn className="w-4 h-4" />
                <span>로그인</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 영역 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        {activeTab === 'home' && (
          <>
            {/* 히어로 섹션 */}
            <section className="rounded-3xl bg-gradient-to-br from-[#13193b] via-[#1c2554] to-[#0f172a] text-white p-6 sm:p-10 shadow-lg">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{teamData.heroBadge}</span>
                  </span>

                  {directEdit && isAdmin ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={teamData.heroTitle}
                        onChange={(e) => setTeamData((p) => ({ ...p, heroTitle: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white font-bold text-lg"
                      />
                      <textarea
                        rows={2}
                        value={teamData.heroSubtitle}
                        onChange={(e) => setTeamData((p) => ({ ...p, heroSubtitle: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-slate-100 text-sm"
                      />
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                        {teamData.heroTitle}
                      </h1>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        {teamData.heroSubtitle}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap lg:flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('join')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 text-slate-950 font-extrabold text-sm hover:bg-amber-300 transition shadow"
                  >
                    <span>입단 신청하기</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 border border-white/15 transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>사진 앨범 보기</span>
                  </button>
                </div>
              </div>

              {/* 요약 지표 카드 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-8">
                {(teamData.stats || []).map((st, idx) => (
                  <div
                    key={st.id || idx}
                    className="rounded-2xl bg-white/10 border border-white/10 p-4 backdrop-blur-sm"
                  >
                    <p className="text-xs text-slate-300 font-medium">{st.label}</p>
                    {directEdit && isAdmin ? (
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTeamData((prev) => ({
                            ...prev,
                            stats: prev.stats.map((item, i) => (i === idx ? { ...item, value: val } : item))
                          }));
                        }}
                        className="mt-1 w-full px-2 py-1 rounded-lg bg-slate-950/60 border border-white/20 text-amber-300 font-extrabold text-lg"
                      />
                    ) : (
                      <p className="mt-1 text-xl sm:text-2xl font-extrabold text-amber-300">{st.value}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 팀 하이라이트 카드 */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(teamData.highlights || []).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                      {item.tag}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">{item.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </section>

            {/* 최근 공지 & 최근 입상 미리보기 */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-indigo-900" />
                    <span>최근 공지사항</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('announcements')}
                    className="text-xs font-bold text-indigo-900 hover:underline"
                  >
                    전체보기
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {(teamData.announcements || []).slice(0, 3).map((ann) => (
                    <div key={ann.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{ann.title}</p>
                        <p className="text-xs text-slate-500 truncate">{ann.body}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">{ann.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span>주요 입상 기록</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('awards')}
                    className="text-xs font-bold text-indigo-900 hover:underline"
                  >
                    전체보기
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {(teamData.achievements || []).slice(0, 3).map((aw) => (
                    <div key={aw.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{aw.event}</p>
                        <p className="text-xs text-slate-500 truncate">{aw.rider}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold shrink-0">
                        {aw.award}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* 공지 탭 */}
        {activeTab === 'announcements' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-950" />
                <span>공지사항</span>
              </h1>
            </div>
            <div className="space-y-3">
              {(teamData.announcements || []).map((ann) => (
                <article
                  key={ann.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-950 text-white font-bold">
                      {ann.tag || '공지'}
                    </span>
                    <span>{ann.date}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900">{ann.title}</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{ann.body}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 입상 탭 */}
        {activeTab === 'awards' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <span>대회 입상 기록</span>
              </h1>
            </div>

            {isAdmin && (
              <form
                onSubmit={handleAddAchievement}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  placeholder="연도 (예: 2026)"
                  value={newAwardYear}
                  onChange={(e) => setNewAwardYear(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="대회명"
                  value={newAwardEvent}
                  onChange={(e) => setNewAwardEvent(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="입상 내역 (예: 팀 1위)"
                  value={newAwardTitle}
                  onChange={(e) => setNewAwardTitle(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="참가자"
                    value={newAwardRider}
                    onChange={(e) => setNewAwardRider(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 shrink-0"
                  >
                    추가
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(teamData.achievements || []).map((aw) => (
                <div
                  key={aw.id}
                  className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400">{aw.year}</span>
                    <h2 className="text-base font-extrabold text-slate-900">{aw.event}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{aw.rider}</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold shrink-0">
                    {aw.award}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 사진 탭 (대표 사진 + 구글 드라이브 폴더 연결) */}
        {activeTab === 'gallery' && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-indigo-950" />
                  <span>사진 앨범</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  대표 사진을 확인하고 연결된 구글 드라이브 폴더로 바로 이동할 수 있습니다.
                </p>
              </div>
            </div>

            {(isAdmin || effectiveRoleTitle === '포토') && (
              <form
                onSubmit={handleAddGalleryAlbum}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  placeholder="사진 앨범 제목 (필수)"
                  value={newAlbumTitle}
                  onChange={(e) => setNewAlbumTitle(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="url"
                  placeholder="구글 드라이브 폴더 링크 (https://drive.google.com/...)"
                  value={newAlbumDriveUrl}
                  onChange={(e) => setNewAlbumDriveUrl(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="대표 사진 간단 설명"
                  value={newAlbumCaption}
                  onChange={(e) => setNewAlbumCaption(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <div className="flex items-center gap-2">
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-400 bg-white text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100">
                    <ImageIcon className="w-4 h-4" />
                    <span>{newAlbumCover ? '대표 사진 선택됨' : '대표 사진 업로드'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await readImageFileAsDataUrl(file);
                          setNewAlbumCover(dataUrl);
                          showToast('대표 사진이 준비되었습니다.');
                        } catch (err) {
                          showToast(err?.message || '이미지 로드 실패');
                        }
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 shrink-0"
                  >
                    등록
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(teamData.gallery || []).map((album, idx) => (
                <div
                  key={album.id || idx}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoAlbum(album)}
                      className="block w-full aspect-[4/3] bg-slate-900 overflow-hidden text-left group"
                    >
                      {album.coverImage ? (
                        <img
                          src={album.coverImage}
                          alt={album.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#13193b] to-slate-800 text-amber-300 p-4 text-center">
                          <Camera className="w-8 h-8 mb-2 opacity-90" />
                          <span className="text-xs font-bold text-white/90">대표 사진</span>
                        </div>
                      )}
                    </button>

                    <div className="p-4 space-y-1.5">
                      {directEdit && isAdmin ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={album.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setTeamData((prev) => ({
                                ...prev,
                                gallery: prev.gallery.map((g, i) => (i === idx ? { ...g, title: val } : g))
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-bold"
                          />
                          <input
                            type="url"
                            placeholder="구글 드라이브 폴더 URL"
                            value={album.driveFolderUrl || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setTeamData((prev) => ({
                                ...prev,
                                gallery: prev.gallery.map((g, i) =>
                                  i === idx ? { ...g, driveFolderUrl: val } : g
                                )
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>
                      ) : (
                        <>
                          <h2 className="font-extrabold text-base text-slate-900">{album.title}</h2>
                          <p className="text-xs text-slate-600">{album.caption}</p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoAlbum(album)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                    >
                      크게 보기
                    </button>

                    {album.driveFolderUrl ? (
                      <a
                        href={album.driveFolderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-white text-xs font-bold"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-amber-300" />
                        <span>구글 드라이브 폴더</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">폴더 링크 미등록</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 입단 탭 */}
        {activeTab === 'join' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-950" />
                <span>team kotmily 입단 신청</span>
              </h1>
              <p className="text-sm text-slate-600">
                지원서를 남겨 주시면 관리자 확인 후 팀원 계정 및 팀원페이지 권한이 부여됩니다.
              </p>

              <form onSubmit={handleSubmitApplication} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">이름 *</label>
                  <input
                    type="text"
                    required
                    value={applyName}
                    onChange={(e) => setApplyName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">구글 이메일 *</label>
                  <input
                    type="email"
                    required
                    value={applyEmail}
                    onChange={(e) => setApplyEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">연락처</label>
                    <input
                      type="text"
                      value={applyPhone}
                      onChange={(e) => setApplyPhone(e.target.value)}
                      placeholder="010-0000-0000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">라이딩 경력</label>
                    <select
                      value={applyExperience}
                      onChange={(e) => setApplyExperience(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option>초보 / 입문 (1년 미만)</option>
                      <option>중급 (1~3년)</option>
                      <option>숙련 (3년 이상)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">자기소개 및 하고 싶은 말</label>
                  <textarea
                    rows={3}
                    value={applyMessage}
                    onChange={(e) => setApplyMessage(e.target.value)}
                    placeholder="주로 타는 코스나 기대하는 활동을 적어주세요."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-extrabold text-sm hover:bg-slate-800 transition"
                >
                  입단 지원서 제출
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">승인된 팀원 명단</h2>
              <div className="divide-y divide-slate-100">
                {approvedMembers.map((mem) => (
                  <div key={mem.email} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{mem.name}</p>
                      <p className="text-xs text-slate-500">{mem.email}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
                      {mem.roleTitle || '팀원'}
                    </span>
                  </div>
                ))}
              </div>

              {isAdmin && applications.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h3 className="text-sm font-extrabold text-indigo-950">
                    대기 중인 입단 신청 ({applications.length}건)
                  </h3>
                  {applications.map((appItem) => (
                    <div
                      key={appItem.id}
                      className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {appItem.name}{' '}
                          <span className="text-xs font-normal text-slate-500">({appItem.experience})</span>
                        </p>
                        <p className="text-xs text-slate-600 truncate">{appItem.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApproveApplication(appItem)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shrink-0"
                      >
                        승인
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 팀원페이지 탭 */}
        {activeTab === 'member' && (
          <section className="space-y-6">
            {!currentUser ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-3">
                <Users className="w-10 h-10 text-slate-400 mx-auto" />
                <h1 className="text-xl font-extrabold text-slate-900">팀원페이지</h1>
                <p className="text-sm text-slate-600">
                  팀원 게시판 및 내 이름 설정을 이용하려면 먼저 로그인해 주세요.
                </p>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
                >
                  로그인하기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 내 프로필 및 닉네임 변경 */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-900 text-xs font-bold">
                      호칭: {effectiveRoleTitle}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">{displayNickname}</h2>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                  </div>

                  <form onSubmit={handleSaveNickname} className="space-y-2.5 pt-2 border-t border-slate-100">
                    <label className="block text-xs font-bold text-slate-700">표시 이름 변경</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={nicknameInput}
                        onChange={(e) => setNicknameInput(e.target.value)}
                        placeholder="새 이름 입력"
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0"
                      >
                        변경
                      </button>
                    </div>
                  </form>

                  {teamData.surveyUrl && ALLOWED_SURVEY_ROLES.includes(effectiveRoleTitle) && (
                    <a
                      href={teamData.surveyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold hover:bg-amber-300"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>{teamData.surveyTitle || '주간 설문 참여하기'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* 팀원 게시판 */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                  <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-indigo-950" />
                    <span>팀원 게시판</span>
                  </h1>

                  {isApprovedMember ? (
                    <form onSubmit={handleAddBoardPost} className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <input
                        type="text"
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                        placeholder="게시글 제목"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium"
                      />
                      <textarea
                        rows={3}
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        placeholder="팀원들과 나눌 이야기를 적어주세요."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                        >
                          <Plus className="w-4 h-4" />
                          <span>글 등록</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                      현재 방문자 상태입니다. 입단 탭에서 지원 후 승인되면 글쓰기가 열립니다.
                    </div>
                  )}

                  <div className="space-y-3">
                    {boardPosts.map((post) => {
                      const canDeletePost =
                        isAdmin ||
                        (normalizedEmail &&
                          (post.authorEmail || '').trim().toLowerCase() === normalizedEmail);

                      return (
                        <article
                          key={post.id}
                          className="p-4 rounded-2xl border border-slate-200 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h2 className="text-base font-extrabold text-slate-900">{post.title}</h2>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {post.authorName} ({post.authorRole}) · {post.createdAt}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextPosts = boardPosts.map((item) =>
                                    item.id === post.id ? { ...item, likes: (item.likes || 0) + 1 } : item
                                  );
                                  setBoardPosts(nextPosts);
                                  writeStorageJSON(STORAGE_KEYS.boardPosts, nextPosts);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-bold"
                              >
                                <Heart className="w-3.5 h-3.5" />
                                <span>{post.likes || 0}</span>
                              </button>

                              {canDeletePost && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBoardPost(post)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold"
                                  title="게시글 삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>삭제</span>
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-slate-700 whitespace-pre-line">{post.content}</p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* 푸터 (위치 표시 없음, 인스타그램 링크 연결) */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span>{teamData.teamName}</span>
            <span>·</span>
            <span>{teamData.footerInfo?.leader || DEFAULT_TEAM_LEADER}</span>
          </div>
          <div className="flex items-center gap-4">
            {teamData.footerInfo?.instagram && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-slate-950 underline underline-offset-2"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{teamData.footerInfo.instagram}</span>
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* 로그인 모달 */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KotmilyLogoMark className="w-8 h-8" />
                <h2 className="text-lg font-extrabold text-slate-900">로그인</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600">
              Google 계정으로 로그인하면 관리자 또는 승인된 팀원 권한이 자동으로 확인됩니다.
            </p>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-2xl bg-slate-900 text-white font-extrabold text-sm hover:bg-slate-800 transition flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Google 계정으로 로그인</span>
            </button>

            <button
              type="button"
              onClick={handleDemoMemberLogin}
              className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition"
            >
              팀원 데모 계정으로 체험하기
            </button>
          </div>
        </div>
      )}

      {/* 복구 키 모달 */}
      {showRecoveryModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-950" />
                <span>백업 복구 키</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              저장 시 함께 기록되는 백업 키를 입력하면 해당 시점의 스냅샷을 불러옵니다.
            </p>

            <input
              type="text"
              value={recoveryInput}
              onChange={(e) => setRecoveryInput(e.target.value)}
              placeholder="예: KOTMILY_V2K4_92CG"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleApplyRecoveryKey}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold hover:bg-indigo-900"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>복구 키 적용</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 관리자 설정 모달(기본정보 / 알림 발송 & 자동 발송 / 호칭 관리) */}
      {adminDrawerOpen && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-950" />
                <span>관리자 설정 ({APP_VERSION})</span>
              </h2>
              <button
                type="button"
                onClick={() => setAdminDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2">
              {[
                { id: 'basic', label: '기본 · 설문 · 푸터' },
                { id: 'notify', label: '웹앱 알림 · 자동 발송' },
                { id: 'roles', label: '팀원 호칭' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdminTab(t.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                    adminTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {adminTab === 'basic' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">팀명</label>
                  <input
                    type="text"
                    value={teamData.teamName}
                    onChange={(e) => setTeamData((p) => ({ ...p, teamName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">푸터 대표자명</label>
                    <input
                      type="text"
                      value={teamData.footerInfo?.leader || ''}
                      onChange={(e) =>
                        setTeamData((p) => ({
                          ...p,
                          footerInfo: { ...p.footerInfo, leader: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">인스타그램 아이디/URL</label>
                    <input
                      type="text"
                      value={teamData.footerInfo?.instagram || ''}
                      onChange={(e) =>
                        setTeamData((p) => ({
                          ...p,
                          footerInfo: { ...p.footerInfo, instagram: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    주간 설문 링크 (팀원/임원/팀장/포토 호칭 계정 팝업용)
                  </label>
                  <input
                    type="url"
                    value={teamData.surveyUrl || ''}
                    onChange={(e) => setTeamData((p) => ({ ...p, surveyUrl: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">로고 이미지 업로드</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await readImageFileAsDataUrl(file, 256);
                        setTeamData((p) => ({ ...p, logoImage: dataUrl }));
                        showToast('로고 이미지가 적용되었습니다.');
                      } catch (err) {
                        showToast(err?.message || '로고 업로드 실패');
                      }
                    }}
                    className="text-xs"
                  />
                </div>
              </div>
            )}

            {adminTab === 'notify' && (
              <div className="space-y-5">
                {/* 수동 발송 창 */}
                <form
                  onSubmit={handleSendManualNotification}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <h3 className="text-sm font-extrabold text-slate-900">웹앱 알림 발송창 (즉시 발송)</h3>
                  <input
                    type="text"
                    value={pushTitle}
                    onChange={(e) => setPushTitle(e.target.value)}
                    placeholder="알림 제목"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={pushBody}
                    onChange={(e) => setPushBody(e.target.value)}
                    placeholder="알림 내용"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={pushTargetTab}
                      onChange={(e) => setPushTargetTab(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                    >
                      <option value="home">이동: 홈</option>
                      <option value="announcements">이동: 공지</option>
                      <option value="awards">이동: 입상</option>
                      <option value="gallery">이동: 사진</option>
                      <option value="member">이동: 팀원페이지</option>
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold hover:bg-indigo-900"
                    >
                      지금 발송
                    </button>
                  </div>
                </form>

                {/* 자동 발송 설정 창 */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h3 className="text-sm font-extrabold text-slate-900">웹앱 자동 발송 설정</h3>
                  {[
                    { key: 'newBoardPost', label: '팀원 게시판 새 글 등록 시 자동 알림' },
                    { key: 'newGalleryAlbum', label: '사진 앨범 등록 시 자동 알림' },
                    { key: 'newAchievement', label: '대회 입상 기록 추가 시 자동 알림' },
                    { key: 'weeklySurveyReminder', label: '주간 설문 안내 자동 알림 플래그' }
                  ].map((opt) => {
                    const checked = Boolean(autoNotifications[opt.key]);
                    return (
                      <label
                        key={opt.key}
                        className="flex items-center justify-between gap-3 py-1.5 text-xs sm:text-sm font-medium text-slate-800 cursor-pointer"
                      >
                        <span>{opt.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = { ...autoNotifications, [opt.key]: e.target.checked };
                            setAutoNotifications(next);
                            writeStorageJSON(STORAGE_KEYS.autoNotifications, next);
                          }}
                          className="w-4 h-4 accent-indigo-950"
                        />
                      </label>
                    );
                  })}
                </div>

                {notificationLogs.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-500">최근 발송 이력</h4>
                    {notificationLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="text-xs text-slate-600 flex justify-between">
                        <span className="truncate font-semibold">{log.title}</span>
                        <span className="text-slate-400 shrink-0">{log.createdAt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {adminTab === 'roles' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">
                  호칭이 <strong>팀원 / 임원 / 팀장 / 포토</strong>인 계정에 주간 설문 팝업이 노출됩니다.
                </p>
                {approvedMembers.map((mem) => (
                  <div
                    key={mem.email}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{mem.name}</p>
                      <p className="text-xs text-slate-500">{mem.email}</p>
                    </div>
                    <select
                      value={mem.roleTitle || '팀원'}
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        const nextList = approvedMembers.map((m) =>
                          m.email === mem.email ? { ...m, roleTitle: nextRole } : m
                        );
                        setApprovedMembers(nextList);
                        writeStorageJSON(STORAGE_KEYS.approvedMembers, nextList);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value="팀원">팀원</option>
                      <option value="임원">임원</option>
                      <option value="팀장">팀장</option>
                      <option value="포토">포토</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={handleManualSave}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                변경사항 저장
              </button>
              <button
                type="button"
                onClick={() => setAdminDrawerOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 주간 설문 참여 팝업 (팀원/임원/팀장/포토 호칭 전용) */}
      {shouldShowSurveyPopup && (
        <div className="fixed bottom-5 left-5 z-40 max-w-sm bg-white border border-amber-300 rounded-2xl p-4 shadow-2xl space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
              {effectiveRoleTitle} 전용 설문 안내
            </span>
            <button
              type="button"
              onClick={() => setDismissedSurveySession(true)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="설문 팝업 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h3 className="text-sm font-extrabold text-slate-900">{teamData.surveyTitle}</h3>
          <p className="text-xs text-slate-600">{teamData.surveyDescription}</p>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDismissedSurveySession(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100"
            >
              나중에
            </button>
            <a
              href={teamData.surveyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold hover:bg-amber-300"
            >
              <span>설문 참여하기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* 사진 앨범 상세 미리보기 모달 */}
      {selectedPhotoAlbum && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h3 className="font-extrabold text-base text-slate-900">{selectedPhotoAlbum.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedPhotoAlbum(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[60vh] overflow-hidden">
              {selectedPhotoAlbum.coverImage ? (
                <img
                  src={selectedPhotoAlbum.coverImage}
                  alt={selectedPhotoAlbum.title}
                  className="max-h-[60vh] w-full object-contain"
                />
              ) : (
                <div className="py-16 px-6 text-center text-amber-300">
                  <Camera className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm text-white font-semibold">대표 사진이 아직 등록되지 않았습니다.</p>
                </div>
              )}
            </div>
            <div className="p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600">{selectedPhotoAlbum.caption}</p>
              {selectedPhotoAlbum.driveFolderUrl && (
                <a
                  href={selectedPhotoAlbum.driveFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold hover:bg-indigo-900"
                >
                  <FolderOpen className="w-4 h-4 text-amber-300" />
                  <span>구글 드라이브 폴더 열기</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

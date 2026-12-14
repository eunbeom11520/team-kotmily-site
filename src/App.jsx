import React, { useEffect, useState } from 'react';
import {
  Bike,
  Trophy,
  Camera,
  Handshake,
  UserPlus,
  Lock,
  Sparkles,
  Calendar,
  MapPin,
  ExternalLink,
  CheckCircle2,
  X,
  LogIn,
  LogOut,
  ShieldCheck,
  Edit3,
  Plus,
  Trash2,
  Save,
  Send
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

// 기본 관리자 및 팀 샘플 데이터
const DEFAULT_ADMIN_EMAIL = 'eunbeom11520@gmail.com';
const MEMBER_DEMO_EMAIL = 'member@team.com';

const INITIAL_TEAM_DATA = {
  teamName: 'TEAM VELO SEOUL',
  subName: '로드 사이클링 & 투어 클럽',
  logoText: 'VELO',
  heroTitle: '바람을 가르는 완벽한 펠로톤',
  heroSubtitle:
    '서울·한강을 거점으로 매주 정기 라이딩과 국내 주요 그란폰도·동호인 대회에 도전하는 사이클링 팀입니다.',
  heroImage:
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1600&q=80',
  aboutImage:
    'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
  foundedYear: '2021년 창단',
  baseRegion: '서울 한강 / 남산·북악',
  regularRide: '매주 토요일 07:00',
  introTitle: '우리가 함께 달리는 이유',
  introText:
    'TEAM VELO SEOUL은 기록 경쟁을 넘어 안전한 팩 라이딩 문화와 서로를 끌어주는 팀워크를 최우선으로 합니다. 초급 로드 입문자부터 대회 포디움을 노리는 상급자까지 레벨별 그룹 라이딩을 체계적으로 운영하고 있습니다.',
  achievements: [
    {
      id: 'ach-1',
      year: '2025',
      title: '설악 그란폰도 메디오폰도 종합 2위',
      rank: '2위 (은메달)',
      rider: '김민수 외 4명',
      image:
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'ach-2',
      year: '2025',
      title: '양양 MCT 도로사이클 팀 타임트라이얼 1위',
      rank: '1위 (우승)',
      rider: 'TEAM VELO A팀',
      image:
        'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'ach-3',
      year: '2024',
      title: '화천 DMZ 랠리 사이클 구간 3위',
      rank: '3위 (동메달)',
      rider: '박지훈',
      image:
        'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=80'
    }
  ],
  gallery: [
    {
      id: 'ph-1',
      category: '정기라이딩',
      caption: '새벽 남산-북악 업힐 정기 훈련 팩',
      date: '2025.05.10',
      image:
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'ph-2',
      category: '대회스냅',
      caption: '설악 그란폰도 구룡령 정상 통과 스냅',
      date: '2025.05.18',
      image:
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'ph-3',
      category: '투어',
      caption: '제주도 환상자전거길 1박 2일 팀 투어',
      date: '2025.04.22',
      image:
        'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=800&q=80'
    }
  ],
  sponsors: [
    {
      id: 'sp-1',
      name: 'AERO LAB CYCLING',
      tier: '메인 타이틀 스폰서',
      description: '팀 공식 커스텀 에어로 져지 및 빕숏 제작 후원, 팀원 상시 할인 지원.',
      url: 'https://example.com'
    },
    {
      id: 'sp-2',
      name: 'VELO CARE WORKSHOP',
      tier: '공식 미캐닉 파트너',
      description: '프리미엄 로드바이크 정비샵. 대회 전 구동계 점검 및 할인 혜택 제공.',
      url: 'https://example.com'
    },
    {
      id: 'sp-3',
      name: 'HYDRO BOOST NUTRITION',
      tier: '뉴트리션 서포트',
      description: '정기 라이딩 및 대회 출전 시 에너지젤, 전해질 보충제 패키지 정기 후원.',
      url: 'https://example.com'
    }
  ]
};

// 환경 변수에서 Firebase 설정 읽기 (없으면 null 반환)
const getFirebaseEnvConfig = () => {
  try {
    const viteEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
    const procEnv = typeof process !== 'undefined' && process.env ? process.env : {};

    const config = {
      apiKey: viteEnv.VITE_FIREBASE_API_KEY || procEnv.REACT_APP_FIREBASE_API_KEY || '',
      authDomain: viteEnv.VITE_FIREBASE_AUTH_DOMAIN || procEnv.REACT_APP_FIREBASE_AUTH_DOMAIN || '',
      projectId: viteEnv.VITE_FIREBASE_PROJECT_ID || procEnv.REACT_APP_FIREBASE_PROJECT_ID || '',
      storageBucket:
        viteEnv.VITE_FIREBASE_STORAGE_BUCKET || procEnv.REACT_APP_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId:
        viteEnv.VITE_FIREBASE_MESSAGING_SENDER_ID ||
        procEnv.REACT_APP_FIREBASE_MESSAGING_SENDER_ID ||
        '',
      appId: viteEnv.VITE_FIREBASE_APP_ID || procEnv.REACT_APP_FIREBASE_APP_ID || ''
    };

    if (config.apiKey && config.authDomain && config.projectId) {
      return config;
    }
    return null;
  } catch {
    return null;
  }
};

// 렌더링 중 예기치 않은 예외가 발생해도 흰 화면 대신 안내를 보여주는 ErrorBoundary
class SafeRenderBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 border border-slate-200 shadow text-center space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">화면 표시 중 문제가 발생했습니다</h2>
            <p className="text-sm text-slate-600">새로고침 버튼을 눌러 다시 시도해 주세요.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('about');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  // Firebase Auth 연동 상태
  const [firebaseAuthState, setFirebaseAuthState] = useState({
    enabled: false,
    auth: null,
    provider: null
  });
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // 로그인 상태 및 모달 관리 (방문자 / 팀원 / 관리자)
  const [currentUser, setCurrentUser] = useState(null); // { email, role: 'member' | 'admin' | 'guest', provider: 'google' }
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [adminEmails, setAdminEmails] = useState([DEFAULT_ADMIN_EMAIL]);
  const [approvedMembers, setApprovedMembers] = useState([
    DEFAULT_ADMIN_EMAIL,
    MEMBER_DEMO_EMAIL
  ]);

  // 승인 요청 목록 & 요청 메시지 상태
  const [accessRequests, setAccessRequests] = useState([]);
  const [requestNote, setRequestNote] = useState('');
  const [requestSentMessage, setRequestSentMessage] = useState('');

  const [memberPosts, setMemberPosts] = useState([
    {
      id: 'post-1',
      author: DEFAULT_ADMIN_EMAIL,
      title: '이번 주 토요일 정기 라이딩 집결 공지',
      content: '오전 7시 한강 반포지구 집결, 평속 28~30km/h 그룹으로 진행합니다.',
      date: '오늘'
    }
  ]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  // 관리자 편집 상태 (팀 소개, 입상 추가, 사진 캡션/추가, 팀원/관리자 이메일 등록·삭제)
  const [teamData, setTeamData] = useState(INITIAL_TEAM_DATA);
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [aboutDraft, setAboutDraft] = useState({
    heroTitle: INITIAL_TEAM_DATA.heroTitle,
    heroSubtitle: INITIAL_TEAM_DATA.heroSubtitle,
    foundedYear: INITIAL_TEAM_DATA.foundedYear,
    baseRegion: INITIAL_TEAM_DATA.baseRegion,
    regularRide: INITIAL_TEAM_DATA.regularRide,
    introTitle: INITIAL_TEAM_DATA.introTitle,
    introText: INITIAL_TEAM_DATA.introText
  });
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchRank, setNewAchRank] = useState('');
  const [newAchRider, setNewAchRider] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState('정기라이딩');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const isApprovedMember = currentUser?.role === 'member' || currentUser?.role === 'admin';

  const [joinForm, setJoinForm] = useState({
    name: '',
    phone: '',
    email: '',
    experience: '',
    bio: ''
  });

  const navItems = [
    { id: 'about', label: '소개', icon: Bike },
    { id: 'achievements', label: '입상', icon: Trophy },
    { id: 'gallery', label: '사진', icon: Camera },
    { id: 'sponsors', label: '스폰서', icon: Handshake },
    { id: 'join', label: '입단', icon: UserPlus },
    { id: 'members', label: '팀원페이지', icon: Lock }
  ];

  // Firebase Auth 초기화 및 로그인 상태 구독
  useEffect(() => {
    const config = getFirebaseEnvConfig();
    if (!config) return;

    try {
      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      setFirebaseAuthState({ enabled: true, auth, provider });

      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user?.email) {
          setCurrentUser((prev) => (prev?.provider === 'google' ? null : prev));
          return;
        }
        const normalized = user.email.trim().toLowerCase();
        if (adminEmails.includes(normalized)) {
          setCurrentUser({ email: normalized, role: 'admin', provider: 'google' });
        } else if (approvedMembers.includes(normalized)) {
          setCurrentUser({ email: normalized, role: 'member', provider: 'google' });
        } else {
          setCurrentUser({ email: normalized, role: 'guest', provider: 'google' });
        }
      });

      return () => unsubscribe();
    } catch {
      // 환경 설정 오류 시 대기 상태 유지
    }
  }, [adminEmails, approvedMembers]);

  // 승인된 명단에 추가되면 미승인 상태도 즉시 승인 역할로 승격
  useEffect(() => {
    if (!currentUser?.email) return;
    const normalized = currentUser.email.trim().toLowerCase();
    if (adminEmails.includes(normalized) && currentUser.role !== 'admin') {
      setCurrentUser((prev) => (prev ? { ...prev, role: 'admin' } : prev));
    } else if (approvedMembers.includes(normalized) && currentUser.role === 'guest') {
      setCurrentUser((prev) => (prev ? { ...prev, role: 'member' } : prev));
    }
  }, [adminEmails, approvedMembers, currentUser]);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinForm.name.trim() || !joinForm.email.trim()) return;
    setJoinSubmitted(true);
    setJoinForm({ name: '', phone: '', email: '', experience: '', bio: '' });
  };

  // 로그인한 미승인 구글 계정이 관리자에게 팀원 승인 요청 전송
  const handleSendAccessRequest = (e) => {
    e.preventDefault();
    if (!currentUser?.email) return;
    const normalizedEmail = currentUser.email.trim().toLowerCase();

    setAccessRequests((prev) => {
      const existingIndex = prev.findIndex((req) => req.email === normalizedEmail);
      const newReq = {
        id: existingIndex >= 0 ? prev[existingIndex].id : `req-${Date.now()}`,
        email: normalizedEmail,
        note: requestNote.trim() || '팀원 페이지 접근 승인을 요청합니다.',
        status: 'pending',
        requestedAt: new Date().toLocaleString('ko-KR')
      };

      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = newReq;
        return copy;
      }
      return [newReq, ...prev];
    });

    setRequestNote('');
    setRequestSentMessage('관리자에게 승인 요청이 전송되었습니다. 관리자 승인 후 이용해 주세요.');
  };

  // 관리자가 승인 요청 수락 -> 승인된 팀원 명단에 추가
  const handleApproveRequest = (reqItem) => {
    if (!isAdmin || !reqItem?.email) return;
    const normalized = reqItem.email.trim().toLowerCase();
    setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setAccessRequests((prev) =>
      prev.map((item) => (item.id === reqItem.id ? { ...item, status: 'approved' } : item))
    );
  };

  // 관리자가 승인 요청 거절/삭제
  const handleRejectRequest = (reqId) => {
    if (!isAdmin) return;
    setAccessRequests((prev) => prev.filter((item) => item.id !== reqId));
  };

  // 구글 로그인 처리 함수
  const handleGoogleLogin = async () => {
    setLoginError('');
    setRequestSentMessage('');

    if (!firebaseAuthState.enabled || !firebaseAuthState.auth || !firebaseAuthState.provider) {
      setLoginError(
        'Google 로그인 설정(Firebase 환경 변수)이 아직 연결되지 않았습니다. Firebase 및 Vercel 환경 변수를 확인해 주세요.'
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      const result = await signInWithPopup(firebaseAuthState.auth, firebaseAuthState.provider);
      const signedEmail = (result?.user?.email || '').trim().toLowerCase();

      if (!signedEmail) {
        setLoginError('구글 계정 이메일 정보를 가져오지 못했습니다.');
        return;
      }

      if (adminEmails.includes(signedEmail)) {
        setCurrentUser({ email: signedEmail, role: 'admin', provider: 'google' });
        setShowLoginModal(false);
      } else if (approvedMembers.includes(signedEmail)) {
        setCurrentUser({ email: signedEmail, role: 'member', provider: 'google' });
        setShowLoginModal(false);
      } else {
        setCurrentUser({ email: signedEmail, role: 'guest', provider: 'google' });
        setLoginError(
          '아직 승인되지 않은 구글 계정입니다. 로그인된 상태로 관리자에게 승인을 요청할 수 있습니다.'
        );
      }
    } catch (err) {
      if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/cancelled-popup-request') {
        try {
          await signInWithRedirect(firebaseAuthState.auth, firebaseAuthState.provider);
        } catch {
          setLoginError('구글 로그인 창을 열 수 없습니다. 팝업 차단을 해제해 주세요.');
        }
      } else if (err?.code !== 'auth/popup-closed-by-user') {
        setLoginError('구글 로그인 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    if (firebaseAuthState.enabled && firebaseAuthState.auth && currentUser?.provider === 'google') {
      try {
        await signOut(firebaseAuthState.auth);
      } catch {
        // 로그아웃 예외 무시
      }
    }
    setCurrentUser(null);
    setIsEditingAbout(false);
    setRequestSentMessage('');
  };

  // 소개 수정 저장
  const handleSaveAbout = (e) => {
    e.preventDefault();
    setTeamData((prev) => ({
      ...prev,
      ...aboutDraft
    }));
    setIsEditingAbout(false);
  };

  // 새 입상 기록 추가 (관리자 전용)
  const handleAddAchievement = (e) => {
    e.preventDefault();
    if (!isAdmin || !newAchTitle.trim() || !newAchRank.trim()) return;
    setTeamData((prev) => ({
      ...prev,
      achievements: [
        {
          id: `ach-${Date.now()}`,
          year: '2026',
          title: newAchTitle.trim(),
          rank: newAchRank.trim(),
          rider: newAchRider.trim() || 'TEAM VELO',
          image:
            'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
        },
        ...prev.achievements
      ]
    }));
    setNewAchTitle('');
    setNewAchRank('');
    setNewAchRider('');
  };

  // 입상 기록 삭제 (관리자 전용)
  const handleDeleteAchievement = (achId) => {
    if (!isAdmin) return;
    setTeamData((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== achId)
    }));
  };

  // 새 갤러리 카드 추가 (관리자 전용)
  const handleAddPhoto = (e) => {
    e.preventDefault();
    if (!isAdmin || !newPhotoCaption.trim()) return;
    setTeamData((prev) => ({
      ...prev,
      gallery: [
        {
          id: `ph-${Date.now()}`,
          category: newPhotoCategory,
          caption: newPhotoCaption.trim(),
          date: '최근 등록',
          image:
            'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
        },
        ...prev.gallery
      ]
    }));
    setNewPhotoCaption('');
  };

  // 팀원 이메일 승인 추가 (관리자 전용)
  const handleAddApprovedMember = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const normalized = newMemberEmail.trim().toLowerCase();
    if (!normalized || approvedMembers.includes(normalized)) return;
    setApprovedMembers((prev) => [...prev, normalized]);
    setNewMemberEmail('');
  };

  // 팀원 이메일 삭제 (관리자 전용, 관리자는 유지)
  const handleRemoveApprovedMember = (emailToRemove) => {
    if (!isAdmin || adminEmails.includes(emailToRemove)) return;
    setApprovedMembers((prev) => prev.filter((item) => item !== emailToRemove));
  };

  // 관리자 이메일 추가 및 팀원 명단 자동 포함 (관리자 전용)
  const handleAddAdminEmail = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const normalized = newAdminEmail.trim().toLowerCase();
    if (!normalized || adminEmails.includes(normalized)) return;
    setAdminEmails((prev) => [...prev, normalized]);
    setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setNewAdminEmail('');
  };

  // 관리자 이메일 삭제 (관리자 전용, 기본 관리자는 보호)
  const handleRemoveAdminEmail = (emailToRemove) => {
    if (!isAdmin || emailToRemove === DEFAULT_ADMIN_EMAIL || adminEmails.length <= 1) return;
    setAdminEmails((prev) => prev.filter((item) => item !== emailToRemove));
  };

  // 팀원 커뮤니티 새 글 등록
  const handleAddPost = (e) => {
    e.preventDefault();
    if (!isApprovedMember) return;
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    setMemberPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        author: currentUser.email,
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
        date: '방금 전'
      },
      ...prev
    ]);
    setNewPostTitle('');
    setNewPostContent('');
  };

  const pendingRequestsCount = accessRequests.filter((r) => r.status === 'pending').length;

  return (
    <SafeRenderBoundary>
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
        {/* 상단 네비게이션 */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
            >
              <span className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-sm">
                {teamData.logoText}
              </span>
              <div>
                <div className="font-extrabold text-base sm:text-lg text-slate-900 leading-none">
                  {teamData.teamName}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5 hidden sm:block">
                  {teamData.subName}
                </div>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* 우측 로그인 / 계정 상태 버튼 */}
            <div className="flex items-center gap-2 shrink-0">
              {currentUser ? (
                <>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {currentUser.role === 'admin'
                        ? '관리자'
                        : currentUser.role === 'member'
                        ? '팀원'
                        : '미승인 계정'}{' '}
                      · {currentUser.email}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>로그아웃</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLoginError('');
                    setShowLoginModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>로그인</span>
                </button>
              )}
            </div>
          </div>

          {/* 모바일 탭 메뉴 */}
          <div className="md:hidden flex items-center gap-1.5 px-4 py-2 overflow-x-auto border-t border-slate-100 bg-white">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                    isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* 본문 영역 */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {activeTab === 'about' && (
            <div className="space-y-6">
              {isAdmin && (
                <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                  <span className="text-xs sm:text-sm font-bold text-amber-900">
                    관리자 편집 모드가 활성화되었습니다. 소개 내용을 바로 수정할 수 있어요.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAboutDraft({
                        heroTitle: teamData.heroTitle,
                        heroSubtitle: teamData.heroSubtitle,
                        foundedYear: teamData.foundedYear,
                        baseRegion: teamData.baseRegion,
                        regularRide: teamData.regularRide,
                        introTitle: teamData.introTitle,
                        introText: teamData.introText
                      });
                      setIsEditingAbout((prev) => !prev);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingAbout ? '편집 닫기' : '소개 수정하기'}</span>
                  </button>
                </div>
              )}

              {isAdmin && isEditingAbout ? (
                <form
                  onSubmit={handleSaveAbout}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4"
                >
                  <h2 className="text-lg font-extrabold text-slate-900">팀 소개 정보 편집</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">메인 문구</label>
                      <input
                        type="text"
                        value={aboutDraft.heroTitle}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, heroTitle: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">창단 연도</label>
                      <input
                        type="text"
                        value={aboutDraft.foundedYear}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, foundedYear: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">주요 활동 거점</label>
                      <input
                        type="text"
                        value={aboutDraft.baseRegion}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, baseRegion: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">정기 라이딩</label>
                      <input
                        type="text"
                        value={aboutDraft.regularRide}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, regularRide: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">서브 설명</label>
                    <textarea
                      rows={2}
                      value={aboutDraft.heroSubtitle}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroSubtitle: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">팀 소개 본문</label>
                    <textarea
                      rows={3}
                      value={aboutDraft.introText}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, introText: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingAbout(false)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>변경사항 저장</span>
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <section className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[340px] flex items-center shadow-lg">
                    <img
                      src={teamData.heroImage}
                      alt="팀 메인 배너"
                      className="absolute inset-0 w-full h-full object-cover opacity-50"
                    />
                    <div className="relative z-10 p-8 md:p-12 max-w-2xl space-y-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-xs font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{teamData.subName}</span>
                      </span>
                      <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
                        {teamData.heroTitle}
                      </h1>
                      <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                        {teamData.heroSubtitle}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('join')}
                          className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm cursor-pointer"
                        >
                          팀 입단 신청하기
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('gallery')}
                          className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 cursor-pointer"
                        >
                          라이딩 갤러리 보기
                        </button>
                      </div>
                    </div>
                  </section>

                  <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5">
                      <Calendar className="w-6 h-6 text-blue-600 shrink-0" />
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">창단 연도</p>
                        <p className="font-extrabold text-slate-900">{teamData.foundedYear}</p>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5">
                      <MapPin className="w-6 h-6 text-amber-500 shrink-0" />
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">주요 활동 거점</p>
                        <p className="font-extrabold text-slate-900">{teamData.baseRegion}</p>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5">
                      <Bike className="w-6 h-6 text-blue-600 shrink-0" />
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">정기 라이딩</p>
                        <p className="font-extrabold text-slate-900">{teamData.regularRide}</p>
                      </div>
                    </div>
                  </section>

                  <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7 space-y-3">
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        {teamData.introTitle}
                      </h2>
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        {teamData.introText}
                      </p>
                    </div>
                    <div className="lg:col-span-5">
                      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100">
                        <img
                          src={teamData.aboutImage}
                          alt="팀 소개 대표 사진"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </section>
                </>
              )}
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">대회 입상 및 포디움 기록</h2>

              {isAdmin && (
                <form
                  onSubmit={handleAddAchievement}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    value={newAchTitle}
                    onChange={(e) => setNewAchTitle(e.target.value)}
                    placeholder="대회명 입력"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={newAchRank}
                    onChange={(e) => setNewAchRank(e.target.value)}
                    placeholder="순위 (예: 1위 우승)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>입상 추가</span>
                  </button>
                  <input
                    type="text"
                    value={newAchRider}
                    onChange={(e) => setNewAchRider(e.target.value)}
                    placeholder="출전 선수명 (선택)"
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:col-span-4"
                  />
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {teamData.achievements.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
                  >
                    <div className="relative h-48 bg-slate-200">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold">
                        {item.rank}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAchievement(item.id)}
                          title="입상 기록 삭제"
                          className="absolute top-3 right-3 p-2 rounded-lg bg-slate-900/80 hover:bg-red-600 text-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="p-5 space-y-1.5">
                      <p className="text-xs font-bold text-slate-400">{item.year}</p>
                      <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500">출전 선수: {item.rider}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">팀 라이딩 & 대회 갤러리</h2>

              {isAdmin && (
                <form
                  onSubmit={handleAddPhoto}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3"
                >
                  <select
                    value={newPhotoCategory}
                    onChange={(e) => setNewPhotoCategory(e.target.value)}
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                  >
                    <option value="정기라이딩">정기라이딩</option>
                    <option value="대회스냅">대회스냅</option>
                    <option value="투어">투어</option>
                  </select>
                  <input
                    type="text"
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="새 라이딩 사진 설명 입력"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>사진 카드 추가</span>
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {teamData.gallery.map((ph) => (
                  <div
                    key={ph.id}
                    onClick={() => setSelectedPhoto(ph)}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer group"
                  >
                    <div className="aspect-square bg-slate-200 overflow-hidden">
                      <img
                        src={ph.image}
                        alt={ph.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-xs font-bold text-blue-600">#{ph.category}</span>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{ph.caption}</p>
                      <p className="text-xs text-slate-400 mt-1">{ph.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'sponsors' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">공식 후원사 및 파트너</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {teamData.sponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                        {sp.tier}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900">{sp.name}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{sp.description}</p>
                    </div>
                    <a
                      href={sp.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800"
                    >
                      <span>스폰서 사이트 방문</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'join' && (
            <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-2">신규 팀원 입단 신청서</h2>
              <p className="text-sm text-slate-500 mb-6">
                입단 신청 정보를 입력해 주세요. 운영진 확인 후 연락드립니다.
              </p>

              {joinSubmitted ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <p className="font-extrabold text-emerald-950">입단 원서가 접수되었습니다!</p>
                  <button
                    type="button"
                    onClick={() => setJoinSubmitted(false)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    다시 작성하기
                  </button>
                </div>
              ) : (
                <form onSubmit={handleJoinSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">성명 *</label>
                    <input
                      type="text"
                      required
                      value={joinForm.name}
                      onChange={(e) => setJoinForm({ ...joinForm, name: e.target.value })}
                      placeholder="홍길동"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">이메일 *</label>
                    <input
                      type="email"
                      required
                      value={joinForm.email}
                      onChange={(e) => setJoinForm({ ...joinForm, email: e.target.value })}
                      placeholder="example@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      자전거 경력 및 자기소개
                    </label>
                    <textarea
                      rows={3}
                      value={joinForm.bio}
                      onChange={(e) => setJoinForm({ ...joinForm, bio: e.target.value })}
                      placeholder="주로 타는 코스나 희망 라이딩 스타일을 적어주세요."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-extrabold cursor-pointer"
                  >
                    입단 신청서 제출
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900">팀원 전용 페이지</h2>
                {isAdmin && pendingRequestsCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                    승인 대기 요청 {pendingRequestsCount}건
                  </span>
                )}
              </div>

              {!currentUser ? (
                <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4">
                  <Lock className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Google 로그인이 필요한 공간입니다
                  </h3>
                  <p className="text-sm text-slate-500">
                    팀원 및 관리자 Google 계정으로 로그인해 주세요.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setShowLoginModal(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Google 계정으로 로그인
                  </button>
                </div>
              ) : !isApprovedMember ? (
                <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
                      미승인 구글 계정 · {currentUser.email}
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      아직 팀원 승인이 되지 않았습니다
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      아래에서 관리자에게 팀원 승인 요청을 보내실 수 있습니다.
                    </p>
                  </div>

                  <form onSubmit={handleSendAccessRequest} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        관리자에게 남길 요청 메모
                      </label>
                      <textarea
                        rows={3}
                        value={requestNote}
                        onChange={(e) => setRequestNote(e.target.value)}
                        placeholder="예: 홍길동입니다. 정기 라이딩 멤버 승인을 요청합니다!"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>관리자에게 승인 요청 보내기</span>
                    </button>
                  </form>

                  {requestSentMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
                      {requestSentMessage}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900">팀원 공지 & 번개 게시판</h3>

                  {isAdmin && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                      {/* 미승인 계정의 승인 요청 목록 */}
                      <div className="space-y-2">
                        <p className="text-xs font-extrabold text-slate-800">
                          팀원 승인 요청함 ({accessRequests.length}건)
                        </p>
                        {accessRequests.length === 0 ? (
                          <p className="text-xs text-slate-400">현재 접수된 승인 요청이 없습니다.</p>
                        ) : (
                          <div className="space-y-2">
                            {accessRequests.map((reqItem) => (
                              <div
                                key={reqItem.id}
                                className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-extrabold text-slate-900">
                                      {reqItem.email}
                                    </span>
                                    <span className="text-[11px] text-slate-400">
                                      {reqItem.requestedAt}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600">{reqItem.note}</p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {reqItem.status === 'approved' ? (
                                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                                      승인됨
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleApproveRequest(reqItem)}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                      승인
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRejectRequest(reqItem.id)}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-600 text-[11px] font-bold text-slate-600 cursor-pointer"
                                  >
                                    삭제
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 관리자 계정 추가/삭제 */}
                      <form
                        onSubmit={handleAddAdminEmail}
                        className="space-y-2 pt-3 border-t border-slate-200"
                      >
                        <p className="text-xs font-extrabold text-slate-800">
                          관리자 구글 계정 관리 (현재 {adminEmails.length}명 · 기본 관리자:{' '}
                          {DEFAULT_ADMIN_EMAIL})
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="email"
                            value={newAdminEmail}
                            onChange={(e) => setNewAdminEmail(e.target.value)}
                            placeholder="추가할 관리자 구글 이메일 입력"
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer shrink-0"
                          >
                            관리자 추가
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {adminEmails.map((email) => (
                            <span
                              key={email}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-950"
                            >
                              <span>{email}</span>
                              {email !== DEFAULT_ADMIN_EMAIL && adminEmails.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAdminEmail(email)}
                                  title="관리자 권한 삭제"
                                  className="text-amber-700 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                      </form>

                      {/* 승인된 팀원 계정 추가/삭제 */}
                      <form
                        onSubmit={handleAddApprovedMember}
                        className="space-y-2 pt-3 border-t border-slate-200"
                      >
                        <p className="text-xs font-extrabold text-slate-800">
                          승인된 팀원 구글 계정 관리 (현재 {approvedMembers.length}명)
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="email"
                            value={newMemberEmail}
                            onChange={(e) => setNewMemberEmail(e.target.value)}
                            placeholder="추가할 팀원 구글 이메일 입력"
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                          />
                          <button
                            type="submit"
                            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer shrink-0"
                          >
                            팀원 추가
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {approvedMembers.map((email) => (
                            <span
                              key={email}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                            >
                              <span>{email}</span>
                              {!adminEmails.includes(email) && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveApprovedMember(email)}
                                  title="팀원 명단에서 삭제"
                                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                      </form>
                    </div>
                  )}

                  <form onSubmit={handleAddPost} className="space-y-3">
                    <input
                      type="text"
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="공지 또는 번개 라이딩 제목"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="집결 장소, 출발 시간, 코스 정보를 적어주세요."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      게시글 등록
                    </button>
                  </form>

                  <div className="space-y-3 pt-2">
                    {memberPosts.map((post) => (
                      <div
                        key={post.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="font-bold text-slate-600">{post.author}</span>
                          <span>{post.date}</span>
                        </div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{post.title}</h4>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {post.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* 로그인 모달 */}
        {showLoginModal && (
          <div
            onClick={() => setShowLoginModal(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">Google 로그인</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    승인된 팀원 및 관리자 Google 계정으로 로그인해 주세요.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={handleGoogleLogin}
                className="w-full py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center">
                  G
                </span>
                <span>{isGoogleLoading ? 'Google 로그인 진행 중...' : 'Google 계정으로 로그인'}</span>
              </button>

              {loginError && (
                <div className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2.5 rounded-xl space-y-2">
                  <p>{loginError}</p>
                  {currentUser?.email && !isApprovedMember && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowLoginModal(false);
                        setActiveTab('members');
                      }}
                      className="underline font-extrabold text-blue-700 cursor-pointer"
                    >
                      팀원페이지에서 관리자에게 승인 요청 보내기 →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 갤러리 확대 모달 */}
        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative bg-slate-900">
                <img
                  src={selectedPhoto.image}
                  alt={selectedPhoto.caption}
                  className="w-full max-h-[65vh] object-contain mx-auto"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <span className="text-xs font-bold text-blue-600">#{selectedPhoto.category}</span>
                <h3 className="font-bold text-slate-900 mt-0.5">{selectedPhoto.caption}</h3>
              </div>
            </div>
          </div>
        )}
      </div>
    </SafeRenderBoundary>
  );
}

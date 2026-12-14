import React, { useState } from 'react';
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
  ShieldCheck
} from 'lucide-react';

// 팀 기본 샘플 데이터 (추후 관리자/연동 기능 확장 가능)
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

  // 로그인 상태 및 모달 관리 (방문자 / 팀원 / 관리자)
  const [currentUser, setCurrentUser] = useState(null); // { email, role: 'member' | 'admin' }
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  const [approvedMembers, setApprovedMembers] = useState([
    'eunbeom11520@gmail.com',
    'member@gmail.com'
  ]);
  const [memberPosts, setMemberPosts] = useState([
    {
      id: 'post-1',
      author: 'eunbeom11520@gmail.com',
      title: '이번 주 토요일 정기 라이딩 집결 공지',
      content: '오전 7시 한강 반포지구 집결, 평속 28~30km/h 그룹으로 진행합니다.',
      date: '오늘'
    }
  ]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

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

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinForm.name.trim() || !joinForm.email.trim()) return;
    setJoinSubmitted(true);
    setJoinForm({ name: '', phone: '', email: '', experience: '', bio: '' });
  };

  // 로그인 처리 함수 (관리자 eunbeom11520@gmail.com 또는 승인된 팀원 이메일 지원)
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const normalized = loginEmail.trim().toLowerCase();
    if (!normalized) {
      setLoginError('이메일을 입력해 주세요.');
      return;
    }

    if (normalized === 'eunbeom11520@gmail.com') {
      setCurrentUser({ email: normalized, role: 'admin' });
      setLoginError('');
      setShowLoginModal(false);
      setLoginEmail('');
      return;
    }

    if (approvedMembers.includes(normalized)) {
      setCurrentUser({ email: normalized, role: 'member' });
      setLoginError('');
      setShowLoginModal(false);
      setLoginEmail('');
      return;
    }

    setLoginError('등록되지 않은 팀원 이메일입니다. (테스트용: eunbeom11520@gmail.com 또는 member@gmail.com)');
  };

  // 빠른 데모 로그인 핸들러
  const handleQuickDemoLogin = (email, role) => {
    setCurrentUser({ email, role });
    setLoginError('');
    setShowLoginModal(false);
    setLoginEmail('');
  };

  // 로그아웃 처리
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // 팀원 커뮤니티 새 글 등록
  const handleAddPost = (e) => {
    e.preventDefault();
    if (!currentUser) return;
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
                {INITIAL_TEAM_DATA.logoText}
              </span>
              <div>
                <div className="font-extrabold text-base sm:text-lg text-slate-900 leading-none">
                  {INITIAL_TEAM_DATA.teamName}
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5 hidden sm:block">
                  {INITIAL_TEAM_DATA.subName}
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
                      {currentUser.role === 'admin' ? '관리자' : '팀원'} · {currentUser.email}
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
              <section className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[340px] flex items-center shadow-lg">
                <img
                  src={INITIAL_TEAM_DATA.heroImage}
                  alt="팀 메인 배너"
                  className="absolute inset-0 w-full h-full object-cover opacity-50"
                />
                <div className="relative z-10 p-8 md:p-12 max-w-2xl space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{INITIAL_TEAM_DATA.subName}</span>
                  </span>
                  <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
                    {INITIAL_TEAM_DATA.heroTitle}
                  </h1>
                  <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                    {INITIAL_TEAM_DATA.heroSubtitle}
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
                    <p className="font-extrabold text-slate-900">{INITIAL_TEAM_DATA.foundedYear}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5">
                  <MapPin className="w-6 h-6 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-semibold">주요 활동 거점</p>
                    <p className="font-extrabold text-slate-900">{INITIAL_TEAM_DATA.baseRegion}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5">
                  <Bike className="w-6 h-6 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 font-semibold">정기 라이딩</p>
                    <p className="font-extrabold text-slate-900">{INITIAL_TEAM_DATA.regularRide}</p>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    {INITIAL_TEAM_DATA.introTitle}
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {INITIAL_TEAM_DATA.introText}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100">
                    <img
                      src={INITIAL_TEAM_DATA.aboutImage}
                      alt="팀 소개 대표 사진"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">대회 입상 및 포디움 기록</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {INITIAL_TEAM_DATA.achievements.map((item) => (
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {INITIAL_TEAM_DATA.gallery.map((ph) => (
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
                {INITIAL_TEAM_DATA.sponsors.map((sp) => (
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
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm cursor-pointer"
                  >
                    입단 원서 제출하기
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'members' && (
            <div className="max-w-3xl mx-auto">
              {!currentUser ? (
                <div className="max-w-lg mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
                  <Lock className="w-10 h-10 text-slate-700 mx-auto" />
                  <h2 className="text-xl font-extrabold text-slate-900">팀원 전용 공간</h2>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    승인된 팀원용 주간 라이딩 설문 및 커뮤니티 공간입니다. 로그인 후 이용해 주세요.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setShowLoginModal(true);
                    }}
                    className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>로그인 창 열기</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-blue-600 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold mb-2">
                        {currentUser.role === 'admin' ? '관리자 권한 접속 중' : '승인 팀원 접속 중'}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold">
                        매주 정기 라이딩 참석 설문
                      </h2>
                      <p className="text-sm text-blue-100 mt-1">
                        토요일 정규 팩 편성 및 보급 준비를 위해 설문을 제출해 주세요.
                      </p>
                    </div>
                    <a
                      href="https://forms.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-3 rounded-xl bg-white text-slate-900 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0"
                    >
                      <span>주간 설문 열기</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* 팀원 커뮤니티 글쓰기 */}
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-base font-extrabold text-slate-900">팀원 공지 & 번개 게시판</h3>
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
                  <h3 className="text-lg font-extrabold text-slate-900">팀원 / 관리자 로그인</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    등록된 구글 이메일로 팀원 페이지에 입장합니다.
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

              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    구글 계정 이메일
                  </label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="eunbeom11520@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                {loginError && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-xl">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm cursor-pointer"
                >
                  이메일로 로그인
                </button>
              </form>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-bold text-slate-400">빠른 테스트 로그인</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('eunbeom11520@gmail.com', 'admin')}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    관리자 바로 로그인
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('member@gmail.com', 'member')}
                    className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    팀원 바로 로그인
                  </button>
                </div>
              </div>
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

import React, { useState, useEffect } from 'react';
import {
  Eye,
  Link2,
  LogOut,
  Upload,
  X,
  Edit3,
  Trash2,
  Bike,
  Trophy,
  Camera,
  Handshake,
  UserPlus,
  Lock,
  Sparkles,
  Calendar,
  MapPin,
  Award,
  FolderOpen,
  ExternalLink,
  MessageSquare,
  Smartphone,
  CheckCircle2,
  Settings,
  Check,
  RotateCcw,
  Palette,
  FileText,
  Users,
  Bell,
  AlignLeft,
  AlignCenter,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  Plus,
  MousePointerClick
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
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';

// 기본 관리자 구글 계정 이메일
const ADMIN_EMAIL = 'eunbeom11520@gmail.com';

// 환경 변수에서 Firebase 설정 읽기 (없거나 불완전하면 null 반환)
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

// 초기 기본 데이터 설정 (Firestore 또는 localStorage와 동기화됨)
const INITIAL_DATA = {
  theme: {
    primaryColor: '#2563eb', // 메인 컬러 (기본: 일렉트릭 블루)
    accentColor: '#f59e0b',  // 포인트 컬러 (기본: 앰버 골드)
    heroAlign: 'center',     // 'left' | 'center'
    aboutSectionOrder: ['hero', 'stats', 'intro', 'highlights', 'customCanvas']
  },
  // 삭제/숨김 처리된 요소 ID 목록 (삭제 시 주변 요소 자동 재배치)
  hiddenElements: [],
  // 추가 이미지 카드 목록
  customImages: [
    {
      id: 'cimg-1',
      title: '팀 공식 져지 & 에어로 세팅',
      caption: '시즌 준비 완료',
      image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
      width: 280
    }
  ],
  teamInfo: {
    name: 'TEAM VELO SEOUL',
    subName: '로드 사이클링 & 투어 클럽',
    logoText: 'VELO',
    logoImage: '', // 업로드된 팀 심볼 로고 이미지 (Data URL 또는 외부 URL)
    heroTitle: '바람을 가르는 완벽한 펠로톤',
    heroSubtitle: '서울·한강을 거점으로 매주 정기 라이딩과 국내 주요 그란폰도·동호인 대회에 도전하는 사이클링 팀입니다.',
    heroPrimaryBtnText: '팀 입단 신청하기',
    heroSecondaryBtnText: '라이딩 갤러리 보기',
    heroImage: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1600&q=80',
    aboutImage: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
    stat1Label: '창단 연도',
    foundedYear: '2021년 창단',
    stat2Label: '주요 활동 거점',
    baseRegion: '서울 한강 / 남산·북악',
    stat3Label: '정기 라이딩',
    regularRide: '매주 토요일 07:00',
    introBadge: 'ABOUT OUR TEAM',
    introTitle: '우리가 함께 달리는 이유',
    introText:
      'TEAM VELO SEOUL은 기록 경쟁을 넘어 안전한 팩 라이딩 문화와 서로를 끌어주는 팀워크를 최우선으로 합니다. 초급 로드 입문자부터 대회 포디움을 노리는 상급자까지 레벨별 그룹 라이딩을 체계적으로 운영하고 있습니다.'
  },
  pageCopy: {
    achievementsBadge: 'HALL OF FAME',
    achievementsTitle: '대회 입상 및 포디움 기록',
    galleryBadge: 'Google Drive 연동 피드',
    galleryTitle: '팀 라이딩 & 대회 갤러리',
    sponsorsBadge: 'PARTNERS & SPONSORS',
    sponsorsTitle: '공식 후원사 및 파트너',
    sponsorsSubtitle: '팀의 안전한 라이딩과 레이싱 활동을 함께하는 공식 스폰서입니다.',
    joinBadge: 'JOIN THE PELOTON',
    joinTitle: '신규 팀원 입단 신청서',
    joinSubtitle: '작성하신 구글 이메일로 운영진 승인 후 팀원 전용 페이지 접근 권한이 부여됩니다.',
    surveySubtitle: '원활한 팩 편성과 보급 준비를 위해 기한 내 꼭 설문을 완료해 주세요.'
  },
  achievements: [
    {
      id: 'ach-1',
      year: '2025',
      title: '설악 그란폰도 메디오폰도 종합 2위',
      rank: '2위 (은메달)',
      rider: '김민수 외 4명',
      image: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'ach-2',
      year: '2025',
      title: '양양 MCT 도로사이클 팀 타임트라이얼 1위',
      rank: '1위 (우승)',
      rider: 'TEAM VELO A팀',
      image: 'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'ach-3',
      year: '2024',
      title: '화천 DMZ 랠리 사이클 구간 3위',
      rank: '3위 (동메달)',
      rider: '박지훈',
      image: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=80'
    }
  ],
  gallery: {
    driveFolderUrl: 'https://drive.google.com',
    driveFolderName: '2025_TEAM_VELO_공식앨범_드라이브',
    photos: [
      {
        id: 'ph-1',
        category: '정기라이딩',
        caption: '새벽 남산-북악 업힐 정기 훈련 팩',
        date: '2025.05.10',
        image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'ph-2',
        category: '대회스냅',
        caption: '설악 그란폰도 구룡령 정상 통과 스냅',
        date: '2025.05.18',
        image: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'ph-3',
        category: '투어',
        caption: '제주도 환상자전거길 1박 2일 팀 투어',
        date: '2025.04.22',
        image: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'ph-4',
        category: '정기라이딩',
        caption: '팔당 초계국수 리커버리 라이딩',
        date: '2025.04.05',
        image: 'https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'ph-5',
        category: '대회스냅',
        caption: '팀 타임트라이얼 로테이션 훈련',
        date: '2025.03.29',
        image: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'ph-6',
        category: '투어',
        caption: '동해안 7번 국도 고성 해안도로 라이딩',
        date: '2025.03.15',
        image: 'https://images.unsplash.com/photo-1471506480208-91b3a4cc78be?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  sponsors: [
    {
      id: 'sp-1',
      name: 'AERO LAB CYCLING',
      tier: '메인 타이틀 스폰서',
      logoImage: '',
      description: '팀 공식 커스텀 에어로 져지 및 빕숏 제작 후원, 팀원 대상 커스텀 의류 30% 상시 할인 지원.',
      url: 'https://example.com',
      badgeColor: '#2563eb'
    },
    {
      id: 'sp-2',
      name: 'VELO CARE WORKSHOP',
      tier: '공식 미캐닉 파트너',
      logoImage: '',
      description: '성수동 위치 프리미엄 로드바이크 정비샵. 대회 전 무상 구동계 점검 및 오버홀 할인 혜택 제공.',
      url: 'https://example.com',
      badgeColor: '#0f172a'
    },
    {
      id: 'sp-3',
      name: 'HYDRO BOOST NUTRITION',
      tier: '뉴트리션 서포트',
      logoImage: '',
      description: '정기 라이딩 및 그란폰도 대회 출전 시 에너지젤, 전해질 보충제 패키지 정기 후원.',
      url: 'https://example.com',
      badgeColor: '#059669'
    }
  ],
  weeklySurvey: {
    title: '5월 4주차 토요 정기라이딩 (남산-북악-팔당) 참석 설문',
    deadline: '매주 목요일 22:00 마감',
    url: 'https://forms.google.com'
  },
  approvedMembers: [
    ADMIN_EMAIL,
    'member@gmail.com',
    'rider.kim@gmail.com',
    'velo.park@gmail.com'
  ],
  applications: [
    {
      id: 'app-1',
      name: '이준호',
      phone: '010-1234-5678',
      email: 'junho.lee@gmail.com',
      experience: '로드 입문 2년차 (평속 28~30km/h)',
      bikeModel: '자이언트 TCR 어드밴스드 프로',
      bio: '주말마다 한강에서 혼자 타다가 체계적인 팩 라이딩을 배우고 싶어 지원합니다!',
      status: 'pending',
      createdAt: '2025.05.19'
    }
  ],
  communityPosts: [
    {
      id: 'post-1',
      category: '공지',
      author: '운영진 (김민수)',
      title: '이번 주 토요일 정기라이딩 집결 시간 안내 (06:50 반미니)',
      content:
        '날씨가 더워져서 기존 7시에서 10분 앞당긴 06시 50분 반포 미니스톱 앞에서 브리핑 후 출발합니다. 보급 물통 2개 지참 부탁드립니다!',
      date: '방금 전',
      comments: [
        { id: 'c-1', author: '박지훈', text: '확인했습니다! A그룹으로 참석하겠습니다.' }
      ]
    },
    {
      id: 'post-2',
      category: '번개',
      author: '박지훈',
      title: '수요일 저녁 8시 남산 2회전 샤방 번개 모집',
      content: '회복 위주로 샤방하게 남산 2회전 타고 편의점 음료수 한 잔 하실 분 댓글 남겨주세요.',
      date: '3시간 전',
      comments: []
    }
  ]
};

const COLOR_PRESETS = [
  { name: '일렉트릭 블루', hex: '#2563eb' },
  { name: '크림슨 레이싱', hex: '#dc2626' },
  { name: '에메랄드 투어', hex: '#059669' },
  { name: '선셋 오렌지', hex: '#ea580c' },
  { name: '스텔스 블랙', hex: '#18181b' },
  { name: '바이올렛 퍼플', hex: '#7c3aed' }
];

// 로컬 이미지 파일을 압축/리사이징 후 Data URL로 변환하는 헬퍼 (localStorage 용량 초과 방지)
const readImageFileAsDataUrl = (file, maxDimension = 1200) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('이미지 파일만 업로드할 수 있습니다.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, 0.85));
      };
      img.onerror = () => resolve(event.target.result);
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });

// 관리자 창 공용 이미지 업로더 (파일 선택 + URL 입력 + 미리보기)
function ImageAssetField({
  label,
  value,
  onChange,
  onClear,
  maxDimension = 1200,
  placeholder = 'https://... 또는 파일 선택'
}) {
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, maxDimension);
      onChange(dataUrl);
    } catch {
      // 이미지 외 파일 선택 시 무시
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block font-bold text-slate-700">{label}</label>}
      <div className="flex items-center gap-1.5">
        <label className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0 transition">
          <Upload className="w-3.5 h-3.5" />
          <span>파일 선택</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
        <input
          type="text"
          value={value?.startsWith('data:') ? '' : value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            value?.startsWith('data:') ? '로컬 이미지 업로드됨 (URL로 덮어쓰기 가능)' : placeholder
          }
          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 text-[11px]"
        />
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            title="이미지 제거"
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {value && (
        <div className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 border border-slate-200">
          <img
            src={value}
            alt="미리보기"
            className="w-10 h-10 rounded object-cover bg-white border border-slate-200 shrink-0"
          />
          <span className="text-[10px] text-slate-500 truncate">
            {value.startsWith('data:') ? '내 기기에서 업로드된 이미지 적용 중' : value}
          </span>
        </div>
      )}
    </div>
  );
}

// 캔바식 인라인 직접 텍스트 편집 컴포넌트 (직접 수정 + 요소 삭제 지원)
function EditableText({
  elementId,
  value,
  onSave,
  onDelete,
  canEdit,
  multiline = false,
  className = '',
  inputClassName = '',
  placeholder = '텍스트를 입력하세요',
  as: Tag = 'span'
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? '');

  useEffect(() => {
    setDraft(value ?? '');
  }, [value]);

  const commit = () => {
    setIsEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== (value ?? '')) {
      onSave(trimmed || value || '');
    }
  };

  if (!canEdit) {
    return <Tag className={className}>{value}</Tag>;
  }

  if (isEditing) {
    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={3}
          value={draft}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setDraft(value ?? '');
              setIsEditing(false);
            }
          }}
          placeholder={placeholder}
          className={`w-full rounded-xl bg-white/95 text-slate-900 px-3 py-2 text-sm font-medium border-2 border-sky-400 shadow-lg focus:outline-none ${inputClassName}`}
        />
      );
    }

    return (
      <input
        type="text"
        autoFocus
        value={draft}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            setDraft(value ?? '');
            setIsEditing(false);
          }
        }}
        placeholder={placeholder}
        className={`rounded-lg bg-white/95 text-slate-900 px-2.5 py-1 border-2 border-sky-400 shadow-lg focus:outline-none max-w-full ${inputClassName}`}
      />
    );
  }

  return (
    <Tag
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditing(true);
      }}
      title="클릭하여 텍스트 직접 수정"
      className={`${className} group/etxt relative inline-block cursor-text rounded-md outline-1 outline-dashed outline-sky-400/70 hover:outline-2 hover:outline-solid hover:outline-sky-400 hover:bg-sky-500/10 transition px-1 -mx-1`}
    >
      {value || <span className="opacity-50 italic">{placeholder}</span>}
      <span className="pointer-events-none opacity-0 group-hover/etxt:opacity-100 transition-opacity absolute -top-6 left-0 z-30 bg-slate-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap flex items-center gap-1">
        <Edit3 className="w-2.5 h-2.5 text-sky-400" />
        <span>수정</span>
        {elementId && onDelete && (
          <span
            role="button"
            tabIndex={0}
            onClick={(ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              onDelete(elementId);
            }}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                ev.stopPropagation();
                onDelete(elementId);
              }
            }}
            title="이 텍스트/요소 삭제 (주변 요소 자동 조정)"
            className="pointer-events-auto ml-1 px-1 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5 cursor-pointer"
          >
            <Trash2 className="w-2.5 h-2.5" />
            <span>삭제</span>
          </span>
        )}
      </span>
    </Tag>
  );
}

// 하이퍼링크(URL)를 화면에서 직접 클릭해 수정할 수 있는 컴포넌트
function EditableLink({
  href,
  onSave,
  canEdit,
  className = '',
  style = {},
  title = '링크 열기',
  children
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(href || '');

  useEffect(() => {
    setDraft(href || '');
  }, [href]);

  const normalizeUrl = (raw) => {
    const trimmed = (raw || '').trim();
    if (!trimmed) return href || 'https://example.com';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const commit = () => {
    setIsEditing(false);
    const nextUrl = normalizeUrl(draft);
    setDraft(nextUrl);
    if (nextUrl !== href) {
      onSave(nextUrl);
    }
  };

  if (!canEdit) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        title={title}
        style={style}
        className={className}
      >
        {children}
      </a>
    );
  }

  if (isEditing) {
    return (
      <div
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="inline-flex items-center gap-1.5 bg-white text-slate-900 px-2.5 py-1.5 rounded-xl border-2 border-sky-400 shadow-xl z-30 max-w-full"
      >
        <Link2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
        <input
          type="url"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              setDraft(href || '');
              setIsEditing(false);
            }
          }}
          placeholder="https://..."
          className="w-48 sm:w-60 text-xs font-medium text-slate-900 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 focus:outline-none"
        />
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            commit();
          }}
          className="px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold cursor-pointer shrink-0"
        >
          저장
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditing(true);
      }}
      title={`클릭하여 링크 수정 (현재: ${href})`}
      style={style}
      className={`${className} group/elink relative ring-2 ring-dashed ring-sky-400 hover:ring-solid cursor-pointer`}
    >
      {children}
      <span className="pointer-events-none opacity-0 group-hover/elink:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow whitespace-nowrap flex items-center gap-1">
        <Link2 className="w-2.5 h-2.5 text-sky-400" />
        <span>링크 수정</span>
      </span>
    </button>
  );
}

export default function App() {
  // Firebase Auth / Firestore 인스턴스 상태 (환경 설정이 있을 때 활성화)
  const [firebaseServices, setFirebaseServices] = useState({
    enabled: false,
    auth: null,
    db: null,
    provider: null
  });
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRemoteSyncReady, setIsRemoteSyncReady] = useState(false);

  // 영구 저장 상태 관리 (Firebase Firestore 우선, 미설정 시 localStorage 연동)
  const [siteData, setSiteData] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_site_data_v1');
      if (!saved) return INITIAL_DATA;
      const parsed = JSON.parse(saved);
      const mergedMembers = Array.from(
        new Set([
          ADMIN_EMAIL,
          ...(Array.isArray(parsed.approvedMembers) ? parsed.approvedMembers : [])
        ])
      );
      return {
        ...INITIAL_DATA,
        ...parsed,
        theme: { ...INITIAL_DATA.theme, ...(parsed.theme || {}) },
        teamInfo: { ...INITIAL_DATA.teamInfo, ...(parsed.teamInfo || {}) },
        pageCopy: { ...INITIAL_DATA.pageCopy, ...(parsed.pageCopy || {}) },
        hiddenElements: Array.isArray(parsed.hiddenElements) ? parsed.hiddenElements : [],
        customImages: Array.isArray(parsed.customImages) ? parsed.customImages : INITIAL_DATA.customImages,
        approvedMembers: mergedMembers
      };
    } catch {
      return INITIAL_DATA;
    }
  });

  // 현재 활성 탭 ('about' | 'achievements' | 'gallery' | 'sponsors' | 'join' | 'members')
  const [activeTab, setActiveTab] = useState('about');

  // 권한 상태 ('guest' | 'member' | 'admin') — eunbeom11520@gmail.com 기본 관리자
  const [userRole, setUserRole] = useState('admin');
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  // 캔바식 비주얼 관리자 패널 열림 여부 & 직접 클릭 인라인 편집 모드 ON/OFF
  const [isAdminEditorOpen, setIsAdminEditorOpen] = useState(true);
  const [inlineEditEnabled, setInlineEditEnabled] = useState(true);
  const [adminTab, setAdminTab] = useState('design'); // 'design' | 'content' | 'members' | 'push'

  // 직접 클릭 이미지 교체 모달 상태
  const [imageEditorModal, setImageEditorModal] = useState(null);

  // 갤러리 필터 & 라이트박스 모달
  const [galleryFilter, setGalleryFilter] = useState('전체');
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // PWA '홈 화면에 추가' 안내 모달 & iOS 푸시 알림 시뮬레이션 배너
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [pushBanner, setPushBanner] = useState(null);

  // 입단 신청 폼 상태
  const [joinForm, setJoinForm] = useState({
    name: '',
    phone: '',
    email: '',
    experience: '',
    bikeModel: '',
    bio: ''
  });
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  // 팀원 커뮤니티 새 글 & 댓글 입력 상태
  const [newPost, setNewPost] = useState({ category: '자유', title: '', content: '' });
  const [commentInputs, setCommentInputs] = useState({});

  // 관리자 패널 내부 신규 항목 입력 상태
  const [newAch, setNewAch] = useState({ year: '2025', title: '', rank: '', rider: 'TEAM VELO', image: '' });
  const [editingAchId, setEditingAchId] = useState(null);
  const [newPhoto, setNewPhoto] = useState({ category: '정기라이딩', caption: '', image: '' });
  const [newSponsor, setNewSponsor] = useState({
    name: '',
    tier: '공식 스폰서',
    logoImage: '',
    description: '',
    url: ''
  });
  const [editingSponsorId, setEditingSponsorId] = useState(null);
  const [newCustomImg, setNewCustomImg] = useState({
    title: '',
    caption: '',
    image: '',
    width: 280
  });
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [pushDraft, setPushDraft] = useState({
    title: '🚴 이번 주 토요 정기라이딩 설문 오픈!',
    body: '목요일 밤 10시까지 팀원 페이지에서 참석 여부를 체크해 주세요.',
    targetTab: 'members'
  });

  // 알림 토스트 메시지
  const [toastMsg, setToastMsg] = useState('');
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Firebase 초기화 및 인증 상태 구독
  useEffect(() => {
    const config = getFirebaseEnvConfig();
    if (!config) {
      setAuthLoading(false);
      return;
    }

    try {
      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      const auth = getAuth(app);
      const db = getFirestore(app);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      setFirebaseServices({ enabled: true, auth, db, provider });

      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setAuthUser(user || null);
        setAuthLoading(false);
      });

      return () => unsubscribe();
    } catch {
      setAuthLoading(false);
    }
  }, []);

  // Firestore 실시간 문서 구독 (team_velo_public/main_state)
  useEffect(() => {
    if (!firebaseServices.enabled || !firebaseServices.db) return;

    const docRef = doc(firebaseServices.db, 'team_velo_public', 'main_state');
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const remoteData = snapshot.data();
          setSiteData((prev) => {
            const mergedMembers = Array.from(
              new Set([
                ADMIN_EMAIL,
                ...(Array.isArray(remoteData.approvedMembers)
                  ? remoteData.approvedMembers
                  : prev.approvedMembers)
              ])
            );
            return {
              ...prev,
              ...remoteData,
              theme: { ...prev.theme, ...(remoteData.theme || {}) },
              teamInfo: { ...prev.teamInfo, ...(remoteData.teamInfo || {}) },
              pageCopy: { ...prev.pageCopy, ...(remoteData.pageCopy || {}) },
              hiddenElements: Array.isArray(remoteData.hiddenElements)
                ? remoteData.hiddenElements
                : prev.hiddenElements,
              customImages: Array.isArray(remoteData.customImages)
                ? remoteData.customImages
                : prev.customImages,
              approvedMembers: mergedMembers
            };
          });
        }
        setIsRemoteSyncReady(true);
      },
      () => {
        setIsRemoteSyncReady(true);
      }
    );

    return () => unsubscribe();
  }, [firebaseServices.enabled, firebaseServices.db]);

  // 데이터 변경 시 localStorage 및(연결된 경우) Firestore에 저장
  useEffect(() => {
    try {
      localStorage.setItem('team_velo_site_data_v1', JSON.stringify(siteData));
    } catch {
      // 스토리지 용량 초과 등 예외 무시
    }

    if (!firebaseServices.enabled || !firebaseServices.db || !isRemoteSyncReady) return;
    const emailLower = (authUser?.email || '').toLowerCase();
    const isAdminUser = emailLower === ADMIN_EMAIL.toLowerCase();
    const isMemberUser = siteData.approvedMembers.some(
      (m) => (m || '').toLowerCase() === emailLower
    );

    if (!authUser && !isAdminUser && !isMemberUser) return;

    const syncToFirestore = async () => {
      try {
        const docRef = doc(firebaseServices.db, 'team_velo_public', 'main_state');
        await setDoc(docRef, siteData, { merge: true });
      } catch {
        // Firestore 권한/네트워크 오류 시 로컬 상태 유지
      }
    };

    syncToFirestore();
  }, [siteData, firebaseServices.enabled, firebaseServices.db, isRemoteSyncReady, authUser]);

  // 실제 로그인된 구글 계정이 있으면 권한 자동 동기화
  useEffect(() => {
    if (authLoading) return;
    if (!firebaseServices.enabled) return;

    if (!authUser) {
      setUserRole('guest');
      setIsAdminEditorOpen(false);
      return;
    }

    const emailLower = (authUser.email || '').toLowerCase();
    if (emailLower === ADMIN_EMAIL.toLowerCase()) {
      setUserRole('admin');
    } else if (siteData.approvedMembers.some((m) => (m || '').toLowerCase() === emailLower)) {
      setUserRole('member');
    } else {
      setUserRole('guest');
    }
  }, [authLoading, authUser, firebaseServices.enabled, siteData.approvedMembers]);

  // 실제 구글 로그인 실행 핸들러
  const handleRealGoogleLogin = async () => {
    if (!firebaseServices.enabled || !firebaseServices.auth || !firebaseServices.provider) {
      showToast('Firebase 환경 변수가 아직 미설정되어 체험 전환 모드로 동작합니다.');
      return;
    }

    try {
      const result = await signInWithPopup(firebaseServices.auth, firebaseServices.provider);
      const signedEmail = (result?.user?.email || '').toLowerCase();
      if (signedEmail === ADMIN_EMAIL.toLowerCase()) {
        setUserRole('admin');
        setIsAdminEditorOpen(true);
        showToast(`관리자 계정(${result.user.email})으로 구글 로그인되었습니다.`);
      } else if (
        siteData.approvedMembers.some((m) => (m || '').toLowerCase() === signedEmail)
      ) {
        setUserRole('member');
        showToast(`승인된 팀원(${result.user.email})으로 구글 로그인되었습니다.`);
      } else {
        setUserRole('guest');
        showToast(`${result.user.email} 계정은 아직 팀원 명단에 없습니다. 입단 신청 후 승인을 기다려 주세요.`);
      }
      setShowRoleMenu(false);
    } catch (err) {
      if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/cancelled-popup-request') {
        try {
          await signInWithRedirect(firebaseServices.auth, firebaseServices.provider);
        } catch {
          showToast('구글 로그인 팝업이 차단되었습니다. 브라우저 팝업 허용을 확인해 주세요.');
        }
      } else {
        showToast('구글 로그인에 실패했습니다. Firebase Google 로그인 설정을 확인해 주세요.');
      }
    }
  };

  // 실제 구글 로그아웃 핸들러
  const handleRealGoogleLogout = async () => {
    if (firebaseServices.enabled && firebaseServices.auth && authUser) {
      try {
        await signOut(firebaseServices.auth);
      } catch {
        // 로그아웃 예외 무시
      }
    }
    setUserRole('guest');
    setIsAdminEditorOpen(false);
    setShowRoleMenu(false);
    showToast('로그아웃되었습니다.');
  };

  // 전체 데이터 초기화
  const handleResetAll = () => {
    setSiteData(INITIAL_DATA);
    localStorage.removeItem('team_velo_site_data_v1');
    showToast('초기 기본 샘플 데이터로 복원되었습니다.');
  };

  // 소개 페이지 섹션 순서 변경 (▲ / ▼)
  const moveSection = (index, direction) => {
    const newOrder = [...siteData.theme.aboutSectionOrder];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= newOrder.length) return;
    [newOrder[index], newOrder[targetIdx]] = [newOrder[targetIdx], newOrder[index]];
    setSiteData((prev) => ({
      ...prev,
      theme: { ...prev.theme, aboutSectionOrder: newOrder }
    }));
  };

  // 입단 신청 제출 처리 -> 관리자 DB(applications)에 실시간 추가
  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinForm.name || !joinForm.email) return;
    const created = {
      id: `app-${Date.now()}`,
      ...joinForm,
      status: 'pending',
      createdAt: new Date().toLocaleDateString('ko-KR')
    };
    setSiteData((prev) => ({
      ...prev,
      applications: [created, ...prev.applications]
    }));
    setJoinForm({ name: '', phone: '', email: '', experience: '', bikeModel: '', bio: '' });
    setJoinSubmitted(true);
    showToast('입단 원서가 접수되었습니다! 관리자 창에서 바로 확인할 수 있습니다.');
  };

  // 관리자: 입단 원서 승인 -> 팀원 구글 이메일 목록 자동 등록
  const handleApproveApplicant = (appId) => {
    const target = siteData.applications.find((a) => a.id === appId);
    if (!target) return;
    setSiteData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, status: 'approved' } : a
      ),
      approvedMembers: prev.approvedMembers.includes(target.email)
        ? prev.approvedMembers
        : [...prev.approvedMembers, target.email]
    }));
    showToast(`${target.name} (${target.email}) 님이 정식 팀원으로 승인되었습니다.`);
  };

  // 커뮤니티 게시글 등록
  const handleAddPost = (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) return;
    const postObj = {
      id: `post-${Date.now()}`,
      category: newPost.category,
      author:
        authUser?.email || (userRole === 'admin' ? `운영진 (${ADMIN_EMAIL})` : '팀원 (member@gmail.com)'),
      title: newPost.title,
      content: newPost.content,
      date: '방금 전',
      comments: []
    };
    setSiteData((prev) => ({
      ...prev,
      communityPosts: [postObj, ...prev.communityPosts]
    }));
    setNewPost({ category: '자유', title: '', content: '' });
    showToast('새 게시글이 등록되었습니다.');
  };

  // 커뮤니티 댓글 등록
  const handleAddComment = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    setSiteData((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: authUser?.email || (userRole === 'admin' ? '운영진' : '팀원'),
                  text
                }
              ]
            }
          : p
      )
    }));
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  // iOS 웹앱 푸시 알림 발송 시뮬레이션
  const handleSendPush = (e) => {
    e.preventDefault();
    setPushBanner({
      title: pushDraft.title,
      body: pushDraft.body,
      targetTab: pushDraft.targetTab,
      time: '지금'
    });
    showToast('홈 화면 웹앱 설치 팀원들에게 푸시 알림이 발송되었습니다!');
  };

  const primaryColor = siteData.theme.primaryColor;
  const accentColor = siteData.theme.accentColor;
  const canInlineEdit = userRole === 'admin' && inlineEditEnabled;

  // 빠른 상태 업데이트 헬퍼
  const updateTeamInfo = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      teamInfo: { ...prev.teamInfo, [field]: value }
    }));
  };

  const updatePageCopy = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      pageCopy: { ...prev.pageCopy, [field]: value }
    }));
  };

  const openImageEditor = ({ title, value, maxDimension = 1200, allowClear = false, onSave, onClear }) => {
    setImageEditorModal({
      title,
      value: value || '',
      maxDimension,
      allowClear,
      onSave,
      onClear
    });
  };

  // 요소 숨김/삭제 및 주변 레이아웃 자동 조정
  const isHidden = (elId) => siteData.hiddenElements.includes(elId);

  const handleHideElement = (elId, label = '요소') => {
    setSiteData((prev) => ({
      ...prev,
      hiddenElements: prev.hiddenElements.includes(elId)
        ? prev.hiddenElements
        : [...prev.hiddenElements, elId]
    }));
    showToast(`${label}이(가) 삭제되고 주변 요소가 자동으로 조정되었습니다.`);
  };

  const handleRestoreAllElements = () => {
    setSiteData((prev) => ({
      ...prev,
      hiddenElements: []
    }));
    showToast('삭제된 모든 요소가 기본값으로 복원되었습니다.');
  };

  // 커스텀 이미지 추가
  const handleAddCustomImage = (e) => {
    e.preventDefault();
    if (!newCustomImg.image) {
      showToast('추가할 이미지 파일을 선택하거나 URL을 입력해 주세요.');
      return;
    }
    const created = {
      id: `cimg-${Date.now()}`,
      title: newCustomImg.title.trim() || '추가 이미지 카드',
      caption: newCustomImg.caption.trim() || '추가 이미지',
      image: newCustomImg.image,
      width: Number(newCustomImg.width) || 280
    };
    setSiteData((prev) => ({
      ...prev,
      customImages: [created, ...prev.customImages]
    }));
    setNewCustomImg({ title: '', caption: '', image: '', width: 280 });
    setActiveTab('about');
    showToast('새 이미지가 추가되었습니다.');
  };

  const handleDeleteCustomImage = (imgId) => {
    setSiteData((prev) => ({
      ...prev,
      customImages: prev.customImages.filter((item) => item.id !== imgId)
    }));
    showToast('이미지가 삭제되고 주변 배치가 자동으로 조정되었습니다.');
  };

  // 상단/모바일 내비게이션 6개 메뉴 항목 정의
  const navItems = [
    { id: 'about', label: '소개', icon: Bike },
    { id: 'achievements', label: '입상', icon: Trophy },
    { id: 'gallery', label: '사진', icon: Camera },
    { id: 'sponsors', label: '스폰서', icon: Handshake },
    { id: 'join', label: '입단', icon: UserPlus },
    { id: 'members', label: '팀원페이지', icon: Lock }
  ];

  // 좌/우 화살표 키로 메뉴 탭 이동 (입력창이나 모달 열림 중에는 방해하지 않음)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (imageEditorModal || showPwaGuide || selectedPhoto) return;

      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isEditable =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select' ||
        document.activeElement?.isContentEditable;

      if (isEditable) return;

      e.preventDefault();
      const currentIndex = navItems.findIndex((item) => item.id === activeTab);
      const safeIndex = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex =
        e.key === 'ArrowRight'
          ? (safeIndex + 1) % navItems.length
          : (safeIndex - 1 + navItems.length) % navItems.length;

      setActiveTab(navItems[nextIndex].id);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, imageEditorModal, showPwaGuide, selectedPhoto]);

  // 소개 페이지 블록 렌더링 함수 (관리자 순서 조정 + 인라인 직접 수정 + 삭제 자동조정 반영)
  const renderAboutSection = (sectionKey) => {
    if (isHidden(`section-${sectionKey}`)) return null;
    const isCenter = siteData.theme.heroAlign === 'center';

    switch (sectionKey) {
      case 'hero':
        return (
          <div
            key="hero"
            className="relative rounded-3xl overflow-hidden shadow-xl bg-slate-900 text-white min-h-[360px] md:min-h-[430px] flex items-center group/hero"
          >
            <img
              src={siteData.teamInfo.heroImage}
              alt="팀 메인 배너"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />

            {canInlineEdit && (
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openImageEditor({
                      title: '메인 히어로 배너 배경 사진 교체',
                      value: siteData.teamInfo.heroImage,
                      maxDimension: 1400,
                      allowClear: true,
                      onSave: (val) => {
                        updateTeamInfo('heroImage', val);
                        showToast('메인 배너 배경 사진이 교체되었습니다.');
                      },
                      onClear: () => {
                        updateTeamInfo('heroImage', INITIAL_DATA.teamInfo.heroImage);
                        showToast('기본 배너 이미지로 복원되었습니다.');
                      }
                    });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                  <span>배경 사진 변경</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleHideElement('section-hero', '메인 히어로 배너');
                  }}
                  title="메인 히어로 배너 삭제 및 주변 자동 조정"
                  className="p-1.5 rounded-xl bg-slate-950/85 hover:bg-red-600 text-white border border-white/25 shadow-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div
              className={`relative z-10 w-full p-8 md:p-14 flex flex-col ${
                isCenter ? 'items-center text-center' : 'items-start text-left'
              }`}
            >
              {!isHidden('hero-badge') && (
                <span
                  className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase mb-4 shadow-sm"
                  style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                >
                  {siteData.teamInfo.logoImage ? (
                    <img
                      src={siteData.teamInfo.logoImage}
                      alt="팀 로고"
                      className="w-4 h-4 rounded-full object-cover bg-white"
                    />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <EditableText
                    elementId="hero-badge"
                    value={siteData.teamInfo.subName}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateTeamInfo('subName', val)}
                    onDelete={(id) => handleHideElement(id, '히어로 배지')}
                  />
                </span>
              )}
              {!isHidden('hero-title') && (
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-3xl mb-4">
                  <EditableText
                    elementId="hero-title"
                    value={siteData.teamInfo.heroTitle}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateTeamInfo('heroTitle', val)}
                    onDelete={(id) => handleHideElement(id, '메인 제목')}
                    inputClassName="text-2xl md:text-4xl font-extrabold w-full"
                  />
                </h1>
              )}
              {!isHidden('hero-subtitle') && (
                <div className="text-slate-200 text-base md:text-lg max-w-2xl leading-relaxed mb-7 w-full">
                  <EditableText
                    as="p"
                    multiline
                    elementId="hero-subtitle"
                    value={siteData.teamInfo.heroSubtitle}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateTeamInfo('heroSubtitle', val)}
                    onDelete={(id) => handleHideElement(id, '히어로 설명글')}
                  />
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                {!isHidden('hero-btn-1') && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!canInlineEdit) setActiveTab('join');
                    }}
                    onKeyDown={(e) => {
                      if (!canInlineEdit && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setActiveTab('join');
                      }
                    }}
                    className="px-6 py-3 rounded-xl font-bold text-white shadow-lg transition hover:opacity-95 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <EditableText
                      elementId="hero-btn-1"
                      value={siteData.teamInfo.heroPrimaryBtnText}
                      canEdit={canInlineEdit}
                      onSave={(val) => updateTeamInfo('heroPrimaryBtnText', val)}
                      onDelete={(id) => handleHideElement(id, '주요 버튼')}
                    />
                  </div>
                )}
                {!isHidden('hero-btn-2') && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!canInlineEdit) setActiveTab('gallery');
                    }}
                    onKeyDown={(e) => {
                      if (!canInlineEdit && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setActiveTab('gallery');
                      }
                    }}
                    className="px-6 py-3 rounded-xl font-semibold bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25 transition cursor-pointer"
                  >
                    <EditableText
                      elementId="hero-btn-2"
                      value={siteData.teamInfo.heroSecondaryBtnText}
                      canEdit={canInlineEdit}
                      onSave={(val) => updateTeamInfo('heroSecondaryBtnText', val)}
                      onDelete={(id) => handleHideElement(id, '보조 버튼')}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'stats': {
        const statCards = [
          {
            id: 'stat-founded',
            labelKey: 'stat1Label',
            valueKey: 'foundedYear',
            icon: Calendar,
            color: primaryColor
          },
          {
            id: 'stat-region',
            labelKey: 'stat2Label',
            valueKey: 'baseRegion',
            icon: MapPin,
            color: accentColor
          },
          {
            id: 'stat-ride',
            labelKey: 'stat3Label',
            valueKey: 'regularRide',
            icon: Bike,
            color: primaryColor
          }
        ].filter((st) => !isHidden(st.id));

        if (statCards.length === 0) return null;

        const gridColsClass =
          statCards.length === 1
            ? 'grid-cols-1'
            : statCards.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3';

        return (
          <div key="stats" className={`grid ${gridColsClass} gap-4`}>
            {statCards.map((st) => {
              const StatIcon = st.icon;
              return (
                <div
                  key={st.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: st.color }}
                  >
                    <StatIcon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-400">
                      <EditableText
                        elementId={`${st.id}-label`}
                        value={siteData.teamInfo[st.labelKey]}
                        canEdit={canInlineEdit}
                        onSave={(val) => updateTeamInfo(st.labelKey, val)}
                        onDelete={(id) => handleHideElement(id, '항목 라벨')}
                      />
                    </p>
                    <p className="text-base font-extrabold text-slate-900 mt-0.5">
                      <EditableText
                        elementId={st.id}
                        value={siteData.teamInfo[st.valueKey]}
                        canEdit={canInlineEdit}
                        onSave={(val) => updateTeamInfo(st.valueKey, val)}
                        onDelete={(id) => handleHideElement(id, '요약 항목')}
                      />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      case 'intro': {
        const showImageBox = !isHidden('intro-image');
        return (
          <div
            key="intro"
            className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm"
          >
            <div
              className={`grid grid-cols-1 ${
                showImageBox ? 'lg:grid-cols-12' : 'lg:grid-cols-1'
              } gap-8 items-center`}
            >
              <div className={`${showImageBox ? 'lg:col-span-7' : 'lg:col-span-1'} space-y-4`}>
                {!isHidden('intro-badge') && (
                  <span
                    className="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100"
                    style={{ color: primaryColor }}
                  >
                    <EditableText
                      elementId="intro-badge"
                      value={siteData.teamInfo.introBadge}
                      canEdit={canInlineEdit}
                      onSave={(val) => updateTeamInfo('introBadge', val)}
                      onDelete={(id) => handleHideElement(id, '소개 뱃지')}
                    />
                  </span>
                )}
                {!isHidden('intro-title') && (
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    <EditableText
                      elementId="intro-title"
                      value={siteData.teamInfo.introTitle}
                      canEdit={canInlineEdit}
                      onSave={(val) => updateTeamInfo('introTitle', val)}
                      onDelete={(id) => handleHideElement(id, '소개 제목')}
                    />
                  </h2>
                )}
                {!isHidden('intro-text') && (
                  <div className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    <EditableText
                      as="p"
                      multiline
                      elementId="intro-text"
                      value={siteData.teamInfo.introText}
                      canEdit={canInlineEdit}
                      onSave={(val) => updateTeamInfo('introText', val)}
                      onDelete={(id) => handleHideElement(id, '소개 본문')}
                    />
                  </div>
                )}
              </div>

              {showImageBox && (
                <div className="lg:col-span-5">
                  <div
                    onClick={() => {
                      if (!canInlineEdit) return;
                      openImageEditor({
                        title: '소개 섹션 대표 사진 교체',
                        value: siteData.teamInfo.aboutImage,
                        maxDimension: 1000,
                        allowClear: true,
                        onSave: (val) => {
                          updateTeamInfo('aboutImage', val);
                          showToast('소개 섹션 대표 사진이 교체되었습니다.');
                        },
                        onClear: () => handleHideElement('intro-image', '소개 대표 사진')
                      });
                    }}
                    className={`relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm group/introimg ${
                      canInlineEdit ? 'cursor-pointer' : ''
                    }`}
                  >
                    {siteData.teamInfo.aboutImage ? (
                      <img
                        src={siteData.teamInfo.aboutImage}
                        alt="팀 소개 대표 사진"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
                        클릭하여 소개 사진 추가
                      </div>
                    )}
                    {canInlineEdit && (
                      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 text-white text-[11px] font-bold flex items-center gap-1 shadow">
                          <Upload className="w-3 h-3 text-sky-400" />
                          사진교체
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleHideElement('intro-image', '소개 대표 사진');
                          }}
                          title="소개 사진 삭제 및 본문 확장"
                          className="p-1 rounded-lg bg-slate-950/85 hover:bg-red-600 text-white shadow cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'highlights': {
        const showAchWidget = !isHidden('widget-ach');
        const showGalWidget = !isHidden('widget-gal');
        if (!showAchWidget && !showGalWidget) return null;

        return (
          <div
            key="highlights"
            className={`grid grid-cols-1 gap-6 ${
              showAchWidget && showGalWidget ? 'md:grid-cols-2' : 'md:grid-cols-1'
            }`}
          >
            {showAchWidget && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm h-full relative">
                {canInlineEdit && (
                  <button
                    type="button"
                    onClick={() => handleHideElement('widget-ach', '입상 요약 위젯')}
                    title="입상 요약 위젯 삭제 및 주변 자동 조정"
                    className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="flex items-center justify-between mb-4 pr-6">
                  <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                    <Trophy className="w-5 h-5" style={{ color: accentColor }} />
                    최근 주요 입상 기록
                  </h3>
                  <button
                    onClick={() => setActiveTab('achievements')}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    전체보기 →
                  </button>
                </div>
                <div className="space-y-3">
                  {siteData.achievements.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.year} · {item.rider}
                        </p>
                      </div>
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shrink-0"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {item.rank}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showGalWidget && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm h-full relative">
                {canInlineEdit && (
                  <button
                    type="button"
                    onClick={() => handleHideElement('widget-gal', '갤러리 요약 위젯')}
                    title="갤러리 요약 위젯 삭제 및 주변 자동 조정"
                    className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="flex items-center justify-between mb-4 pr-6">
                  <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5" style={{ color: primaryColor }} />
                    구글 드라이브 최신 갤러리
                  </h3>
                  <button
                    onClick={() => setActiveTab('gallery')}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    인스타 피드 보기 →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {siteData.gallery.photos.slice(0, 3).map((ph) => (
                    <div
                      key={ph.id}
                      onClick={() => setActiveTab('gallery')}
                      className="aspect-square rounded-xl overflow-hidden bg-slate-100 cursor-pointer group"
                    >
                      <img
                        src={ph.image}
                        alt={ph.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'customCanvas': {
        if (siteData.customImages.length === 0 && !canInlineEdit) return null;
        return (
          <div
            key="customCanvas"
            className="bg-white/80 rounded-3xl p-6 border border-dashed border-slate-300 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>추가 이미지 영역</span>
                </h3>
                <p className="text-xs text-slate-500">
                  {canInlineEdit
                    ? '이미지를 클릭해 교체하거나 삭제할 수 있습니다.'
                    : '추가된 팀 이미지 카드입니다.'}
                </p>
              </div>
              {canInlineEdit && (
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminEditorOpen(true);
                    setAdminTab('content');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>새 이미지 추가</span>
                </button>
              )}
            </div>

            {siteData.customImages.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 font-medium">
                등록된 추가 이미지가 없습니다. 관리자 창에서 이미지를 추가해 보세요.
              </div>
            ) : (
              <div className="flex flex-wrap items-start gap-4 min-h-[160px]">
                {siteData.customImages.map((cimg) => (
                  <div
                    key={cimg.id}
                    style={{ width: `${cimg.width || 280}px` }}
                    className="relative max-w-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
                  >
                    {canInlineEdit && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomImage(cimg.id)}
                        title="이미지 삭제 및 주변 자동 조정"
                        className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white shadow cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <div
                      onClick={() => {
                        if (!canInlineEdit) return;
                        openImageEditor({
                          title: `'${cimg.title}' 이미지 교체`,
                          value: cimg.image,
                          maxDimension: 1200,
                          onSave: (val) => {
                            setSiteData((prev) => ({
                              ...prev,
                              customImages: prev.customImages.map((item) =>
                                item.id === cimg.id ? { ...item, image: val } : item
                              )
                            }));
                            showToast('이미지가 교체되었습니다.');
                          }
                        });
                      }}
                      className={`relative aspect-[4/3] bg-slate-100 ${
                        canInlineEdit ? 'cursor-pointer' : ''
                      }`}
                    >
                      <img
                        src={cimg.image}
                        alt={cimg.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-extrabold text-slate-900">
                        <EditableText
                          value={cimg.title}
                          canEdit={canInlineEdit}
                          onSave={(val) =>
                            setSiteData((prev) => ({
                              ...prev,
                              customImages: prev.customImages.map((item) =>
                                item.id === cimg.id ? { ...item, title: val } : item
                              )
                            }))
                          }
                        />
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        <EditableText
                          value={cimg.caption}
                          canEdit={canInlineEdit}
                          onSave={(val) =>
                            setSiteData((prev) => ({
                              ...prev,
                              customImages: prev.customImages.map((item) =>
                                item.id === cimg.id ? { ...item, caption: val } : item
                              )
                            }))
                          }
                        />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  const filteredPhotos =
    galleryFilter === '전체'
      ? siteData.gallery.photos
      : siteData.gallery.photos.filter((p) => p.category === galleryFilter);

  const activeAccountLabel = authUser?.email
    ? authUser.email
    : userRole === 'admin'
    ? `관리자 (${ADMIN_EMAIL})`
    : userRole === 'member'
    ? '팀원 (member@gmail.com)'
    : '비로그인 방문자';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* iOS 사파리 웹앱 푸시 알림 시뮬레이션 배너 */}
      {pushBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md animate-bounce">
          <div
            onClick={() => {
              setActiveTab(pushBanner.targetTab || 'members');
              setPushBanner(null);
            }}
            className="bg-slate-900/95 backdrop-blur-xl text-white p-4 rounded-2xl shadow-2xl border border-white/15 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {siteData.teamInfo.logoText}
                </span>
                <span className="text-xs font-bold text-slate-300">
                  {siteData.teamInfo.name} · iOS 웹앱 알림
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPushBanner(null);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm font-bold">{pushBanner.title}</p>
            <p className="text-xs text-slate-300 mt-0.5">{pushBanner.body}</p>
          </div>
        </div>
      )}

      {/* 하단 알림 토스트 */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 최상단 프로토타입 안내 및 권한 테스트 바 */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
              {firebaseServices.enabled ? 'Firebase 실시간 연동' : '프로토타입 미리보기'}
            </span>
            <span className="hidden sm:inline text-slate-400">
              관리자: {ADMIN_EMAIL} · 좌/우 화살표 키(←/→)로 메뉴 이동
            </span>
          </div>
          <div className="flex items-center gap-2">
            {userRole === 'admin' && (
              <button
                onClick={() => setInlineEditEnabled((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  inlineEditEnabled
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {inlineEditEnabled ? (
                  <>
                    <MousePointerClick className="w-3.5 h-3.5" />
                    <span>직접 클릭 편집 ON</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>방문자 시점 보기</span>
                  </>
                )}
              </button>
            )}
            <button
              onClick={() => setShowPwaGuide(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-sky-400" />
              <span>아이폰 홈 화면 추가/푸시 안내</span>
            </button>
          </div>
        </div>
      </div>

      {/* 메인 네비게이션 헤더 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* 팀 로고 & 팀명 */}
          <div
            onClick={() => {
              if (!canInlineEdit) setActiveTab('about');
            }}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div
              onClick={(e) => {
                if (!canInlineEdit) return;
                e.stopPropagation();
                openImageEditor({
                  title: '팀 심볼 로고 이미지 업로드 / 변경',
                  value: siteData.teamInfo.logoImage,
                  maxDimension: 400,
                  allowClear: true,
                  onSave: (val) => {
                    updateTeamInfo('logoImage', val);
                    showToast('팀 심볼 로고가 변경되었습니다.');
                  },
                  onClear: () => {
                    updateTeamInfo('logoImage', '');
                    showToast('텍스트 심볼 로고로 전환되었습니다.');
                  }
                });
              }}
              title={canInlineEdit ? '클릭하여 팀 심볼 로고 이미지 변경' : siteData.teamInfo.name}
              className={`relative group/logo ${
                canInlineEdit ? 'ring-2 ring-dashed ring-sky-400 rounded-xl' : ''
              }`}
            >
              {siteData.teamInfo.logoImage ? (
                <img
                  src={siteData.teamInfo.logoImage}
                  alt={siteData.teamInfo.name}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-sm bg-white"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm tracking-tighter shadow-sm"
                  style={{ backgroundColor: primaryColor }}
                >
                  {siteData.teamInfo.logoText}
                </div>
              )}
              {canInlineEdit && (
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center shadow">
                  <Camera className="w-2.5 h-2.5" />
                </span>
              )}
            </div>
            <div>
              <div className="font-extrabold text-base md:text-lg tracking-tight text-slate-900 leading-none">
                <EditableText
                  value={siteData.teamInfo.name}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateTeamInfo('name', val)}
                />
              </div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5 hidden sm:block">
                <EditableText
                  value={siteData.teamInfo.subName}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateTeamInfo('subName', val)}
                />
              </div>
            </div>
          </div>

          {/* 데스크탑 6개 메뉴 탭 */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    isActive
                      ? 'text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  style={isActive ? { backgroundColor: primaryColor } : {}}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 우측 구글 로그인 & 관리자 편집 토글 */}
          <div className="flex items-center gap-2">
            {userRole === 'admin' && (
              <button
                onClick={() => setIsAdminEditorOpen((prev) => !prev)}
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  isAdminEditorOpen
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>{isAdminEditorOpen ? '편집창 닫기' : '캔바식 관리자 편집'}</span>
              </button>
            )}

            {/* 구글 계정 로그인 / 전환 드롭다운 */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu((prev) => !prev)}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-bold text-slate-700 flex items-center gap-2 cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[11px] font-black text-blue-600">
                  G
                </span>
                <span>
                  {userRole === 'admin'
                    ? '관리자 계정'
                    : userRole === 'member'
                    ? '팀원 계정'
                    : '구글 로그인'}
                </span>
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-40">
                  <div className="px-3 py-2 rounded-xl bg-slate-50 mb-1.5">
                    <p className="text-[10px] font-bold text-slate-400">현재 상태</p>
                    <p className="text-xs font-extrabold text-slate-800 truncate">
                      {activeAccountLabel}
                    </p>
                  </div>

                  <button
                    onClick={handleRealGoogleLogin}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-extrabold bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-between mb-1.5 cursor-pointer"
                  >
                    <span>Google 계정으로 로그인</span>
                    <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">G</span>
                  </button>

                  {authUser && (
                    <button
                      onClick={handleRealGoogleLogout}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 flex items-center justify-between mb-1.5 cursor-pointer"
                    >
                      <span>구글 로그아웃</span>
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <p className="px-3 py-1 text-[11px] font-bold text-slate-400 border-t border-slate-100 pt-1.5">
                    권한별 화면 테스트 전환
                  </p>
                  <button
                    onClick={() => {
                      setUserRole('guest');
                      setIsAdminEditorOpen(false);
                      setShowRoleMenu(false);
                      showToast('비로그인 방문자 모드로 전환했습니다.');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer ${
                      userRole === 'guest'
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>비로그인 (일반 방문자)</span>
                    {userRole === 'guest' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('member');
                      setIsAdminEditorOpen(false);
                      setShowRoleMenu(false);
                      showToast('팀원 구글 계정(member@gmail.com)으로 로그인했습니다.');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer ${
                      userRole === 'member'
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>팀원 로그인 (member@gmail.com)</span>
                    {userRole === 'member' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('admin');
                      setIsAdminEditorOpen(true);
                      setShowRoleMenu(false);
                      showToast(`관리자 계정(${ADMIN_EMAIL})으로 로그인했습니다.`);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer ${
                      userRole === 'admin'
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>관리자 로그인 ({ADMIN_EMAIL})</span>
                    {userRole === 'admin' && <Check className="w-4 h-4 text-blue-600" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 모바일/태블릿 가로 스크롤 메뉴 바 */}
        <div className="lg:hidden flex items-center gap-1.5 px-4 py-2 overflow-x-auto border-t border-slate-100 bg-white">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition cursor-pointer ${
                  isActive ? 'text-white' : 'bg-slate-100 text-slate-600'
                }`}
                style={isActive ? { backgroundColor: primaryColor } : {}}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* 메인 본문 + 우측 도킹형 캔바식 관리자 에디터 */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
        {/* 왼쪽: 실제 사이트 화면 영역 */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* 1. 소개 (About) */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                {siteData.theme.aboutSectionOrder.map((secKey) => renderAboutSection(secKey))}
              </div>
            )}

            {/* 2. 입상 (Achievements) */}
            {activeTab === 'achievements' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: primaryColor }}
                    >
                      <EditableText
                        value={siteData.pageCopy.achievementsBadge}
                        canEdit={canInlineEdit}
                        onSave={(val) => updatePageCopy('achievementsBadge', val)}
                      />
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                      <EditableText
                        value={siteData.pageCopy.achievementsTitle}
                        canEdit={canInlineEdit}
                        onSave={(val) => updatePageCopy('achievementsTitle', val)}
                      />
                    </h2>
                  </div>
                  <p className="text-sm text-slate-500">
                    총 <strong className="text-slate-900">{siteData.achievements.length}건</strong>의 공식 입상 기록
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {siteData.achievements.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col"
                    >
                      <div
                        onClick={() => {
                          if (!canInlineEdit) return;
                          openImageEditor({
                            title: `'${item.title}' 입상 사진 교체`,
                            value: item.image,
                            maxDimension: 900,
                            onSave: (val) => {
                              setSiteData((prev) => ({
                                ...prev,
                                achievements: prev.achievements.map((a) =>
                                  a.id === item.id ? { ...a, image: val } : a
                                )
                              }));
                              showToast('입상 사진이 변경되었습니다.');
                            }
                          });
                        }}
                        className={`relative h-52 bg-slate-200 group/ach ${
                          canInlineEdit ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        {canInlineEdit && (
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/ach:opacity-100 transition flex items-center justify-center">
                            <span className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold shadow flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5" />
                              입상 사진 교체
                            </span>
                          </div>
                        )}
                        <span
                          className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold text-white shadow"
                          style={{ backgroundColor: accentColor }}
                        >
                          <EditableText
                            value={item.rank}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                achievements: prev.achievements.map((a) =>
                                  a.id === item.id ? { ...a, rank: val } : a
                                )
                              }))
                            }
                          />
                        </span>
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900/80 text-white">
                          <EditableText
                            value={item.year}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                achievements: prev.achievements.map((a) =>
                                  a.id === item.id ? { ...a, year: val } : a
                                )
                              }))
                            }
                          />
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-lg text-slate-900 leading-snug mb-2">
                            <EditableText
                              value={item.title}
                              canEdit={canInlineEdit}
                              onSave={(val) =>
                                setSiteData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === item.id ? { ...a, title: val } : a
                                  )
                                }))
                              }
                            />
                          </h3>
                          <p className="text-sm text-slate-500 flex items-center gap-1.5">
                            <Award className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>
                              출전 선수:{' '}
                              <EditableText
                                value={item.rider}
                                canEdit={canInlineEdit}
                                onSave={(val) =>
                                  setSiteData((prev) => ({
                                    ...prev,
                                    achievements: prev.achievements.map((a) =>
                                      a.id === item.id ? { ...a, rider: val } : a
                                    )
                                  }))
                                }
                              />
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. 사진 (Gallery - 구글 드라이브 연동 인스타형 피드) */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700">
                        <EditableText
                          value={siteData.pageCopy.galleryBadge}
                          canEdit={canInlineEdit}
                          onSave={(val) => updatePageCopy('galleryBadge', val)}
                        />
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        폴더:{' '}
                        <EditableText
                          value={siteData.gallery.driveFolderName}
                          canEdit={canInlineEdit}
                          onSave={(val) =>
                            setSiteData((prev) => ({
                              ...prev,
                              gallery: { ...prev.gallery, driveFolderName: val }
                            }))
                          }
                        />
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                      <EditableText
                        value={siteData.pageCopy.galleryTitle}
                        canEdit={canInlineEdit}
                        onSave={(val) => updatePageCopy('galleryTitle', val)}
                      />
                    </h2>
                  </div>

                  <EditableLink
                    href={siteData.gallery.driveFolderUrl}
                    canEdit={canInlineEdit}
                    onSave={(nextUrl) => {
                      setSiteData((prev) => ({
                        ...prev,
                        gallery: { ...prev.gallery, driveFolderUrl: nextUrl }
                      }));
                      showToast('구글 드라이브 폴더 링크가 수정되었습니다.');
                    }}
                    title="구글 드라이브 원본 폴더 열기"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95 transition"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <FolderOpen className="w-4 h-4" />
                    <span>구글 드라이브 원본 폴더 열기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </EditableLink>
                </div>

                {/* 카테고리 필터 탭 */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['전체', '정기라이딩', '대회스냅', '투어'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setGalleryFilter(cat)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                        galleryFilter === cat
                          ? 'text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                      style={galleryFilter === cat ? { backgroundColor: primaryColor } : {}}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* 인스타그램 스타일 3열 정사각형 그리드 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
                  {filteredPhotos.map((ph) => (
                    <div
                      key={ph.id}
                      onClick={() => {
                        if (canInlineEdit) {
                          openImageEditor({
                            title: '갤러리 피드 사진 교체',
                            value: ph.image,
                            maxDimension: 1000,
                            onSave: (val) => {
                              setSiteData((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  photos: prev.gallery.photos.map((item) =>
                                    item.id === ph.id ? { ...item, image: val } : item
                                  )
                                }
                              }));
                              showToast('갤러리 사진이 교체되었습니다.');
                            }
                          });
                        } else {
                          setSelectedPhoto(ph);
                        }
                      }}
                      className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-200 cursor-pointer shadow-sm"
                    >
                      <img
                        src={ph.image}
                        alt={ph.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      {canInlineEdit && (
                        <span className="absolute top-2.5 right-2.5 z-10 px-2 py-1 rounded-lg bg-slate-950/85 text-white text-[10px] font-bold flex items-center gap-1 shadow">
                          <Upload className="w-3 h-3 text-sky-400" />
                          사진교체
                        </span>
                      )}
                      <div
                        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent ${
                          canInlineEdit ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition flex flex-col justify-end p-4 text-white`}
                      >
                        <span className="text-[11px] font-bold text-sky-300">#{ph.category}</span>
                        <div className="text-xs sm:text-sm font-bold line-clamp-2 mt-0.5">
                          <EditableText
                            value={ph.caption}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  photos: prev.gallery.photos.map((item) =>
                                    item.id === ph.id ? { ...item, caption: val } : item
                                  )
                                }
                              }))
                            }
                          />
                        </div>
                        <span className="text-[10px] text-slate-300 mt-1">
                          <EditableText
                            value={ph.date}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                gallery: {
                                  ...prev.gallery,
                                  photos: prev.gallery.photos.map((item) =>
                                    item.id === ph.id ? { ...item, date: val } : item
                                  )
                                }
                              }))
                            }
                          />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. 스폰서 (Sponsors) */}
            {activeTab === 'sponsors' && (
              <div className="space-y-6">
                <div>
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: primaryColor }}
                  >
                    <EditableText
                      value={siteData.pageCopy.sponsorsBadge}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('sponsorsBadge', val)}
                    />
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                    <EditableText
                      value={siteData.pageCopy.sponsorsTitle}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('sponsorsTitle', val)}
                    />
                  </h2>
                  <div className="text-sm text-slate-500 mt-1">
                    <EditableText
                      as="p"
                      value={siteData.pageCopy.sponsorsSubtitle}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('sponsorsSubtitle', val)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {siteData.sponsors.map((sp) => (
                    <div
                      key={sp.id}
                      className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span
                            className="inline-block px-3 py-1 rounded-full text-[11px] font-bold text-white"
                            style={{ backgroundColor: sp.badgeColor || primaryColor }}
                          >
                            <EditableText
                              value={sp.tier}
                              canEdit={canInlineEdit}
                              onSave={(val) =>
                                setSiteData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, tier: val } : s
                                  )
                                }))
                              }
                            />
                          </span>
                        </div>
                        {(sp.logoImage || canInlineEdit) && (
                          <div
                            onClick={() => {
                              if (!canInlineEdit) return;
                              openImageEditor({
                                title: `'${sp.name}' 스폰서 로고 변경`,
                                value: sp.logoImage,
                                maxDimension: 500,
                                allowClear: true,
                                onSave: (val) => {
                                  setSiteData((prev) => ({
                                    ...prev,
                                    sponsors: prev.sponsors.map((s) =>
                                      s.id === sp.id ? { ...s, logoImage: val } : s
                                    )
                                  }));
                                  showToast('스폰서 로고가 변경되었습니다.');
                                },
                                onClear: () => {
                                  setSiteData((prev) => ({
                                    ...prev,
                                    sponsors: prev.sponsors.map((s) =>
                                      s.id === sp.id ? { ...s, logoImage: '' } : s
                                    )
                                  }));
                                }
                              });
                            }}
                            className={`relative h-20 mb-4 rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-center overflow-hidden ${
                              canInlineEdit
                                ? 'cursor-pointer ring-1 ring-dashed ring-sky-400 group/splogo'
                                : ''
                            }`}
                          >
                            {sp.logoImage ? (
                              <img
                                src={sp.logoImage}
                                alt={`${sp.name} 로고`}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                                <Upload className="w-3.5 h-3.5" />
                                클릭하여 스폰서 로고 추가
                              </span>
                            )}
                            {canInlineEdit && sp.logoImage && (
                              <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover/splogo:opacity-100 transition flex items-center justify-center">
                                <span className="px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-bold">
                                  로고 교체
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                        <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2">
                          <EditableText
                            value={sp.name}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                sponsors: prev.sponsors.map((s) =>
                                  s.id === sp.id ? { ...s, name: val } : s
                                )
                              }))
                            }
                          />
                        </h3>
                        <div className="text-sm text-slate-600 leading-relaxed mb-6">
                          <EditableText
                            as="p"
                            multiline
                            value={sp.description}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                sponsors: prev.sponsors.map((s) =>
                                  s.id === sp.id ? { ...s, description: val } : s
                                )
                              }))
                            }
                          />
                        </div>
                      </div>

                      <EditableLink
                        href={sp.url}
                        canEdit={canInlineEdit}
                        onSave={(nextUrl) => {
                          setSiteData((prev) => ({
                            ...prev,
                            sponsors: prev.sponsors.map((s) =>
                              s.id === sp.id ? { ...s, url: nextUrl } : s
                            )
                          }));
                          showToast(`${sp.name} 스폰서 링크가 수정되었습니다.`);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-bold text-slate-800 flex items-center justify-center gap-2 transition"
                      >
                        <span>스폰서 공식 사이트 방문</span>
                        <ExternalLink className="w-4 h-4" />
                      </EditableLink>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. 입단 (Join Us - 입단원서 작성창) */}
            {activeTab === 'join' && (
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm">
                <div className="mb-6">
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: primaryColor }}
                  >
                    <EditableText
                      value={siteData.pageCopy.joinBadge}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('joinBadge', val)}
                    />
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                    <EditableText
                      value={siteData.pageCopy.joinTitle}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('joinTitle', val)}
                    />
                  </h2>
                  <div className="text-sm text-slate-500 mt-1">
                    <EditableText
                      as="p"
                      multiline
                      value={siteData.pageCopy.joinSubtitle}
                      canEdit={canInlineEdit}
                      onSave={(val) => updatePageCopy('joinSubtitle', val)}
                    />
                  </div>
                </div>

                {joinSubmitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                    <h3 className="text-lg font-extrabold text-emerald-950">
                      입단 원서가 정상 제출되었습니다!
                    </h3>
                    <p className="text-sm text-emerald-800">
                      우측 관리자 편집창의 <strong>[팀원 & 입단관리]</strong> 탭에서 방금 제출한 원서를 승인해 보세요.
                    </p>
                    <button
                      onClick={() => setJoinSubmitted(false)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      추가 원서 작성하기
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleJoinSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          성명 *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="홍길동"
                          value={joinForm.name}
                          onChange={(e) => setJoinForm({ ...joinForm, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          연락처 *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="010-0000-0000"
                          value={joinForm.phone}
                          onChange={(e) => setJoinForm({ ...joinForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        구글 계정 이메일 (팀원 페이지 로그인용) *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="example@gmail.com"
                        value={joinForm.email}
                        onChange={(e) => setJoinForm({ ...joinForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          자전거 경력 및 평속
                        </label>
                        <input
                          type="text"
                          placeholder="예: 로드 2년 / 한강 평속 30km"
                          value={joinForm.experience}
                          onChange={(e) => setJoinForm({ ...joinForm, experience: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          보유 자전거 기종
                        </label>
                        <input
                          type="text"
                          placeholder="예: 스페셜라이즈드 타막 SL8"
                          value={joinForm.bikeModel}
                          onChange={(e) => setJoinForm({ ...joinForm, bikeModel: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        자기소개 및 입단 동기
                      </label>
                      <textarea
                        rows={4}
                        placeholder="주로 타는 코스, 희망하는 라이딩 스타일 등을 자유롭게 적어주세요."
                        value={joinForm.bio}
                        onChange={(e) => setJoinForm({ ...joinForm, bio: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl text-white font-extrabold text-sm shadow-md hover:opacity-95 transition cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      입단 원서 제출하기
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* 6. 팀원페이지 (Members Only - 로그인 권한 제어 + 매주 팀 설문 + 커뮤니티) */}
            {activeTab === 'members' && (
              <div>
                {userRole === 'guest' ? (
                  <div className="max-w-lg mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm text-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-700">
                      <Lock className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      승인된 팀원 전용 공간입니다
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      매주 정기 라이딩 설문 및 팀 커뮤니티는 등록된 팀원 구글 계정으로 로그인해야 열람할 수 있습니다.
                    </p>
                    <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                      <button
                        onClick={handleRealGoogleLogin}
                        className="px-5 py-3 rounded-xl text-white font-bold text-sm shadow cursor-pointer"
                        style={{ backgroundColor: primaryColor }}
                      >
                        구글 계정으로 로그인
                      </button>
                      <button
                        onClick={() => {
                          setUserRole('admin');
                          setIsAdminEditorOpen(true);
                          showToast(`관리자 계정(${ADMIN_EMAIL})으로 로그인되었습니다.`);
                        }}
                        className="px-5 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm cursor-pointer"
                      >
                        관리자 로그인
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* 매주 팀 설문 하이라이트 배너 */}
                    <div
                      className="rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="inline-flex flex-wrap items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/20">
                          <span>WEEKLY TEAM SURVEY ·</span>
                          <EditableText
                            value={siteData.weeklySurvey.deadline}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                weeklySurvey: { ...prev.weeklySurvey, deadline: val }
                              }))
                            }
                          />
                        </div>
                        <h2 className="text-xl sm:text-2xl font-extrabold">
                          <EditableText
                            value={siteData.weeklySurvey.title}
                            canEdit={canInlineEdit}
                            onSave={(val) =>
                              setSiteData((prev) => ({
                                ...prev,
                                weeklySurvey: { ...prev.weeklySurvey, title: val }
                              }))
                            }
                          />
                        </h2>
                        <div className="text-xs sm:text-sm text-white/85">
                          <EditableText
                            as="p"
                            value={siteData.pageCopy.surveySubtitle}
                            canEdit={canInlineEdit}
                            onSave={(val) => updatePageCopy('surveySubtitle', val)}
                          />
                        </div>
                      </div>

                      <EditableLink
                        href={siteData.weeklySurvey.url}
                        canEdit={canInlineEdit}
                        onSave={(nextUrl) => {
                          setSiteData((prev) => ({
                            ...prev,
                            weeklySurvey: { ...prev.weeklySurvey, url: nextUrl }
                          }));
                          showToast('주간 팀 설문 링크가 수정되었습니다.');
                        }}
                        className="px-5 py-3 rounded-xl bg-white text-slate-900 font-extrabold text-sm shadow-md hover:bg-slate-50 transition flex items-center gap-2 shrink-0"
                      >
                        <span>설문 참여하기</span>
                        <ExternalLink className="w-4 h-4" />
                      </EditableLink>
                    </div>

                    {/* 팀원 커뮤니티 글쓰기 & 피드 */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* 새 글 작성 폼 */}
                      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm h-fit">
                        <h3 className="font-extrabold text-base text-slate-900 mb-3 flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" style={{ color: primaryColor }} />
                          팀 커뮤니티 글쓰기
                        </h3>
                        <form onSubmit={handleAddPost} className="space-y-3">
                          <select
                            value={newPost.category}
                            onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                          >
                            <option value="자유">자유게시판</option>
                            <option value="번개">번개 라이딩 모집</option>
                            {userRole === 'admin' && <option value="공지">운영진 공지</option>}
                          </select>
                          <input
                            type="text"
                            placeholder="제목을 입력하세요"
                            value={newPost.title}
                            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <textarea
                            rows={3}
                            placeholder="팀원들과 나눌 내용을 입력하세요"
                            value={newPost.content}
                            onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <button
                            type="submit"
                            className="w-full py-2.5 rounded-xl text-white text-xs font-bold shadow-sm cursor-pointer"
                            style={{ backgroundColor: primaryColor }}
                          >
                            게시글 등록
                          </button>
                        </form>
                      </div>

                      {/* 게시글 리스트 */}
                      <div className="lg:col-span-2 space-y-4">
                        {siteData.communityPosts.map((post) => (
                          <div
                            key={post.id}
                            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                                    post.category === '공지'
                                      ? 'bg-red-100 text-red-700'
                                      : post.category === '번개'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {post.category}
                                </span>
                                <span className="text-xs font-bold text-slate-700">
                                  {post.author}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400">{post.date}</span>
                            </div>

                            <h4 className="font-extrabold text-base text-slate-900">{post.title}</h4>
                            <p className="text-sm text-slate-600 leading-relaxed">{post.content}</p>

                            {/* 댓글 영역 */}
                            <div className="pt-3 border-t border-slate-100 space-y-2">
                              {post.comments.map((c) => (
                                <div
                                  key={c.id}
                                  className="text-xs bg-slate-50 px-3 py-2 rounded-lg"
                                >
                                  <strong className="text-slate-800 mr-2">{c.author}</strong>
                                  <span className="text-slate-600">{c.text}</span>
                                </div>
                              ))}
                              <div className="flex gap-2 pt-1">
                                <input
                                  type="text"
                                  placeholder="댓글 달기..."
                                  value={commentInputs[post.id] || ''}
                                  onChange={(e) =>
                                    setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                                  }
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                                />
                                <button
                                  onClick={() => handleAddComment(post.id)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                                >
                                  등록
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* 우측: 캔바(Canva) 스타일 비주얼 관리자 편집 패널 */}
        {userRole === 'admin' && isAdminEditorOpen && (
          <aside className="w-full lg:w-[400px] xl:w-[430px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 shadow-2xl flex flex-col shrink-0">
            {/* 관리자 패널 헤더 */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <h2 className="text-sm font-extrabold">비주얼 관리자 에디터</h2>
                  <p className="text-[11px] text-slate-400">수정 즉시 왼쪽 화면에 실시간 반영</p>
                </div>
              </div>
              <button
                onClick={handleResetAll}
                title="기본 샘플로 초기화"
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>초기화</span>
              </button>
            </div>

            {/* 4개 관리자 탭 버튼 */}
            <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50">
              {[
                { id: 'design', label: '디자인·배치', icon: Palette },
                { id: 'content', label: '콘텐츠·링크', icon: FileText },
                { id: 'members', label: '팀원·입단', icon: Users },
                { id: 'push', label: '푸시알림', icon: Bell }
              ].map((t) => {
                const Icon = t.icon;
                const active = adminTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setAdminTab(t.id)}
                    className={`py-3 px-1 flex flex-col items-center gap-1 text-[11px] font-bold border-b-2 transition cursor-pointer ${
                      active
                        ? 'border-blue-600 text-blue-600 bg-white'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 관리자 탭 콘텐츠 본문 */}
            <div className="p-4 space-y-5 overflow-y-auto max-h-[calc(100vh-180px)] text-xs">
              {/* TAB 1: 디자인 & UI 배치 조정 */}
              {adminTab === 'design' && (
                <div className="space-y-5">
                  <div>
                    <label className="block font-extrabold text-slate-800 mb-2">
                      1. 팀 메인 컬러 선택
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {COLOR_PRESETS.map((c) => (
                        <button
                          key={c.hex}
                          onClick={() =>
                            setSiteData((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, primaryColor: c.hex }
                            }))
                          }
                          className="w-8 h-8 rounded-full border-2 border-white shadow ring-1 ring-slate-300 cursor-pointer flex items-center justify-center"
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        >
                          {primaryColor === c.hex && <Check className="w-4 h-4 text-white" />}
                        </button>
                      ))}
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) =>
                          setSiteData((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, primaryColor: e.target.value }
                          }))
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300"
                        title="커스텀 색상 지정"
                      />
                    </div>
                  </div>

                  {/* 심볼 로고 이미지 업로드 & 텍스트 */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <ImageAssetField
                      label="2. 팀 심볼 로고 이미지 업로드"
                      value={siteData.teamInfo.logoImage}
                      maxDimension={400}
                      onChange={(val) => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, logoImage: val }
                        }));
                        showToast('팀 심볼 로고가 업데이트되었습니다.');
                      }}
                      onClear={() => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, logoImage: '' }
                        }));
                        showToast('텍스트 심볼 로고로 전환되었습니다.');
                      }}
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          대체 텍스트 심볼
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={siteData.teamInfo.logoText}
                          onChange={(e) =>
                            setSiteData((prev) => ({
                              ...prev,
                              teamInfo: { ...prev.teamInfo, logoText: e.target.value }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">팀 공식 명칭</label>
                        <input
                          type="text"
                          value={siteData.teamInfo.name}
                          onChange={(e) =>
                            setSiteData((prev) => ({
                              ...prev,
                              teamInfo: { ...prev.teamInfo, name: e.target.value }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 메인 배너 & 소개 대표 사진 업로드 */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <ImageAssetField
                      label="3. 메인 히어로 배너 배경 사진"
                      value={siteData.teamInfo.heroImage}
                      maxDimension={1400}
                      onChange={(val) => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, heroImage: val }
                        }));
                        setActiveTab('about');
                        showToast('메인 배너 배경 사진이 변경되었습니다.');
                      }}
                      onClear={() => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: {
                            ...prev.teamInfo,
                            heroImage: INITIAL_DATA.teamInfo.heroImage
                          }
                        }));
                        showToast('기본 배너 이미지로 복원되었습니다.');
                      }}
                    />

                    <ImageAssetField
                      label="4. 소개 섹션 대표 사진 (우측 카드)"
                      value={siteData.teamInfo.aboutImage}
                      maxDimension={1000}
                      onChange={(val) => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, aboutImage: val }
                        }));
                        setActiveTab('about');
                        showToast('소개 섹션 사진이 변경되었습니다.');
                      }}
                      onClear={() => {
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, aboutImage: '' }
                        }));
                      }}
                    />
                  </div>

                  <div>
                    <label className="block font-extrabold text-slate-800 mb-2">
                      5. 소개 페이지 텍스트 정렬
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          setSiteData((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, heroAlign: 'left' }
                          }))
                        }
                        className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          siteData.theme.heroAlign === 'left'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        <AlignLeft className="w-4 h-4" />
                        <span>좌측 정렬</span>
                      </button>
                      <button
                        onClick={() =>
                          setSiteData((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, heroAlign: 'center' }
                          }))
                        }
                        className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                          siteData.theme.heroAlign === 'center'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        <AlignCenter className="w-4 h-4" />
                        <span>중앙 정렬</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-extrabold text-slate-800 mb-2">
                      6. 소개 화면 블록 순서 위아래 조정 & 삭제 복원
                    </label>
                    <div className="space-y-2">
                      {siteData.theme.aboutSectionOrder.map((sec, idx) => {
                        const labelMap = {
                          hero: '메인 히어로 배너',
                          stats: '창단·활동지역 요약 카드',
                          intro: '팀 소개글 본문 블록',
                          highlights: '입상·갤러리 미리보기 위젯',
                          customCanvas: '추가 이미지 영역'
                        };
                        const secHidden = isHidden(`section-${sec}`);
                        return (
                          <div
                            key={sec}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 gap-2"
                          >
                            <span
                              className={`font-bold truncate ${
                                secHidden ? 'line-through text-slate-400' : 'text-slate-700'
                              }`}
                            >
                              {idx + 1}. {labelMap[sec]}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  if (secHidden) {
                                    setSiteData((prev) => ({
                                      ...prev,
                                      hiddenElements: prev.hiddenElements.filter(
                                        (id) => id !== `section-${sec}`
                                      )
                                    }));
                                  } else {
                                    handleHideElement(`section-${sec}`, labelMap[sec]);
                                  }
                                }}
                                className={`px-1.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                                  secHidden
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white border border-slate-200 text-red-600 hover:bg-red-50'
                                }`}
                              >
                                {secHidden ? '복원' : '삭제'}
                              </button>
                              <button
                                onClick={() => {
                                  setActiveTab('about');
                                  moveSection(idx, -1);
                                }}
                                disabled={idx === 0}
                                className="p-1 rounded bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setActiveTab('about');
                                  moveSection(idx, 1);
                                }}
                                disabled={idx === siteData.theme.aboutSectionOrder.length - 1}
                                className="p-1 rounded bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {siteData.hiddenElements.length > 0 && (
                      <button
                        type="button"
                        onClick={handleRestoreAllElements}
                        className="mt-2 w-full py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        삭제된 요소({siteData.hiddenElements.length}개) 전체 복원
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: 콘텐츠·사진·링크 관리 */}
              {adminTab === 'content' && (
                <div className="space-y-6">
                  {/* 새 이미지 추가 */}
                  <form
                    onSubmit={handleAddCustomImage}
                    className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5"
                  >
                    <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                      <span>새 이미지 추가</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="이미지 제목"
                        value={newCustomImg.title}
                        onChange={(e) =>
                          setNewCustomImg({ ...newCustomImg, title: e.target.value })
                        }
                        className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        placeholder="설명/캡션"
                        value={newCustomImg.caption}
                        onChange={(e) =>
                          setNewCustomImg({ ...newCustomImg, caption: e.target.value })
                        }
                        className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <ImageAssetField
                      value={newCustomImg.image}
                      maxDimension={1200}
                      placeholder="추가할 이미지 URL 또는 파일 선택"
                      onChange={(val) => setNewCustomImg({ ...newCustomImg, image: val })}
                      onClear={() => setNewCustomImg({ ...newCustomImg, image: '' })}
                    />
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">
                        가로폭(px)
                      </label>
                      <input
                        type="number"
                        min={140}
                        max={760}
                        step={10}
                        value={newCustomImg.width}
                        onChange={(e) =>
                          setNewCustomImg({ ...newCustomImg, width: e.target.value })
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      + 새 이미지 추가
                    </button>
                  </form>

                  {/* 소개글 & 메인 배너 수정 */}
                  <div className="space-y-2 border-b border-slate-200 pb-4">
                    <h3 className="font-extrabold text-slate-900">메인 배너 및 소개글 편집</h3>
                    <input
                      type="text"
                      value={siteData.teamInfo.heroTitle}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, heroTitle: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      placeholder="메인 배너 타이틀"
                    />
                    <textarea
                      rows={3}
                      value={siteData.teamInfo.introText}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          teamInfo: { ...prev.teamInfo, introText: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      placeholder="팀 소개 본문"
                    />
                  </div>

                  {/* 구글 드라이브 갤러리 & 사진 추가 */}
                  <div className="space-y-2.5 border-b border-slate-200 pb-4">
                    <h3 className="font-extrabold text-slate-900">
                      구글 드라이브 앨범 & 사진 피드 추가
                    </h3>
                    <input
                      type="text"
                      value={siteData.gallery.driveFolderUrl}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          gallery: { ...prev.gallery, driveFolderUrl: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      placeholder="구글 드라이브 공유 폴더 링크"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value={newPhoto.category}
                        onChange={(e) => setNewPhoto({ ...newPhoto, category: e.target.value })}
                        className="px-2 py-2 rounded-lg border border-slate-300 font-bold"
                      >
                        <option value="정기라이딩">정기라이딩</option>
                        <option value="대회스냅">대회스냅</option>
                        <option value="투어">투어</option>
                      </select>
                      <input
                        type="text"
                        placeholder="사진 설명"
                        value={newPhoto.caption}
                        onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <ImageAssetField
                      value={newPhoto.image}
                      maxDimension={1000}
                      onChange={(val) => setNewPhoto({ ...newPhoto, image: val })}
                      onClear={() => setNewPhoto({ ...newPhoto, image: '' })}
                    />
                    <button
                      onClick={() => {
                        if (!newPhoto.image) {
                          showToast('사진 파일을 선택하거나 이미지 URL을 입력해 주세요.');
                          return;
                        }
                        setSiteData((prev) => ({
                          ...prev,
                          gallery: {
                            ...prev.gallery,
                            photos: [
                              {
                                id: `ph-${Date.now()}`,
                                category: newPhoto.category,
                                caption: newPhoto.caption || '새 팀 사진',
                                date: new Date().toLocaleDateString('ko-KR'),
                                image: newPhoto.image
                              },
                              ...prev.gallery.photos
                            ]
                          }
                        }));
                        setNewPhoto({ category: '정기라이딩', caption: '', image: '' });
                        setActiveTab('gallery');
                        showToast('갤러리 피드에 새 사진이 추가되었습니다.');
                      }}
                      className="w-full py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      + 갤러리 피드에 사진 등록
                    </button>
                  </div>

                  {/* 입상 기록 추가 및 기존 입상 사진 변경 */}
                  <div className="space-y-2.5 border-b border-slate-200 pb-4">
                    <h3 className="font-extrabold text-slate-900">입상 기록 추가 및 사진 변경</h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="대회명"
                        value={newAch.title}
                        onChange={(e) => setNewAch({ ...newAch, title: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                      <input
                        type="text"
                        placeholder="순위 (예: 1위 우승)"
                        value={newAch.rank}
                        onChange={(e) => setNewAch({ ...newAch, rank: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="출전 선수명 (예: 김민수)"
                      value={newAch.rider}
                      onChange={(e) => setNewAch({ ...newAch, rider: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                    />
                    <ImageAssetField
                      value={newAch.image}
                      maxDimension={900}
                      onChange={(val) => setNewAch({ ...newAch, image: val })}
                      onClear={() => setNewAch({ ...newAch, image: '' })}
                    />
                    <button
                      onClick={() => {
                        if (!newAch.title || !newAch.rank) return;
                        setSiteData((prev) => ({
                          ...prev,
                          achievements: [
                            {
                              id: `ach-${Date.now()}`,
                              year: '2025',
                              title: newAch.title,
                              rank: newAch.rank,
                              rider: newAch.rider || 'TEAM VELO',
                              image:
                                newAch.image ||
                                'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=900&q=80'
                            },
                            ...prev.achievements
                          ]
                        }));
                        setNewAch({
                          year: '2025',
                          title: '',
                          rank: '',
                          rider: 'TEAM VELO',
                          image: ''
                        });
                        setActiveTab('achievements');
                        showToast('새 입상 기록이 등록되었습니다.');
                      }}
                      className="w-full py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      + 입상 기록 등록
                    </button>

                    {/* 기존 입상 기록 목록 */}
                    <div className="space-y-1.5 pt-2">
                      {siteData.achievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 truncate">{ach.title}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() =>
                                  setEditingAchId(editingAchId === ach.id ? null : ach.id)
                                }
                                className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer"
                              >
                                사진변경
                              </button>
                              <button
                                onClick={() =>
                                  setSiteData((prev) => ({
                                    ...prev,
                                    achievements: prev.achievements.filter((a) => a.id !== ach.id)
                                  }))
                                }
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {editingAchId === ach.id && (
                            <ImageAssetField
                              value={ach.image}
                              maxDimension={900}
                              onChange={(val) => {
                                setSiteData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === ach.id ? { ...a, image: val } : a
                                  )
                                }));
                                setActiveTab('achievements');
                                showToast('입상 사진이 변경되었습니다.');
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 스폰서 로고 및 정보 관리 */}
                  <div className="space-y-2.5 border-b border-slate-200 pb-4">
                    <h3 className="font-extrabold text-slate-900">스폰서 로고 및 파트너 관리</h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="스폰서명"
                        value={newSponsor.name}
                        onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                      <input
                        type="text"
                        placeholder="등급 (예: 공식 스폰서)"
                        value={newSponsor.tier}
                        onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <ImageAssetField
                      value={newSponsor.logoImage}
                      maxDimension={500}
                      placeholder="스폰서 로고 파일 또는 URL"
                      onChange={(val) => setNewSponsor({ ...newSponsor, logoImage: val })}
                      onClear={() => setNewSponsor({ ...newSponsor, logoImage: '' })}
                    />
                    <input
                      type="text"
                      placeholder="스폰서 소개 설명"
                      value={newSponsor.description}
                      onChange={(e) =>
                        setNewSponsor({ ...newSponsor, description: e.target.value })
                      }
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="스폰서 홈페이지 URL (https://...)"
                        value={newSponsor.url}
                        onChange={(e) => setNewSponsor({ ...newSponsor, url: e.target.value })}
                        className="flex-1 px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                      <button
                        onClick={() => {
                          if (!newSponsor.name) return;
                          setSiteData((prev) => ({
                            ...prev,
                            sponsors: [
                              ...prev.sponsors,
                              {
                                id: `sp-${Date.now()}`,
                                name: newSponsor.name,
                                tier: newSponsor.tier || '공식 스폰서',
                                logoImage: newSponsor.logoImage,
                                description:
                                  newSponsor.description || '팀 공식 후원 파트너사입니다.',
                                url: newSponsor.url || 'https://example.com',
                                badgeColor: primaryColor
                              }
                            ]
                          }));
                          setNewSponsor({
                            name: '',
                            tier: '공식 스폰서',
                            logoImage: '',
                            description: '',
                            url: ''
                          });
                          setActiveTab('sponsors');
                          showToast('새 스폰서가 등록되었습니다.');
                        }}
                        className="px-3 py-2 rounded-lg bg-slate-900 text-white font-bold shrink-0 cursor-pointer"
                      >
                        추가
                      </button>
                    </div>

                    {/* 등록된 스폰서 로고 수정/삭제 */}
                    <div className="space-y-1.5 pt-1">
                      {siteData.sponsors.map((sp) => (
                        <div
                          key={sp.id}
                          className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 truncate">{sp.name}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() =>
                                  setEditingSponsorId(editingSponsorId === sp.id ? null : sp.id)
                                }
                                className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer"
                              >
                                로고변경
                              </button>
                              <button
                                onClick={() =>
                                  setSiteData((prev) => ({
                                    ...prev,
                                    sponsors: prev.sponsors.filter((s) => s.id !== sp.id)
                                  }))
                                }
                                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {editingSponsorId === sp.id && (
                            <ImageAssetField
                              value={sp.logoImage}
                              maxDimension={500}
                              onChange={(val) => {
                                setSiteData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, logoImage: val } : s
                                  )
                                }));
                                setActiveTab('sponsors');
                                showToast('스폰서 로고가 변경되었습니다.');
                              }}
                              onClear={() =>
                                setSiteData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, logoImage: '' } : s
                                  )
                                }))
                              }
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 스폰서 및 주간 설문 링크 */}
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900">매주 팀 설문 링크 교체</h3>
                    <input
                      type="text"
                      value={siteData.weeklySurvey.title}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, title: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      placeholder="이번 주 설문 제목"
                    />
                    <input
                      type="text"
                      value={siteData.weeklySurvey.url}
                      onChange={(e) =>
                        setSiteData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, url: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      placeholder="구글 폼 설문 링크 URL"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: 팀원 권한 & 입단 원서 관리 */}
              {adminTab === 'members' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-extrabold text-slate-900 mb-2">
                      접수된 입단 원서 ({siteData.applications.length}건)
                    </h3>
                    <div className="space-y-2.5">
                      {siteData.applications.map((app) => (
                        <div
                          key={app.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-slate-900">
                              {app.name} ({app.email})
                            </span>
                            {app.status === 'approved' ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                                승인완료
                              </span>
                            ) : (
                              <button
                                onClick={() => handleApproveApplicant(app.id)}
                                className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold text-[11px] cursor-pointer"
                              >
                                승인 (팀원 등록)
                              </button>
                            )}
                          </div>
                          <p className="text-slate-500">
                            {app.experience} · {app.bikeModel}
                          </p>
                          <p className="text-slate-700 bg-white p-2 rounded border border-slate-100">
                            {app.bio}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-slate-900 mb-2">
                      팀원 페이지 접근 허용 구글 계정
                    </h3>
                    <div className="flex gap-1.5 mb-2">
                      <input
                        type="email"
                        placeholder="새 팀원 gmail 주소"
                        value={newMemberEmail}
                        onChange={(e) => setNewMemberEmail(e.target.value)}
                        className="flex-1 px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                      <button
                        onClick={() => {
                          if (!newMemberEmail.trim()) return;
                          setSiteData((prev) => ({
                            ...prev,
                            approvedMembers: [...prev.approvedMembers, newMemberEmail.trim()]
                          }));
                          setNewMemberEmail('');
                          showToast('팀원 계정이 추가되었습니다.');
                        }}
                        className="px-3 py-2 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                      >
                        등록
                      </button>
                    </div>
                    <div className="space-y-1">
                      {siteData.approvedMembers.map((email) => (
                        <div
                          key={email}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
                        >
                          <span className="font-medium text-slate-700">{email}</span>
                          {email !== ADMIN_EMAIL && email !== 'admin@gmail.com' && (
                            <button
                              onClick={() =>
                                setSiteData((prev) => ({
                                  ...prev,
                                  approvedMembers: prev.approvedMembers.filter((m) => m !== email)
                                }))
                              }
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: 푸시 알림 발송 시뮬레이션 */}
              {adminTab === 'push' && (
                <form onSubmit={handleSendPush} className="space-y-4">
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 space-y-1">
                    <p className="font-extrabold">iOS 사파리 & 안드로이드 웹앱 푸시 알림</p>
                    <p className="text-[11px] leading-relaxed">
                      홈 화면에 추가된 웹앱으로 발송될 푸시 알림을 미리 테스트할 수 있습니다.
                    </p>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">알림 제목</label>
                    <input
                      type="text"
                      value={pushDraft.title}
                      onChange={(e) => setPushDraft({ ...pushDraft, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">알림 내용</label>
                    <textarea
                      rows={3}
                      value={pushDraft.body}
                      onChange={(e) => setPushDraft({ ...pushDraft, body: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">클릭 시 이동 메뉴</label>
                    <select
                      value={pushDraft.targetTab}
                      onChange={(e) => setPushDraft({ ...pushDraft, targetTab: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold"
                    >
                      <option value="members">팀원페이지 (설문·커뮤니티)</option>
                      <option value="about">소개</option>
                      <option value="achievements">입상</option>
                      <option value="gallery">사진</option>
                      <option value="sponsors">스폰서</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-white font-extrabold shadow cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    푸시 알림 테스트 발송
                  </button>
                </form>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* 갤러리 사진 확대 라이트박스 모달 */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative bg-slate-900">
              <img
                src={selectedPhoto.image}
                alt={selectedPhoto.caption}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-blue-600">#{selectedPhoto.category}</span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedPhoto.caption}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{selectedPhoto.date}</p>
              </div>
              <a
                href={siteData.gallery.driveFolderUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <span>원본 드라이브</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 직접 클릭 이미지 교체 모달 */}
      {imageEditorModal && (
        <div
          onClick={() => setImageEditorModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">{imageEditorModal.title}</h3>
              <button
                onClick={() => setImageEditorModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ImageAssetField
              value={imageEditorModal.value}
              maxDimension={imageEditorModal.maxDimension || 1200}
              onChange={(val) =>
                setImageEditorModal((prev) => (prev ? { ...prev, value: val } : null))
              }
              onClear={
                imageEditorModal.allowClear
                  ? () => {
                      imageEditorModal.onClear?.();
                      setImageEditorModal(null);
                    }
                  : undefined
              }
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setImageEditorModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  if (imageEditorModal.value) {
                    imageEditorModal.onSave?.(imageEditorModal.value);
                  }
                  setImageEditorModal(null);
                }}
                className="px-4 py-2 rounded-xl text-white font-bold shadow cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                적용하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS 홈 화면 추가 및 푸시 안내 모달 */}
      {showPwaGuide && (
        <div
          onClick={() => setShowPwaGuide(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <span>홈 화면 추가 & 푸시 알림 안내</span>
              </h3>
              <button
                onClick={() => setShowPwaGuide(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong>1. iOS 사파리:</strong> 하단 <strong>공유(↑)</strong> 버튼 →{' '}
                <strong>홈 화면에 추가</strong>를 누른 뒤 생성된 아이콘으로 앱을 열면 푸시 알림 권한을 켤 수 있습니다.
              </p>
              <p>
                <strong>2. 안드로이드 크롬:</strong> 우측 상단 메뉴(⋮) → <strong>홈 화면에 추가 / 앱 설치</strong> 후 알림을 허용해 주세요.
              </p>
            </div>
            <button
              onClick={() => setShowPwaGuide(false)}
              className="w-full py-2.5 rounded-xl text-white font-bold text-sm cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              확인했습니다
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
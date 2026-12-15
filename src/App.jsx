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
  Send,
  Settings,
  MousePointerClick,
  Eye,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Link2,
  ArrowUp,
  ArrowDown,
  EyeOff,
  UserCheck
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
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

const DEFAULT_ADMIN_EMAIL = 'eunbeom11520@gmail.com';
const MEMBER_DEMO_EMAIL = 'member@team.com';
const STORAGE_SAVE_KEY_NAME = 'team_velo_save_key_v1';
const DEFAULT_ROLE_TITLES = {
  leader: '팀장',
  executive: '임원',
  member: '팀원',
  photo: '포토'
};
const PHOTOS_PER_PAGE = 20;
const APP_VERSION = 'v1.4.0';
const DEFAULT_TEAM_LEADER = '이현호';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/team._.kotmilyy/';

// 첨부된 네이비(#13193b) + 골드 곡선 M(#e2ad17) 로고 컴포넌트
function KotmilyBrandMark({ className = 'w-10 h-10 rounded-xl' }) {
  return (
    <span
      className={`${className} inline-flex items-center justify-center bg-[#13193b] border border-[#13193b] shadow-xs overflow-hidden shrink-0`}
      aria-label="team kotmily logo"
    >
      <svg viewBox="0 0 100 100" className="w-[82%] h-[82%]" role="img" aria-hidden="true">
        <path
          d="M16 74 C15 52, 20 24, 28 24 C34 24, 44 41, 50 41 C56 41, 66 24, 72 24 C80 24, 85 52, 84 74 C82 77, 79 75, 78 68 C76 54, 72 45, 67 45 C61 45, 56 56, 50 56 C44 56, 39 45, 33 45 C28 45, 24 54, 22 68 C21 75, 18 77, 16 74 Z"
          fill="#e2ad17"
        />
      </svg>
    </span>
  );
}

const SECTION_LABELS = {
  hero: '메인 히어로 배너',
  stats: '팀 핵심 지표(3칸)',
  intro: '팀 소개 본문 + 사진',
  highlights: '최근 입상 & 갤러리 요약',
  customImages: '추가 이미지 영역'
};

const generateRandomRecoveryKey = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pickBlock = (len) => {
    let out = '';
    for (let i = 0; i < len; i += 1) {
      const idx = Math.floor(Math.random() * chars.length);
      out += chars[idx];
    }
    return out;
  };
  return `KOTMILY-${pickBlock(4)}-${pickBlock(4)}`;
};

const INITIAL_TEAM_DATA = {
  teamName: 'team kotmily',
  subName: '로드 사이클링 & 투어 클럽',
  logoText: 'TK',
  logoImage: '',
  heroTitle: '바람을 가르는 완벽한 펠로톤',
  heroSubtitle:
    '서울·한강을 거점으로 매주 정기 라이딩과 국내 주요 그란폰도·동호인 대회에 도전하는 사이클링 팀입니다.',
  heroPrimaryBtnText: '팀 입단 신청하기',
  heroSecondaryBtnText: '라이딩 갤러리 보기',
  heroImage:
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1600&q=80',
  aboutImage:
    'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80',
  stat1Label: '창단 연도',
  foundedYear: '2021년 창단',
  stat2Label: '주요 활동 거점',
  baseRegion: '서울 한강 / 남산·북악',
  stat3Label: '정기 라이딩',
  regularRide: '매주 토요일 07:00',
  introBadge: 'ABOUT OUR TEAM',
  introTitle: '우리가 함께 달리는 이유',
  introText:
    'team kotmily은 기록 경쟁을 넘어 안전한 팩 라이딩 문화와 서로를 끌어주는 팀워크를 최우선으로 합니다. 초급 로드 입문자부터 대회 포디움을 노리는 상급자까지 레벨별 그룹 라이딩을 체계적으로 운영하고 있습니다.',
  primaryColor: '#2563eb',
  accentColor: '#f59e0b',
  heroAlign: 'center',
  aboutSectionOrder: ['hero', 'stats', 'intro', 'highlights', 'customImages'],
  hiddenElements: [],
  customImages: [
    {
      id: 'cimg-1',
      title: '팀 공식 져지 & 에어로 세팅',
      caption: '시즌 준비 완료',
      image:
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
      width: 280
    }
  ],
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
      title: '2025.05.10 남산-북악 새벽 정기 라이딩',
      caption: '새벽 남산-북악 업힐 정기 훈련 팩',
      date: '2025.05.10',
      driveUrl: 'https://drive.google.com',
      image:
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'ph-2',
      category: '대회스냅',
      title: '2025 설악 그란폰도 대회 스냅 앨범',
      caption: '설악 그란폰도 구룡령 정상 통과 스냅',
      date: '2025.05.18',
      driveUrl: 'https://drive.google.com',
      image:
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'ph-3',
      category: '투어',
      title: '제주 환상자전거길 1박 2일 투어 앨범',
      caption: '제주도 환상자전거길 1박 2일 팀 투어',
      date: '2025.04.22',
      driveUrl: 'https://drive.google.com',
      image:
        'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=800&q=80'
    }
  ],
  sponsors: [
    {
      id: 'sp-1',
      name: 'AERO LAB CYCLING',
      tier: '메인 타이틀 스폰서',
      logoImage: '',
      description: '팀 공식 커스텀 에어로 져지 및 빕숏 제작 후원, 팀원 상시 할인 지원.',
      url: 'https://example.com'
    },
    {
      id: 'sp-2',
      name: 'VELO CARE WORKSHOP',
      tier: '공식 미캐닉 파트너',
      logoImage: '',
      description: '프리미엄 로드바이크 정비샵. 대회 전 구동계 점검 및 할인 혜택 제공.',
      url: 'https://example.com'
    },
    {
      id: 'sp-3',
      name: 'HYDRO BOOST NUTRITION',
      tier: '뉴트리션 서포트',
      logoImage: '',
      description: '정기 라이딩 및 대회 출전 시 에너지젤, 전해질 보충제 패키지 정기 후원.',
      url: 'https://example.com'
    }
  ],
  weeklySurvey: {
    title: '토요 정기라이딩 (남산-북악-팔당) 참석 설문',
    deadline: '매주 목요일 22:00 마감',
    url: 'https://forms.google.com'
  },
  footerInfo: {
    version: APP_VERSION,
    leader: DEFAULT_TEAM_LEADER,
    instagramLabel: 'Instagram (@team._.kotmilyy)',
    instagramUrl: DEFAULT_INSTAGRAM_URL
  },
  startupPopup: {
    enabled: false,
    badge: 'APP NOTICE',
    title: '시즌 정기 라이딩 & 갤러리 오픈 안내',
    message: '이번 주 정기 라이딩 일정과 최신 라이딩 사진(페이지당 20장)을 확인해 보세요!',
    image: '',
    ctaText: '사진 갤러리 보기',
    ctaTab: 'gallery',
    oncePerSession: true
  }
};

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
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });

function EditableText({
  value,
  onSave,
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
          className={`w-full rounded-xl bg-white text-slate-900 px-3 py-2 text-sm font-medium border-2 border-sky-400 shadow-lg focus:outline-none ${inputClassName}`}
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
        className={`rounded-lg bg-white text-slate-900 px-2.5 py-1 border-2 border-sky-400 shadow-lg focus:outline-none max-w-full ${inputClassName}`}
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
      </span>
    </Tag>
  );
}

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
      // 이미지 외 파일 무시
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block font-bold text-slate-700 text-xs">{label}</label>}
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
            value?.startsWith('data:') ? '로컬 이미지 업로드됨 (URL 입력 가능)' : placeholder
          }
          className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 text-[11px] bg-white text-slate-900"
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

function EditableLink({
  href,
  label,
  onSave,
  onLabelSave,
  canEdit,
  className = '',
  style = {},
  title = '링크 열기',
  children
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState(href || '');
  const [draftLabel, setDraftLabel] = useState(label || '');

  useEffect(() => {
    setDraftUrl(href || '');
  }, [href]);

  useEffect(() => {
    setDraftLabel(label || '');
  }, [label]);

  const normalizeUrl = (raw) => {
    const trimmed = (raw || '').trim();
    if (!trimmed) return href || 'https://example.com';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const commit = () => {
    setIsEditing(false);
    const nextUrl = normalizeUrl(draftUrl);
    setDraftUrl(nextUrl);
    if (nextUrl !== href && onSave) {
      onSave(nextUrl);
    }
    if (onLabelSave && typeof draftLabel === 'string') {
      const trimmedLabel = draftLabel.trim();
      if (trimmedLabel && trimmedLabel !== (label || '')) {
        onLabelSave(trimmedLabel);
      }
    }
  };

  if (!canEdit) {
    return (
      <a href={href} target="_blank" rel="noreferrer" title={title} style={style} className={className}>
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
        className="inline-flex flex-col sm:flex-row sm:items-center gap-1.5 bg-white text-slate-900 p-2.5 rounded-xl border-2 border-sky-400 shadow-xl z-30 max-w-full"
      >
        <div className="flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          {onLabelSave && (
            <input
              type="text"
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commit();
                } else if (e.key === 'Escape') {
                  setDraftUrl(href || '');
                  setDraftLabel(label || '');
                  setIsEditing(false);
                }
              }}
              placeholder="링크 텍스트"
              className="w-32 sm:w-40 text-xs font-bold text-slate-900 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 focus:outline-none"
            />
          )}
          <input
            type="url"
            autoFocus={!onLabelSave}
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              } else if (e.key === 'Escape') {
                setDraftUrl(href || '');
                setDraftLabel(label || '');
                setIsEditing(false);
              }
            }}
            placeholder="https://..."
            className="w-40 sm:w-52 text-xs font-medium text-slate-900 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              commit();
            }}
            className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold cursor-pointer shrink-0"
          >
            저장
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setDraftUrl(href || '');
              setDraftLabel(label || '');
              setIsEditing(false);
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer shrink-0"
          >
            취소
          </button>
        </div>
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
      title={`클릭하여 텍스트 및 링크 수정 (현재: ${href})`}
      style={style}
      className={`${className} group/elink relative ring-2 ring-dashed ring-sky-400 hover:ring-solid cursor-pointer`}
    >
      {children}
      <span className="pointer-events-none opacity-0 group-hover/elink:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow whitespace-nowrap flex items-center gap-1">
        <Link2 className="w-2.5 h-2.5 text-sky-400" />
        <span>{onLabelSave ? '텍스트·링크 수정' : '링크 수정'}</span>
      </span>
    </button>
  );
}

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
  const [galleryPage, setGalleryPage] = useState(1);
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  const [firebaseAuthState, setFirebaseAuthState] = useState({
    enabled: false,
    auth: null,
    db: null,
    provider: null
  });
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFirestoreReady, setIsFirestoreReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [saveProgress, setSaveProgress] = useState(0);
  const [saveErrorDetail, setSaveErrorDetail] = useState('');
  const [recoveryKey, setRecoveryKey] = useState('');
  const [recoveryKeyDraft, setRecoveryKeyDraft] = useState('');
  const [showRecoveryKeyModal, setShowRecoveryKeyModal] = useState(false);
  const [saveRequestSeq, setSaveRequestSeq] = useState(0);
  const isDirtyRef = React.useRef(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [adminEmails, setAdminEmails] = useState([DEFAULT_ADMIN_EMAIL]);
  const [approvedMembers, setApprovedMembers] = useState([
    DEFAULT_ADMIN_EMAIL,
    MEMBER_DEMO_EMAIL
  ]);
  const [memberNicknames, setMemberNicknames] = useState({
    [DEFAULT_ADMIN_EMAIL]: DEFAULT_TEAM_LEADER,
    [MEMBER_DEMO_EMAIL]: '라이더 멤버'
  });
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [roleTitles, setRoleTitles] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_role_titles_v1');
      if (!saved) return DEFAULT_ROLE_TITLES;
      return { ...DEFAULT_ROLE_TITLES, ...JSON.parse(saved) };
    } catch {
      return DEFAULT_ROLE_TITLES;
    }
  });
  const [memberTitleMap, setMemberTitleMap] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_member_title_map_v1');
      if (!saved) return { [DEFAULT_ADMIN_EMAIL]: 'leader' };
      return { [DEFAULT_ADMIN_EMAIL]: 'leader', ...JSON.parse(saved) };
    } catch {
      return { [DEFAULT_ADMIN_EMAIL]: 'leader' };
    }
  });
  const [roleTitleDraft, setRoleTitleDraft] = useState(DEFAULT_ROLE_TITLES);

  // 상세 편집 콘솔 상태 ('design' | 'content' | 'sections' | 'members')
  const [isVisualEditorOpen, setIsVisualEditorOpen] = useState(true);
  const [inlineEditEnabled, setInlineEditEnabled] = useState(true);
  const [editorTab, setEditorTab] = useState('design');
  const [imageEditorModal, setImageEditorModal] = useState(null);
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [pushBanner, setPushBanner] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // 새 요소 추가 입력 상태
  const [newCustomImgTitle, setNewCustomImgTitle] = useState('');
  const [newCustomImgCaption, setNewCustomImgCaption] = useState('');
  const [newCustomImgUrl, setNewCustomImgUrl] = useState('');
  const [newCustomImgWidth, setNewCustomImgWidth] = useState(280);
  const [newSponsorName, setNewSponsorName] = useState('');
  const [newSponsorTier, setNewSponsorTier] = useState('공식 파트너');
  const [newSponsorDesc, setNewSponsorDesc] = useState('');
  const [newSponsorUrl, setNewSponsorUrl] = useState('https://example.com');
  const [newSponsorLogo, setNewSponsorLogo] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberNickname, setNewMemberNickname] = useState('');

  const [accessRequests, setAccessRequests] = useState([]);
  const [requestNote, setRequestNote] = useState('');
  const [requestSentMessage, setRequestSentMessage] = useState('');

  const [memberPosts, setMemberPosts] = useState([
    {
      id: 'post-1',
      author: '팀장 은범',
      authorEmail: DEFAULT_ADMIN_EMAIL,
      title: '이번 주 토요일 정기 라이딩 집결 공지',
      content: '오전 7시 한강 반포지구 집결, 평속 28~30km/h 그룹으로 진행합니다.',
      date: '오늘'
    }
  ]);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const [teamData, setTeamData] = useState(() => {
    try {
      const saved = localStorage.getItem('team_velo_full_data_v1');
      if (!saved) return INITIAL_TEAM_DATA;
      const parsed = JSON.parse(saved);
      return {
        ...INITIAL_TEAM_DATA,
        ...parsed,
        aboutSectionOrder: Array.isArray(parsed.aboutSectionOrder)
          ? parsed.aboutSectionOrder
          : INITIAL_TEAM_DATA.aboutSectionOrder,
        hiddenElements: Array.isArray(parsed.hiddenElements) ? parsed.hiddenElements : [],
        customImages: Array.isArray(parsed.customImages)
          ? parsed.customImages
          : INITIAL_TEAM_DATA.customImages,
        weeklySurvey: {
          ...INITIAL_TEAM_DATA.weeklySurvey,
          ...(parsed.weeklySurvey || {})
        },
        footerInfo: {
          ...INITIAL_TEAM_DATA.footerInfo,
          ...(parsed.footerInfo || {})
        }
      };
    } catch {
      return INITIAL_TEAM_DATA;
    }
  });

  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchRank, setNewAchRank] = useState('');
  const [newAchRider, setNewAchRider] = useState('');
  const [newAchImage, setNewAchImage] = useState('');
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState('정기라이딩');
  const [newPhotoDriveUrl, setNewPhotoDriveUrl] = useState('');
  const [newPhotoImage, setNewPhotoImage] = useState('');

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [showStartupPopupModal, setShowStartupPopupModal] = useState(false);
  const [showStartupPopupConfigModal, setShowStartupPopupConfigModal] = useState(false);
  const [startupPopupDraft, setStartupPopupDraft] = useState(INITIAL_TEAM_DATA.startupPopup);

  useEffect(() => {
    const nextTitle = (teamData.teamName || '').trim() || 'team kotmily';
    if (typeof document !== 'undefined') {
      document.title = nextTitle;
    }
  }, [teamData.teamName]);

  const isAdmin = currentUser?.role === 'admin';
  const currentRoleKey = currentUser?.email
    ? memberTitleMap[currentUser.email.trim().toLowerCase()] ||
      (adminEmails.includes(currentUser.email.trim().toLowerCase()) ? 'leader' : 'member')
    : 'member';
  const isPhotoUploader = isAdmin || currentRoleKey === 'photo';
  const isApprovedMember =
    currentUser?.role === 'member' || currentUser?.role === 'admin' || currentRoleKey === 'photo';
  const canInlineEdit = isAdmin && inlineEditEnabled;
  const primaryColor = teamData.primaryColor || '#2563eb';
  const accentColor = teamData.accentColor || '#f59e0b';

  useEffect(() => {
    if (!isAdmin) {
      setRecoveryKey('');
      setRecoveryKeyDraft('');
      setShowRecoveryKeyModal(false);
      return;
    }

    setRecoveryKey((prev) => {
      if (prev) return prev;
      try {
        const stored = (localStorage.getItem(STORAGE_SAVE_KEY_NAME) || '').trim().toUpperCase();
        if (stored && stored !== 'KOTMILY-TEAM-KEY') return stored;
      } catch {
        // 스토리지 접근 실패 시 랜덤 키 생성
      }
      return generateRandomRecoveryKey();
    });
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && recoveryKey) {
      setRecoveryKeyDraft(recoveryKey);
    }
  }, [isAdmin, recoveryKey]);

  const getDisplayName = (email, fallbackName = '') => {
    const normalized = (email || '').trim().toLowerCase();
    if (memberNicknames[normalized]?.trim()) {
      return memberNicknames[normalized].trim();
    }
    if (fallbackName?.trim()) {
      return fallbackName.trim();
    }
    if (normalized) {
      return normalized.split('@')[0];
    }
    return '팀원';
  };

  const currentUserDisplayName = currentUser
    ? getDisplayName(currentUser.email, currentUser.nickname)
    : '';

  const getRoleTitleForEmail = (email, fallbackRole = '') => {
    const normalized = (email || '').trim().toLowerCase();
    const assignedKey = memberTitleMap[normalized];
    if (assignedKey === 'leader') return roleTitles.leader || DEFAULT_ROLE_TITLES.leader;
    if (assignedKey === 'executive') return roleTitles.executive || DEFAULT_ROLE_TITLES.executive;
    if (assignedKey === 'photo') return roleTitles.photo || DEFAULT_ROLE_TITLES.photo;
    if (assignedKey === 'member') return roleTitles.member || DEFAULT_ROLE_TITLES.member;
    if (fallbackRole === 'admin' || adminEmails.includes(normalized)) {
      return roleTitles.leader || DEFAULT_ROLE_TITLES.leader;
    }
    return roleTitles.member || DEFAULT_ROLE_TITLES.member;
  };

  useEffect(() => {
    setRoleTitleDraft({
      leader: roleTitles.leader || DEFAULT_ROLE_TITLES.leader,
      executive: roleTitles.executive || DEFAULT_ROLE_TITLES.executive,
      member: roleTitles.member || DEFAULT_ROLE_TITLES.member,
      photo: roleTitles.photo || DEFAULT_ROLE_TITLES.photo
    });
  }, [roleTitles]);

  useEffect(() => {
    if (currentUser?.email) {
      setNicknameDraft(getDisplayName(currentUser.email, currentUser.nickname));
    } else {
      setNicknameDraft('');
    }
  }, [currentUser, memberNicknames]);

  useEffect(() => {
    setStartupPopupDraft({
      ...INITIAL_TEAM_DATA.startupPopup,
      ...(teamData.startupPopup || {})
    });
  }, [teamData.startupPopup]);

  useEffect(() => {
    const popup = teamData.startupPopup;
    if (!popup?.enabled) return;
    try {
      if (popup.oncePerSession && sessionStorage.getItem('team_velo_startup_popup_seen_v1')) {
        return;
      }
      sessionStorage.setItem('team_velo_startup_popup_seen_v1', '1');
    } catch {
      // 세션 스토리지 접근 실패 시 표시 진행
    }
    setShowStartupPopupModal(true);
  }, [teamData.startupPopup?.enabled, teamData.startupPopup?.oncePerSession]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  };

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

  useEffect(() => {
    const config = getFirebaseEnvConfig();
    if (!config) return;

    try {
      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      const auth = getAuth(app);
      const db = getFirestore(app);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      setFirebaseAuthState({ enabled: true, auth, db, provider });
      const docRef = doc(db, 'team_velo_public', 'state_PUBLIC_MAIN');
      const unsubDoc = onSnapshot(
        docRef,
        (snap) => {
          if (snap.exists() && !isDirtyRef.current) {
            const data = snap.data();
            if (data.teamData) {
              setTeamData((prev) => ({ ...prev, ...data.teamData }));
            }
            if (Array.isArray(data.adminEmails) && data.adminEmails.length > 0) {
              setAdminEmails(Array.from(new Set([DEFAULT_ADMIN_EMAIL, ...data.adminEmails])));
            }
            if (Array.isArray(data.approvedMembers) && data.approvedMembers.length > 0) {
              setApprovedMembers(
                Array.from(new Set([DEFAULT_ADMIN_EMAIL, ...data.approvedMembers]))
              );
            }
            if (data.memberNicknames && typeof data.memberNicknames === 'object') {
              setMemberNicknames((prev) => ({ ...prev, ...data.memberNicknames }));
            }
            if (data.roleTitles && typeof data.roleTitles === 'object') {
              setRoleTitles((prev) => ({ ...prev, ...data.roleTitles }));
            }
            if (data.memberTitleMap && typeof data.memberTitleMap === 'object') {
              setMemberTitleMap((prev) => ({ ...prev, ...data.memberTitleMap }));
            }
            if (Array.isArray(data.accessRequests)) {
              setAccessRequests(data.accessRequests);
            }
            if (Array.isArray(data.memberPosts)) {
              setMemberPosts(data.memberPosts);
            }
          }
          setIsFirestoreReady(true);
          setSaveErrorDetail('');
        },
        (err) => {
          setIsFirestoreReady(true);
          setSaveStatus('error');
          setSaveErrorDetail(err?.message || '실시간 저장소 연결을 확인해 주세요.');
        }
      );

      const unsubAuth = onAuthStateChanged(auth, (user) => {
        if (!user?.email) {
          setCurrentUser((prev) => (prev?.provider === 'google' ? null : prev));
          return;
        }
        const normalized = user.email.trim().toLowerCase();
        const googleName = (user.displayName || '').trim();
        if (googleName) {
          setMemberNicknames((prev) => ({
            ...prev,
            [normalized]: prev[normalized] || googleName
          }));
        }
        if (adminEmails.includes(normalized)) {
          setCurrentUser({
            email: normalized,
            nickname: googleName,
            role: 'admin',
            provider: 'google'
          });
        } else if (approvedMembers.includes(normalized)) {
          setCurrentUser({
            email: normalized,
            nickname: googleName,
            role: 'member',
            provider: 'google'
          });
        } else {
          setCurrentUser({
            email: normalized,
            nickname: googleName,
            role: 'guest',
            provider: 'google'
          });
        }
      });

      return () => {
        unsubDoc();
        unsubAuth();
      };
    } catch {
      // 초기화 오류 시 로컬 상태 유지
    }
  }, []);

  // 자동 저장을 제거하고, 명시적 저장 요청(saveRequestSeq)이 있을 때만 로컬 및 클라우드에 저장합니다.
  useEffect(() => {
    if (saveRequestSeq === 0) return;

    let cancelled = false;
    const runExplicitSave = async () => {
      let localOk = true;
      let localErrMsg = '';
      setSaveStatus('saving');
      setSaveProgress(15);
      setSaveErrorDetail('');

      try {
        if (isAdmin && recoveryKey) {
          localStorage.setItem(STORAGE_SAVE_KEY_NAME, recoveryKey);
        }
        localStorage.setItem('team_velo_full_data_v1', JSON.stringify(teamData));
        localStorage.setItem('team_velo_role_titles_v1', JSON.stringify(roleTitles));
        localStorage.setItem('team_velo_member_title_map_v1', JSON.stringify(memberTitleMap));
        setSaveProgress(40);
      } catch (err) {
        localOk = false;
        localErrMsg =
          err?.name === 'QuotaExceededError'
            ? '브라우저 저장 공간(용량)이 가득 찼습니다. 큰 이미지 용량을 줄여주세요.'
            : err?.message || '로컬 저장에 실패했습니다.';
      }

      if (!firebaseAuthState.enabled || !firebaseAuthState.db) {
        if (cancelled) return;
        if (!localOk) {
          setSaveStatus('error');
          setSaveProgress(0);
          setSaveErrorDetail(localErrMsg);
          showToast(`저장 오류: ${localErrMsg}`);
        } else {
          isDirtyRef.current = false;
          setSaveProgress(100);
          setSaveStatus('saved');
          setSaveErrorDetail('');
          showToast('브라우저에 저장되었습니다. (100%)');
        }
        return;
      }

      if (!isFirestoreReady) {
        if (cancelled) return;
        setSaveStatus('error');
        setSaveProgress(40);
        setSaveErrorDetail('저장소 연결이 아직 준비되지 않았습니다. 잠시 후 다시 시도해 주세요.');
        showToast('저장소가 아직 준비되지 않았습니다.');
        return;
      }

      if (!isApprovedMember) {
        if (cancelled) return;
        if (!localOk) {
          setSaveStatus('error');
          setSaveProgress(0);
          setSaveErrorDetail(localErrMsg);
          showToast(`저장 오류: ${localErrMsg}`);
        } else {
          setSaveStatus('error');
          setSaveProgress(40);
          setSaveErrorDetail('승인된 팀원 또는 관리자 계정으로 로그인해야 클라우드 저장이 가능합니다.');
          showToast('승인된 계정으로 로그인 후 저장해 주세요.');
        }
        return;
      }

      setSaveProgress(70);

      const stallTimer = setTimeout(() => {
        if (cancelled) return;
        setSaveStatus('error');
        setSaveProgress(85);
        setSaveErrorDetail(
          '클라우드 응답이 지연되고 있습니다(70% 구간 타임아웃). Firebase 연결과 규칙을 확인해 주세요.'
        );
      }, 6000);

      try {
        const safeKey = (isAdmin ? recoveryKey : '')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, '_');
        const payload = {
          recoveryKey: safeKey || 'PUBLIC_MAIN',
          updatedAt: new Date().toISOString(),
          teamData,
          adminEmails,
          approvedMembers,
          memberNicknames,
          roleTitles,
          memberTitleMap,
          accessRequests,
          memberPosts
        };
        const publicDocRef = doc(firebaseAuthState.db, 'team_velo_public', 'state_PUBLIC_MAIN');
        await setDoc(publicDocRef, payload, { merge: true });
        if (safeKey) {
          const backupDocRef = doc(firebaseAuthState.db, 'team_velo_public', `state_${safeKey}`);
          await setDoc(backupDocRef, payload, { merge: true });
        }
        clearTimeout(stallTimer);
        if (cancelled) return;
        isDirtyRef.current = false;
        setSaveProgress(100);
        setSaveStatus(localOk ? 'saved' : 'error');
        setSaveErrorDetail(localOk ? '' : localErrMsg);
        showToast(
          localOk
            ? '저장 완료되었습니다. (100%)'
            : '클라우드는 저장되었으나 로컬 저장 공간이 부족합니다.'
        );
      } catch (err) {
        clearTimeout(stallTimer);
        if (cancelled) return;
        const msg =
          err?.code === 'resource-exhausted'
            ? 'Firebase 무료 일일 사용량 한도(Quota exceeded)를 초과했습니다.'
            : err?.code === 'permission-denied'
            ? 'Firestore 쓰기 권한이 없습니다. Firebase 규칙 또는 로그인 계정을 확인해 주세요.'
            : err?.message || '클라우드 저장 중 오류가 발생했습니다.';
        setSaveStatus('error');
        setSaveProgress(40);
        setSaveErrorDetail(msg);
        showToast(`저장 오류: ${msg}`);
      }
    };

    runExplicitSave();
    return () => {
      cancelled = true;
    };
  }, [saveRequestSeq]);

  const markEdited = () => {
    isDirtyRef.current = true;
  };

  const handleApplyRecoveryKey = async (e) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;
    const cleaned = (recoveryKeyDraft || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (!cleaned) {
      setSaveErrorDetail('복구 키는 영문, 숫자, 하이픈(-), 밑줄(_) 조합으로 입력해 주세요.');
      setSaveStatus('error');
      return;
    }

    setRecoveryKey(cleaned);
    setRecoveryKeyDraft(cleaned);
    try {
      localStorage.setItem(STORAGE_SAVE_KEY_NAME, cleaned);
    } catch {
      // 스토리지 오류 무시
    }

    if (firebaseAuthState.enabled && firebaseAuthState.db) {
      try {
        const backupRef = doc(firebaseAuthState.db, 'team_velo_public', `state_${cleaned}`);
        const snap = await getDoc(backupRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.teamData) {
            setTeamData((prev) => ({ ...prev, ...data.teamData }));
          }
          if (Array.isArray(data.adminEmails) && data.adminEmails.length > 0) {
            setAdminEmails(Array.from(new Set([DEFAULT_ADMIN_EMAIL, ...data.adminEmails])));
          }
          if (Array.isArray(data.approvedMembers) && data.approvedMembers.length > 0) {
            setApprovedMembers(
              Array.from(new Set([DEFAULT_ADMIN_EMAIL, ...data.approvedMembers]))
            );
          }
          if (data.memberNicknames && typeof data.memberNicknames === 'object') {
            setMemberNicknames((prev) => ({ ...prev, ...data.memberNicknames }));
          }
          if (data.roleTitles && typeof data.roleTitles === 'object') {
            setRoleTitles((prev) => ({ ...prev, ...data.roleTitles }));
          }
          if (data.memberTitleMap && typeof data.memberTitleMap === 'object') {
            setMemberTitleMap((prev) => ({ ...prev, ...data.memberTitleMap }));
          }
          if (Array.isArray(data.accessRequests)) {
            setAccessRequests(data.accessRequests);
          }
          if (Array.isArray(data.memberPosts)) {
            setMemberPosts(data.memberPosts);
          }
          isDirtyRef.current = false;
          setShowRecoveryKeyModal(false);
          setSaveErrorDetail('');
          showToast(`복구 키 [${cleaned}]의 백업 데이터를 불러왔습니다. [저장]을 누르면 공용 화면에도 반영됩니다.`);
          return;
        }
      } catch (err) {
        setSaveErrorDetail(err?.message || '복구 키 백업 문서를 불러오지 못했습니다.');
        setSaveStatus('error');
        return;
      }
    }

    setShowRecoveryKeyModal(false);
    setSaveErrorDetail('');
    showToast(`새 복구 키 [${cleaned}]가 설정되었습니다. [저장] 버튼을 누르면 이 키로 백업됩니다.`);
  };

  const handleRegenerateRecoveryKey = () => {
    if (!isAdmin) return;
    const nextRandomKey = generateRandomRecoveryKey();
    setRecoveryKey(nextRandomKey);
    setRecoveryKeyDraft(nextRandomKey);
    showToast(`새 랜덤 복구 키 [${nextRandomKey}]가 생성되었습니다.`);
  };

  const handleManualSave = () => {
    markEdited();
    setSaveRequestSeq((n) => n + 1);
  };

  useEffect(() => {
    if (!currentUser?.email) return;
    const normalized = currentUser.email.trim().toLowerCase();
    if (adminEmails.includes(normalized) && currentUser.role !== 'admin') {
      setCurrentUser((prev) => (prev ? { ...prev, role: 'admin' } : prev));
    } else if (approvedMembers.includes(normalized) && currentUser.role === 'guest') {
      setCurrentUser((prev) => (prev ? { ...prev, role: 'member' } : prev));
    }
  }, [adminEmails, approvedMembers, currentUser]);

  const updateField = (field, value) => {
    markEdited();
    setTeamData((prev) => ({ ...prev, [field]: value }));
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

  const isHidden = (elId) => teamData.hiddenElements.includes(elId);

  const toggleHiddenElement = (elId) => {
    markEdited();
    setTeamData((prev) => {
      const exists = prev.hiddenElements.includes(elId);
      return {
        ...prev,
        hiddenElements: exists
          ? prev.hiddenElements.filter((item) => item !== elId)
          : [...prev.hiddenElements, elId]
      };
    });
  };

  const moveSection = (index, direction) => {
    markEdited();
    setTeamData((prev) => {
      const nextOrder = [...prev.aboutSectionOrder];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= nextOrder.length) return prev;
      [nextOrder[index], nextOrder[targetIndex]] = [nextOrder[targetIndex], nextOrder[index]];
      return { ...prev, aboutSectionOrder: nextOrder };
    });
  };

  const handleResetAllData = () => {
    markEdited();
    setTeamData(INITIAL_TEAM_DATA);
    try {
      localStorage.removeItem('team_velo_full_data_v1');
    } catch {
      // 삭제 실패 무시
    }
    showToast('초기 기본 데이터로 복원되었습니다.');
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinForm.name.trim() || !joinForm.email.trim()) return;
    const normalizedEmail = joinForm.email.trim().toLowerCase();
    const applicantName = joinForm.name.trim();
    const applicantPhone = joinForm.phone.trim();
    markEdited();
    setMemberNicknames((prev) => ({
      ...prev,
      [normalizedEmail]: prev[normalizedEmail] || applicantName
    }));
    setAccessRequests((prev) => [
      {
        id: `req-${Date.now()}`,
        email: normalizedEmail,
        nickname: applicantName,
        phone: applicantPhone,
        note: `${applicantName}${applicantPhone ? ` (${applicantPhone})` : ''} (${
          joinForm.experience.trim() || '입단 신청'
        }) - ${joinForm.bio.trim() || '팀 입단을 신청합니다.'}`,
        status: 'pending',
        requestedAt: new Date().toLocaleString('ko-KR')
      },
      ...prev
    ]);
    setJoinSubmitted(true);
    setJoinForm({ name: '', phone: '', email: '', experience: '', bio: '' });
  };

  const handleSendAccessRequest = (e) => {
    e.preventDefault();
    if (!currentUser?.email) return;
    const normalizedEmail = currentUser.email.trim().toLowerCase();
    const nextNick = nicknameDraft.trim() || currentUserDisplayName;
    markEdited();
    if (nextNick) {
      setMemberNicknames((prev) => ({ ...prev, [normalizedEmail]: nextNick }));
    }

    setAccessRequests((prev) => {
      const existingIndex = prev.findIndex((req) => req.email === normalizedEmail);
      const newReq = {
        id: existingIndex >= 0 ? prev[existingIndex].id : `req-${Date.now()}`,
        email: normalizedEmail,
        nickname: nextNick,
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

  const handleApproveRequest = (reqItem) => {
    if (!isAdmin || !reqItem?.email) return;
    const normalized = reqItem.email.trim().toLowerCase();
    markEdited();
    setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    if (reqItem.nickname?.trim()) {
      setMemberNicknames((prev) => ({
        ...prev,
        [normalized]: prev[normalized] || reqItem.nickname.trim()
      }));
    }
    setAccessRequests((prev) =>
      prev.map((r) => (r.id === reqItem.id ? { ...r, status: 'approved' } : r))
    );
    showToast(`${getDisplayName(normalized, reqItem.nickname)} 님의 팀원 접근이 승인되었습니다.`);
  };

  const handleAddMemberDirectly = (e) => {
    e.preventDefault();
    if (!isAdmin || !newMemberEmail.trim()) return;
    const normalized = newMemberEmail.trim().toLowerCase();
    markEdited();
    setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    if (newMemberNickname.trim()) {
      setMemberNicknames((prev) => ({ ...prev, [normalized]: newMemberNickname.trim() }));
    }
    setNewMemberEmail('');
    setNewMemberNickname('');
    showToast(`${getDisplayName(normalized)} 님이 승인 팀원에 추가되었습니다.`);
  };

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
      const googleName = (result?.user?.displayName || '').trim();

      if (!signedEmail) {
        setLoginError('구글 계정 이메일 정보를 가져오지 못했습니다.');
        return;
      }

      if (googleName) {
        setMemberNicknames((prev) => ({
          ...prev,
          [signedEmail]: prev[signedEmail] || googleName
        }));
      }

      if (adminEmails.includes(signedEmail)) {
        setCurrentUser({
          email: signedEmail,
          nickname: googleName,
          role: 'admin',
          provider: 'google'
        });
        setShowLoginModal(false);
      } else if (approvedMembers.includes(signedEmail)) {
        setCurrentUser({
          email: signedEmail,
          nickname: googleName,
          role: 'member',
          provider: 'google'
        });
        setShowLoginModal(false);
      } else {
        setCurrentUser({
          email: signedEmail,
          nickname: googleName,
          role: 'guest',
          provider: 'google'
        });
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

  const handleLogout = async () => {
    if (firebaseAuthState.enabled && firebaseAuthState.auth && currentUser?.provider === 'google') {
      try {
        await signOut(firebaseAuthState.auth);
      } catch {
        // 로그아웃 예외 무시
      }
    }
    setCurrentUser(null);
    setRequestSentMessage('');
  };

  const handleAddAchievement = (e) => {
    e.preventDefault();
    if (!isAdmin || !newAchTitle.trim() || !newAchRank.trim()) return;
    markEdited();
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
  };

  const handleDeleteAchievement = (achId) => {
    if (!isAdmin) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== achId)
    }));
  };

  const handleAddPhoto = (e) => {
    e.preventDefault();
    if (!isPhotoUploader || (!newPhotoTitle.trim() && !newPhotoCaption.trim())) return;
    const rawDrive = newPhotoDriveUrl.trim();
    const normalizedDriveUrl = rawDrive
      ? /^https?:\/\//i.test(rawDrive)
        ? rawDrive
        : `https://${rawDrive}`
      : 'https://drive.google.com';
    const finalTitle = newPhotoTitle.trim() || newPhotoCaption.trim();
    const finalCaption = newPhotoCaption.trim() || finalTitle;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      gallery: [
        {
          id: `ph-${Date.now()}`,
          category: newPhotoCategory,
          title: finalTitle,
          caption: finalCaption,
          date: new Date().toLocaleDateString('ko-KR'),
          driveUrl: normalizedDriveUrl,
          image:
            newPhotoImage ||
            'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80'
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
  };

  const handleDeletePhoto = (photoId) => {
    if (!isPhotoUploader) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((item) => item.id !== photoId)
    }));
    if (selectedPhoto?.id === photoId) {
      setSelectedPhoto(null);
    }
    showToast('갤러리 앨범이 삭제되었습니다.');
  };

  const handleAddCustomImage = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      customImages: [
        ...prev.customImages,
        {
          id: `cimg-${Date.now()}`,
          title: newCustomImgTitle.trim() || '새 팀 이미지',
          caption: newCustomImgCaption.trim() || '라이딩 스냅',
          image:
            newCustomImgUrl ||
            'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80',
          width: Number(newCustomImgWidth) || 280
        }
      ]
    }));
    setNewCustomImgTitle('');
    setNewCustomImgCaption('');
    setNewCustomImgUrl('');
    showToast('새 이미지가 소개 영역에 추가되었습니다.');
  };

  const handleAddSponsor = (e) => {
    e.preventDefault();
    if (!isAdmin || !newSponsorName.trim()) return;
    markEdited();
    setTeamData((prev) => ({
      ...prev,
      sponsors: [
        ...prev.sponsors,
        {
          id: `sp-${Date.now()}`,
          name: newSponsorName.trim(),
          tier: newSponsorTier.trim() || '공식 파트너',
          logoImage: newSponsorLogo || '',
          description: newSponsorDesc.trim() || '공식 후원 파트너사입니다.',
          url: newSponsorUrl.trim() || 'https://example.com'
        }
      ]
    }));
    setNewSponsorName('');
    setNewSponsorDesc('');
    setNewSponsorUrl('https://example.com');
    setNewSponsorLogo('');
    showToast('새 스폰서가 추가되었습니다.');
  };

  const handleSaveRoleTitles = (e) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;
    markEdited();
    const nextTitles = {
      leader: (roleTitleDraft.leader || '').trim() || DEFAULT_ROLE_TITLES.leader,
      executive: (roleTitleDraft.executive || '').trim() || DEFAULT_ROLE_TITLES.executive,
      member: (roleTitleDraft.member || '').trim() || DEFAULT_ROLE_TITLES.member,
      photo: (roleTitleDraft.photo || '').trim() || DEFAULT_ROLE_TITLES.photo
    };
    setRoleTitles(nextTitles);
    setShowRoleModal(false);
    showToast('호칭 설정이 저장되었습니다.');
  };

  const handleSaveStartupPopup = (e) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;
    const nextPopup = {
      ...INITIAL_TEAM_DATA.startupPopup,
      ...startupPopupDraft,
      title: (startupPopupDraft.title || '').trim() || INITIAL_TEAM_DATA.startupPopup.title,
      message: (startupPopupDraft.message || '').trim() || INITIAL_TEAM_DATA.startupPopup.message,
      ctaText: (startupPopupDraft.ctaText || '').trim() || INITIAL_TEAM_DATA.startupPopup.ctaText
    };
    updateField('startupPopup', nextPopup);
    setShowStartupPopupConfigModal(false);
    showToast('앱 시작 팝업 설정이 저장되었습니다.');
  };

  const handleChangeMemberRoleTitle = (email, nextKey) => {
    if (!isAdmin || !email) return;
    const normalized = email.trim().toLowerCase();
    markEdited();
    setMemberTitleMap((prev) => ({ ...prev, [normalized]: nextKey }));
    if (nextKey === 'leader' || nextKey === 'executive') {
      setAdminEmails((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
      setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    } else if (normalized !== DEFAULT_ADMIN_EMAIL) {
      setAdminEmails((prev) => prev.filter((item) => item !== normalized));
      setApprovedMembers((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    }
    showToast(
      `${getDisplayName(normalized)} 님의 호칭이 '${roleTitles[nextKey]}'(으)로 설정되었습니다.`
    );
  };

  const handleSaveMyNickname = (e) => {
    if (e) e.preventDefault();
    if (!currentUser?.email) return;
    const trimmed = nicknameDraft.trim();
    if (!trimmed) return;
    const normalized = currentUser.email.trim().toLowerCase();
    markEdited();
    setMemberNicknames((prev) => ({ ...prev, [normalized]: trimmed }));
    setShowNicknameModal(false);
    showToast(`닉네임이 '${trimmed}'(으)로 변경되었습니다.`);
  };

  const handleAddPost = (e) => {
    e.preventDefault();
    if (!isApprovedMember) return;
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    markEdited();
    setMemberPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        author: currentUserDisplayName,
        authorEmail: currentUser.email,
        title: newPostTitle.trim(),
        content: newPostContent.trim(),
        date: '방금 전'
      },
      ...prev
    ]);
    setNewPostTitle('');
    setNewPostContent('');
  };

  const totalGalleryPages = Math.max(1, Math.ceil(teamData.gallery.length / PHOTOS_PER_PAGE));
  const safeGalleryPage = Math.min(Math.max(1, galleryPage), totalGalleryPages);
  const paginatedGalleryPhotos = teamData.gallery.slice(
    (safeGalleryPage - 1) * PHOTOS_PER_PAGE,
    safeGalleryPage * PHOTOS_PER_PAGE
  );

  const renderAboutSection = (sectionKey) => {
    if (isHidden(`section-${sectionKey}`)) return null;
    const isCenter = teamData.heroAlign === 'center';

    switch (sectionKey) {
      case 'hero':
        return (
          <section
            key="hero"
            className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[340px] md:min-h-[410px] flex items-center shadow-lg"
          >
            <img
              src={teamData.heroImage}
              alt="팀 메인 배너"
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />
            {canInlineEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openImageEditor({
                    title: '메인 배너 배경 사진 교체',
                    value: teamData.heroImage,
                    maxDimension: 1400,
                    allowClear: true,
                    onSave: (val) => {
                      updateField('heroImage', val);
                      showToast('메인 배너 사진이 교체되었습니다.');
                    },
                    onClear: () => updateField('heroImage', INITIAL_TEAM_DATA.heroImage)
                  });
                }}
                className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                <span>배경 사진 변경</span>
              </button>
            )}
            <div
              className={`relative z-10 w-full p-8 md:p-12 flex flex-col ${
                isCenter ? 'items-center text-center' : 'items-start text-left max-w-2xl'
              } space-y-4`}
            >
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <EditableText
                  value={teamData.subName}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('subName', val)}
                />
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight max-w-3xl">
                <EditableText
                  value={teamData.heroTitle}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('heroTitle', val)}
                />
              </h1>
              <div className="text-slate-200 text-sm md:text-base leading-relaxed max-w-2xl">
                <EditableText
                  as="p"
                  multiline
                  value={teamData.heroSubtitle}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('heroSubtitle', val)}
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('join')}
                  className="px-5 py-3 rounded-xl text-white font-bold text-sm cursor-pointer shadow"
                  style={{ backgroundColor: primaryColor }}
                >
                  <EditableText
                    value={teamData.heroPrimaryBtnText}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('heroPrimaryBtnText', val)}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('gallery')}
                  className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 cursor-pointer"
                >
                  <EditableText
                    value={teamData.heroSecondaryBtnText}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('heroSecondaryBtnText', val)}
                  />
                </button>
              </div>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key="stats" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5 shadow-xs">
              <Calendar className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
              <div>
                <p className="text-xs text-slate-400 font-semibold">
                  <EditableText
                    value={teamData.stat1Label}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('stat1Label', val)}
                  />
                </p>
                <p className="font-extrabold text-slate-900">
                  <EditableText
                    value={teamData.foundedYear}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('foundedYear', val)}
                  />
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5 shadow-xs">
              <MapPin className="w-6 h-6 shrink-0" style={{ color: accentColor }} />
              <div>
                <p className="text-xs text-slate-400 font-semibold">
                  <EditableText
                    value={teamData.stat2Label}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('stat2Label', val)}
                  />
                </p>
                <p className="font-extrabold text-slate-900">
                  <EditableText
                    value={teamData.baseRegion}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('baseRegion', val)}
                  />
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center gap-3.5 shadow-xs">
              <Bike className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
              <div>
                <p className="text-xs text-slate-400 font-semibold">
                  <EditableText
                    value={teamData.stat3Label}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('stat3Label', val)}
                  />
                </p>
                <p className="font-extrabold text-slate-900">
                  <EditableText
                    value={teamData.regularRide}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('regularRide', val)}
                  />
                </p>
              </div>
            </div>
          </section>
        );

      case 'intro':
        return (
          <section
            key="intro"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-xs"
          >
            <div className="lg:col-span-7 space-y-3">
              <span
                className="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100"
                style={{ color: primaryColor }}
              >
                <EditableText
                  value={teamData.introBadge}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('introBadge', val)}
                />
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">
                <EditableText
                  value={teamData.introTitle}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('introTitle', val)}
                />
              </h2>
              <div className="text-slate-600 text-sm sm:text-base leading-relaxed">
                <EditableText
                  as="p"
                  multiline
                  value={teamData.introText}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('introText', val)}
                />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div
                onClick={() => {
                  if (!canInlineEdit) return;
                  openImageEditor({
                    title: '소개 대표 사진 교체',
                    value: teamData.aboutImage,
                    maxDimension: 1000,
                    allowClear: true,
                    onSave: (val) => {
                      updateField('aboutImage', val);
                      showToast('소개 대표 사진이 교체되었습니다.');
                    },
                    onClear: () => updateField('aboutImage', '')
                  });
                }}
                className={`relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 ${
                  canInlineEdit ? 'cursor-pointer ring-2 ring-dashed ring-sky-400' : ''
                }`}
              >
                {teamData.aboutImage ? (
                  <img
                    src={teamData.aboutImage}
                    alt="팀 소개 대표 사진"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-400">
                    소개 사진 없음
                  </div>
                )}
                {canInlineEdit && (
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 text-white text-[11px] font-bold flex items-center gap-1 shadow">
                    <Upload className="w-3 h-3 text-sky-400" />
                    사진교체
                  </span>
                )}
              </div>
            </div>
          </section>
        );

      case 'highlights':
        return (
          <section key="highlights" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Trophy className="w-4 h-4" style={{ color: accentColor }} />
                  <span>최근 입상 기록</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('achievements')}
                  className="text-xs font-bold cursor-pointer hover:underline"
                  style={{ color: primaryColor }}
                >
                  전체보기 →
                </button>
              </div>
              {teamData.achievements.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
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

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>최근 라이딩 사진</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('gallery')}
                  className="text-xs font-bold cursor-pointer hover:underline"
                  style={{ color: primaryColor }}
                >
                  갤러리 보기 →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {teamData.gallery.slice(0, 3).map((ph) => (
                  <div
                    key={ph.id}
                    onClick={() => setActiveTab('gallery')}
                    className="aspect-square rounded-xl overflow-hidden bg-slate-100 cursor-pointer"
                  >
                    <img
                      src={ph.image}
                      alt={ph.caption}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'customImages':
        if (teamData.customImages.length === 0 && !canInlineEdit) return null;
        return (
          <section
            key="customImages"
            className="bg-white/80 rounded-3xl p-6 border border-dashed border-slate-300 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" style={{ color: primaryColor }} />
                <span>추가 이미지 영역</span>
              </h3>
              {canInlineEdit && (
                <button
                  type="button"
                  onClick={() => {
                    setIsVisualEditorOpen(true);
                    setEditorTab('content');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>새 이미지 추가</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-4">
              {teamData.customImages.map((cimg) => (
                <div
                  key={cimg.id}
                  style={{ width: `${cimg.width || 280}px` }}
                  className="relative max-w-full bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs"
                >
                  {canInlineEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        markEdited();
                        setTeamData((prev) => ({
                          ...prev,
                          customImages: prev.customImages.filter((item) => item.id !== cimg.id)
                        }));
                      }}
                      className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white cursor-pointer"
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
                          markEdited();
                          setTeamData((prev) => ({
                            ...prev,
                            customImages: prev.customImages.map((item) =>
                              item.id === cimg.id ? { ...item, image: val } : item
                            )
                          }));
                        }
                      });
                    }}
                    className={`aspect-[4/3] bg-slate-100 ${canInlineEdit ? 'cursor-pointer' : ''}`}
                  >
                    <img src={cimg.image} alt={cimg.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-extrabold text-slate-900">
                      <EditableText
                        value={cimg.title}
                        canEdit={canInlineEdit}
                        onSave={(val) => {
                          markEdited();
                          setTeamData((prev) => ({
                            ...prev,
                            customImages: prev.customImages.map((item) =>
                              item.id === cimg.id ? { ...item, title: val } : item
                            )
                          }));
                        }}
                      />
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      <EditableText
                        value={cimg.caption}
                        canEdit={canInlineEdit}
                        onSave={(val) => {
                          markEdited();
                          setTeamData((prev) => ({
                            ...prev,
                            customImages: prev.customImages.map((item) =>
                              item.id === cimg.id ? { ...item, caption: val } : item
                            )
                          }));
                        }}
                      />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <SafeRenderBoundary>
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
        {pushBanner && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
            <div
              onClick={() => {
                setActiveTab(pushBanner.targetTab || 'members');
                setPushBanner(null);
              }}
              className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-white/15 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-sky-400">웹앱 푸시 알림 미리보기</span>
                <button
                  type="button"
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

        {toastMsg && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
            >
              {teamData.logoImage ? (
                <img
                  src={teamData.logoImage}
                  alt={teamData.teamName}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-xs"
                />
              ) : (
                <KotmilyBrandMark className="w-10 h-10 rounded-xl" />
              )}
              <div>
                <div className="font-extrabold text-base sm:text-lg text-slate-900 leading-none">
                  <EditableText
                    value={teamData.teamName}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('teamName', val)}
                  />
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5 hidden sm:block">
                  <EditableText
                    value={teamData.subName}
                    canEdit={canInlineEdit}
                    onSave={(val) => updateField('subName', val)}
                  />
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
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                    style={isActive ? { backgroundColor: primaryColor } : {}}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryKeyDraft(recoveryKey || generateRandomRecoveryKey());
                      setShowRecoveryKeyModal(true);
                    }}
                    title="관리자 전용 복구 키 확인 및 랜덤 생성"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>복구 키: {recoveryKey}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleManualSave}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      saveStatus === 'error'
                        ? 'bg-red-50 text-red-700 border-red-300'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {saveStatus === 'saving'
                        ? `저장 중... ${saveProgress}%`
                        : saveStatus === 'error'
                        ? `저장 오류${saveProgress > 0 ? ` (${saveProgress}%)` : ''}`
                        : saveProgress === 100
                        ? '저장 100%'
                        : '저장'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInlineEditEnabled((prev) => !prev)}
                    className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      inlineEditEnabled
                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {inlineEditEnabled ? (
                      <>
                        <MousePointerClick className="w-3.5 h-3.5" />
                        <span>직접편집 ON</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>미리보기</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsVisualEditorOpen((prev) => !prev)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                      isVisualEditorOpen
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{isVisualEditorOpen ? '편집창 닫기' : '편집창 열기'}</span>
                  </button>
                </>
              )}

              {currentUser ? (
                <>
                  <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {currentUser.role === 'guest'
                        ? '미승인 계정'
                        : getRoleTitleForEmail(currentUser.email, currentUser.role)}{' '}
                      · {currentUserDisplayName}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNicknameModal(true)}
                    className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                    <span>닉네임 변경</span>
                  </button>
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
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>로그인</span>
                </button>
              )}
            </div>
          </div>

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

        <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
          <main className="flex-1 px-4 sm:px-6 py-8 overflow-y-auto">
            <div className="max-w-5xl mx-auto space-y-6">
              {saveStatus === 'error' && (
                <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-extrabold">저장 중 오류가 발생했습니다</p>
                    <p className="mt-0.5 text-red-700">
                      {saveErrorDetail || '저장키 또는 Firebase 권한/연결 상태를 확인해 주세요.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleManualSave}
                    className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold shrink-0 cursor-pointer"
                  >
                    다시 저장
                  </button>
                </div>
              )}

              {activeTab === 'about' && (
                <div className="space-y-6">
                  {teamData.aboutSectionOrder.map((secKey) => renderAboutSection(secKey))}
                </div>
              )}

              {activeTab === 'achievements' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-extrabold text-slate-900">대회 입상 및 포디움 기록</h2>

                  {isAdmin && (
                    <form
                      onSubmit={handleAddAchievement}
                      className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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
                          className="px-4 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>입상 추가</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={newAchRider}
                          onChange={(e) => setNewAchRider(e.target.value)}
                          placeholder="출전 선수명 (선택)"
                          className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                        <ImageAssetField
                          value={newAchImage}
                          maxDimension={900}
                          onChange={setNewAchImage}
                          onClear={() => setNewAchImage('')}
                        />
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {teamData.achievements.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs"
                      >
                        <div
                          onClick={() => {
                            if (!canInlineEdit) return;
                            openImageEditor({
                              title: `'${item.title}' 입상 사진 교체`,
                              value: item.image,
                              maxDimension: 900,
                              onSave: (val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === item.id ? { ...a, image: val } : a
                                  )
                                }));
                                showToast('입상 사진이 변경되었습니다.');
                              }
                            });
                          }}
                          className={`relative h-48 bg-slate-200 ${
                            canInlineEdit ? 'cursor-pointer' : ''
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className="absolute top-3 left-3 px-3 py-1 rounded-full text-white text-xs font-extrabold"
                            style={{ backgroundColor: accentColor }}
                          >
                            <EditableText
                              value={item.rank}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === item.id ? { ...a, rank: val } : a
                                  )
                                }));
                              }}
                            />
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAchievement(item.id);
                              }}
                              title="입상 기록 삭제"
                              className="absolute top-3 right-3 p-2 rounded-lg bg-slate-900/80 hover:bg-red-600 text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="p-5 space-y-1.5">
                          <p className="text-xs font-bold text-slate-400">{item.year}</p>
                          <h3 className="font-bold text-base text-slate-900">
                            <EditableText
                              value={item.title}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === item.id ? { ...a, title: val } : a
                                  )
                                }));
                              }}
                            />
                          </h3>
                          <p className="text-xs text-slate-500">
                            출전 선수:{' '}
                            <EditableText
                              value={item.rider}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  achievements: prev.achievements.map((a) =>
                                    a.id === item.id ? { ...a, rider: val } : a
                                  )
                                }));
                              }}
                            />
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        팀 라이딩 & 대회 갤러리 (구글 드라이브 연동)
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        각 앨범의 대표 사진을 누르면 연결된 구글 드라이브 폴더로 바로 이동합니다 · 페이지당 최대 {PHOTOS_PER_PAGE}개 (총 {teamData.gallery.length}개)
                      </p>
                    </div>
                  </div>

                  {isPhotoUploader && (
                    <form
                      onSubmit={handleAddPhoto}
                      className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-800">
                          대표 사진 + 구글 드라이브 폴더 등록 ({getRoleTitleForEmail(currentUser?.email, currentUser?.role)})
                        </span>
                        <span className="text-[11px] text-slate-400">
                          한 페이지당 {PHOTOS_PER_PAGE}개 표시
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                          value={newPhotoTitle}
                          onChange={(e) => setNewPhotoTitle(e.target.value)}
                          placeholder="사진 앨범 제목 (예: 2025.05.10 남산 정기라이딩)"
                          className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={newPhotoCaption}
                          onChange={(e) => setNewPhotoCaption(e.target.value)}
                          placeholder="간단한 사진 설명 (선택)"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                        />
                        <input
                          type="url"
                          value={newPhotoDriveUrl}
                          onChange={(e) => setNewPhotoDriveUrl(e.target.value)}
                          placeholder="구글 드라이브 폴더 링크 (https://drive.google.com/drive/folders/...)"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="flex-1">
                          <ImageAssetField
                            label="대표 사진 선택"
                            value={newPhotoImage}
                            maxDimension={1000}
                            onChange={setNewPhotoImage}
                            onClear={() => setNewPhotoImage('')}
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>앨범 카드 추가</span>
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                      {paginatedGalleryPhotos.map((ph) => {
                        const albumTitle = ph.title || ph.caption || '라이딩 앨범';
                        const driveHref = ph.driveUrl || 'https://drive.google.com';
                        return (
                          <div
                            key={ph.id}
                            className="group bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex flex-col justify-between shadow-2xs hover:shadow-md transition"
                          >
                            <div>
                              <div
                                onClick={() => {
                                  if (canInlineEdit) {
                                    openImageEditor({
                                      title: `'${albumTitle}' 대표 사진 교체`,
                                      value: ph.image,
                                      maxDimension: 1000,
                                      onSave: (val) => {
                                        markEdited();
                                        setTeamData((prev) => ({
                                          ...prev,
                                          gallery: prev.gallery.map((item) =>
                                            item.id === ph.id ? { ...item, image: val } : item
                                          )
                                        }));
                                        showToast('대표 사진이 교체되었습니다.');
                                      }
                                    });
                                  } else {
                                    setSelectedPhoto(ph);
                                  }
                                }}
                                className="relative aspect-[4/3] bg-slate-200 overflow-hidden cursor-pointer"
                              >
                                <img
                                  src={ph.image}
                                  alt={albumTitle}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-bold">
                                  #{ph.category}
                                </span>
                                {isPhotoUploader && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeletePhoto(ph.id);
                                    }}
                                    title="앨범 삭제"
                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                                {canInlineEdit && (
                                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 text-white text-[10px] font-bold flex items-center gap-1 shadow">
                                    <Upload className="w-2.5 h-2.5 text-sky-400" />
                                    대표사진 교체
                                  </span>
                                )}
                              </div>

                              <div className="p-3 space-y-1">
                                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1">
                                  <EditableText
                                    value={albumTitle}
                                    canEdit={canInlineEdit}
                                    onSave={(val) => {
                                      markEdited();
                                      setTeamData((prev) => ({
                                        ...prev,
                                        gallery: prev.gallery.map((item) =>
                                          item.id === ph.id ? { ...item, title: val } : item
                                        )
                                      }));
                                    }}
                                  />
                                </h3>
                                <p className="text-[11px] text-slate-500 line-clamp-1">
                                  <EditableText
                                    value={ph.caption}
                                    canEdit={canInlineEdit}
                                    onSave={(val) => {
                                      markEdited();
                                      setTeamData((prev) => ({
                                        ...prev,
                                        gallery: prev.gallery.map((item) =>
                                          item.id === ph.id ? { ...item, caption: val } : item
                                        )
                                      }));
                                    }}
                                  />
                                </p>
                                <p className="text-[10px] text-slate-400">{ph.date}</p>
                              </div>
                            </div>

                            <div className="px-3 pb-3">
                              <EditableLink
                                href={driveHref}
                                label="구글 드라이브 폴더 열기"
                                canEdit={canInlineEdit}
                                onSave={(nextUrl) => {
                                  markEdited();
                                  setTeamData((prev) => ({
                                    ...prev,
                                    gallery: prev.gallery.map((item) =>
                                      item.id === ph.id ? { ...item, driveUrl: nextUrl } : item
                                    )
                                  }));
                                  showToast('구글 드라이브 폴더 링크가 수정되었습니다.');
                                }}
                                className="w-full py-2 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[11px] font-extrabold text-slate-800 hover:text-blue-700 inline-flex items-center justify-center gap-1 transition"
                              >
                                <span>구글 드라이브 폴더</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </EditableLink>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {isPhotoUploader && (
                    <form
                      onSubmit={handleAddPhoto}
                      className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-800">
                          사진 업로드 ({getRoleTitleForEmail(currentUser?.email, currentUser?.role)})
                        </span>
                        <span className="text-[11px] text-slate-400">
                          한 페이지당 {PHOTOS_PER_PAGE}장 표시
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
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
                          className="px-4 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>사진 카드 추가</span>
                        </button>
                      </div>
                      <ImageAssetField
                        value={newPhotoImage}
                        maxDimension={1000}
                        onChange={setNewPhotoImage}
                        onClear={() => setNewPhotoImage('')}
                      />
                    </form>
                  )}

                  <div className="bg-white rounded-3xl p-3 sm:p-5 border border-slate-200 shadow-xs space-y-5">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 sm:gap-3">
                      {paginatedGalleryPhotos.map((ph) => (
                        <div
                          key={ph.id}
                          onClick={() => {
                            if (canInlineEdit) {
                              openImageEditor({
                                title: '갤러리 사진 교체',
                                value: ph.image,
                                maxDimension: 1000,
                                onSave: (val) => {
                                  markEdited();
                                  setTeamData((prev) => ({
                                    ...prev,
                                    gallery: prev.gallery.map((item) =>
                                      item.id === ph.id ? { ...item, image: val } : item
                                    )
                                  }));
                                  showToast('갤러리 사진이 교체되었습니다.');
                                }
                              });
                            } else {
                              setSelectedPhoto(ph);
                            }
                          }}
                          className="group relative aspect-square rounded-xl overflow-hidden bg-slate-200 cursor-pointer"
                        >
                          <img
                            src={ph.image}
                            alt={ph.caption}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          {canInlineEdit && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/85 text-white text-[9px] font-bold flex items-center gap-0.5 shadow">
                              <Upload className="w-2.5 h-2.5 text-sky-400" />
                              교체
                            </span>
                          )}
                          <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white">
                            <p className="text-[10px] font-bold line-clamp-1">{ph.caption}</p>
                            <p className="text-[9px] text-slate-300">{ph.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {totalGalleryPages > 1 && (
                      <div className="flex items-center justify-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={safeGalleryPage <= 1}
                          onClick={() => setGalleryPage((p) => Math.max(1, p - 1))}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          이전
                        </button>
                        {Array.from({ length: totalGalleryPages }, (_, idx) => idx + 1).map(
                          (pageNum) => (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => setGalleryPage(pageNum)}
                              className={`w-8 h-8 rounded-xl text-xs font-extrabold cursor-pointer ${
                                safeGalleryPage === pageNum
                                  ? 'text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                              style={
                                safeGalleryPage === pageNum ? { backgroundColor: primaryColor } : {}
                              }
                            >
                              {pageNum}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          disabled={safeGalleryPage >= totalGalleryPages}
                          onClick={() =>
                            setGalleryPage((p) => Math.min(totalGalleryPages, p + 1))
                          }
                          className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          다음
                        </button>
                      </div>
                    )}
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
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <span
                            className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: primaryColor }}
                          >
                            <EditableText
                              value={sp.tier}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, tier: val } : s
                                  )
                                }));
                              }}
                            />
                          </span>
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
                                    markEdited();
                                    setTeamData((prev) => ({
                                      ...prev,
                                      sponsors: prev.sponsors.map((s) =>
                                        s.id === sp.id ? { ...s, logoImage: val } : s
                                      )
                                    }));
                                  },
                                  onClear: () => {
                                    markEdited();
                                    setTeamData((prev) => ({
                                      ...prev,
                                      sponsors: prev.sponsors.map((s) =>
                                        s.id === sp.id ? { ...s, logoImage: '' } : s
                                      )
                                    }));
                                  }
                                });
                              }}
                              className={`h-16 rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center ${
                                canInlineEdit ? 'cursor-pointer ring-1 ring-dashed ring-sky-400' : ''
                              }`}
                            >
                              {sp.logoImage ? (
                                <img
                                  src={sp.logoImage}
                                  alt={`${sp.name} 로고`}
                                  className="max-h-full max-w-full object-contain"
                                />
                              ) : (
                                <span className="text-[11px] font-bold text-slate-400">
                                  클릭하여 스폰서 로고 추가
                                </span>
                              )}
                            </div>
                          )}
                          <h3 className="text-lg font-extrabold text-slate-900">
                            <EditableText
                              value={sp.name}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, name: val } : s
                                  )
                                }));
                              }}
                            />
                          </h3>
                          <div className="text-sm text-slate-600 leading-relaxed">
                            <EditableText
                              as="p"
                              multiline
                              value={sp.description}
                              canEdit={canInlineEdit}
                              onSave={(val) => {
                                markEdited();
                                setTeamData((prev) => ({
                                  ...prev,
                                  sponsors: prev.sponsors.map((s) =>
                                    s.id === sp.id ? { ...s, description: val } : s
                                  )
                                }));
                              }}
                            />
                          </div>
                        </div>
                        <EditableLink
                          href={sp.url}
                          label={sp.name}
                          canEdit={canInlineEdit}
                          onLabelSave={(nextName) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              sponsors: prev.sponsors.map((s) =>
                                s.id === sp.id ? { ...s, name: nextName } : s
                              )
                            }));
                          }}
                          onSave={(val) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              sponsors: prev.sponsors.map((s) =>
                                s.id === sp.id ? { ...s, url: val } : s
                              )
                            }));
                          }}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-800"
                        >
                          <span>{sp.name} 사이트 방문</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </EditableLink>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'join' && (
                <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
                  <h2 className="text-2xl font-extrabold text-slate-900 mb-2">신규 팀원 입단 신청서</h2>
                  <p className="text-sm text-slate-500 mb-6">
                    이름과 연락처, 구글 이메일을 남겨주시면 관리자가 확인 후 팀원 권한을 부여합니다.
                  </p>
                  {joinSubmitted ? (
                    <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3 text-center">
                      <p className="font-extrabold">입단 신청이 접수되었습니다.</p>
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            이름 *
                          </label>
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
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            전화번호 *
                          </label>
                          <input
                            type="tel"
                            required
                            value={joinForm.phone}
                            onChange={(e) => setJoinForm({ ...joinForm, phone: e.target.value })}
                            placeholder="010-0000-0000"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          구글 이메일 *
                        </label>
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
                          라이딩 경력 / 평속
                        </label>
                        <input
                          type="text"
                          value={joinForm.experience}
                          onChange={(e) => setJoinForm({ ...joinForm, experience: e.target.value })}
                          placeholder="예: 로드 2년, 평속 28~30km/h"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          자기소개
                        </label>
                        <textarea
                          rows={3}
                          value={joinForm.bio}
                          onChange={(e) => setJoinForm({ ...joinForm, bio: e.target.value })}
                          placeholder="함께 달리고 싶은 이유를 적어주세요."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl text-white font-extrabold text-sm shadow cursor-pointer"
                        style={{ backgroundColor: primaryColor }}
                      >
                        입단 신청 제출
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activeTab === 'members' && (
                <div className="space-y-6">
                  <div
                    className="rounded-2xl px-5 py-4 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold text-white/85">
                        <span className="px-2 py-0.5 rounded-full bg-white/20">WEEKLY SURVEY</span>
                        <EditableText
                          value={teamData.weeklySurvey.deadline}
                          canEdit={canInlineEdit}
                          onSave={(val) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              weeklySurvey: { ...prev.weeklySurvey, deadline: val }
                            }));
                          }}
                        />
                      </div>
                      <p className="text-sm sm:text-base font-extrabold truncate">
                        <EditableText
                          value={teamData.weeklySurvey.title}
                          canEdit={canInlineEdit}
                          onSave={(val) => {
                            markEdited();
                            setTeamData((prev) => ({
                              ...prev,
                              weeklySurvey: { ...prev.weeklySurvey, title: val }
                            }));
                          }}
                        />
                      </p>
                    </div>
                    <EditableLink
                      href={teamData.weeklySurvey.url}
                      label="설문 참여하기"
                      canEdit={canInlineEdit}
                      onSave={(val) => {
                        markEdited();
                        setTeamData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, url: val }
                        }));
                      }}
                      className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-50 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
                    >
                      <span>설문 참여하기</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </EditableLink>
                  </div>

                  {!isApprovedMember ? (
                    <div className="max-w-lg mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xs text-center space-y-4">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
                        <Lock className="w-7 h-7" />
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        승인된 팀원 전용 페이지입니다
                      </h2>
                      <p className="text-sm text-slate-500">
                        {currentUser?.email
                          ? `${currentUserDisplayName} 계정은 아직 승인 대기 중입니다. 관리자에게 승인 요청을 보낼 수 있습니다.`
                          : '구글 로그인 후 승인된 팀원만 이용할 수 있습니다.'}
                      </p>
                      {currentUser?.email ? (
                        <form onSubmit={handleSendAccessRequest} className="space-y-3 text-left">
                          <input
                            type="text"
                            value={requestNote}
                            onChange={(e) => setRequestNote(e.target.value)}
                            placeholder="관리자에게 남길 요청 메모 (선택)"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                          />
                          <button
                            type="submit"
                            className="w-full py-3 rounded-xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            style={{ backgroundColor: primaryColor }}
                          >
                            <Send className="w-4 h-4" />
                            <span>관리자에게 승인 요청 보내기</span>
                          </button>
                          {requestSentMessage && (
                            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                              {requestSentMessage}
                            </p>
                          )}
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setLoginError('');
                            setShowLoginModal(true);
                          }}
                          className="px-5 py-3 rounded-xl text-white font-extrabold text-sm cursor-pointer"
                          style={{ backgroundColor: primaryColor }}
                        >
                          구글 계정으로 로그인
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <form
                        onSubmit={handleAddPost}
                        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3"
                      >
                        <h3 className="text-base font-extrabold text-slate-900">
                          팀원 게시판 글쓰기 ({currentUserDisplayName})
                        </h3>
                        <input
                          type="text"
                          value={newPostTitle}
                          onChange={(e) => setNewPostTitle(e.target.value)}
                          placeholder="제목을 입력하세요"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                        <textarea
                          rows={3}
                          value={newPostContent}
                          onChange={(e) => setNewPostContent(e.target.value)}
                          placeholder="팀원들과 나눌 소식을 적어주세요."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                        />
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer"
                          style={{ backgroundColor: primaryColor }}
                        >
                          게시글 등록
                        </button>
                      </form>

                      <div className="space-y-4">
                        {memberPosts.map((post) => (
                          <div
                            key={post.id}
                            className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="font-bold text-slate-800">
                                {getDisplayName(post.authorEmail, post.author)} ·{' '}
                                {getRoleTitleForEmail(post.authorEmail)}
                              </span>
                              <span>{post.date}</span>
                            </div>
                            <h4 className="font-extrabold text-base text-slate-900">{post.title}</h4>
                            <p className="text-sm text-slate-600 leading-relaxed">{post.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>

          {/* 관리자 상세 편집 콘솔 사이드바 */}
          {isAdmin && isVisualEditorOpen && (
            <aside className="w-full lg:w-[410px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 space-y-4 shrink-0 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">관리자 비주얼 에디터</h3>
                  <p className="text-[11px] text-slate-400">
                    복구 키 <span className="font-bold text-slate-700">{recoveryKey}</span> ·{' '}
                    {saveStatus === 'saving'
                      ? `저장 중... (${saveProgress}%)`
                      : saveStatus === 'error'
                      ? `저장 오류 (${saveProgress}%)`
                      : saveStatus === 'saved'
                      ? `저장 완료 (${saveProgress}%)`
                      : `진행률 ${saveProgress}%`}
                  </p>
                  <div className="mt-1.5 w-44 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        saveStatus === 'error' ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, saveProgress))}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleManualSave}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3 h-3" />
                    <span>저장</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAllData}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>초기화</span>
                  </button>
                </div>
              </div>

              {/* 4개 편집 콘솔 탭 */}
              <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl font-bold">
                {[
                  { id: 'design', label: '디자인' },
                  { id: 'content', label: '콘텐츠' },
                  { id: 'sections', label: '섹션' },
                  { id: 'members', label: '멤버' }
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

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(true)}
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 cursor-pointer"
                >
                  호칭 관리창
                </button>
                <button
                  type="button"
                  onClick={() => setShowStartupPopupConfigModal(true)}
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 cursor-pointer"
                >
                  시작 팝업 설정
                </button>
              </div>

              {editorTab === 'design' && (
                <div className="space-y-3 max-h-[68vh] overflow-y-auto pr-1">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-extrabold text-slate-800">브랜드 컬러 & 배너 정렬</p>
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-bold text-slate-600">메인 컬러</label>
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => updateField('primaryColor', e.target.value)}
                        className="w-10 h-7 rounded cursor-pointer border border-slate-300 bg-white"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-bold text-slate-600">포인트 컬러</label>
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => updateField('accentColor', e.target.value)}
                        className="w-10 h-7 rounded cursor-pointer border border-slate-300 bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => updateField('heroAlign', 'center')}
                        className={`py-1.5 rounded-lg font-bold border cursor-pointer ${
                          teamData.heroAlign === 'center'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        가운데 정렬
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField('heroAlign', 'left')}
                        className={`py-1.5 rounded-lg font-bold border cursor-pointer ${
                          teamData.heroAlign === 'left'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        왼쪽 정렬
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <ImageAssetField
                      label="팀 로고 이미지 (선택)"
                      value={teamData.logoImage}
                      maxDimension={400}
                      onChange={(val) => updateField('logoImage', val)}
                      onClear={() => updateField('logoImage', '')}
                    />
                    <ImageAssetField
                      label="메인 히어로 배너 사진"
                      value={teamData.heroImage}
                      maxDimension={1400}
                      onChange={(val) => updateField('heroImage', val)}
                      onClear={() => updateField('heroImage', INITIAL_TEAM_DATA.heroImage)}
                    />
                    <ImageAssetField
                      label="팀 소개 대표 사진"
                      value={teamData.aboutImage}
                      maxDimension={1000}
                      onChange={(val) => updateField('aboutImage', val)}
                      onClear={() => updateField('aboutImage', '')}
                    />
                  </div>
                </div>
              )}

              {editorTab === 'content' && (
                <div className="space-y-3 max-h-[68vh] overflow-y-auto pr-1">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-extrabold text-slate-800">주간 설문 배너 설정</p>
                    <input
                      type="text"
                      value={teamData.weeklySurvey.title}
                      onChange={(e) => {
                        markEdited();
                        setTeamData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, title: e.target.value }
                        }));
                      }}
                      placeholder="설문 제목"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={teamData.weeklySurvey.deadline}
                      onChange={(e) => {
                        markEdited();
                        setTeamData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, deadline: e.target.value }
                        }));
                      }}
                      placeholder="마감 안내"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="url"
                      value={teamData.weeklySurvey.url}
                      onChange={(e) => {
                        markEdited();
                        setTeamData((prev) => ({
                          ...prev,
                          weeklySurvey: { ...prev.weeklySurvey, url: e.target.value }
                        }));
                      }}
                      placeholder="https://forms.google.com/..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <form
                    onSubmit={handleAddCustomImage}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <p className="font-extrabold text-slate-800">소개 추가 이미지 등록</p>
                    <input
                      type="text"
                      value={newCustomImgTitle}
                      onChange={(e) => setNewCustomImgTitle(e.target.value)}
                      placeholder="이미지 제목"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={newCustomImgCaption}
                      onChange={(e) => setNewCustomImgCaption(e.target.value)}
                      placeholder="설명 문구"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 font-bold">너비: {newCustomImgWidth}px</span>
                      <input
                        type="range"
                        min={180}
                        max={480}
                        step={20}
                        value={newCustomImgWidth}
                        onChange={(e) => setNewCustomImgWidth(Number(e.target.value))}
                        className="w-32 cursor-pointer"
                      />
                    </div>
                    <ImageAssetField
                      value={newCustomImgUrl}
                      maxDimension={1000}
                      onChange={setNewCustomImgUrl}
                      onClear={() => setNewCustomImgUrl('')}
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      추가 이미지 등록
                    </button>
                  </form>

                  <form
                    onSubmit={handleAddSponsor}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <p className="font-extrabold text-slate-800">스폰서 추가</p>
                    <input
                      type="text"
                      value={newSponsorName}
                      onChange={(e) => setNewSponsorName(e.target.value)}
                      placeholder="스폰서 이름"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={newSponsorTier}
                      onChange={(e) => setNewSponsorTier(e.target.value)}
                      placeholder="후원 등급"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="url"
                      value={newSponsorUrl}
                      onChange={(e) => setNewSponsorUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <textarea
                      rows={2}
                      value={newSponsorDesc}
                      onChange={(e) => setNewSponsorDesc(e.target.value)}
                      placeholder="후원 설명"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <ImageAssetField
                      value={newSponsorLogo}
                      maxDimension={500}
                      onChange={setNewSponsorLogo}
                      onClear={() => setNewSponsorLogo('')}
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl text-white font-bold cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      스폰서 추가
                    </button>
                  </form>
                </div>
              )}

              {editorTab === 'sections' && (
                <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
                  <p className="font-extrabold text-slate-800">소개 페이지 섹션 순서 & 표시</p>
                  {teamData.aboutSectionOrder.map((secKey, idx) => {
                    const hidden = isHidden(`section-${secKey}`);
                    return (
                      <div
                        key={secKey}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <span className="font-bold text-slate-800 truncate">
                          {idx + 1}. {SECTION_LABELS[secKey] || secKey}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === teamData.aboutSectionOrder.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleHiddenElement(`section-${secKey}`)}
                            className={`p-1.5 rounded-lg border cursor-pointer ${
                              hidden
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                            title={hidden ? '섹션 보이기' : '섹션 숨기기'}
                          >
                            {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {editorTab === 'members' && (
                <div className="space-y-3 max-h-[68vh] overflow-y-auto pr-1">
                  <form
                    onSubmit={handleAddMemberDirectly}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <p className="font-extrabold text-slate-800">승인 팀원 직접 등록</p>
                    <input
                      type="email"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="rider@gmail.com"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={newMemberNickname}
                      onChange={(e) => setNewMemberNickname(e.target.value)}
                      placeholder="닉네임 (선택)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      팀원 승인 추가
                    </button>
                  </form>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-extrabold text-slate-800">
                      승인 대기 신청 ({accessRequests.length}건)
                    </p>
                    {accessRequests.length === 0 ? (
                      <p className="text-slate-400">접수된 신청이 없습니다.</p>
                    ) : (
                      accessRequests.map((req) => (
                        <div
                          key={req.id}
                          className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 truncate">{req.email}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                req.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {req.status === 'approved' ? '승인됨' : '대기중'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">{req.note}</p>
                          {req.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleApproveRequest(req)}
                              className="w-full py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>승인 처리</span>
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>

        {/* 최하단 버전·팀장·인스타 푸터 */}
        <footer className="bg-white border-t border-slate-200 mt-auto">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="font-extrabold text-slate-900">
                <EditableText
                  value={teamData.teamName}
                  canEdit={canInlineEdit}
                  onSave={(val) => updateField('teamName', val)}
                />
              </span>
              <span className="text-slate-300">·</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700">
                버전{' '}
                <EditableText
                  value={teamData.footerInfo?.version || APP_VERSION}
                  canEdit={canInlineEdit}
                  onSave={(val) => {
                    markEdited();
                    setTeamData((prev) => ({
                      ...prev,
                      footerInfo: { ...prev.footerInfo, version: val }
                    }));
                  }}
                />
              </span>
              <span className="text-slate-300">·</span>
              <span>
                팀장:{' '}
                <strong className="text-slate-800">
                  <EditableText
                    value={teamData.footerInfo?.leader || DEFAULT_TEAM_LEADER}
                    canEdit={canInlineEdit}
                    onSave={(val) => {
                      markEdited();
                      setTeamData((prev) => ({
                        ...prev,
                        footerInfo: { ...prev.footerInfo, leader: val }
                      }));
                    }}
                  />
                </strong>
              </span>
            </div>

            <EditableLink
              href={teamData.footerInfo?.instagramUrl || DEFAULT_INSTAGRAM_URL}
              label={teamData.footerInfo?.instagramLabel || 'Instagram (@team._.kotmilyy)'}
              canEdit={canInlineEdit}
              onLabelSave={(nextLabel) => {
                markEdited();
                setTeamData((prev) => ({
                  ...prev,
                  footerInfo: { ...prev.footerInfo, instagramLabel: nextLabel }
                }));
              }}
              onSave={(nextUrl) => {
                markEdited();
                setTeamData((prev) => ({
                  ...prev,
                  footerInfo: { ...prev.footerInfo, instagramUrl: nextUrl }
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition"
            >
              <Camera className="w-3.5 h-3.5 text-pink-600" />
              <span>{teamData.footerInfo?.instagramLabel || 'Instagram (@team._.kotmilyy)'}</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </EditableLink>
          </div>
        </footer>

        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative bg-slate-900">
                <img
                  src={selectedPhoto.image}
                  alt={selectedPhoto.title || selectedPhoto.caption}
                  className="w-full max-h-[65vh] object-contain mx-auto"
                />
                <button
                  type="button"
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
                    href={selectedPhoto.driveUrl || 'https://drive.google.com'}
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

        {imageEditorModal && (
          <div
            onClick={() => setImageEditorModal(null)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">{imageEditorModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setImageEditorModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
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

        {showPwaGuide && (
          <div
            onClick={() => setShowPwaGuide(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">홈 화면 추가 안내</h3>
                <button
                  type="button"
                  onClick={() => setShowPwaGuide(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                브라우저 메뉴에서 <strong>홈 화면에 추가</strong>를 선택하면 앱 아이콘처럼 바로 열 수 있습니다.
              </p>
              <button
                type="button"
                onClick={() => setShowPwaGuide(false)}
                className="w-full py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                확인했습니다
              </button>
            </div>
          </div>
        )}

        {isAdmin && showRecoveryKeyModal && (
          <div
            onClick={() => setShowRecoveryKeyModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleApplyRecoveryKey}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">관리자 전용 복구 키</h3>
                <button
                  type="button"
                  onClick={() => setShowRecoveryKeyModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-500 leading-relaxed">
                관리자 계정으로 로그인했을 때만 복구 키가 발급되며, 새 랜덤 키 생성 또는 복구 키 입력으로 데이터를 복구할 수 있습니다.
              </p>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">복구 키</label>
                  <button
                    type="button"
                    onClick={handleRegenerateRecoveryKey}
                    className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    새 랜덤 키 생성
                  </button>
                </div>
                <input
                  type="text"
                  value={recoveryKeyDraft}
                  onChange={(e) => setRecoveryKeyDraft(e.target.value.toUpperCase())}
                  placeholder="KOTMILY-XXXX-XXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 uppercase"
                />
              </div>
              {saveErrorDetail && saveStatus === 'error' && (
                <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  {saveErrorDetail}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowRecoveryKeyModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-white font-bold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  복구 키 적용
                </button>
              </div>
            </form>
          </div>
        )}

        {showLoginModal && (
          <div
            onClick={() => setShowLoginModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">팀 계정 로그인</h3>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={handleGoogleLogin}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                {isGoogleLoading ? '구글 로그인 중...' : 'Google 계정으로 로그인'}
              </button>
              {loginError && (
                <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  {loginError}
                </p>
              )}
            </div>
          </div>
        )}

        {showRoleModal && (
          <div
            onClick={() => setShowRoleModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleSaveRoleTitles}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">호칭 이름 및 멤버 호칭 설정</h3>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['leader', 'executive', 'member', 'photo']).map((key) => (
                  <div key={key}>
                    <label className="block font-bold text-slate-700 mb-1">
                      {DEFAULT_ROLE_TITLES[key]} 표시명
                    </label>
                    <input
                      type="text"
                      value={roleTitleDraft[key] || ''}
                      onChange={(e) =>
                        setRoleTitleDraft((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto border-t border-slate-100 pt-2">
                {approvedMembers.map((email) => (
                  <div key={email} className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 truncate">{getDisplayName(email)}</span>
                    <select
                      value={memberTitleMap[email] || 'member'}
                      onChange={(e) => handleChangeMemberRoleTitle(email, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 font-bold"
                    >
                      <option value="leader">{roleTitles.leader}</option>
                      <option value="executive">{roleTitles.executive}</option>
                      <option value="member">{roleTitles.member}</option>
                      <option value="photo">{roleTitles.photo}</option>
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  닫기
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-white font-bold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        )}

        {showNicknameModal && (
          <div
            onClick={() => setShowNicknameModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleSaveMyNickname}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">내 닉네임 변경</h3>
                <button
                  type="button"
                  onClick={() => setShowNicknameModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={nicknameDraft}
                onChange={(e) => setNicknameDraft(e.target.value)}
                placeholder="표시할 닉네임 입력"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNicknameModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-white font-bold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        )}

        {showStartupPopupConfigModal && (
          <div
            onClick={() => setShowStartupPopupConfigModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleSaveStartupPopup}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">앱 시작 팝업 설정</h3>
                <button
                  type="button"
                  onClick={() => setShowStartupPopupConfigModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(startupPopupDraft.enabled)}
                  onChange={(e) =>
                    setStartupPopupDraft((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />
                <span>앱 시작 시 안내 팝업 표시</span>
              </label>
              <input
                type="text"
                value={startupPopupDraft.title || ''}
                onChange={(e) =>
                  setStartupPopupDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="팝업 제목"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              />
              <textarea
                rows={3}
                value={startupPopupDraft.message || ''}
                onChange={(e) =>
                  setStartupPopupDraft((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="팝업 안내 내용"
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowStartupPopupConfigModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-white font-bold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        )}

        {showStartupPopupModal && teamData.startupPopup && (
          <div
            onClick={() => setShowStartupPopupModal(false)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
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
                    if (teamData.startupPopup.ctaTab) {
                      setActiveTab(teamData.startupPopup.ctaTab);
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
      </div>
    </SafeRenderBoundary>
  );
}

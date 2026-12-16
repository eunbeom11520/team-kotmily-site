import React, { useEffect, useRef, useState } from 'react';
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
  UserCheck,
  Bell,
  Clock,
  AlertTriangle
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
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const DEFAULT_ADMIN_EMAIL = 'eunbeom11520@gmail.com';
const STORAGE_SAVE_KEY_NAME = 'team_velo_save_key_v1';
const STORAGE_FULL_DATA_KEY = 'team_velo_full_data_v1';
const STORAGE_ROLE_TITLES_KEY = 'team_velo_role_titles_v1';
const STORAGE_MEMBER_TITLE_MAP_KEY = 'team_velo_member_title_map_v1';
const STORAGE_NOTIFICATIONS_KEY = 'team_velo_notifications_v1';
const STORAGE_AUTO_NOTIF_KEY = 'team_velo_auto_notif_v1';

const DEFAULT_ROLE_TITLES = {
  leader: '팀장',
  executive: '임원',
  member: '팀원',
  photo: '포토'
};
const PHOTOS_PER_PAGE = 20;
const APP_VERSION = 'v1.5.0';
const DEFAULT_TEAM_LEADER = '이현호';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/team._.kotmilyy/';
const DEFAULT_AUTO_NOTIF_RULES = {
  onNewPost: true,
  onNewAchievement: true,
  onNewGallery: true,
  onAccessApproved: true,
  targetAudience: 'all' // 'all' | 'members' | 'admins'
};

// 네이비(#13193b) + 골드 곡선 M(#e2ad17) 로고 컴포넌트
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

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminRole,
  AdminUser,
  CertificationItem,
  CmsSettings,
  DivisionId,
  GlobalHub,
  HeroSlide,
  InquiryItem,
  InquirySource,
  LeadershipMember,
  ProductItem,
  VideoItem,
} from '../types';
import { DEPARTMENT_ROUTING } from '../data/corporateData';
import {
  clampStr,
  extractYouTubeId,
  getDefaultCertifications,
  getDefaultCmsSettings,
  getDefaultHubs,
  getDefaultLeadership,
  getDefaultProducts,
  getDefaultSlides,
  getDefaultVideos,
  getYouTubeThumbUrl,
  sanitizeId,
  sanitizeImageUrl,
  sanitizeLangMap,
} from '../utils/cmsPayload';

export const DEFAULT_ADMIN_EMAIL = 'elitebanglabridge@gmail.com';

export type BackendMode = 'checking' | 'mysql' | 'mysql_unconfigured' | 'local_preview';

const STORAGE_CMS_KEY = 'ebbti_cms_store_v1';
const STORAGE_INQUIRIES_KEY = 'ebbti_inquiries_v1';
const STORAGE_ACCOUNTS_KEY = 'ebbti_admin_accounts_v1';

interface StoredLocalAdminAccount extends AdminUser {
  salt: string;
  passwordHash: string;
}

interface StoredCmsData {
  settings: CmsSettings;
  slides: HeroSlide[];
  products: ProductItem[];
  hubs: GlobalHub[];
  leadership: LeadershipMember[];
  certifications: CertificationItem[];
  videos: VideoItem[];
}

export interface SubmitInquiryInput {
  ticketId: string;
  source: InquirySource;
  division: DivisionId;
  productId?: string;
  productName?: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  quantity?: string;
  incoterm?: string;
  destination?: string;
  meetingDate?: string;
  meetingFormat?: string;
  verticalDetails?: string;
  cvFileName?: string;
  cvFileSizeKb?: number;
  notes?: string;
}

export interface CreateTeamAccountInput {
  email: string;
  displayName: string;
  password: string;
  role: AdminRole;
  assignedDivision: 'all' | DivisionId;
}

interface CmsContextValue {
  backendMode: BackendMode;
  mysqlSeeded: boolean;

  // Published collections for public views
  settings: CmsSettings;
  slides: HeroSlide[];
  products: ProductItem[];
  hubs: GlobalHub[];
  leadership: LeadershipMember[];
  certifications: CertificationItem[];
  videos: VideoItem[];

  // Full collections (including hidden/unpublished) for Admin CMS
  allSlides: HeroSlide[];
  allProducts: ProductItem[];
  allHubs: GlobalHub[];
  allLeadership: LeadershipMember[];
  allCertifications: CertificationItem[];
  allVideos: VideoItem[];
  inquiries: InquiryItem[];
  admins: AdminUser[];

  // Auth state & helpers (Bearer token kept strictly in React memory)
  currentAdmin: AdminUser | null;
  hasAnyAdminSetup: boolean;
  authReady: boolean;
  authError: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signInWithEmailPassword: (email: string, password: string) => Promise<boolean>;
  setupInitialAdmin: (email: string, password: string, displayName?: string) => Promise<boolean>;
  resetLocalAuthStore: () => void;
  signOutAdmin: () => Promise<void>;

  // Inquiry CRM actions
  submitInquiry: (input: SubmitInquiryInput) => Promise<void>;
  updateInquiry: (id: string, patch: Partial<InquiryItem>) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // CMS CRUD actions
  seedDefaultsToMysql: () => Promise<boolean>;
  saveSettings: (next: CmsSettings) => Promise<void>;
  saveSlide: (slide: HeroSlide) => Promise<void>;
  deleteSlide: (id: string) => Promise<void>;
  saveProduct: (prod: ProductItem) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveHub: (hub: GlobalHub) => Promise<void>;
  deleteHub: (id: string) => Promise<void>;
  saveLeadership: (member: LeadershipMember) => Promise<void>;
  deleteLeadership: (id: string) => Promise<void>;
  uploadLeadershipPhoto: (file: File) => Promise<{ ok: boolean; url?: string; error?: string }>;
  uploadBrandAsset: (
    file: File,
    kind: 'logo' | 'favicon'
  ) => Promise<{ ok: boolean; url?: string; error?: string }>;
  saveCertification: (cert: CertificationItem) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;
  saveVideo: (video: VideoItem) => Promise<{ ok: boolean; error?: string }>;
  deleteVideo: (id: string) => Promise<void>;
  uploadVideoFile: (file: File) => Promise<{ ok: boolean; url?: string; error?: string }>;

  // Team management actions
  createTeamAccount: (input: CreateTeamAccountInput) => Promise<{ ok: boolean; error?: string }>;
  toggleTeamAccountActive: (uid: string) => Promise<void>;
  deleteTeamAccount: (uid: string) => Promise<void>;

  // Backup & Reset utilities
  resetCmsToDefaults: () => Promise<void>;
  exportCmsBackupJson: () => string;
  importCmsBackupJson: (rawJson: string) => Promise<{ ok: boolean; error?: string }>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function buildDefaultCmsData(): StoredCmsData {
  return {
    settings: getDefaultCmsSettings(),
    slides: getDefaultSlides(),
    products: getDefaultProducts(),
    hubs: getDefaultHubs(),
    leadership: getDefaultLeadership(),
    certifications: getDefaultCertifications(),
    videos: getDefaultVideos(),
  };
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to persist ${key}:`, err);
  }
}

function randomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashLocalPassword(salt: string, password: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return payload;
}

function stripLocalSecrets(acc: StoredLocalAdminAccount): AdminUser {
  return {
    uid: acc.uid,
    email: acc.email,
    displayName: acc.displayName,
    role: acc.role,
    assignedDivision: acc.assignedDivision,
    active: acc.active,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
  };
}

async function fetchApiJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<{ status: number; isJson: boolean; data: T | null }> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return { status: res.status, isJson: false, data: null };
  }
  try {
    const data = (await res.json()) as T;
    return { status: res.status, isJson: true, data };
  } catch {
    return { status: res.status, isJson: false, data: null };
  }
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [backendMode, setBackendMode] = useState<BackendMode>('checking');
  const [mysqlSeeded, setMysqlSeeded] = useState(false);

  const [cmsData, setCmsData] = useState<StoredCmsData>(() => {
    const defaults = buildDefaultCmsData();
    const stored = readJsonStorage<Partial<StoredCmsData> | null>(STORAGE_CMS_KEY, null);
    if (!stored) return defaults;
    return {
      settings: stored.settings ? { ...defaults.settings, ...stored.settings } : defaults.settings,
      slides: Array.isArray(stored.slides) && stored.slides.length > 0 ? stored.slides : defaults.slides,
      products:
        Array.isArray(stored.products) && stored.products.length > 0 ? stored.products : defaults.products,
      hubs: Array.isArray(stored.hubs) && stored.hubs.length > 0 ? stored.hubs : defaults.hubs,
      leadership:
        Array.isArray(stored.leadership) && stored.leadership.length > 0
          ? stored.leadership
          : defaults.leadership,
      certifications:
        Array.isArray(stored.certifications) && stored.certifications.length > 0
          ? stored.certifications
          : defaults.certifications,
      videos: Array.isArray(stored.videos) ? stored.videos : defaults.videos,
    };
  });

  // In-memory Bearer token for PHP/MySQL sessions (never persisted to localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [mysqlAdmin, setMysqlAdmin] = useState<AdminUser | null>(null);
  const [mysqlHasAdmin, setMysqlHasAdmin] = useState<boolean>(false);
  const [mysqlAdminsList, setMysqlAdminsList] = useState<AdminUser[]>([]);
  const [mysqlInquiries, setMysqlInquiries] = useState<InquiryItem[]>([]);

  // Local preview fallback state
  const [localInquiries, setLocalInquiries] = useState<InquiryItem[]>(() => {
    const stored = readJsonStorage<InquiryItem[]>(STORAGE_INQUIRIES_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [localAccounts, setLocalAccounts] = useState<StoredLocalAdminAccount[]>(() => {
    const stored = readJsonStorage<StoredLocalAdminAccount[]>(STORAGE_ACCOUNTS_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [localAdminUid, setLocalAdminUid] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const persistLocalCms = useCallback((updater: (prev: StoredCmsData) => StoredCmsData) => {
    setCmsData((prev) => {
      const next = updater(prev);
      writeJsonStorage(STORAGE_CMS_KEY, next);
      return next;
    });
  }, []);

  const persistLocalInquiries = useCallback((updater: (prev: InquiryItem[]) => InquiryItem[]) => {
    setLocalInquiries((prev) => {
      const next = updater(prev);
      writeJsonStorage(STORAGE_INQUIRIES_KEY, next);
      return next;
    });
  }, []);

  const persistLocalAccounts = useCallback(
    (updater: (prev: StoredLocalAdminAccount[]) => StoredLocalAdminAccount[]) => {
      setLocalAccounts((prev) => {
        const next = updater(prev);
        writeJsonStorage(STORAGE_ACCOUNTS_KEY, next);
        return next;
      });
    },
    []
  );

  const applyMysqlCmsResponse = useCallback(
    (payload: {
      seeded?: boolean;
      settings?: CmsSettings | null;
      slides?: HeroSlide[];
      products?: ProductItem[];
      hubs?: GlobalHub[];
      leadership?: LeadershipMember[];
      certifications?: CertificationItem[];
      videos?: VideoItem[];
    }) => {
      const defaults = buildDefaultCmsData();
      const isSeeded = Boolean(payload.seeded);
      setMysqlSeeded(isSeeded);
      if (!isSeeded) {
        setCmsData(defaults);
        return;
      }
      setCmsData({
        settings: payload.settings ? { ...defaults.settings, ...payload.settings } : defaults.settings,
        slides: Array.isArray(payload.slides) ? payload.slides : defaults.slides,
        products: Array.isArray(payload.products) ? payload.products : defaults.products,
        hubs: Array.isArray(payload.hubs) ? payload.hubs : defaults.hubs,
        leadership: Array.isArray(payload.leadership) ? payload.leadership : defaults.leadership,
        certifications: Array.isArray(payload.certifications)
          ? payload.certifications
          : defaults.certifications,
        videos: Array.isArray(payload.videos) ? payload.videos : defaults.videos,
      });
    },
    []
  );

  const loadMysqlProtectedData = useCallback(
    async (token: string, role: AdminRole) => {
      const [cmsRes, inqRes] = await Promise.all([
        fetchApiJson<{
          ok?: boolean;
          seeded?: boolean;
          settings?: CmsSettings | null;
          slides?: HeroSlide[];
          products?: ProductItem[];
          hubs?: GlobalHub[];
          leadership?: LeadershipMember[];
          certifications?: CertificationItem[];
          videos?: VideoItem[];
        }>('/api/cms.php', { method: 'GET' }, token),
        fetchApiJson<{ ok?: boolean; inquiries?: InquiryItem[] }>(
          '/api/inquiries.php',
          { method: 'GET' },
          token
        ),
      ]);

      if (cmsRes.isJson && cmsRes.data?.ok) {
        applyMysqlCmsResponse(cmsRes.data);
      }
      if (inqRes.isJson && inqRes.data?.ok && Array.isArray(inqRes.data.inquiries)) {
        setMysqlInquiries(inqRes.data.inquiries);
      }

      if (role === 'super_admin') {
        const teamRes = await fetchApiJson<{ ok?: boolean; admins?: AdminUser[] }>(
          '/api/team.php',
          { method: 'GET' },
          token
        );
        if (teamRes.isJson && teamRes.data?.ok && Array.isArray(teamRes.data.admins)) {
          setMysqlAdminsList(teamRes.data.admins);
        }
      }
    },
    [applyMysqlCmsResponse]
  );

  // Detect PHP/MySQL backend vs local Vite preview on mount
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const cmsRes = await fetchApiJson<{
          ok?: boolean;
          unconfigured?: boolean;
          seeded?: boolean;
          settings?: CmsSettings | null;
          slides?: HeroSlide[];
          products?: ProductItem[];
          hubs?: GlobalHub[];
          leadership?: LeadershipMember[];
          certifications?: CertificationItem[];
          videos?: VideoItem[];
        }>('/api/cms.php', { method: 'GET' });

        if (cancelled) return;

        if (!cmsRes.isJson) {
          setBackendMode('local_preview');
          setAuthReady(true);
          return;
        }

        if (cmsRes.data?.unconfigured) {
          setBackendMode('mysql_unconfigured');
          setAuthReady(true);
          return;
        }

        if (cmsRes.data?.ok) {
          setBackendMode('mysql');
          applyMysqlCmsResponse(cmsRes.data);

          const statusRes = await fetchApiJson<{
            ok?: boolean;
            hasAdmin?: boolean;
            currentAdmin?: AdminUser | null;
          }>('/api/auth.php?action=status', { method: 'GET' });

          if (!cancelled && statusRes.isJson && statusRes.data?.ok) {
            setMysqlHasAdmin(Boolean(statusRes.data.hasAdmin));
          }
          setAuthReady(true);
          return;
        }

        setBackendMode('local_preview');
      } catch {
        if (!cancelled) {
          setBackendMode('local_preview');
        }
      } finally {
        if (!cancelled) {
          setAuthReady(true);
        }
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [applyMysqlCmsResponse]);

  const currentAdmin = useMemo(() => {
    if (backendMode === 'mysql') {
      return mysqlAdmin && mysqlAdmin.active ? mysqlAdmin : null;
    }
    if (!localAdminUid) return null;
    const found = localAccounts.find((a) => a.uid === localAdminUid && a.active);
    return found ? stripLocalSecrets(found) : null;
  }, [backendMode, mysqlAdmin, localAdminUid, localAccounts]);

  const hasAnyAdminSetup =
    backendMode === 'mysql' ? mysqlHasAdmin : localAccounts.length > 0;

  const isAdmin = Boolean(currentAdmin && currentAdmin.active);
  const isSuperAdmin = Boolean(
    currentAdmin && currentAdmin.active && currentAdmin.role === 'super_admin'
  );

  const seedDefaultsToMysql = useCallback(
    async (overrideToken?: string | null): Promise<boolean> => {
      const tokenToUse = overrideToken ?? authToken;
      if (backendMode !== 'mysql' || !tokenToUse) return false;
      const defaults = buildDefaultCmsData();
      const res = await fetchApiJson<{ ok?: boolean; error?: string }>(
        '/api/cms.php',
        {
          method: 'POST',
          body: JSON.stringify({
            action: 'seed',
            replace: false,
            cms: defaults,
          }),
        },
        tokenToUse
      );
      if (res.isJson && res.data?.ok) {
        setMysqlSeeded(true);
        setCmsData(defaults);
        return true;
      }
      return false;
    },
    [backendMode, authToken]
  );

  const signInWithEmailPassword = async (email: string, password: string): Promise<boolean> => {
    setAuthError('');

    if (backendMode === 'mysql') {
      const res = await fetchApiJson<{
        ok?: boolean;
        token?: string;
        admin?: AdminUser;
        error?: string;
      }>('/api/auth.php?action=login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.isJson || !res.data?.ok || !res.data.token || !res.data.admin) {
        setAuthError(res.data?.error || 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।');
        return false;
      }
      setAuthToken(res.data.token);
      setMysqlAdmin(res.data.admin);
      setMysqlHasAdmin(true);
      await loadMysqlProtectedData(res.data.token, res.data.admin.role);
      return true;
    }

    const normalized = email.trim().toLowerCase();
    const account = localAccounts.find((a) => a.email.toLowerCase() === normalized);
    if (!account) {
      setAuthError('এই ইমেইলে কোনো অ্যাডমিন অ্যাকাউন্ট সেটআপ করা নেই।');
      return false;
    }
    if (!account.active) {
      setAuthError('আপনার অ্যাডমিন অ্যাকাউন্টটি নিষ্ক্রিয় (Disabled) রয়েছে।');
      return false;
    }
    const computedHash = await hashLocalPassword(account.salt, password);
    if (computedHash !== account.passwordHash) {
      setAuthError('পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।');
      return false;
    }
    setLocalAdminUid(account.uid);
    return true;
  };

  const setupInitialAdmin = async (
    email: string,
    password: string,
    displayName?: string
  ): Promise<boolean> => {
    setAuthError('');

    if (backendMode === 'mysql') {
      const res = await fetchApiJson<{
        ok?: boolean;
        token?: string;
        admin?: AdminUser;
        error?: string;
      }>('/api/auth.php?action=setup', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
          displayName: clampStr(displayName || 'EBBTI Super Admin', 120),
        }),
      });

      if (!res.isJson || !res.data?.ok || !res.data.token || !res.data.admin) {
        setAuthError(res.data?.error || 'অ্যাডমিন অ্যাকাউন্ট তৈরি করা যায়নি।');
        return false;
      }
      setAuthToken(res.data.token);
      setMysqlAdmin(res.data.admin);
      setMysqlHasAdmin(true);
      await loadMysqlProtectedData(res.data.token, res.data.admin.role);
      return true;
    }

    if (localAccounts.length > 0) {
      setAuthError('অ্যাডমিন অ্যাকাউন্ট ইতিমধ্যে সেটআপ করা আছে।');
      return false;
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      setAuthError('সঠিক ইমেইল ঠিকানা লিখুন।');
      return false;
    }
    if (password.length < 6) {
      setAuthError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return false;
    }
    const salt = randomHex(16);
    const passwordHash = await hashLocalPassword(salt, password);
    const now = new Date().toISOString();
    const uid = `admin-${randomHex(8)}`;
    const newAccount: StoredLocalAdminAccount = {
      uid,
      email: normalized,
      displayName: clampStr(displayName || 'EBBTI Super Admin', 120, 'EBBTI Super Admin'),
      role: 'super_admin',
      assignedDivision: 'all',
      active: true,
      salt,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    persistLocalAccounts(() => [newAccount]);
    setLocalAdminUid(uid);
    return true;
  };

  const resetLocalAuthStore = () => {
    if (backendMode === 'mysql') return;
    persistLocalAccounts(() => []);
    setLocalAdminUid(null);
    setAuthError('');
  };

  const signOutAdmin = async () => {
    if (backendMode === 'mysql' && authToken) {
      await fetchApiJson('/api/auth.php?action=logout', { method: 'POST' }, authToken).catch(
        () => null
      );
      const cmsRes = await fetchApiJson<{
        ok?: boolean;
        seeded?: boolean;
        settings?: CmsSettings | null;
        slides?: HeroSlide[];
        products?: ProductItem[];
        hubs?: GlobalHub[];
        leadership?: LeadershipMember[];
        certifications?: CertificationItem[];
        videos?: VideoItem[];
      }>('/api/cms.php', { method: 'GET' }).catch(() => null);
      if (cmsRes?.isJson && cmsRes.data?.ok) {
        applyMysqlCmsResponse(cmsRes.data);
      }
    }
    setAuthToken(null);
    setMysqlAdmin(null);
    setMysqlInquiries([]);
    setMysqlAdminsList([]);
    setLocalAdminUid(null);
    setAuthError('');
  };

  const submitInquiry = async (input: SubmitInquiryInput) => {
    const safeTicketId = sanitizeId(input.ticketId, 'EBBTI-RFQ').slice(0, 40).toUpperCase();
    const route = DEPARTMENT_ROUTING[input.division];
    const now = new Date().toISOString();

    const item: InquiryItem = {
      id: safeTicketId,
      ticketId: safeTicketId,
      source: input.source,
      division: input.division,
      company: clampStr(input.company, 160, 'Direct Client'),
      contactName: clampStr(input.contactName, 120, 'Client'),
      email: clampStr(input.email, 140),
      phone: clampStr(input.phone, 40),
      status: 'new',
      assignedEmail: clampStr(route.deskEmail, 140),
      assignedOfficer: clampStr(route.leadOfficer, 120),
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    if (input.productId) item.productId = clampStr(input.productId, 128);
    if (input.productName) item.productName = clampStr(input.productName, 200);
    if (input.quantity) item.quantity = clampStr(input.quantity, 100);
    if (input.incoterm) item.incoterm = clampStr(input.incoterm, 24);
    if (input.destination) item.destination = clampStr(input.destination, 140);
    if (input.meetingDate) item.meetingDate = clampStr(input.meetingDate, 40);
    if (input.meetingFormat) item.meetingFormat = clampStr(input.meetingFormat, 80);
    if (input.verticalDetails) item.verticalDetails = clampStr(input.verticalDetails, 600);
    if (input.cvFileName) item.cvFileName = clampStr(input.cvFileName, 180);
    if (typeof input.cvFileSizeKb === 'number') {
      item.cvFileSizeKb = Math.min(20480, Math.max(0, Math.round(input.cvFileSizeKb)));
    }
    if (input.notes) item.notes = clampStr(input.notes, 2000);

    if (backendMode === 'mysql') {
      const res = await fetchApiJson<{ ok?: boolean; inquiry?: InquiryItem; error?: string }>(
        '/api/inquiries.php',
        {
          method: 'POST',
          body: JSON.stringify(item),
        }
      );
      if (!res.isJson || !res.data?.ok) {
        throw new Error(res.data?.error || 'Failed to submit inquiry to server.');
      }
      if (authToken && res.data.inquiry) {
        const savedInq = res.data.inquiry;
        setMysqlInquiries((prev) => [savedInq, ...prev.filter((p) => p.id !== savedInq.id)]);
      }
      return;
    }

    persistLocalInquiries((prev) => [item, ...prev.filter((p) => p.id !== item.id)]);
  };

  const updateInquiry = async (id: string, patch: Partial<InquiryItem>) => {
    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean; inquiry?: InquiryItem }>(
        `/api/inquiries.php?id=${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ id, ...patch }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok && res.data.inquiry) {
        const updated = res.data.inquiry;
        setMysqlInquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
      }
      return;
    }

    const now = new Date().toISOString();
    persistLocalInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: now } : item))
    );
  };

  const deleteInquiry = async (id: string) => {
    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean }>(
        `/api/inquiries.php?id=${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          body: JSON.stringify({ id }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        setMysqlInquiries((prev) => prev.filter((item) => item.id !== id));
      }
      return;
    }

    persistLocalInquiries((prev) => prev.filter((item) => item.id !== id));
  };

  const ensureMysqlSeededBeforeEdit = async () => {
    if (backendMode === 'mysql' && !mysqlSeeded && isSuperAdmin) {
      await seedDefaultsToMysql();
    }
  };

  const saveSettings = async (next: CmsSettings) => {
    const clean: CmsSettings = {
      ...cmsData.settings,
      id: 'main',
      brandFull: clampStr(next.brandFull, 140),
      brandShort: clampStr(next.brandShort, 24),
      logoUrl: sanitizeImageUrl(next.logoUrl),
      faviconUrl: sanitizeImageUrl(next.faviconUrl),
      motto: clampStr(next.motto, 160),
      website: clampStr(next.website, 120),
      email: clampStr(next.email, 120),
      phone: clampStr(next.phone, 40),
      address: clampStr(next.address, 240),
      profilePdfUrl: clampStr(next.profilePdfUrl, 300),
      headlineEn: clampStr(next.headlineEn, 180),
      headlineBn: clampStr(next.headlineBn, 240),
      subheadlineEn: clampStr(next.subheadlineEn, 500),
      subheadlineBn: clampStr(next.subheadlineBn, 600),
      kpis: next.kpis.slice(0, 4).map((k) => ({
        value: clampStr(k.value, 60, '0'),
        labelEn: clampStr(k.labelEn, 120, 'Metric'),
        labelBn: clampStr(k.labelBn, 160, 'তথ্য'),
      })),
      isPublic: true,
    };

    if (backendMode === 'mysql') {
      if (!authToken) return;
      await ensureMysqlSeededBeforeEdit();
      const res = await fetchApiJson<{ ok?: boolean; settings?: CmsSettings }>(
        '/api/cms.php',
        {
          method: 'POST',
          body: JSON.stringify({ action: 'save_settings', settings: clean }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        setMysqlSeeded(true);
        setCmsData((prev) => ({ ...prev, settings: res.data?.settings || clean }));
      }
      return;
    }

    persistLocalCms((prev) => ({ ...prev, settings: clean }));
  };

  const saveMysqlItem = async <T extends { id: string; sortOrder?: number }>(
    collection: 'slides' | 'products' | 'hubs' | 'leadership' | 'certifications' | 'videos',
    clean: T,
    updater: (prev: StoredCmsData, saved: T) => StoredCmsData
  ): Promise<{ ok: boolean; error?: string }> => {
    if (backendMode === 'mysql') {
      if (!authToken) return { ok: false, error: 'Authentication required.' };
      await ensureMysqlSeededBeforeEdit();
      const res = await fetchApiJson<{ ok?: boolean; item?: T; error?: string }>(
        '/api/cms.php',
        {
          method: 'POST',
          body: JSON.stringify({ action: 'save_item', collection, item: clean }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        const saved = res.data.item || clean;
        setMysqlSeeded(true);
        setCmsData((prev) => updater(prev, saved));
        return { ok: true };
      }
      return { ok: false, error: res.data?.error || 'Failed to save item to server.' };
    }

    persistLocalCms((prev) => updater(prev, clean));
    return { ok: true };
  };

  const deleteMysqlItem = async (
    collection: 'slides' | 'products' | 'hubs' | 'leadership' | 'certifications' | 'videos',
    id: string,
    updater: (prev: StoredCmsData) => StoredCmsData
  ) => {
    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean }>(
        '/api/cms.php',
        {
          method: 'POST',
          body: JSON.stringify({ action: 'delete_item', collection, id }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        setCmsData((prev) => updater(prev));
      }
      return;
    }

    persistLocalCms(updater);
  };

  const saveSlide = async (slide: HeroSlide) => {
    const clean: HeroSlide = {
      ...slide,
      id: sanitizeId(slide.id, 'slide'),
      image: clampStr(slide.image, 400),
      badge: sanitizeLangMap(slide.badge),
      title: sanitizeLangMap(slide.title),
      subtitle: sanitizeLangMap(slide.subtitle),
      highlights: slide.highlights.slice(0, 6).map((h) => clampStr(h, 80)),
    };
    await saveMysqlItem('slides', clean, (prev, saved) => {
      const exists = prev.slides.some((s) => s.id === saved.id);
      const next = exists
        ? prev.slides.map((s) => (s.id === saved.id ? saved : s))
        : [...prev.slides, saved];
      return { ...prev, slides: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)) };
    });
  };

  const deleteSlide = async (id: string) => {
    await deleteMysqlItem('slides', id, (prev) => ({
      ...prev,
      slides: prev.slides.filter((s) => s.id !== id),
    }));
  };

  const saveProduct = async (prod: ProductItem) => {
    const clean: ProductItem = {
      ...prod,
      id: sanitizeId(prod.id, 'prod'),
      sku: sanitizeId(prod.sku, 'SKU'),
      hsCode: clampStr(prod.hsCode, 40),
      moq: clampStr(prod.moq, 80),
      unit: clampStr(prod.unit, 60),
      leadTime: clampStr(prod.leadTime, 80),
      origin: clampStr(prod.origin, 120),
      packaging: clampStr(prod.packaging, 200),
      image: clampStr(prod.image, 400),
      standards: prod.standards.slice(0, 10).map((s) => clampStr(s, 80)),
      name: sanitizeLangMap(prod.name),
      summary: sanitizeLangMap(prod.summary),
      specifications: prod.specifications.slice(0, 15).map((sp) => ({
        label: sanitizeLangMap(sp.label),
        value: clampStr(sp.value, 160),
      })),
    };
    await saveMysqlItem('products', clean, (prev, saved) => {
      const exists = prev.products.some((p) => p.id === saved.id);
      const next = exists
        ? prev.products.map((p) => (p.id === saved.id ? saved : p))
        : [...prev.products, saved];
      return { ...prev, products: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)) };
    });
  };

  const deleteProduct = async (id: string) => {
    await deleteMysqlItem('products', id, (prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const saveHub = async (hub: GlobalHub) => {
    const clean: GlobalHub = {
      ...hub,
      id: sanitizeId(hub.id, 'hub'),
      city: sanitizeLangMap(hub.city),
      country: sanitizeLangMap(hub.country),
      role: sanitizeLangMap(hub.role),
      portCode: clampStr(hub.portCode, 60),
      annualVolume: clampStr(hub.annualVolume, 80),
      customsSla: clampStr(hub.customsSla, 80),
      activeCorridors: hub.activeCorridors.slice(0, 10).map((c) => clampStr(c, 80)),
      commodities: sanitizeLangMap(hub.commodities),
      address: clampStr(hub.address, 240),
      deskEmail: clampStr(hub.deskEmail, 120),
    };
    await saveMysqlItem('hubs', clean, (prev, saved) => {
      const exists = prev.hubs.some((h) => h.id === saved.id);
      const next = exists
        ? prev.hubs.map((h) => (h.id === saved.id ? saved : h))
        : [...prev.hubs, saved];
      return { ...prev, hubs: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)) };
    });
  };

  const deleteHub = async (id: string) => {
    await deleteMysqlItem('hubs', id, (prev) => ({
      ...prev,
      hubs: prev.hubs.filter((h) => h.id !== id),
    }));
  };

  const saveLeadership = async (member: LeadershipMember) => {
    const clean: LeadershipMember = {
      ...member,
      id: sanitizeId(member.id, 'leader'),
      initials: clampStr(member.initials, 6, 'EB'),
      image: sanitizeImageUrl(member.image),
      name: sanitizeLangMap(member.name),
      role: sanitizeLangMap(member.role),
      tenure: clampStr(member.tenure, 60),
      background: sanitizeLangMap(member.background),
    };
    await saveMysqlItem('leadership', clean, (prev, saved) => {
      const exists = prev.leadership.some((m) => m.id === saved.id);
      const next = exists
        ? prev.leadership.map((m) => (m.id === saved.id ? saved : m))
        : [...prev.leadership, saved];
      return {
        ...prev,
        leadership: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const uploadImageFile = async (
    file: File,
    category: 'leadership' | 'logo' | 'favicon'
  ): Promise<{ ok: boolean; url?: string; error?: string }> => {
    const allowedTypes =
      category === 'favicon'
        ? ['image/png', 'image/jpeg', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon']
        : ['image/jpeg', 'image/png', 'image/webp'];
    const isIcoName = category === 'favicon' && file.name.toLowerCase().endsWith('.ico');
    if (!allowedTypes.includes(file.type) && !isIcoName) {
      return {
        ok: false,
        error:
          category === 'favicon'
            ? 'Only PNG, ICO, JPG, or WebP files are supported for favicon.'
            : 'Only JPG, PNG, or WebP images are supported.',
      };
    }
    if (file.size <= 0 || file.size > 2 * 1024 * 1024) {
      return { ok: false, error: 'Image size must be 2 MB or smaller.' };
    }
    if (backendMode !== 'mysql' || !authToken) {
      return {
        ok: false,
        error:
          'Direct file upload is active on live cPanel hosting. In preview mode, paste an HTTPS image URL.',
      };
    }

    const formData = new FormData();
    formData.append('category', category);
    formData.append('photo', file);

    try {
      const res = await fetch('/api/upload.php', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: formData,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return { ok: false, error: 'Upload service returned an unexpected response.' };
      }
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data?.ok || !data.url) {
        return { ok: false, error: data?.error || 'Failed to upload image.' };
      }
      return { ok: true, url: sanitizeImageUrl(data.url) };
    } catch {
      return { ok: false, error: 'Network error while uploading image.' };
    }
  };

  const uploadLeadershipPhoto = (file: File) => uploadImageFile(file, 'leadership');

  const uploadBrandAsset = (file: File, kind: 'logo' | 'favicon') => uploadImageFile(file, kind);

  const deleteLeadership = async (id: string) => {
    await deleteMysqlItem('leadership', id, (prev) => ({
      ...prev,
      leadership: prev.leadership.filter((m) => m.id !== id),
    }));
  };

  const saveCertification = async (cert: CertificationItem) => {
    const clean: CertificationItem = {
      ...cert,
      id: sanitizeId(cert.id, 'cert'),
      code: clampStr(cert.code, 64),
      authority: clampStr(cert.authority, 140),
      validUntil: clampStr(cert.validUntil, 80),
      scope: sanitizeLangMap(cert.scope),
      title: sanitizeLangMap(cert.title),
      summary: sanitizeLangMap(cert.summary),
    };
    await saveMysqlItem('certifications', clean, (prev, saved) => {
      const exists = prev.certifications.some((c) => c.id === saved.id);
      const next = exists
        ? prev.certifications.map((c) => (c.id === saved.id ? saved : c))
        : [...prev.certifications, saved];
      return {
        ...prev,
        certifications: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteCertification = async (id: string) => {
    await deleteMysqlItem('certifications', id, (prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  const uploadVideoFile = async (
    file: File
  ): Promise<{ ok: boolean; url?: string; error?: string }> => {
    const allowedVideoTypes = ['video/mp4', 'video/webm'];
    const lowerName = file.name.toLowerCase();
    const isExtOk = lowerName.endsWith('.mp4') || lowerName.endsWith('.webm');
    if (!allowedVideoTypes.includes(file.type) && !isExtOk) {
      return { ok: false, error: 'Only MP4 and WebM video files are supported.' };
    }
    if (file.size <= 0 || file.size > 50 * 1024 * 1024) {
      return { ok: false, error: 'Video file size must be 50 MB or smaller.' };
    }
    if (backendMode !== 'mysql' || !authToken) {
      return {
        ok: false,
        error:
          'Direct video upload runs on live cPanel hosting. In preview mode, use a YouTube link or direct MP4 URL.',
      };
    }

    const formData = new FormData();
    formData.append('category', 'video');
    formData.append('photo', file);

    try {
      const res = await fetch('/api/upload.php', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: formData,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return { ok: false, error: 'Upload service returned an unexpected response.' };
      }
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data?.ok || !data.url) {
        return { ok: false, error: data?.error || 'Failed to upload video.' };
      }
      return { ok: true, url: sanitizeImageUrl(data.url) };
    } catch {
      return { ok: false, error: 'Network error while uploading video.' };
    }
  };

  const saveVideo = async (
    video: VideoItem
  ): Promise<{ ok: boolean; error?: string }> => {
    const sourceType = video.sourceType === 'upload' ? 'upload' : 'youtube';
    let ytId = '';
    let cleanUrl = '';
    let cleanThumb = sanitizeImageUrl(video.thumbnailUrl);

    if (sourceType === 'youtube') {
      ytId = extractYouTubeId(video.youtubeId || video.url);
      if (!ytId) {
        return { ok: false, error: 'Please enter a valid YouTube link or 11-character Video ID.' };
      }
      cleanUrl = `https://www.youtube.com/watch?v=${ytId}`;
      if (!cleanThumb) {
        cleanThumb = getYouTubeThumbUrl(ytId);
      }
    } else {
      cleanUrl = sanitizeImageUrl(video.url);
      if (!cleanUrl) {
        return { ok: false, error: 'Please upload a video file or provide a valid video URL.' };
      }
    }

    const clean: VideoItem = {
      ...video,
      id: sanitizeId(video.id, 'video'),
      sourceType,
      youtubeId: ytId,
      url: cleanUrl,
      thumbnailUrl: cleanThumb,
      division: video.division || 'corporate',
      title: sanitizeLangMap(video.title),
      description: sanitizeLangMap(video.description),
      duration: clampStr(video.duration, 24, ''),
      sortOrder: Math.max(1, Math.min(1000, video.sortOrder ?? 1)),
      published: video.published !== false,
    };

    return saveMysqlItem('videos', clean, (prev, saved) => {
      const exists = prev.videos.some((v) => v.id === saved.id);
      const next = exists
        ? prev.videos.map((v) => (v.id === saved.id ? saved : v))
        : [...prev.videos, saved];
      return {
        ...prev,
        videos: next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteVideo = async (id: string) => {
    await deleteMysqlItem('videos', id, (prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
    }));
  };

  const createTeamAccount = async (
    input: CreateTeamAccountInput
  ): Promise<{ ok: boolean; error?: string }> => {
    if (backendMode === 'mysql') {
      if (!authToken) return { ok: false, error: 'Authentication required.' };
      const res = await fetchApiJson<{ ok?: boolean; account?: AdminUser; error?: string }>(
        '/api/team.php',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
        authToken
      );
      if (!res.isJson || !res.data?.ok || !res.data.account) {
        return { ok: false, error: res.data?.error || 'Failed to create account.' };
      }
      setMysqlAdminsList((prev) => [...prev, res.data!.account!]);
      return { ok: true };
    }

    const normalized = input.email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      return { ok: false, error: 'Valid email address required.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (localAccounts.some((a) => a.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const salt = randomHex(16);
    const passwordHash = await hashLocalPassword(salt, input.password);
    const now = new Date().toISOString();
    const newAccount: StoredLocalAdminAccount = {
      uid: `admin-${randomHex(8)}`,
      email: normalized,
      displayName: clampStr(input.displayName, 120, 'Division Manager'),
      role: input.role,
      assignedDivision: input.role === 'super_admin' ? 'all' : input.assignedDivision,
      active: true,
      salt,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    persistLocalAccounts((prev) => [...prev, newAccount]);
    return { ok: true };
  };

  const toggleTeamAccountActive = async (uid: string) => {
    if (currentAdmin?.uid === uid) return;

    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean; active?: boolean }>(
        '/api/team.php',
        {
          method: 'PATCH',
          body: JSON.stringify({ uid }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        const nextActive = Boolean(res.data.active);
        setMysqlAdminsList((prev) =>
          prev.map((acc) => (acc.uid === uid ? { ...acc, active: nextActive } : acc))
        );
      }
      return;
    }

    const now = new Date().toISOString();
    persistLocalAccounts((prev) =>
      prev.map((acc) => (acc.uid === uid ? { ...acc, active: !acc.active, updatedAt: now } : acc))
    );
  };

  const deleteTeamAccount = async (uid: string) => {
    if (currentAdmin?.uid === uid) return;

    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean }>(
        `/api/team.php?uid=${encodeURIComponent(uid)}`,
        {
          method: 'DELETE',
          body: JSON.stringify({ uid }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        setMysqlAdminsList((prev) => prev.filter((acc) => acc.uid !== uid));
      }
      return;
    }

    persistLocalAccounts((prev) => prev.filter((acc) => acc.uid !== uid));
  };

  const resetCmsToDefaults = async () => {
    const defaults = buildDefaultCmsData();
    if (backendMode === 'mysql') {
      if (!authToken) return;
      const res = await fetchApiJson<{ ok?: boolean }>(
        '/api/cms.php',
        {
          method: 'POST',
          body: JSON.stringify({ action: 'seed', replace: true, cms: defaults }),
        },
        authToken
      );
      if (res.isJson && res.data?.ok) {
        setMysqlSeeded(true);
        setCmsData(defaults);
      }
      return;
    }
    persistLocalCms(() => defaults);
  };

  const inquiries = backendMode === 'mysql' ? mysqlInquiries : localInquiries;
  const admins = useMemo(
    () => (backendMode === 'mysql' ? mysqlAdminsList : localAccounts.map(stripLocalSecrets)),
    [backendMode, mysqlAdminsList, localAccounts]
  );

  const exportCmsBackupJson = (): string => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        cms: cmsData,
        inquiries,
      },
      null,
      2
    );
  };

  const importCmsBackupJson = async (
    rawJson: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const parsed = JSON.parse(rawJson) as {
        cms?: Partial<StoredCmsData>;
        inquiries?: InquiryItem[];
      };
      if (!parsed || typeof parsed !== 'object' || !parsed.cms) {
        return { ok: false, error: 'Invalid backup file structure.' };
      }
      const defaults = buildDefaultCmsData();
      const mergedCms: StoredCmsData = {
        settings: parsed.cms.settings
          ? { ...defaults.settings, ...parsed.cms.settings }
          : defaults.settings,
        slides:
          Array.isArray(parsed.cms.slides) && parsed.cms.slides.length > 0
            ? parsed.cms.slides
            : defaults.slides,
        products:
          Array.isArray(parsed.cms.products) && parsed.cms.products.length > 0
            ? parsed.cms.products
            : defaults.products,
        hubs:
          Array.isArray(parsed.cms.hubs) && parsed.cms.hubs.length > 0
            ? parsed.cms.hubs
            : defaults.hubs,
        leadership:
          Array.isArray(parsed.cms.leadership) && parsed.cms.leadership.length > 0
            ? parsed.cms.leadership
            : defaults.leadership,
        certifications:
          Array.isArray(parsed.cms.certifications) && parsed.cms.certifications.length > 0
            ? parsed.cms.certifications
            : defaults.certifications,
        videos: Array.isArray(parsed.cms.videos) ? parsed.cms.videos : defaults.videos,
      };

      if (backendMode === 'mysql') {
        if (!authToken) return { ok: false, error: 'Authentication required.' };
        const res = await fetchApiJson<{ ok?: boolean; error?: string }>(
          '/api/cms.php',
          {
            method: 'POST',
            body: JSON.stringify({
              action: 'import_backup',
              replace: true,
              cms: mergedCms,
              inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
            }),
          },
          authToken
        );
        if (!res.isJson || !res.data?.ok) {
          return { ok: false, error: res.data?.error || 'Failed to restore backup to MySQL.' };
        }
        setMysqlSeeded(true);
        setCmsData(mergedCms);
        await loadMysqlProtectedData(authToken, currentAdmin?.role || 'super_admin');
        return { ok: true };
      }

      persistLocalCms(() => mergedCms);
      if (Array.isArray(parsed.inquiries)) {
        persistLocalInquiries(() => parsed.inquiries || []);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup file.' };
    }
  };

  const slides = useMemo(
    () =>
      cmsData.slides
        .filter((s) => s.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.slides]
  );

  const products = useMemo(
    () =>
      cmsData.products
        .filter((p) => p.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.products]
  );

  const hubs = useMemo(
    () =>
      cmsData.hubs
        .filter((h) => h.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.hubs]
  );

  const leadership = useMemo(
    () =>
      cmsData.leadership
        .filter((m) => m.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.leadership]
  );

  const certifications = useMemo(
    () =>
      cmsData.certifications
        .filter((c) => c.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.certifications]
  );

  const videos = useMemo(
    () =>
      cmsData.videos
        .filter((v) => v.published !== false)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [cmsData.videos]
  );

  return (
    <CmsContext.Provider
      value={{
        backendMode,
        mysqlSeeded,
        settings: cmsData.settings,
        slides,
        products,
        hubs,
        leadership,
        certifications,
        videos,
        allSlides: cmsData.slides,
        allProducts: cmsData.products,
        allHubs: cmsData.hubs,
        allLeadership: cmsData.leadership,
        allCertifications: cmsData.certifications,
        allVideos: cmsData.videos,
        inquiries,
        admins,
        currentAdmin,
        hasAnyAdminSetup,
        authReady,
        authError,
        isAdmin,
        isSuperAdmin,
        signInWithEmailPassword,
        setupInitialAdmin,
        resetLocalAuthStore,
        signOutAdmin,
        submitInquiry,
        updateInquiry,
        deleteInquiry,
        seedDefaultsToMysql,
        saveSettings,
        saveSlide,
        deleteSlide,
        saveProduct,
        deleteProduct,
        saveHub,
        deleteHub,
        saveLeadership,
        deleteLeadership,
        uploadLeadershipPhoto,
        uploadBrandAsset,
        saveCertification,
        deleteCertification,
        saveVideo,
        deleteVideo,
        uploadVideoFile,
        createTeamAccount,
        toggleTeamAccountActive,
        deleteTeamAccount,
        resetCmsToDefaults,
        exportCmsBackupJson,
        importCmsBackupJson,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}

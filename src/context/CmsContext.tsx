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
} from '../types';
import { DEPARTMENT_ROUTING } from '../data/corporateData';
import {
  clampStr,
  getDefaultCertifications,
  getDefaultCmsSettings,
  getDefaultHubs,
  getDefaultLeadership,
  getDefaultProducts,
  getDefaultSlides,
  sanitizeId,
  sanitizeLangMap,
} from '../utils/cmsPayload';

export const DEFAULT_ADMIN_EMAIL = 'elitebanglabridge@gmail.com';

const STORAGE_CMS_KEY = 'ebbti_cms_store_v1';
const STORAGE_INQUIRIES_KEY = 'ebbti_inquiries_v1';
const STORAGE_ACCOUNTS_KEY = 'ebbti_admin_accounts_v1';
const STORAGE_SESSION_KEY = 'ebbti_admin_session_v1';

interface StoredAdminAccount extends AdminUser {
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
  // Published collections for public views
  settings: CmsSettings;
  slides: HeroSlide[];
  products: ProductItem[];
  hubs: GlobalHub[];
  leadership: LeadershipMember[];
  certifications: CertificationItem[];

  // Full collections (including hidden/unpublished) for Admin CMS
  allSlides: HeroSlide[];
  allProducts: ProductItem[];
  allHubs: GlobalHub[];
  allLeadership: LeadershipMember[];
  allCertifications: CertificationItem[];
  inquiries: InquiryItem[];
  admins: AdminUser[];

  // Auth state & helpers
  currentAdmin: AdminUser | null;
  hasAnyAdminSetup: boolean;
  authReady: boolean;
  authError: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signInWithEmailPassword: (email: string, password: string) => Promise<boolean>;
  setupInitialAdmin: (email: string, password: string, displayName?: string) => Promise<boolean>;
  resetLocalAuthStore: () => void;
  signOutAdmin: () => void;

  // Inquiry CRM actions
  submitInquiry: (input: SubmitInquiryInput) => Promise<void>;
  updateInquiry: (id: string, patch: Partial<InquiryItem>) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // CMS CRUD actions
  saveSettings: (next: CmsSettings) => Promise<void>;
  saveSlide: (slide: HeroSlide) => Promise<void>;
  deleteSlide: (id: string) => Promise<void>;
  saveProduct: (prod: ProductItem) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveHub: (hub: GlobalHub) => Promise<void>;
  deleteHub: (id: string) => Promise<void>;
  saveLeadership: (member: LeadershipMember) => Promise<void>;
  deleteLeadership: (id: string) => Promise<void>;
  saveCertification: (cert: CertificationItem) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;

  // Team management actions
  createTeamAccount: (input: CreateTeamAccountInput) => Promise<{ ok: boolean; error?: string }>;
  toggleTeamAccountActive: (uid: string) => Promise<void>;
  deleteTeamAccount: (uid: string) => Promise<void>;

  // Backup & Reset utilities
  resetCmsToDefaults: () => void;
  exportCmsBackupJson: () => string;
  importCmsBackupJson: (rawJson: string) => { ok: boolean; error?: string };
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

// Pure JS SHA-256 fallback in case browser runs over non-HTTPS plain http:// where crypto.subtle is undefined
function sha256PureJs(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate += 1) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      primeCounter += 1;
    }
  }

  let input = ascii + '\x80';
  while ((input.length % 64) - 56) input += '\x00';
  for (let i = 0; i < input.length; i += 1) {
    const j = input.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i += 1) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash.unshift((temp1 + temp2) | 0);
      hash.pop();
      hash[4] = (hash[4] + temp1) | 0;
    }

    for (let i = 0; i < 8; i += 1) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i += 1) {
    for (let j = 3; j + 1; j -= 1) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashPassword(salt: string, password: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const utf8 = unescape(encodeURIComponent(payload));
  return sha256PureJs(utf8);
}

function stripSecrets(acc: StoredAdminAccount): AdminUser {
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

export function CmsProvider({ children }: { children: ReactNode }) {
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
    };
  });

  const [inquiries, setInquiries] = useState<InquiryItem[]>(() => {
    const stored = readJsonStorage<InquiryItem[]>(STORAGE_INQUIRIES_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [accounts, setAccounts] = useState<StoredAdminAccount[]>(() => {
    const stored = readJsonStorage<StoredAdminAccount[]>(STORAGE_ACCOUNTS_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [sessionUid, setSessionUid] = useState<string | null>(() => {
    try {
      return (
        window.sessionStorage.getItem(STORAGE_SESSION_KEY) ||
        window.localStorage.getItem(STORAGE_SESSION_KEY) ||
        null
      );
    } catch {
      return null;
    }
  });

  const [authReady] = useState(true);
  const [authError, setAuthError] = useState('');

  const persistCms = useCallback((updater: (prev: StoredCmsData) => StoredCmsData) => {
    setCmsData((prev) => {
      const next = updater(prev);
      writeJsonStorage(STORAGE_CMS_KEY, next);
      return next;
    });
  }, []);

  const persistInquiries = useCallback((updater: (prev: InquiryItem[]) => InquiryItem[]) => {
    setInquiries((prev) => {
      const next = updater(prev);
      writeJsonStorage(STORAGE_INQUIRIES_KEY, next);
      return next;
    });
  }, []);

  const persistAccounts = useCallback(
    (updater: (prev: StoredAdminAccount[]) => StoredAdminAccount[]) => {
      setAccounts((prev) => {
        const next = updater(prev);
        writeJsonStorage(STORAGE_ACCOUNTS_KEY, next);
        return next;
      });
    },
    []
  );

  // Sync changes across open browser tabs on the same domain
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_CMS_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<StoredCmsData>;
          const defaults = buildDefaultCmsData();
          setCmsData({
            settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
            slides: parsed.slides || defaults.slides,
            products: parsed.products || defaults.products,
            hubs: parsed.hubs || defaults.hubs,
            leadership: parsed.leadership || defaults.leadership,
            certifications: parsed.certifications || defaults.certifications,
          });
        } catch {
          // ignore malformed sync
        }
      } else if (e.key === STORAGE_INQUIRIES_KEY && e.newValue) {
        try {
          setInquiries(JSON.parse(e.newValue) as InquiryItem[]);
        } catch {
          // ignore
        }
      } else if (e.key === STORAGE_ACCOUNTS_KEY && e.newValue) {
        try {
          setAccounts(JSON.parse(e.newValue) as StoredAdminAccount[]);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentAdmin = useMemo(() => {
    if (!sessionUid) return null;
    const found = accounts.find((a) => a.uid === sessionUid && a.active);
    return found ? stripSecrets(found) : null;
  }, [accounts, sessionUid]);

  const setActiveSession = (uid: string | null) => {
    setSessionUid(uid);
    try {
      if (uid) {
        window.sessionStorage.setItem(STORAGE_SESSION_KEY, uid);
        window.localStorage.setItem(STORAGE_SESSION_KEY, uid);
      } else {
        window.sessionStorage.removeItem(STORAGE_SESSION_KEY);
        window.localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const signInWithEmailPassword = async (email: string, password: string): Promise<boolean> => {
    setAuthError('');
    const normalized = email.trim().toLowerCase();
    const account = accounts.find((a) => a.email.toLowerCase() === normalized);
    if (!account) {
      setAuthError(
        'এই ইমেইলে কোনো অ্যাডমিন অ্যাকাউন্ট সেটআপ করা নেই। প্রথমবার হলে "Create Password" ট্যাব ব্যবহার করুন।'
      );
      return false;
    }
    if (!account.active) {
      setAuthError('আপনার অ্যাডমিন অ্যাকাউন্টটি নিষ্ক্রিয় (Disabled) রয়েছে।');
      return false;
    }
    const computedHash = await hashPassword(account.salt, password);
    if (computedHash !== account.passwordHash) {
      setAuthError('পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।');
      return false;
    }
    setActiveSession(account.uid);
    return true;
  };

  const setupInitialAdmin = async (
    email: string,
    password: string,
    displayName?: string
  ): Promise<boolean> => {
    setAuthError('');
    if (accounts.length > 0) {
      setAuthError(
        'অ্যাডমিন অ্যাকাউন্ট ইতিমধ্যে সেটআপ করা আছে। Sign In ট্যাব দিয়ে লগইন করুন।'
      );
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
    const passwordHash = await hashPassword(salt, password);
    const now = new Date().toISOString();
    const uid = `admin-${randomHex(8)}`;
    const newAccount: StoredAdminAccount = {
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
    persistAccounts(() => [newAccount]);
    setActiveSession(uid);
    return true;
  };

  const resetLocalAuthStore = () => {
    persistAccounts(() => []);
    setActiveSession(null);
    setAuthError('');
  };

  const signOutAdmin = () => {
    setActiveSession(null);
    setAuthError('');
  };

  const submitInquiry = async (input: SubmitInquiryInput) => {
    const safeTicketId = sanitizeId(input.ticketId, 'EBBTI-RFQ').slice(0, 40);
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

    persistInquiries((prev) => [item, ...prev.filter((p) => p.id !== item.id)]);
  };

  const updateInquiry = async (id: string, patch: Partial<InquiryItem>) => {
    const now = new Date().toISOString();
    persistInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: now } : item))
    );
  };

  const deleteInquiry = async (id: string) => {
    persistInquiries((prev) => prev.filter((item) => item.id !== id));
  };

  const saveSettings = async (next: CmsSettings) => {
    persistCms((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        id: 'main',
        brandFull: clampStr(next.brandFull, 140),
        brandShort: clampStr(next.brandShort, 24),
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
      },
    }));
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
    persistCms((prev) => {
      const exists = prev.slides.some((s) => s.id === clean.id);
      const nextSlides = exists
        ? prev.slides.map((s) => (s.id === clean.id ? clean : s))
        : [...prev.slides, clean];
      return {
        ...prev,
        slides: nextSlides.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteSlide = async (id: string) => {
    persistCms((prev) => ({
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
    persistCms((prev) => {
      const exists = prev.products.some((p) => p.id === clean.id);
      const nextProducts = exists
        ? prev.products.map((p) => (p.id === clean.id ? clean : p))
        : [...prev.products, clean];
      return {
        ...prev,
        products: nextProducts.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteProduct = async (id: string) => {
    persistCms((prev) => ({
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
    persistCms((prev) => {
      const exists = prev.hubs.some((h) => h.id === clean.id);
      const nextHubs = exists
        ? prev.hubs.map((h) => (h.id === clean.id ? clean : h))
        : [...prev.hubs, clean];
      return {
        ...prev,
        hubs: nextHubs.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteHub = async (id: string) => {
    persistCms((prev) => ({
      ...prev,
      hubs: prev.hubs.filter((h) => h.id !== id),
    }));
  };

  const saveLeadership = async (member: LeadershipMember) => {
    const clean: LeadershipMember = {
      ...member,
      id: sanitizeId(member.id, 'leader'),
      initials: clampStr(member.initials, 6, 'EB'),
      name: sanitizeLangMap(member.name),
      role: sanitizeLangMap(member.role),
      tenure: clampStr(member.tenure, 60),
      background: sanitizeLangMap(member.background),
    };
    persistCms((prev) => {
      const exists = prev.leadership.some((m) => m.id === clean.id);
      const nextList = exists
        ? prev.leadership.map((m) => (m.id === clean.id ? clean : m))
        : [...prev.leadership, clean];
      return {
        ...prev,
        leadership: nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteLeadership = async (id: string) => {
    persistCms((prev) => ({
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
    persistCms((prev) => {
      const exists = prev.certifications.some((c) => c.id === clean.id);
      const nextList = exists
        ? prev.certifications.map((c) => (c.id === clean.id ? clean : c))
        : [...prev.certifications, clean];
      return {
        ...prev,
        certifications: nextList.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      };
    });
  };

  const deleteCertification = async (id: string) => {
    persistCms((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  const createTeamAccount = async (
    input: CreateTeamAccountInput
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalized = input.email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      return { ok: false, error: 'Valid email address required.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (accounts.some((a) => a.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const salt = randomHex(16);
    const passwordHash = await hashPassword(salt, input.password);
    const now = new Date().toISOString();
    const newAccount: StoredAdminAccount = {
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
    persistAccounts((prev) => [...prev, newAccount]);
    return { ok: true };
  };

  const toggleTeamAccountActive = async (uid: string) => {
    if (currentAdmin?.uid === uid) return;
    const now = new Date().toISOString();
    persistAccounts((prev) =>
      prev.map((acc) => (acc.uid === uid ? { ...acc, active: !acc.active, updatedAt: now } : acc))
    );
  };

  const deleteTeamAccount = async (uid: string) => {
    if (currentAdmin?.uid === uid) return;
    persistAccounts((prev) => prev.filter((acc) => acc.uid !== uid));
  };

  const resetCmsToDefaults = () => {
    const defaults = buildDefaultCmsData();
    persistCms(() => defaults);
  };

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

  const importCmsBackupJson = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as {
        cms?: Partial<StoredCmsData>;
        inquiries?: InquiryItem[];
      };
      if (!parsed || typeof parsed !== 'object' || !parsed.cms) {
        return { ok: false, error: 'Invalid backup file structure.' };
      }
      const defaults = buildDefaultCmsData();
      persistCms(() => ({
        settings: parsed.cms?.settings
          ? { ...defaults.settings, ...parsed.cms.settings }
          : defaults.settings,
        slides:
          Array.isArray(parsed.cms?.slides) && parsed.cms.slides.length > 0
            ? parsed.cms.slides
            : defaults.slides,
        products:
          Array.isArray(parsed.cms?.products) && parsed.cms.products.length > 0
            ? parsed.cms.products
            : defaults.products,
        hubs:
          Array.isArray(parsed.cms?.hubs) && parsed.cms.hubs.length > 0
            ? parsed.cms.hubs
            : defaults.hubs,
        leadership:
          Array.isArray(parsed.cms?.leadership) && parsed.cms.leadership.length > 0
            ? parsed.cms.leadership
            : defaults.leadership,
        certifications:
          Array.isArray(parsed.cms?.certifications) && parsed.cms.certifications.length > 0
            ? parsed.cms.certifications
            : defaults.certifications,
      }));
      if (Array.isArray(parsed.inquiries)) {
        persistInquiries(() => parsed.inquiries || []);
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

  const admins = useMemo(() => accounts.map(stripSecrets), [accounts]);
  const isAdmin = Boolean(currentAdmin && currentAdmin.active);
  const isSuperAdmin = Boolean(currentAdmin && currentAdmin.active && currentAdmin.role === 'super_admin');

  return (
    <CmsContext.Provider
      value={{
        settings: cmsData.settings,
        slides,
        products,
        hubs,
        leadership,
        certifications,
        allSlides: cmsData.slides,
        allProducts: cmsData.products,
        allHubs: cmsData.hubs,
        allLeadership: cmsData.leadership,
        allCertifications: cmsData.certifications,
        inquiries,
        admins,
        currentAdmin,
        hasAnyAdminSetup: accounts.length > 0,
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
        saveSettings,
        saveSlide,
        deleteSlide,
        saveProduct,
        deleteProduct,
        saveHub,
        deleteHub,
        saveLeadership,
        deleteLeadership,
        saveCertification,
        deleteCertification,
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

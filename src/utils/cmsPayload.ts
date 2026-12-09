import {
  CertificationItem,
  CmsSettings,
  DivisionId,
  GlobalHub,
  HeroSlide,
  Language,
  LeadershipMember,
  LocalizedText,
  ProductItem,
  VideoItem,
} from '../types';
import {
  CERTIFICATIONS,
  COMPANY_CONTACT,
  COMPANY_PROFILE_PDF,
  GLOBAL_HUBS,
  HERO_SLIDES,
  LEADERSHIP_TEAM,
  PRODUCTS,
} from '../data/corporateData';
import { TRANSLATIONS } from '../data/translations';

export function clampStr(val: string | undefined | null, maxLen: number, fallback = ''): string {
  const s = (val ?? fallback).toString().trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeImageUrl(raw: string | undefined | null): string {
  const url = (raw ?? '').toString().trim();
  if (!url) return '';
  if (url.startsWith('/')) {
    return url.slice(0, 400);
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return url.slice(0, 400);
    }
  } catch {
    return '';
  }
  return '';
}

export function extractYouTubeId(raw: string | undefined | null): string {
  const input = (raw ?? '').toString().trim();
  if (!input) return '';
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return input;
  }
  try {
    const parsed = new URL(input);
    const host = parsed.hostname.toLowerCase();
    let candidate = '';
    if (host === 'youtu.be' || host === 'www.youtu.be') {
      candidate = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } else if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com' ||
      host === 'www.youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else {
        const segs = parsed.pathname.replace(/^\/+/, '').split('/');
        if (['embed', 'shorts', 'live', 'v'].includes(segs[0] || '') && segs[1]) {
          candidate = segs[1];
        }
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : '';
  } catch {
    return '';
  }
}

export function getYouTubeEmbedUrl(videoId: string): string {
  const clean = extractYouTubeId(videoId);
  return clean ? `https://www.youtube.com/embed/${clean}?rel=0` : '';
}

export function getYouTubeThumbUrl(videoId: string): string {
  const clean = extractYouTubeId(videoId);
  return clean ? `https://i.ytimg.com/vi/${clean}/hqdefault.jpg` : '';
}

export function buildLangMap(
  en: string,
  bn?: string,
  existing?: Partial<LocalizedText>
): LocalizedText {
  const safeEn = clampStr(en, 1000, 'Untitled');
  const safeBn = clampStr(bn ?? existing?.bn ?? safeEn, 1000, safeEn);
  return {
    en: safeEn,
    bn: safeBn,
    de: clampStr(existing?.de || safeEn, 1000, safeEn),
    ru: clampStr(existing?.ru || safeEn, 1000, safeEn),
    ar: clampStr(existing?.ar || safeEn, 1000, safeEn),
    zh: clampStr(existing?.zh || safeEn, 1000, safeEn),
    fr: clampStr(existing?.fr || safeEn, 1000, safeEn),
  };
}

export function sanitizeLangMap(m: Partial<Record<Language, string>>): LocalizedText {
  const en = clampStr(m.en, 1000, 'Untitled');
  return {
    en,
    bn: clampStr(m.bn ?? en, 1000, en),
    de: clampStr(m.de ?? en, 1000, en),
    ru: clampStr(m.ru ?? en, 1000, en),
    ar: clampStr(m.ar ?? en, 1000, en),
    zh: clampStr(m.zh ?? en, 1000, en),
    fr: clampStr(m.fr ?? en, 1000, en),
  };
}

export function getDefaultCmsSettings(): CmsSettings {
  return {
    id: 'main',
    brandFull: COMPANY_CONTACT.brandFull,
    brandShort: COMPANY_CONTACT.brandShort,
    logoUrl: '',
    faviconUrl: '',
    motto: COMPANY_CONTACT.motto,
    website: COMPANY_CONTACT.website,
    email: COMPANY_CONTACT.email,
    phone: COMPANY_CONTACT.phone,
    address: COMPANY_CONTACT.address,
    profilePdfUrl: COMPANY_PROFILE_PDF,
    headlineEn: TRANSLATIONS.en.hero.headline,
    headlineBn: TRANSLATIONS.bn.hero.headline,
    subheadlineEn: TRANSLATIONS.en.hero.subheadline,
    subheadlineBn: TRANSLATIONS.bn.hero.subheadline,
    kpis: TRANSLATIONS.en.hero.kpis.slice(0, 4).map((kpi, idx) => ({
      value: clampStr(kpi.value, 60, '0'),
      labelEn: clampStr(kpi.label, 120, 'Metric'),
      labelBn: clampStr(TRANSLATIONS.bn.hero.kpis[idx]?.label || kpi.label, 160, 'তথ্য'),
    })),
    isPublic: true,
  };
}

export function getDefaultSlides(): HeroSlide[] {
  return HERO_SLIDES.map((s, idx) => ({
    ...s,
    sortOrder: idx + 1,
    published: true,
  }));
}

export function getDefaultProducts(): ProductItem[] {
  return PRODUCTS.map((p, idx) => ({
    ...p,
    sortOrder: idx + 1,
    published: true,
  }));
}

export function getDefaultHubs(): GlobalHub[] {
  return GLOBAL_HUBS.map((h, idx) => ({
    ...h,
    sortOrder: idx + 1,
    published: true,
  }));
}

export function getDefaultLeadership(): LeadershipMember[] {
  return LEADERSHIP_TEAM.map((m, idx) => ({
    ...m,
    sortOrder: idx + 1,
    published: true,
  }));
}

export function getDefaultCertifications(): CertificationItem[] {
  return CERTIFICATIONS.map((c, idx) => ({
    ...c,
    sortOrder: idx + 1,
    published: true,
  }));
}

export function getDefaultVideos(): VideoItem[] {
  return [];
}

export const DIVISION_OPTIONS: Array<{ id: DivisionId; labelEn: string; labelBn: string }> = [
  { id: 'solar-epc', labelEn: '01. Solar Power & Renewable Energy (EPC)', labelBn: '০১. সোলার পাওয়ার ও নবায়নযোগ্য জ্বালানি (EPC)' },
  { id: 'ceylon-tea', labelEn: '02. Pure Ceylon Tea Trading & Export', labelBn: '০২. পিওর সিলন টি ট্রেডিং ও এক্সপোর্ট' },
  { id: 'port-logistics', labelEn: '03. Port C&F & Supply Chain Logistics', labelBn: '০৩. পোর্ট সিএন্ডএফ ও সাপ্লাই চেইন লজিস্টিকস' },
  { id: 'garments-qc', labelEn: '04. Apparel Sourcing & Quality Inspection', labelBn: '০৪. গার্মেন্টস সোর্সিং ও কোয়ালিটি ইন্সপেকশন' },
  { id: 'investment-advisory', labelEn: '05. Investment Legal Advisory (FDI)', labelBn: '০৫. ইনভেস্টমেন্ট লিগ্যাল অ্যাডভাইজরি (FDI)' },
  { id: 'australian-visa', labelEn: '06. Australian Skilled Mobility (Subclass 482)', labelBn: '০৬. অস্ট্রেলিয়ান স্কিলড মোবিলিটি (Subclass 482)' },
];

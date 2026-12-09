export type Language = 'en' | 'bn' | 'de' | 'ru' | 'ar' | 'zh' | 'fr';

export type PageId = 'home' | 'about' | 'divisions' | 'catalog' | 'network' | 'contact' | 'admin';

export type DivisionId =
  | 'solar-epc'
  | 'ceylon-tea'
  | 'port-logistics'
  | 'garments-qc'
  | 'investment-advisory'
  | 'australian-visa';

export type ProductCategory = 'all' | 'solar' | 'tea' | 'apparel' | 'logistics';

export type LocalizedText = Record<Language, string>;

export interface DepartmentRoute {
  division: DivisionId;
  deskName: Record<Language, string>;
  deskEmail: string;
  leadOfficer: string;
  sla: string;
}

export interface HeroSlide {
  id: string;
  division: DivisionId;
  image: string;
  badge: Record<Language, string>;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  highlights: string[];
  sortOrder?: number;
  published?: boolean;
}

export interface ProductItem {
  id: string;
  sku: string;
  division: DivisionId;
  category: Exclude<ProductCategory, 'all'>;
  hsCode: string;
  moq: string;
  moqNumeric: number;
  unit: string;
  leadTime: string;
  origin: string;
  standards: string[];
  packaging: string;
  image: string;
  name: Record<Language, string>;
  summary: Record<Language, string>;
  specifications: Array<{
    label: Record<Language, string>;
    value: string;
  }>;
  sortOrder?: number;
  published?: boolean;
}

export interface GlobalHub {
  id: string;
  region: 'south-asia' | 'europe' | 'cis' | 'australia';
  city: Record<Language, string>;
  country: Record<Language, string>;
  role: Record<Language, string>;
  portCode: string;
  annualVolume: string;
  customsSla: string;
  activeCorridors: string[];
  commodities: Record<Language, string>;
  coordinates: { x: number; y: number };
  address: string;
  deskEmail: string;
  sortOrder?: number;
  published?: boolean;
}

export interface CertificationItem {
  id: string;
  code: string;
  authority: string;
  validUntil: string;
  scope: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  sortOrder?: number;
  published?: boolean;
}

export interface LeadershipMember {
  id: string;
  initials: string;
  image?: string;
  name: Record<Language, string>;
  role: Record<Language, string>;
  tenure: string;
  background: Record<Language, string>;
  sortOrder?: number;
  published?: boolean;
}

export type VideoSourceType = 'youtube' | 'upload';

export interface VideoItem {
  id: string;
  sourceType: VideoSourceType;
  youtubeId?: string;
  url: string;
  thumbnailUrl?: string;
  division?: DivisionId | 'corporate';
  title: Record<Language, string>;
  description: Record<Language, string>;
  duration?: string;
  sortOrder?: number;
  published?: boolean;
}

export interface RfqPrefill {
  division?: DivisionId;
  productId?: string;
  mode?: 'rfq' | 'meeting';
  notes?: string;
}

export interface CmsKpiItem {
  value: string;
  labelEn: string;
  labelBn: string;
}

export interface CmsSettings {
  id: string;
  brandFull: string;
  brandShort: string;
  logoUrl?: string;
  faviconUrl?: string;
  motto: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  profilePdfUrl: string;
  headlineEn: string;
  headlineBn: string;
  subheadlineEn: string;
  subheadlineBn: string;
  kpis: CmsKpiItem[];
  isPublic: boolean;
}

export type InquiryStatus = 'new' | 'reviewing' | 'quoted' | 'closed';

export type InquirySource = 'contact-rfq' | 'contact-meeting' | 'vertical-hub';

export interface InquiryItem {
  id: string;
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
  status: InquiryStatus;
  assignedEmail: string;
  assignedOfficer?: string;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type AdminRole = 'super_admin' | 'division_manager';

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  assignedDivision: 'all' | DivisionId;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}


import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Globe2,
  Images,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  CmsSettings,
  DivisionId,
  GlobalHub,
  HeroSlide,
  LeadershipMember,
} from '../../types';
import { IMAGES } from '../../data/corporateData';
import {
  DIVISION_OPTIONS,
  buildLangMap,
  clampStr,
  sanitizeId,
} from '../../utils/cmsPayload';

interface SiteContentCmsTabProps {
  uiLang: 'en' | 'bn';
}

type ContentSubTab = 'settings' | 'slides' | 'hubs' | 'about';

export function SiteContentCmsTab({ uiLang }: SiteContentCmsTabProps) {
  const {
    settings,
    allSlides,
    allHubs,
    allLeadership,
    allCertifications,
    isSuperAdmin,
    saveSettings,
    saveSlide,
    deleteSlide,
    saveHub,
    deleteHub,
    saveLeadership,
    deleteLeadership,
    saveCertification,
  } = useCms();

  const [subTab, setSubTab] = useState<ContentSubTab>('settings');
  const [savedNotice, setSavedNotice] = useState('');

  // --- Settings State ---
  const [formSettings, setFormSettings] = useState<CmsSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  const handleSaveSettings = async () => {
    if (!isSuperAdmin) return;
    setSavingSettings(true);
    setSavedNotice('');
    try {
      await saveSettings(formSettings);
      setSavedNotice(uiLang === 'bn' ? 'সাইট সেটিংস সংরক্ষিত হয়েছে' : 'Site settings updated');
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Slides State ---
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [slideTitleEn, setSlideTitleEn] = useState('');
  const [slideTitleBn, setSlideTitleBn] = useState('');
  const [slideSubEn, setSlideSubEn] = useState('');
  const [slideSubBn, setSlideSubBn] = useState('');
  const [slideBadgeEn, setSlideBadgeEn] = useState('');
  const [slideBadgeBn, setSlideBadgeBn] = useState('');
  const [slideDivision, setSlideDivision] = useState<DivisionId>('solar-epc');
  const [slideImage, setSlideImage] = useState(IMAGES.heroSolar);
  const [slideHighlights, setSlideHighlights] = useState('');
  const [slidePublished, setSlidePublished] = useState(true);
  const [slideOrder, setSlideOrder] = useState(1);

  const openSlideEditor = (slide: HeroSlide | null) => {
    if (!slide) {
      setEditingSlide({
        id: `slide-${Date.now()}`,
        division: 'solar-epc',
        image: IMAGES.heroSolar,
        badge: buildLangMap('01 · Sector'),
        title: buildLangMap('New Hero Slide'),
        subtitle: buildLangMap('Slide description'),
        highlights: ['ISO Certified', 'Global Trade'],
        sortOrder: allSlides.length + 1,
        published: true,
      });
      setSlideTitleEn('');
      setSlideTitleBn('');
      setSlideSubEn('');
      setSlideSubBn('');
      setSlideBadgeEn('06 · Strategic Sector');
      setSlideBadgeBn('০৬ · কৌশলগত খাত');
      setSlideDivision('solar-epc');
      setSlideImage(IMAGES.heroSolar);
      setSlideHighlights('Direct Export, ISO Certified');
      setSlidePublished(true);
      setSlideOrder(allSlides.length + 1);
      return;
    }
    setEditingSlide(slide);
    setSlideTitleEn(slide.title.en);
    setSlideTitleBn(slide.title.bn);
    setSlideSubEn(slide.subtitle.en);
    setSlideSubBn(slide.subtitle.bn);
    setSlideBadgeEn(slide.badge.en);
    setSlideBadgeBn(slide.badge.bn);
    setSlideDivision(slide.division);
    setSlideImage(slide.image);
    setSlideHighlights(slide.highlights.join(', '));
    setSlidePublished(slide.published !== false);
    setSlideOrder(slide.sortOrder ?? 1);
  };

  const handleSaveSlide = async () => {
    if (!editingSlide) return;
    await saveSlide({
      id: sanitizeId(editingSlide.id, 'slide'),
      division: slideDivision,
      image: clampStr(slideImage, 400, IMAGES.heroSolar),
      badge: buildLangMap(slideBadgeEn, slideBadgeBn, editingSlide.badge),
      title: buildLangMap(slideTitleEn, slideTitleBn, editingSlide.title),
      subtitle: buildLangMap(slideSubEn, slideSubBn, editingSlide.subtitle),
      highlights: slideHighlights
        .split(',')
        .map((h) => clampStr(h, 80))
        .filter(Boolean)
        .slice(0, 6),
      sortOrder: Math.max(0, Number(slideOrder) || 1),
      published: slidePublished,
    });
    setEditingSlide(null);
  };

  // --- Hubs State ---
  const [editingHub, setEditingHub] = useState<GlobalHub | null>(null);
  const [hubCityEn, setHubCityEn] = useState('');
  const [hubCityBn, setHubCityBn] = useState('');
  const [hubCountryEn, setHubCountryEn] = useState('');
  const [hubCountryBn, setHubCountryBn] = useState('');
  const [hubRoleEn, setHubRoleEn] = useState('');
  const [hubRoleBn, setHubRoleBn] = useState('');
  const [hubCommoditiesEn, setHubCommoditiesEn] = useState('');
  const [hubCommoditiesBn, setHubCommoditiesBn] = useState('');
  const [hubRegion, setHubRegion] = useState<GlobalHub['region']>('south-asia');
  const [hubPortCode, setHubPortCode] = useState('');
  const [hubVolume, setHubVolume] = useState('');
  const [hubSla, setHubSla] = useState('');
  const [hubEmail, setHubEmail] = useState('');
  const [hubAddress, setHubAddress] = useState('');
  const [hubPublished, setHubPublished] = useState(true);

  const openHubEditor = (hub: GlobalHub | null) => {
    if (!hub) {
      setEditingHub({
        id: `hub-${Date.now()}`,
        region: 'europe',
        city: buildLangMap('City'),
        country: buildLangMap('Country'),
        role: buildLangMap('Regional Trade Desk'),
        portCode: 'PORT',
        annualVolume: '250 TEU',
        customsSla: '24-48h',
        activeCorridors: ['gopalganj-hq'],
        commodities: buildLangMap('Solar, Apparel, Ceylon Tea'),
        coordinates: { x: 520, y: 150 },
        address: 'Trade Center',
        deskEmail: 'info@ebbti.com',
        sortOrder: allHubs.length + 1,
        published: true,
      });
      setHubCityEn('');
      setHubCityBn('');
      setHubCountryEn('');
      setHubCountryBn('');
      setHubRoleEn('');
      setHubRoleBn('');
      setHubCommoditiesEn('');
      setHubCommoditiesBn('');
      setHubRegion('europe');
      setHubPortCode('');
      setHubVolume('');
      setHubSla('24–48h');
      setHubEmail('info@ebbti.com');
      setHubAddress('');
      setHubPublished(true);
      return;
    }
    setEditingHub(hub);
    setHubCityEn(hub.city.en);
    setHubCityBn(hub.city.bn);
    setHubCountryEn(hub.country.en);
    setHubCountryBn(hub.country.bn);
    setHubRoleEn(hub.role.en);
    setHubRoleBn(hub.role.bn);
    setHubCommoditiesEn(hub.commodities.en);
    setHubCommoditiesBn(hub.commodities.bn);
    setHubRegion(hub.region);
    setHubPortCode(hub.portCode);
    setHubVolume(hub.annualVolume);
    setHubSla(hub.customsSla);
    setHubEmail(hub.deskEmail);
    setHubAddress(hub.address);
    setHubPublished(hub.published !== false);
  };

  const handleSaveHub = async () => {
    if (!editingHub || !isSuperAdmin) return;
    await saveHub({
      id: sanitizeId(editingHub.id, 'hub'),
      region: hubRegion,
      city: buildLangMap(hubCityEn, hubCityBn, editingHub.city),
      country: buildLangMap(hubCountryEn, hubCountryBn, editingHub.country),
      role: buildLangMap(hubRoleEn, hubRoleBn, editingHub.role),
      portCode: clampStr(hubPortCode, 60, 'HUB'),
      annualVolume: clampStr(hubVolume, 80, '100+ TEU'),
      customsSla: clampStr(hubSla, 80, '24-48h'),
      activeCorridors: editingHub.activeCorridors.slice(0, 10),
      commodities: buildLangMap(hubCommoditiesEn, hubCommoditiesBn, editingHub.commodities),
      coordinates: editingHub.coordinates,
      address: clampStr(hubAddress, 240, 'Trade Desk'),
      deskEmail: clampStr(hubEmail, 120, 'info@ebbti.com'),
      sortOrder: editingHub.sortOrder ?? 10,
      published: hubPublished,
    });
    setEditingHub(null);
  };

  // --- Leadership State ---
  const [editingLeader, setEditingLeader] = useState<LeadershipMember | null>(null);
  const [ldrInitials, setLdrInitials] = useState('');
  const [ldrNameEn, setLdrNameEn] = useState('');
  const [ldrNameBn, setLdrNameBn] = useState('');
  const [ldrRoleEn, setLdrRoleEn] = useState('');
  const [ldrRoleBn, setLdrRoleBn] = useState('');
  const [ldrTenure, setLdrTenure] = useState('');
  const [ldrBgEn, setLdrBgEn] = useState('');
  const [ldrBgBn, setLdrBgBn] = useState('');

  const handleSaveLeader = async () => {
    if (!editingLeader || !isSuperAdmin) return;
    await saveLeadership({
      id: sanitizeId(editingLeader.id, 'leader'),
      initials: clampStr(ldrInitials, 6, 'EB'),
      name: buildLangMap(ldrNameEn, ldrNameBn, editingLeader.name),
      role: buildLangMap(ldrRoleEn, ldrRoleBn, editingLeader.role),
      tenure: clampStr(ldrTenure, 60, 'Board Member'),
      background: buildLangMap(ldrBgEn, ldrBgBn, editingLeader.background),
      sortOrder: editingLeader.sortOrder ?? 10,
      published: true,
    });
    setEditingLeader(null);
  };

  const displaySlides = [...allSlides].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const displayHubs = [...allHubs].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const displayLeadership = [...allLeadership].sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );
  const displayCerts = [...allCertifications].sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="inline-flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-lg">
        {(
          [
            { id: 'settings', label: uiLang === 'bn' ? 'সাইট ও হিরো সেটিংস' : 'Site & Hero Settings', icon: Settings },
            { id: 'slides', label: uiLang === 'bn' ? 'হিরো স্লাইডার' : 'Hero Slides', icon: Images },
            { id: 'hubs', label: uiLang === 'bn' ? 'গ্লোবাল অফিস ও হাব' : 'Global Hubs', icon: Globe2 },
            { id: 'about', label: uiLang === 'bn' ? 'নেতৃত্ব ও সার্টিফিকেট' : 'Leadership & Certs', icon: Users },
          ] as Array<{ id: ContentSubTab; label: string; icon: typeof Settings }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                active ? 'bg-[#0B1F3A] text-amber-300' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Site & Hero Settings */}
      {subTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-bold text-[#0B1F3A]">
                {uiLang === 'bn' ? 'প্রতিষ্ঠানের মূল তথ্য ও হিরো কনফিগারেশন' : 'Corporate Contact, PDF & Hero Copy'}
              </h3>
              <p className="text-xs text-slate-500">
                {isSuperAdmin
                  ? 'Changes saved here update the Homepage, Footer, and Contact HQ immediately.'
                  : 'Read-only: Super Admin role required to edit global corporate settings.'}
              </p>
            </div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>{savedNotice}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand Full Name</label>
              <input
                type="text"
                value={formSettings.brandFull}
                onChange={(e) => setFormSettings((s) => ({ ...s, brandFull: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Short Brand</label>
              <input
                type="text"
                value={formSettings.brandShort}
                onChange={(e) => setFormSettings((s) => ({ ...s, brandShort: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Phone</label>
              <input
                type="text"
                value={formSettings.phone}
                onChange={(e) => setFormSettings((s) => ({ ...s, phone: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Email</label>
              <input
                type="email"
                value={formSettings.email}
                onChange={(e) => setFormSettings((s) => ({ ...s, email: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Website</label>
              <input
                type="text"
                value={formSettings.website}
                onChange={(e) => setFormSettings((s) => ({ ...s, website: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Profile PDF URL</label>
              <input
                type="text"
                value={formSettings.profilePdfUrl}
                onChange={(e) => setFormSettings((s) => ({ ...s, profilePdfUrl: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 mb-1">Headquarters Address</label>
            <input
              type="text"
              value={formSettings.address}
              onChange={(e) => setFormSettings((s) => ({ ...s, address: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-200">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hero Slogan / Headline (English)</label>
              <input
                type="text"
                value={formSettings.headlineEn}
                onChange={(e) => setFormSettings((s) => ({ ...s, headlineEn: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hero Slogan / Headline (বাংলা)</label>
              <input
                type="text"
                value={formSettings.headlineBn}
                onChange={(e) => setFormSettings((s) => ({ ...s, headlineBn: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hero Subheadline (English)</label>
              <textarea
                rows={2}
                value={formSettings.subheadlineEn}
                onChange={(e) => setFormSettings((s) => ({ ...s, subheadlineEn: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hero Subheadline (বাংলা)</label>
              <textarea
                rows={2}
                value={formSettings.subheadlineBn}
                onChange={(e) => setFormSettings((s) => ({ ...s, subheadlineBn: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          </div>

          {/* 4 KPI Strip Editor */}
          <div className="space-y-3 pt-2 border-t border-slate-200 text-xs">
            <div className="font-bold text-[#0B1F3A]">Homepage KPI Strip (4 Metrics)</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {formSettings.kpis.map((kpi, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
                  <input
                    type="text"
                    placeholder="Metric Value (e.g. 6 Verticals)"
                    value={kpi.value}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        kpis: s.kpis.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-bold text-[#0B1F3A]"
                  />
                  <input
                    type="text"
                    placeholder="Label (EN)"
                    value={kpi.labelEn}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        kpis: s.kpis.map((item, i) => (i === idx ? { ...item, labelEn: e.target.value } : item)),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Label (BN)"
                    value={kpi.labelBn}
                    onChange={(e) =>
                      setFormSettings((s) => ({
                        ...s,
                        kpis: s.kpis.map((item, i) => (i === idx ? { ...item, labelBn: e.target.value } : item)),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={savingSettings}
                onClick={handleSaveSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : uiLang === 'bn' ? 'সেটিংস সেভ করুন' : 'Save Settings'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. Hero Slides Manager */}
      {subTab === 'slides' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm font-bold text-[#0B1F3A]">
              Hero Visual Slides ({displaySlides.length})
            </div>
            <button
              type="button"
              onClick={() => openSlideEditor(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Slide</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displaySlides.map((slide) => (
              <div key={slide.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex">
                <img src={slide.image} alt={slide.title.en} className="w-32 h-auto object-cover bg-slate-100 shrink-0" />
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-amber-700">{slide.badge.en}</div>
                    <div className="text-sm font-bold text-[#0B1F3A] line-clamp-1">{slide.title.en}</div>
                    <div className="text-xs text-slate-500 line-clamp-2 mt-0.5">{slide.subtitle.en}</div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openSlideEditor(slide)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {isSuperAdmin && displaySlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteSlide(slide.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Global Hubs Manager */}
      {subTab === 'hubs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm font-bold text-[#0B1F3A]">
              Global Hubs & Regional Desks ({displayHubs.length})
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => openHubEditor(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Hub</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayHubs.map((hub) => (
              <div key={hub.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-2 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono-tabular font-bold text-amber-700">
                    {hub.portCode} · {hub.region}
                  </div>
                  <div className="text-sm font-bold text-[#0B1F3A]">
                    {hub.city.en}, {hub.country.en}
                  </div>
                  <div className="text-xs text-slate-600">{hub.role.en}</div>
                  <div className="text-[11px] font-mono-tabular text-slate-500">{hub.deskEmail}</div>
                </div>
                {isSuperAdmin && (
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openHubEditor(hub)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {displayHubs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteHub(hub.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Leadership & Certifications */}
      {subTab === 'about' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600" />
                <span>Leadership Team ({displayLeadership.length})</span>
              </h4>
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLeader({
                      id: `leader-${Date.now()}`,
                      initials: 'EB',
                      name: buildLangMap('Executive Name'),
                      role: buildLangMap('Director'),
                      tenure: 'Board Member',
                      background: buildLangMap('Executive background'),
                      sortOrder: displayLeadership.length + 1,
                    });
                    setLdrInitials('EB');
                    setLdrNameEn('');
                    setLdrNameBn('');
                    setLdrRoleEn('');
                    setLdrRoleBn('');
                    setLdrTenure('Since 2024');
                    setLdrBgEn('');
                    setLdrBgBn('');
                  }}
                  className="px-2.5 py-1 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer"
                >
                  + Add
                </button>
              )}
            </div>
            <div className="space-y-3">
              {displayLeadership.map((m) => (
                <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-amber-700">{m.tenure}</div>
                    <div className="text-sm font-bold text-[#0B1F3A]">{m.name.en}</div>
                    <div className="text-xs text-slate-600">{m.role.en}</div>
                  </div>
                  {isSuperAdmin && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLeader(m);
                          setLdrInitials(m.initials);
                          setLdrNameEn(m.name.en);
                          setLdrNameBn(m.name.bn);
                          setLdrRoleEn(m.role.en);
                          setLdrRoleBn(m.role.bn);
                          setLdrTenure(m.tenure);
                          setLdrBgEn(m.background.en);
                          setLdrBgBn(m.background.bn);
                        }}
                        className="p-1.5 bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {displayLeadership.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteLeadership(m.id)}
                          className="p-1.5 text-red-600 bg-white border border-slate-200 rounded hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                <span>Compliance Certifications ({displayCerts.length})</span>
              </h4>
            </div>
            <div className="space-y-3">
              {displayCerts.map((cert) => (
                <div key={cert.id} className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono-tabular font-bold text-amber-700">
                      {cert.code} · {cert.validUntil}
                    </div>
                    <div className="text-sm font-bold text-[#0B1F3A]">{cert.title.en}</div>
                    <div className="text-xs text-slate-600">{cert.authority}</div>
                  </div>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        saveCertification({
                          ...cert,
                          published: !(cert.published !== false),
                        })
                      }
                      className="px-2 py-1 text-[11px] font-semibold bg-white border border-slate-300 rounded cursor-pointer"
                    >
                      {cert.published !== false ? 'Published' : 'Hidden'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Slide Editor Modal */}
      {editingSlide && (
        <div className="fixed inset-0 z-50 bg-[#071529]/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-[#0B1F3A]">Edit Hero Slide</h4>
              <button type="button" onClick={() => setEditingSlide(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Division</label>
                <select
                  value={slideDivision}
                  onChange={(e) => setSlideDivision(e.target.value as DivisionId)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                >
                  {DIVISION_OPTIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Image URL</label>
                <input
                  type="text"
                  value={slideImage}
                  onChange={(e) => setSlideImage(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Badge (EN)</label>
                <input
                  type="text"
                  value={slideBadgeEn}
                  onChange={(e) => setSlideBadgeEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Badge (BN)</label>
                <input
                  type="text"
                  value={slideBadgeBn}
                  onChange={(e) => setSlideBadgeBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Title (EN)</label>
                <input
                  type="text"
                  value={slideTitleEn}
                  onChange={(e) => setSlideTitleEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Title (BN)</label>
                <input
                  type="text"
                  value={slideTitleBn}
                  onChange={(e) => setSlideTitleBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Subtitle (EN)</label>
                <textarea
                  rows={2}
                  value={slideSubEn}
                  onChange={(e) => setSlideSubEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Subtitle (BN)</label>
                <textarea
                  rows={2}
                  value={slideSubBn}
                  onChange={(e) => setSlideSubBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-center">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Highlights (comma-separated)</label>
                <input
                  type="text"
                  value={slideHighlights}
                  onChange={(e) => setSlideHighlights(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-semibold pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={slidePublished}
                  onChange={(e) => setSlidePublished(e.target.checked)}
                />
                <span>Published</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditingSlide(null)} className="px-4 py-2 text-xs bg-slate-100 rounded cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSlide}
                className="px-4 py-2 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer"
              >
                Save Slide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hub Editor Modal */}
      {editingHub && (
        <div className="fixed inset-0 z-50 bg-[#071529]/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-[#0B1F3A]">Edit Global Hub</h4>
              <button type="button" onClick={() => setEditingHub(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">City (EN)</label>
                <input type="text" value={hubCityEn} onChange={(e) => setHubCityEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">City (BN)</label>
                <input type="text" value={hubCityBn} onChange={(e) => setHubCityBn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Country (EN)</label>
                <input type="text" value={hubCountryEn} onChange={(e) => setHubCountryEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Country (BN)</label>
                <input type="text" value={hubCountryBn} onChange={(e) => setHubCountryBn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Region</label>
                <select value={hubRegion} onChange={(e) => setHubRegion(e.target.value as GlobalHub['region'])} className="w-full px-3 py-2 border border-slate-300 rounded">
                  <option value="south-asia">South Asia</option>
                  <option value="europe">Europe</option>
                  <option value="cis">Russia & CIS</option>
                  <option value="australia">Australia</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Port / Corridor Code</label>
                <input type="text" value={hubPortCode} onChange={(e) => setHubPortCode(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Desk Email</label>
                <input type="email" value={hubEmail} onChange={(e) => setHubEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular" />
              </div>
              <div>
                <label className="block font-semibold mb-1">SLA</label>
                <input type="text" value={hubSla} onChange={(e) => setHubSla(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Office Address</label>
                <input type="text" value={hubAddress} onChange={(e) => setHubAddress(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Role (EN)</label>
                <input type="text" value={hubRoleEn} onChange={(e) => setHubRoleEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Annual Volume</label>
                <input type="text" value={hubVolume} onChange={(e) => setHubVolume(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditingHub(null)} className="px-4 py-2 text-xs bg-slate-100 rounded cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleSaveHub} className="px-4 py-2 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer">
                Save Hub
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leadership Editor Modal */}
      {editingLeader && (
        <div className="fixed inset-0 z-50 bg-[#071529]/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-[#0B1F3A]">Edit Executive Profile</h4>
              <button type="button" onClick={() => setEditingLeader(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Initials</label>
                <input type="text" value={ldrInitials} onChange={(e) => setLdrInitials(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Tenure</label>
                <input type="text" value={ldrTenure} onChange={(e) => setLdrTenure(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Name (EN)</label>
                <input type="text" value={ldrNameEn} onChange={(e) => setLdrNameEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Name (BN)</label>
                <input type="text" value={ldrNameBn} onChange={(e) => setLdrNameBn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Title / Role (EN)</label>
                <input type="text" value={ldrRoleEn} onChange={(e) => setLdrRoleEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Title / Role (BN)</label>
                <input type="text" value={ldrRoleBn} onChange={(e) => setLdrRoleBn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Background (EN)</label>
                <textarea rows={2} value={ldrBgEn} onChange={(e) => setLdrBgEn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditingLeader(null)} className="px-4 py-2 text-xs bg-slate-100 rounded cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleSaveLeader} className="px-4 py-2 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer">
                Save Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

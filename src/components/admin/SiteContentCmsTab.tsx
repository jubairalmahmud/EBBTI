import { ChangeEvent, useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Globe2,
  Images,
  Pencil,
  PlayCircle,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  CmsSettings,
  DivisionId,
  GlobalHub,
  HeroSlide,
  LeadershipMember,
  VideoItem,
  VideoSourceType,
} from '../../types';
import { IMAGES } from '../../data/corporateData';
import {
  DIVISION_OPTIONS,
  buildLangMap,
  clampStr,
  extractYouTubeId,
  getYouTubeThumbUrl,
  sanitizeId,
  sanitizeImageUrl,
} from '../../utils/cmsPayload';

interface SiteContentCmsTabProps {
  uiLang: 'en' | 'bn';
}

type ContentSubTab = 'settings' | 'slides' | 'hubs' | 'about' | 'videos';

export function SiteContentCmsTab({ uiLang }: SiteContentCmsTabProps) {
  const {
    settings,
    allSlides,
    allHubs,
    allLeadership,
    allCertifications,
    allVideos,
    isSuperAdmin,
    saveSettings,
    saveSlide,
    deleteSlide,
    saveHub,
    deleteHub,
    saveLeadership,
    deleteLeadership,
    uploadLeadershipPhoto,
    uploadBrandAsset,
    saveCertification,
    saveVideo,
    deleteVideo,
    uploadVideoFile,
  } = useCms();

  const [subTab, setSubTab] = useState<ContentSubTab>('settings');
  const [savedNotice, setSavedNotice] = useState('');

  // --- Settings State ---
  const [formSettings, setFormSettings] = useState<CmsSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [brandUploadError, setBrandUploadError] = useState('');
  const [logoPreviewBroken, setLogoPreviewBroken] = useState(false);
  const [faviconPreviewBroken, setFaviconPreviewBroken] = useState(false);

  useEffect(() => {
    setFormSettings(settings);
    setLogoPreviewBroken(false);
    setFaviconPreviewBroken(false);
  }, [settings]);

  const handleUploadBrandFile = async (
    kind: 'logo' | 'favicon',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isSuperAdmin) return;
    setBrandUploadError('');
    setSavedNotice('');
    if (kind === 'logo') setUploadingLogo(true);
    else setUploadingFavicon(true);

    try {
      const res = await uploadBrandAsset(file, kind);
      if (res.ok && res.url) {
        if (kind === 'logo') {
          setFormSettings((s) => ({ ...s, logoUrl: res.url }));
          setLogoPreviewBroken(false);
        } else {
          setFormSettings((s) => ({ ...s, faviconUrl: res.url }));
          setFaviconPreviewBroken(false);
        }
        setSavedNotice(
          uiLang === 'bn'
            ? 'ছবি যুক্ত হয়েছে — লাইভ করতে নিচের "সেটিংস সেভ করুন" বাটনে ক্লিক করুন'
            : 'Uploaded — click Save Settings below to publish live'
        );
      } else {
        setBrandUploadError(res.error || 'Failed to upload image.');
      }
    } finally {
      if (kind === 'logo') setUploadingLogo(false);
      else setUploadingFavicon(false);
    }
  };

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
  const [ldrImage, setLdrImage] = useState('');
  const [ldrUploading, setLdrUploading] = useState(false);
  const [ldrUploadError, setLdrUploadError] = useState('');
  const [ldrPreviewBroken, setLdrPreviewBroken] = useState(false);
  const [ldrNameEn, setLdrNameEn] = useState('');
  const [ldrNameBn, setLdrNameBn] = useState('');
  const [ldrRoleEn, setLdrRoleEn] = useState('');
  const [ldrRoleBn, setLdrRoleBn] = useState('');
  const [ldrTenure, setLdrTenure] = useState('');
  const [ldrBgEn, setLdrBgEn] = useState('');
  const [ldrBgBn, setLdrBgBn] = useState('');

  const handleUploadLeaderPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLdrUploading(true);
    setLdrUploadError('');
    try {
      const res = await uploadLeadershipPhoto(file);
      if (res.ok && res.url) {
        setLdrImage(res.url);
        setLdrPreviewBroken(false);
      } else {
        setLdrUploadError(res.error || 'Failed to upload photo.');
      }
    } finally {
      setLdrUploading(false);
    }
  };

  const handleSaveLeader = async () => {
    if (!editingLeader || !isSuperAdmin) return;
    await saveLeadership({
      id: sanitizeId(editingLeader.id, 'leader'),
      initials: clampStr(ldrInitials, 6, 'EB'),
      image: sanitizeImageUrl(ldrImage),
      name: buildLangMap(ldrNameEn, ldrNameBn, editingLeader.name),
      role: buildLangMap(ldrRoleEn, ldrRoleBn, editingLeader.role),
      tenure: clampStr(ldrTenure, 60, 'Board Member'),
      background: buildLangMap(ldrBgEn, ldrBgBn, editingLeader.background),
      sortOrder: editingLeader.sortOrder ?? 10,
      published: true,
    });
    setEditingLeader(null);
  };

  // --- Video Gallery State ---
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [vidSourceType, setVidSourceType] = useState<VideoSourceType>('youtube');
  const [vidUrl, setVidUrl] = useState('');
  const [vidThumbUrl, setVidThumbUrl] = useState('');
  const [vidDivision, setVidDivision] = useState<string>('corporate');
  const [vidTitleEn, setVidTitleEn] = useState('');
  const [vidTitleBn, setVidTitleBn] = useState('');
  const [vidDescEn, setVidDescEn] = useState('');
  const [vidDescBn, setVidDescBn] = useState('');
  const [vidDuration, setVidDuration] = useState('');
  const [vidOrder, setVidOrder] = useState(1);
  const [vidPublished, setVidPublished] = useState(true);
  const [vidUploading, setVidUploading] = useState(false);
  const [vidSaving, setVidSaving] = useState(false);
  const [vidError, setVidError] = useState('');

  const openVideoEditor = (vid: VideoItem | null) => {
    const base: VideoItem =
      vid || {
        id: `vid-${Date.now()}`,
        sourceType: 'youtube',
        youtubeId: '',
        url: '',
        thumbnailUrl: '',
        division: 'corporate',
        title: buildLangMap('Corporate Operations Briefing', 'কর্পোরেট অপারেশনস ব্রিফিং'),
        description: buildLangMap(
          'Overview of our international engineering, sourcing, and compliance workflows.',
          'আমাদের আন্তর্জাতিক ইঞ্জিনিয়ারিং, সোর্সিং এবং কমপ্লায়েন্স কার্যক্রমের সংক্ষিপ্ত বিবরণ।'
        ),
        duration: '',
        sortOrder: allVideos.length + 1,
        published: true,
      };
    setEditingVideo(base);
    setVidSourceType(base.sourceType);
    setVidUrl(
      base.sourceType === 'youtube'
        ? base.url || (base.youtubeId ? `https://www.youtube.com/watch?v=${base.youtubeId}` : '')
        : base.url
    );
    setVidThumbUrl(base.thumbnailUrl || '');
    setVidDivision(base.division || 'corporate');
    setVidTitleEn(base.title.en);
    setVidTitleBn(base.title.bn);
    setVidDescEn(base.description.en);
    setVidDescBn(base.description.bn);
    setVidDuration(base.duration || '');
    setVidOrder(base.sortOrder ?? allVideos.length + 1);
    setVidPublished(base.published !== false);
    setVidError('');
  };

  const handleUploadVideoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setVidUploading(true);
    setVidError('');
    try {
      const res = await uploadVideoFile(file);
      if (res.ok && res.url) {
        setVidSourceType('upload');
        setVidUrl(res.url);
      } else {
        setVidError(res.error || 'Failed to upload video file.');
      }
    } finally {
      setVidUploading(false);
    }
  };

  const handleSaveVideo = async () => {
    if (!editingVideo || !isSuperAdmin) return;
    setVidError('');
    if (!vidTitleEn.trim()) {
      setVidError(
        uiLang === 'bn' ? 'ভিডিওর ইংরেজি শিরোনাম দিন।' : 'Please enter an English video title.'
      );
      return;
    }

    let finalYoutubeId = '';
    let finalUrl = '';
    let finalThumb = sanitizeImageUrl(vidThumbUrl);

    if (vidSourceType === 'youtube') {
      finalYoutubeId = extractYouTubeId(vidUrl);
      if (!finalYoutubeId) {
        setVidError(
          uiLang === 'bn'
            ? 'সঠিক YouTube ভিডিও লিংক বা ১১-অক্ষরের Video ID দিন (যেমন: https://youtu.be/... বা youtube.com/watch?v=...)।'
            : 'Please enter a valid YouTube link or 11-character Video ID.'
        );
        return;
      }
      finalUrl = `https://www.youtube.com/watch?v=${finalYoutubeId}`;
      if (!finalThumb) {
        finalThumb = getYouTubeThumbUrl(finalYoutubeId);
      }
    } else {
      finalUrl = sanitizeImageUrl(vidUrl);
      if (!finalUrl) {
        setVidError(
          uiLang === 'bn'
            ? 'অনুগ্রহ করে একটি MP4/WebM ভিডিও আপলোড করুন অথবা সঠিক ভিডিও URL দিন।'
            : 'Please upload an MP4/WebM video or provide a valid HTTPS/relative video URL.'
        );
        return;
      }
    }

    setVidSaving(true);
    try {
      const res = await saveVideo({
        id: sanitizeId(editingVideo.id, 'vid'),
        sourceType: vidSourceType,
        youtubeId: finalYoutubeId || undefined,
        url: finalUrl,
        thumbnailUrl: finalThumb || undefined,
        division: (vidDivision || 'corporate') as VideoItem['division'],
        title: buildLangMap(vidTitleEn, vidTitleBn, editingVideo.title),
        description: buildLangMap(vidDescEn, vidDescBn, editingVideo.description),
        duration: clampStr(vidDuration, 24, ''),
        sortOrder: Number.isFinite(vidOrder) ? Math.max(1, vidOrder) : 10,
        published: vidPublished,
      });
      if (res.ok) {
        setEditingVideo(null);
      } else {
        setVidError(res.error || 'Failed to save video.');
      }
    } finally {
      setVidSaving(false);
    }
  };

  const displaySlides = [...allSlides].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const displayHubs = [...allHubs].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const displayLeadership = [...allLeadership].sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );
  const displayCerts = [...allCertifications].sort(
    (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
  );
  const displayVideos = [...allVideos].sort(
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
            { id: 'videos', label: uiLang === 'bn' ? 'ভিডিও গ্যালারি' : 'Video Gallery', icon: Video },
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

          {/* Website Logo & Browser Favicon Controls */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#0B1F3A]">
                {uiLang === 'bn'
                  ? 'ওয়েবসাইট লোগো ও ব্রাউজার ফ্যাভ-আইকন (Logo & Favicon)'
                  : 'Website Logo & Browser Favicon'}
              </div>
              {brandUploadError && (
                <span className="text-[11px] font-medium text-red-600">{brandUploadError}</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Logo Editor Card */}
              <div className="bg-white border border-slate-200 rounded-md p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#0B1F3A]">
                      {uiLang === 'bn' ? 'প্রতিষ্ঠানের লোগো (Header Logo)' : 'Header & Footer Logo'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {uiLang === 'bn'
                        ? 'PNG / WebP / JPG (সর্বোচ্চ ২ এমবি)'
                        : 'PNG, WebP, or JPG (max 2 MB)'}
                    </div>
                  </div>
                  <div className="h-12 min-w-[96px] max-w-[160px] px-2.5 bg-slate-50 border border-slate-200 rounded flex items-center justify-center shrink-0">
                    {sanitizeImageUrl(formSettings.logoUrl) && !logoPreviewBroken ? (
                      <img
                        src={sanitizeImageUrl(formSettings.logoUrl)}
                        alt={formSettings.brandShort || 'Logo'}
                        onError={() => setLogoPreviewBroken(true)}
                        className="h-9 w-auto max-w-[140px] object-contain"
                      />
                    ) : (
                      <span className="text-xs font-extrabold tracking-tight text-[#0B1F3A]">
                        {formSettings.brandShort || 'EBBTI'}
                      </span>
                    )}
                  </div>
                </div>

                {isSuperAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-[#0B1F3A] text-white hover:bg-[#132f57] rounded cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingLogo
                          ? uiLang === 'bn'
                            ? 'আপলোড হচ্ছে...'
                            : 'Uploading...'
                          : uiLang === 'bn'
                            ? 'লোগো আপলোড'
                            : 'Upload Logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploadingLogo}
                        onChange={(e) => handleUploadBrandFile('logo', e)}
                        className="sr-only"
                      />
                    </label>
                    {formSettings.logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormSettings((s) => ({ ...s, logoUrl: '' }));
                          setLogoPreviewBroken(false);
                        }}
                        className="px-2.5 py-1.5 text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded cursor-pointer"
                      >
                        {uiLang === 'bn' ? 'ডিফল্ট টেক্সট রাখুন' : 'Reset to Wordmark'}
                      </button>
                    )}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {uiLang === 'bn' ? 'লোগো URL (ঐচ্ছিক)' : 'Logo Image URL (Optional)'}
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    placeholder="https://... or /uploads/branding/logo-..."
                    value={formSettings.logoUrl || ''}
                    onChange={(e) => {
                      setFormSettings((s) => ({ ...s, logoUrl: e.target.value }));
                      setLogoPreviewBroken(false);
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono-tabular disabled:bg-slate-50"
                  />
                </div>
              </div>

              {/* Favicon Editor Card */}
              <div className="bg-white border border-slate-200 rounded-md p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#0B1F3A]">
                      {uiLang === 'bn' ? 'ব্রাউজার ফ্যাভ-আইকন (Favicon)' : 'Browser Tab Favicon'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {uiLang === 'bn'
                        ? 'বর্গাকার PNG / ICO / WebP (যেমন 64×64px)'
                        : 'Square PNG, ICO, or WebP (e.g. 64×64px)'}
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded flex items-center justify-center shrink-0">
                    {sanitizeImageUrl(formSettings.faviconUrl) && !faviconPreviewBroken ? (
                      <img
                        src={sanitizeImageUrl(formSettings.faviconUrl)}
                        alt="Favicon"
                        onError={() => setFaviconPreviewBroken(true)}
                        className="w-8 h-8 object-contain"
                      />
                    ) : (
                      <Globe2 className="w-6 h-6 text-[#0B1F3A]/40" />
                    )}
                  </div>
                </div>

                {isSuperAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-[#0B1F3A] text-white hover:bg-[#132f57] rounded cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingFavicon
                          ? uiLang === 'bn'
                            ? 'আপলোড হচ্ছে...'
                            : 'Uploading...'
                          : uiLang === 'bn'
                            ? 'ফ্যাভ-আইকন আপলোড'
                            : 'Upload Favicon'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/webp,image/jpeg,.ico"
                        disabled={uploadingFavicon}
                        onChange={(e) => handleUploadBrandFile('favicon', e)}
                        className="sr-only"
                      />
                    </label>
                    {formSettings.faviconUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormSettings((s) => ({ ...s, faviconUrl: '' }));
                          setFaviconPreviewBroken(false);
                        }}
                        className="px-2.5 py-1.5 text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded cursor-pointer"
                      >
                        {uiLang === 'bn' ? 'আইকন সরান' : 'Clear Favicon'}
                      </button>
                    )}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    {uiLang === 'bn' ? 'ফ্যাভ-আইকন URL (ঐচ্ছিক)' : 'Favicon URL (Optional)'}
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    placeholder="https://... or /uploads/branding/favicon-..."
                    value={formSettings.faviconUrl || ''}
                    onChange={(e) => {
                      setFormSettings((s) => ({ ...s, faviconUrl: e.target.value }));
                      setFaviconPreviewBroken(false);
                    }}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono-tabular disabled:bg-slate-50"
                  />
                </div>
              </div>
            </div>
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
                    setLdrImage('');
                    setLdrUploadError('');
                    setLdrPreviewBroken(false);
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
              {displayLeadership.map((m) => {
                const thumbUrl = sanitizeImageUrl(m.image);
                return (
                  <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={m.name.en}
                          className="w-11 h-12 rounded object-cover object-top border border-slate-200 shrink-0 bg-white"
                        />
                      ) : (
                        <div className="w-11 h-12 rounded bg-[#0B1F3A] text-amber-400 flex items-center justify-center text-xs font-bold shrink-0">
                          {m.initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-amber-700">{m.tenure}</div>
                        <div className="text-sm font-bold text-[#0B1F3A] truncate">{m.name.en}</div>
                        <div className="text-xs text-slate-600 truncate">{m.role.en}</div>
                      </div>
                    </div>
                    {isSuperAdmin && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLeader(m);
                            setLdrInitials(m.initials);
                            setLdrImage(m.image || '');
                            setLdrUploadError('');
                            setLdrPreviewBroken(false);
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
                );
              })}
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

      {/* 5. Video Gallery Manager */}
      {subTab === 'videos' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0B1F3A]">
                {uiLang === 'bn'
                  ? `হোম পেজ ভিডিও গ্যালারি (${displayVideos.length})`
                  : `Homepage Video Gallery (${displayVideos.length})`}
              </h3>
              <p className="text-xs text-slate-500">
                {uiLang === 'bn'
                  ? 'সরাসরি MP4/WebM ভিডিও আপলোড করুন অথবা ইউটিউব (YouTube) লিংক যোগ করে হোম পেজে দেখান।'
                  : 'Upload MP4/WebM videos directly or embed YouTube videos for the Homepage showcase section.'}
              </p>
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => openVideoEditor(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{uiLang === 'bn' ? 'নতুন ভিডিও যোগ করুন' : 'Add Video'}</span>
              </button>
            )}
          </div>

          {displayVideos.length === 0 ? (
            <div className="p-8 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-center space-y-2">
              <PlayCircle className="w-8 h-8 text-amber-600 mx-auto" />
              <div className="text-sm font-bold text-[#0B1F3A]">
                {uiLang === 'bn' ? 'এখনও কোনো ভিডিও যোগ করা হয়নি' : 'No Videos Added Yet'}
              </div>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                {uiLang === 'bn'
                  ? 'উপরের "নতুন ভিডিও যোগ করুন" বাটনে ক্লিক করে ইউটিউব লিংক দিন অথবা কম্পিউটার/ফোন থেকে ভিডিও আপলোড করুন।'
                  : 'Click "Add Video" above to link a YouTube video or upload an MP4/WebM video file.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayVideos.map((vid) => {
                const ytId =
                  vid.sourceType === 'youtube'
                    ? extractYouTubeId(vid.youtubeId || vid.url)
                    : '';
                const thumb =
                  sanitizeImageUrl(vid.thumbnailUrl) ||
                  (ytId ? getYouTubeThumbUrl(ytId) : '');
                return (
                  <div
                    key={vid.id}
                    className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-video bg-[#0B1F3A] relative overflow-hidden border-b border-slate-200">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={vid.title.en}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-amber-400">
                            <Video className="w-10 h-10" />
                          </div>
                        )}
                      </div>
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700">
                          <span>
                            {vid.sourceType === 'youtube' ? 'YouTube' : 'Uploaded MP4/WebM'}
                            {vid.duration ? ` · ${vid.duration}` : ''}
                            {vid.division ? ` · ${vid.division}` : ''}
                          </span>
                          <span
                            className={
                              vid.published !== false ? 'text-emerald-700' : 'text-slate-500'
                            }
                          >
                            {vid.published !== false ? 'Published' : 'Hidden'}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#0B1F3A]">
                          {vid.title[uiLang] || vid.title.en}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {vid.description[uiLang] || vid.description.en}
                        </p>
                      </div>
                    </div>
                    {isSuperAdmin && (
                      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between">
                        <span className="text-[11px] font-mono-tabular text-slate-500">
                          Order #{vid.sortOrder ?? 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openVideoEditor(vid)}
                            className="p-1.5 text-slate-600 hover:text-[#0B1F3A] border border-slate-200 rounded cursor-pointer"
                            title="Edit video"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteVideo(vid.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 border border-slate-200 rounded cursor-pointer"
                            title="Delete video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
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
          <div className="bg-white rounded-lg max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-[#0B1F3A]">
                {uiLang === 'bn' ? 'বোর্ড অব ডিরেক্টরস প্রোফাইল এডিট' : 'Edit Executive Profile'}
              </h4>
              <button type="button" onClick={() => setEditingLeader(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Director Photo Upload & URL */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {sanitizeImageUrl(ldrImage) && !ldrPreviewBroken ? (
                  <img
                    src={sanitizeImageUrl(ldrImage)}
                    alt={ldrNameEn || 'Director'}
                    onError={() => setLdrPreviewBroken(true)}
                    className="w-20 h-24 rounded-md object-cover object-top border border-slate-300 bg-white shrink-0"
                  />
                ) : (
                  <div className="w-20 h-24 rounded-md bg-[#0B1F3A] text-amber-400 flex items-center justify-center text-lg font-bold border border-amber-400/40 shrink-0">
                    {ldrInitials || 'EB'}
                  </div>
                )}

                <div className="flex-1 space-y-2 text-xs">
                  <div className="font-semibold text-[#0B1F3A]">
                    {uiLang === 'bn' ? 'পরিচালকের ছবি (Portrait Photo)' : 'Director Portrait Photo'}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold bg-[#0B1F3A] text-white hover:bg-[#132f57] rounded cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {ldrUploading
                          ? uiLang === 'bn'
                            ? 'আপলোড হচ্ছে...'
                            : 'Uploading...'
                          : uiLang === 'bn'
                            ? 'ছবি আপলোড করুন'
                            : 'Upload Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={ldrUploading}
                        onChange={handleUploadLeaderPhoto}
                        className="sr-only"
                      />
                    </label>
                    {ldrImage && (
                      <button
                        type="button"
                        onClick={() => {
                          setLdrImage('');
                          setLdrUploadError('');
                          setLdrPreviewBroken(false);
                        }}
                        className="px-2.5 py-1.5 text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded cursor-pointer"
                      >
                        {uiLang === 'bn' ? 'ছবি সরান' : 'Clear Photo'}
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {uiLang === 'bn'
                      ? 'JPG, PNG বা WebP (সর্বোচ্চ ২ এমবি) অথবা নিচে ছবির সরাসরি URL দিন।'
                      : 'JPG, PNG, or WebP (max 2 MB) or paste an HTTPS image URL below.'}
                  </p>
                  {ldrUploadError && (
                    <p className="text-[11px] text-red-600 font-medium">{ldrUploadError}</p>
                  )}
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-semibold mb-1 text-slate-700">
                  {uiLang === 'bn' ? 'ছবির URL (ঐচ্ছিক)' : 'Photo URL (Optional)'}
                </label>
                <input
                  type="text"
                  value={ldrImage}
                  placeholder="https://... or /uploads/leadership/..."
                  onChange={(e) => {
                    setLdrImage(e.target.value);
                    setLdrPreviewBroken(false);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular bg-white"
                />
              </div>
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
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Background (BN)</label>
                <textarea rows={2} value={ldrBgBn} onChange={(e) => setLdrBgBn(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditingLeader(null)} className="px-4 py-2 text-xs bg-slate-100 rounded cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={ldrUploading} onClick={handleSaveLeader} className="px-4 py-2 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer disabled:opacity-60">
                Save Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Editor Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-[#071529]/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-[#0B1F3A]">
                {uiLang === 'bn' ? 'ভিডিও যুক্ত / সম্পাদনা করুন' : 'Add or Edit Homepage Video'}
              </h4>
              <button type="button" onClick={() => setEditingVideo(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Source Mode Selector */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setVidSourceType('youtube');
                  setVidError('');
                }}
                className={`py-2 px-3 rounded-md transition-colors cursor-pointer ${
                  vidSourceType === 'youtube'
                    ? 'bg-[#0B1F3A] text-amber-300 shadow-sm'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {uiLang === 'bn' ? 'ইউটিউব (YouTube) লিংক' : 'YouTube Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVidSourceType('upload');
                  setVidError('');
                }}
                className={`py-2 px-3 rounded-md transition-colors cursor-pointer ${
                  vidSourceType === 'upload'
                    ? 'bg-[#0B1F3A] text-amber-300 shadow-sm'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {uiLang === 'bn' ? 'সরাসরি ভিডিও আপলোড (MP4/WebM)' : 'Upload Video (MP4 / WebM)'}
              </button>
            </div>

            {vidSourceType === 'youtube' ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[#0B1F3A]">
                    {uiLang === 'bn'
                      ? 'YouTube ভিডিও লিংক বা Video ID'
                      : 'YouTube Video URL or ID'}
                  </label>
                  <input
                    type="text"
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular bg-white"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    {uiLang === 'bn'
                      ? 'সাধারণ YouTube, youtu.be এবং YouTube Shorts লিংক সাপোর্ট করে।'
                      : 'Supports youtube.com/watch, youtu.be, /shorts, or an 11-character Video ID.'}
                  </p>
                </div>
                {extractYouTubeId(vidUrl) && (
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={getYouTubeThumbUrl(extractYouTubeId(vidUrl))}
                      alt="YouTube preview"
                      className="w-28 aspect-video rounded object-cover border border-slate-300"
                    />
                    <div className="text-[11px] text-emerald-700 font-semibold font-mono-tabular">
                      Detected ID: {extractYouTubeId(vidUrl)}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold bg-[#0B1F3A] text-white hover:bg-[#132f57] rounded cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {vidUploading
                        ? uiLang === 'bn'
                          ? 'ভিডিও আপলোড হচ্ছে...'
                          : 'Uploading video...'
                        : uiLang === 'bn'
                          ? 'ভিডিও ফাইল সিলেক্ট করুন (MP4 / WebM)'
                          : 'Select Video File (MP4 / WebM)'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,.mp4,.webm"
                      disabled={vidUploading}
                      onChange={handleUploadVideoFile}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {uiLang === 'bn'
                      ? 'সর্বোচ্চ ৫০ এমবি (সার্ভারের লিমিট অনুযায়ী)'
                      : 'Max 50 MB (subject to server upload limit)'}
                  </span>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-slate-700">
                    {uiLang === 'bn' ? 'ভিডিও ফাইলের URL' : 'Video File URL'}
                  </label>
                  <input
                    type="text"
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="/uploads/videos/... or https://..."
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular bg-white"
                  />
                </div>

                {sanitizeImageUrl(vidUrl) && (
                  <video
                    src={sanitizeImageUrl(vidUrl)}
                    controls
                    preload="metadata"
                    className="w-full max-h-48 rounded bg-black border border-slate-300"
                  />
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Title (EN)</label>
                <input
                  type="text"
                  value={vidTitleEn}
                  onChange={(e) => setVidTitleEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Title (BN)</label>
                <input
                  type="text"
                  value={vidTitleBn}
                  onChange={(e) => setVidTitleBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Description (EN)</label>
                <textarea
                  rows={2}
                  value={vidDescEn}
                  onChange={(e) => setVidDescEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Description (BN)</label>
                <textarea
                  rows={2}
                  value={vidDescBn}
                  onChange={(e) => setVidDescBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Category / Division</label>
                <select
                  value={vidDivision}
                  onChange={(e) => setVidDivision(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                >
                  <option value="corporate">Corporate / Company Overview</option>
                  {DIVISION_OPTIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Duration (Optional)</label>
                <input
                  type="text"
                  value={vidDuration}
                  onChange={(e) => setVidDuration(e.target.value)}
                  placeholder="e.g. 02:30"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Poster Thumbnail URL (Optional)</label>
                <input
                  type="text"
                  value={vidThumbUrl}
                  onChange={(e) => setVidThumbUrl(e.target.value)}
                  placeholder="Auto for YouTube, optional for MP4"
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Display Order</label>
                <input
                  type="number"
                  min={1}
                  value={vidOrder}
                  onChange={(e) => setVidOrder(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                <input
                  id="video-published-chk"
                  type="checkbox"
                  checked={vidPublished}
                  onChange={(e) => setVidPublished(e.target.checked)}
                />
                <label htmlFor="video-published-chk" className="font-semibold text-slate-700 cursor-pointer">
                  {uiLang === 'bn' ? 'হোম পেজে প্রদর্শন করুন (Published)' : 'Publish on Homepage'}
                </label>
              </div>
            </div>

            {vidError && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-700 font-medium">
                {vidError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="px-4 py-2 text-xs bg-slate-100 rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={vidUploading || vidSaving}
                onClick={handleSaveVideo}
                className="px-4 py-2 text-xs font-bold bg-amber-400 text-[#091B36] rounded cursor-pointer disabled:opacity-60"
              >
                {vidSaving
                  ? uiLang === 'bn'
                    ? 'সেভ হচ্ছে...'
                    : 'Saving...'
                  : uiLang === 'bn'
                    ? 'ভিডিও সেভ করুন'
                    : 'Save Video'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

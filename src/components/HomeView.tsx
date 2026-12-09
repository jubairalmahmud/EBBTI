import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Film,
  GalleryHorizontalEnd,
  Globe2,
  LayoutGrid,
  MapPin,
  Play,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { DivisionId, Language, PageId, RfqPrefill, VideoItem } from '../types';
import { TranslationBundle } from '../data/translations';
import { IMAGES } from '../data/corporateData';
import { useCms } from '../context/CmsContext';
import { ResilientImage } from './ResilientImage';
import { downloadProductBrochure } from '../utils/downloads';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeThumbUrl,
  sanitizeImageUrl,
} from '../utils/cmsPayload';

interface HomeViewProps {
  lang: Language;
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onSelectDivision: (division: DivisionId) => void;
  onStartRfq: (prefill: RfqPrefill) => void;
}

export function HomeView({
  lang,
  t,
  onNavigate,
  onSelectDivision,
  onStartRfq,
}: HomeViewProps) {
  const { slides, products, hubs, settings, videos } = useCms();
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedMapHubId, setSelectedMapHubId] = useState('gopalganj-hq');
  const [galleryMode, setGalleryMode] = useState<'carousel' | 'grid'>('carousel');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [theaterVideo, setTheaterVideo] = useState<VideoItem | null>(null);

  const safeSlideIndex = slides.length > 0 ? slideIndex % slides.length : 0;
  const activeSlide = slides[safeSlideIndex];
  const featuredProducts = products.slice(0, 3);
  const activeMapHub =
    hubs.find((h) => h.id === selectedMapHubId) || hubs[0];

  const safeGalleryIndex = videos.length > 0 ? galleryIndex % videos.length : 0;
  const currentVideo = videos[safeGalleryIndex] || null;
  const prevVideoIndex =
    videos.length > 1 ? (safeGalleryIndex - 1 + videos.length) % videos.length : -1;
  const nextVideoIndex =
    videos.length > 1 ? (safeGalleryIndex + 1) % videos.length : -1;
  const prevVideo = prevVideoIndex >= 0 ? videos[prevVideoIndex] : null;
  const nextVideo = nextVideoIndex >= 0 ? videos[nextVideoIndex] : null;

  useEffect(() => {
    if (!theaterVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTheaterVideo(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theaterVideo]);

  const renderVideoThumbVisual = (vid: VideoItem) => {
    const ytId =
      vid.sourceType === 'youtube' ? extractYouTubeId(vid.youtubeId || vid.url) : '';
    const thumb =
      sanitizeImageUrl(vid.thumbnailUrl) || (ytId ? getYouTubeThumbUrl(ytId) : '');
    if (thumb) {
      return (
        <img
          src={thumb}
          alt={vid.title[lang] || vid.title.en}
          className="w-full h-full object-cover"
        />
      );
    }
    const safeVideoUrl = sanitizeImageUrl(vid.url);
    if (vid.sourceType === 'upload' && safeVideoUrl) {
      return (
        <video
          src={`${safeVideoUrl}#t=0.5`}
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover pointer-events-none"
        />
      );
    }
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B1F3A] text-amber-400">
        <Film className="w-10 h-10" />
      </div>
    );
  };

  const heroHeadline =
    lang === 'bn' && settings.headlineBn
      ? settings.headlineBn
      : lang === 'en' && settings.headlineEn
      ? settings.headlineEn
      : t.hero.headline;

  const heroSubheadline =
    lang === 'bn' && settings.subheadlineBn
      ? settings.subheadlineBn
      : lang === 'en' && settings.subheadlineEn
      ? settings.subheadlineEn
      : t.hero.subheadline;

  const displayKpis = t.hero.kpis.map((kpi, idx) => {
    const cmsKpi = settings.kpis[idx];
    if (!cmsKpi) return kpi;
    return {
      ...kpi,
      value: cmsKpi.value || kpi.value,
      label:
        lang === 'bn'
          ? cmsKpi.labelBn || kpi.label
          : lang === 'en'
          ? cmsKpi.labelEn || kpi.label
          : kpi.label,
    };
  });

  useEffect(() => {
    if (slides.length <= 1) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion || isPaused) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const divisionCards: Array<{
    id: DivisionId;
    image: string;
    index: string;
  }> = [
    { id: 'solar-epc', image: IMAGES.heroSolar, index: '01.' },
    { id: 'ceylon-tea', image: IMAGES.heroTea, index: '02.' },
    { id: 'port-logistics', image: IMAGES.heroPort, index: '03.' },
    { id: 'garments-qc', image: IMAGES.heroGarments, index: '04.' },
    { id: 'investment-advisory', image: IMAGES.consultancyBoardroom, index: '05.' },
    { id: 'australian-visa', image: IMAGES.heroAustralia, index: '06.' },
  ];

  const handlePrevSlide = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div>
      {/* 1. Hero Visual Slider directly beneath Topbar / Utility Bar */}
      <section
        className="bg-[#0B1F3A] text-white border-b border-[#14335E]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
          {/* Top Full-Width Interactive Visual Slider Stage */}
          <div className="space-y-3">
            <div className="relative w-full h-64 sm:h-88 lg:h-[440px] rounded-lg overflow-hidden border border-[#1B3B6B] bg-[#071529]">
              <ResilientImage
                key={activeSlide.id}
                src={activeSlide.image}
                alt={activeSlide.title[lang]}
                className="w-full h-full object-cover"
                fallbackTitle={activeSlide.badge[lang]}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071529]/90 via-[#071529]/25 to-transparent" />

              {/* Top Overlay Controls */}
              <div className="absolute top-4 end-4 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous vertical slide"
                  className="w-10 h-10 rounded-md bg-[#091B36]/80 hover:bg-[#091B36] border border-white/15 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next vertical slide"
                  className="w-10 h-10 rounded-md bg-[#091B36]/80 hover:bg-[#091B36] border border-white/15 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Bottom Overlay Caption */}
              <div className="absolute bottom-5 inset-x-5 sm:inset-x-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono-tabular text-amber-300">
                    BANGLADESH · AUSTRIA · SRI LANKA · SWITZERLAND · GERMANY · CIS · AUSTRALIA
                  </div>
                  <div className="text-base sm:text-xl font-bold leading-snug max-w-2xl">
                    {activeSlide.title[lang]}
                  </div>
                </div>
                <div className="text-xs font-mono-tabular font-bold text-amber-300 bg-[#091B36]/85 px-2.5 py-1 rounded border border-amber-400/30 self-start sm:self-auto shrink-0">
                  0{safeSlideIndex + 1} / 0{slides.length}
                </div>
              </div>
            </div>

            {/* Slide Selector Buttons */}
            <div
              role="tablist"
              aria-label="Hero Sector Slides"
              className="grid grid-cols-2 sm:grid-cols-5 gap-2"
            >
              {slides.map((slide, idx) => {
                const active = idx === safeSlideIndex;
                const shortLabels = ['01. Solar Grid', '02. Cargo C&F', '03. Ceylon Tea', '04. RMG / Legal', '05. Australia'];
                const label = shortLabels[idx] || `0${idx + 1}. ${slide.division}`;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSlideIndex(idx)}
                    className={`py-2.5 px-3 text-xs font-semibold rounded border text-center transition-colors cursor-pointer truncate ${
                      active
                        ? 'bg-amber-400 border-amber-400 text-[#091B36]'
                        : 'bg-[#071529] border-[#1B3B6B] text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Copy, Slogan, Active Slide Info Card & CTAs Below the Slider */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              <div className="text-xs font-semibold text-amber-300 tracking-wide">
                {settings.brandFull} ({settings.brandShort}) · {t.hero.slideLabel}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-white leading-[1.15]">
                {heroHeadline}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {heroSubheadline}
              </p>

              {/* Primary CTA & One-Click PDF Company Profile Download */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onStartRfq({ mode: 'rfq', division: activeSlide.division })}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#14335E] hover:bg-[#1B3B6B] border border-[#284E8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>{t.hero.secondaryCta}</span>
                </button>
                <a
                  href={settings.profilePdfUrl}
                  download="EBBTI_Company_Profile_2026.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold text-amber-200 border border-amber-400/40 bg-amber-400/10 hover:bg-amber-400/20 rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <FileDown className="w-4 h-4 text-amber-300" />
                  <span>{t.hero.downloadProfilePdf}</span>
                </a>
              </div>
            </div>

            {/* Active Slide Sync Card */}
            <div className="lg:col-span-5 p-5 rounded-lg bg-[#071529] border border-[#1B3B6B] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-400">
                  {activeSlide.badge[lang]}
                </span>
                <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                  0{safeSlideIndex + 1} / 0{slides.length}
                </span>
              </div>
              <div className="text-base font-bold text-white leading-snug">
                {activeSlide.title[lang]}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeSlide.subtitle[lang]}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#14335E]">
                <div className="text-[11px] font-mono-tabular text-amber-300/90">
                  {activeSlide.highlights.join(' · ')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectDivision(activeSlide.division);
                    onNavigate('divisions');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.exploreActiveVertical}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip */}
          <div className="mt-10 pt-8 border-t border-[#1B3B6B] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayKpis.map((kpi, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-xl sm:text-2xl font-bold text-amber-400 tabular-nums">
                  {kpi.value}
                </div>
                <div className="text-sm font-semibold text-white">
                  {kpi.label}
                </div>
                <div className="text-xs text-slate-300">
                  {kpi.context}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Quick Vertical Navigation — 6 Core Sector Cards */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              {t.home.divisionsTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {t.home.divisionsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {divisionCards.map((card) => {
              const divData = t.divisions[card.id];
              return (
                <article
                  key={card.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0B1F3A]/40"
                >
                  <div>
                    <div className="h-44 overflow-hidden bg-slate-100 border-b border-slate-200">
                      <ResilientImage
                        src={card.image}
                        alt={divData.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2.5">
                      <div className="text-xs font-bold text-amber-700">
                        {card.index} {divData.subbrand}
                      </div>
                      <h3 className="text-lg font-bold text-[#0B1F3A] leading-snug">
                        {divData.name}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {divData.tagline}
                      </p>
                      <div className="pt-2 text-xs text-slate-500">
                        {divData.metrics.map((m, idx) => (
                          <span key={idx}>
                            <strong className="text-[#0B1F3A] font-semibold tabular-nums">{m.value}</strong>
                            {idx < divData.metrics.length - 1 ? ' · ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDivision(card.id);
                        onNavigate('divisions');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md transition-colors cursor-pointer"
                    >
                      <span>{t.home.enterDivision}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Interactive Global Footprint Map Preview */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                {t.home.partnersTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {t.home.partnersSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('network');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe2 className="w-4 h-4" />
              <span>{t.home.exploreNetwork}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 bg-[#071529] border border-[#14335E] rounded-lg p-4 sm:p-5">
              <div className="relative w-full aspect-[16/9] bg-[#0B1F3A] rounded border border-[#1B3B6B] overflow-hidden">
                <svg
                  viewBox="0 0 1000 500"
                  className="w-full h-full"
                  role="img"
                  aria-label="Global Footprint Trade Corridors Map"
                >
                  <g stroke="#14335E" strokeWidth="0.8">
                    <line x1="0" y1="125" x2="1000" y2="125" />
                    <line x1="0" y1="250" x2="1000" y2="250" />
                    <line x1="0" y1="375" x2="1000" y2="375" />
                    <line x1="250" y1="0" x2="250" y2="500" />
                    <line x1="500" y1="0" x2="500" y2="500" />
                    <line x1="750" y1="0" x2="750" y2="500" />
                  </g>
                  <g fill="#14335E" stroke="#284E8A" strokeWidth="1">
                    <path d="M90,95 L260,80 L300,130 L270,210 L215,245 L170,235 L130,175 Z" />
                    <path d="M235,270 L310,275 L345,345 L300,435 L255,450 L240,360 Z" />
                    <path d="M430,85 L540,75 L560,135 L515,170 L440,165 L425,130 Z" />
                    <path d="M445,195 L545,190 L590,260 L565,380 L500,415 L455,335 L430,255 Z" />
                    <path d="M555,145 L725,95 L865,125 L880,210 L815,260 L750,320 L690,285 L620,275 L560,235 Z" />
                    <path d="M775,345 L875,340 L895,415 L815,435 L770,395 Z" />
                  </g>
                  {activeMapHub.activeCorridors.map((targetId) => {
                    const target = hubs.find((h) => h.id === targetId);
                    if (!target) return null;
                    const midX = (activeMapHub.coordinates.x + target.coordinates.x) / 2;
                    const midY = Math.min(activeMapHub.coordinates.y, target.coordinates.y) - 35;
                    return (
                      <path
                        key={targetId}
                        d={`M ${activeMapHub.coordinates.x} ${activeMapHub.coordinates.y} Q ${midX} ${midY} ${target.coordinates.x} ${target.coordinates.y}`}
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth="2.2"
                        strokeDasharray="5 4"
                        opacity="0.9"
                      />
                    );
                  })}
                  {hubs.map((hub) => {
                    const isSelected = hub.id === activeMapHub.id;
                    return (
                      <g
                        key={hub.id}
                        onClick={() => setSelectedMapHubId(hub.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={hub.coordinates.x}
                            cy={hub.coordinates.y}
                            r="16"
                            fill="#FBBF24"
                            opacity="0.22"
                          />
                        )}
                        <circle
                          cx={hub.coordinates.x}
                          cy={hub.coordinates.y}
                          r={isSelected ? 7.5 : 5}
                          fill={isSelected ? '#FBBF24' : '#f8fafc'}
                          stroke="#071529"
                          strokeWidth="2"
                        />
                        <text
                          x={hub.coordinates.x}
                          y={hub.coordinates.y - 12}
                          textAnchor="middle"
                          fill={isSelected ? '#FDE68A' : '#cbd5e1'}
                          fontSize="10"
                          fontWeight={isSelected ? '700' : '500'}
                        >
                          {hub.country[lang]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {hubs.map((hub) => (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedMapHubId(hub.id)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                      hub.id === activeMapHub.id
                        ? 'bg-amber-400 border-amber-400 text-[#091B36]'
                        : 'bg-[#0B1F3A] border-[#1B3B6B] text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {hub.country[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <MapPin className="w-4 h-4" />
                  <span>{activeMapHub.country[lang]}</span>
                </div>
                <h3 className="text-xl font-bold text-[#0B1F3A]">
                  {activeMapHub.city[lang]}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeMapHub.role[lang]}
                </p>
                <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500">Corridor: </span>
                    <span className="font-mono-tabular font-semibold text-[#0B1F3A]">
                      {activeMapHub.portCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">SLA / Standard: </span>
                    <span className="font-mono-tabular font-semibold text-amber-700">
                      {activeMapHub.customsSla}
                    </span>
                  </div>
                  <p className="text-slate-600 pt-1">{activeMapHub.commodities[lang]}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStartRfq({ mode: 'rfq' })}
                className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200">
            <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] mb-6">
              {t.home.proofTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.home.proofCases.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
                >
                  <div className="text-lg font-bold text-amber-700 tabular-nums">
                    {item.metric}
                  </div>
                  <h4 className="text-base font-bold text-[#0B1F3A]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured B2B Product & Service Catalog Preview */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                {t.home.featuredCatalogTitle}
              </h2>
              <p className="mt-2 text-base text-slate-600">
                {t.home.featuredCatalogSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.home.viewAllCatalog}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100 border-b border-slate-200">
                    <ResilientImage
                      src={product.image}
                      alt={product.name[lang]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="text-xs text-amber-700 font-semibold font-mono-tabular">
                      {product.sku} · HS {product.hsCode}
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A] leading-snug">
                      {product.name[lang]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {product.summary[lang]}
                    </p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">{t.catalog.moqLabel}</span>
                      <span className="font-semibold text-[#0B1F3A] font-mono-tabular">
                        {product.moq}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {product.standards.join(' · ')}
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onStartRfq({
                        mode: 'rfq',
                        division: product.division,
                        productId: product.id,
                      })
                    }
                    className="flex-1 py-2.5 px-3 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.catalog.requestQuote}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadProductBrochure(product, lang)}
                    aria-label={`${t.catalog.downloadBrochure} - ${product.name[lang]}`}
                    className="py-2.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Spec</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Video Gallery Showcase (Coverflow Carousel & Grid View) */}
      <section className="py-12 sm:py-16 bg-slate-100 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden bg-[#1b2736] border border-[#2a394d] shadow-2xl text-white">
            {/* Minimalist Top Title Bar */}
            <div className="px-6 pt-7 pb-3 text-center">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                {lang === 'bn' ? 'ভিডিও গ্যালারি' : 'Video Gallery'}
              </h2>
            </div>

            {/* Stage Body */}
            <div className="px-4 sm:px-8 py-6">
              {videos.length === 0 ? (
                <div className="relative flex flex-col items-center justify-center py-6">
                  <div className="relative w-full flex items-center justify-center">
                    <div className="hidden md:block w-60 lg:w-72 aspect-video rounded-lg bg-[#111a26] border border-white/10 opacity-45 scale-90 -mr-12" />
                    <div className="relative z-20 w-full max-w-[520px] aspect-video rounded-xl bg-gradient-to-br from-[#0F2747] to-[#081529] border border-white/20 shadow-2xl flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <span className="w-16 h-16 rounded-full border-2 border-white/85 bg-white/10 text-white flex items-center justify-center">
                        <Play className="w-7 h-7 fill-current ml-0.5" />
                      </span>
                      <div className="space-y-1">
                        <div className="text-sm sm:text-base font-semibold text-white">
                          {lang === 'bn' ? 'ভিডিও গ্যালারি প্রস্তুত' : 'Video Gallery Ready'}
                        </div>
                        <p className="text-xs text-slate-300 max-w-sm">
                          {lang === 'bn'
                            ? 'এডমিন প্যানেল থেকে MP4/WebM আপলোড অথবা YouTube লিংক যোগ করুন।'
                            : 'Add YouTube links or upload MP4/WebM videos from the Admin Panel.'}
                        </p>
                      </div>
                    </div>
                    <div className="hidden md:block w-60 lg:w-72 aspect-video rounded-lg bg-[#111a26] border border-white/10 opacity-45 scale-90 -ml-12" />
                  </div>
                </div>
              ) : galleryMode === 'carousel' ? (
                <div className="space-y-5">
                  {/* Coverflow Stage */}
                  <div className="relative flex items-center justify-center py-2">
                    {/* Prev Arrow */}
                    {videos.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryIndex(
                            (safeGalleryIndex - 1 + videos.length) % videos.length
                          )
                        }
                        aria-label="Previous video"
                        className="absolute left-0 sm:left-2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}

                    {/* Left Dimmed Card */}
                    {prevVideo ? (
                      <button
                        type="button"
                        onClick={() => setGalleryIndex(prevVideoIndex)}
                        aria-label={prevVideo.title[lang] || prevVideo.title.en}
                        className="hidden md:block w-64 lg:w-80 aspect-video rounded-lg overflow-hidden opacity-45 hover:opacity-75 scale-90 -mr-10 lg:-mr-14 z-10 border border-white/15 bg-[#0B1F3A] shadow-xl transition-all duration-300 cursor-pointer shrink-0"
                      >
                        {renderVideoThumbVisual(prevVideo)}
                      </button>
                    ) : (
                      <div className="hidden md:block w-60 lg:w-72 aspect-video rounded-lg bg-[#111a26]/80 border border-white/5 opacity-40 scale-90 -mr-10 z-0 shrink-0" />
                    )}

                    {/* Center Active Spotlight Card */}
                    {currentVideo && (
                      <button
                        type="button"
                        onClick={() => setTheaterVideo(currentVideo)}
                        aria-label={currentVideo.title[lang] || currentVideo.title.en}
                        className="relative z-20 w-full max-w-[540px] aspect-video rounded-xl overflow-hidden border-2 border-white/25 bg-[#0B1F3A] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)] group cursor-pointer block shrink-0"
                      >
                        {renderVideoThumbVisual(currentVideo)}
                        <div className="absolute inset-0 bg-[#071529]/30 group-hover:bg-[#071529]/15 transition-colors flex items-center justify-center">
                          <span className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full border-2 border-white bg-[#0B1F3A]/55 backdrop-blur-xs text-white flex items-center justify-center shadow-2xl group-hover:scale-105 group-hover:bg-amber-400 group-hover:border-amber-400 group-hover:text-[#091B36] transition-all">
                            <Play className="w-7 h-7 fill-current ml-0.5" />
                          </span>
                        </div>
                      </button>
                    )}

                    {/* Right Dimmed Card */}
                    {nextVideo ? (
                      <button
                        type="button"
                        onClick={() => setGalleryIndex(nextVideoIndex)}
                        aria-label={nextVideo.title[lang] || nextVideo.title.en}
                        className="hidden md:block w-64 lg:w-80 aspect-video rounded-lg overflow-hidden opacity-45 hover:opacity-75 scale-90 -ml-10 lg:-ml-14 z-10 border border-white/15 bg-[#0B1F3A] shadow-xl transition-all duration-300 cursor-pointer shrink-0"
                      >
                        {renderVideoThumbVisual(nextVideo)}
                      </button>
                    ) : (
                      <div className="hidden md:block w-60 lg:w-72 aspect-video rounded-lg bg-[#111a26]/80 border border-white/5 opacity-40 scale-90 -ml-10 z-0 shrink-0" />
                    )}

                    {/* Next Arrow */}
                    {videos.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryIndex((safeGalleryIndex + 1) % videos.length)
                        }
                        aria-label="Next video"
                        className="absolute right-0 sm:right-2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Active Video Label + Counter (Matches reference layout) */}
                  {currentVideo && (
                    <div className="flex flex-col items-center text-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setTheaterVideo(currentVideo)}
                        className="px-4 py-1.5 rounded-md bg-[#263447] hover:bg-[#314259] border border-white/15 text-xs sm:text-sm font-medium text-slate-100 transition-colors max-w-lg truncate cursor-pointer"
                      >
                        {currentVideo.title[lang] || currentVideo.title.en}
                      </button>
                      <div className="text-xs text-slate-400 font-mono-tabular">
                        {safeGalleryIndex + 1} of {videos.length}
                        {currentVideo.duration ? ` · ${currentVideo.duration}` : ''}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Grid View */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[520px] overflow-y-auto pr-1">
                  {videos.map((vid, idx) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => {
                        setGalleryIndex(idx);
                        setTheaterVideo(vid);
                      }}
                      className="text-left rounded-xl overflow-hidden bg-[#131d29] border border-white/15 hover:border-amber-400/70 transition-colors group cursor-pointer flex flex-col"
                    >
                      <div className="aspect-video w-full relative overflow-hidden bg-[#0B1F3A]">
                        {renderVideoThumbVisual(vid)}
                        <div className="absolute inset-0 bg-[#071529]/30 group-hover:bg-[#071529]/15 transition-colors flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full border-2 border-white bg-[#0B1F3A]/60 text-white flex items-center justify-center group-hover:scale-105 group-hover:bg-amber-400 group-hover:border-amber-400 group-hover:text-[#091B36] transition-all">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                          {vid.title[lang] || vid.title.en}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-tabular">
                          {vid.sourceType === 'youtube' ? 'YouTube' : 'MP4 / WebM'}
                          {vid.duration ? ` · ${vid.duration}` : ''}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Toolbar: View Switcher (Left) & Primary Action (Right) */}
            <div className="px-5 sm:px-7 py-3.5 bg-[#121c27] border-t border-white/10 flex items-center justify-between gap-4">
              <div
                className="inline-flex rounded-md overflow-hidden border border-white/15 bg-[#1b2736]"
                role="group"
                aria-label="Gallery view switcher"
              >
                <button
                  type="button"
                  onClick={() => setGalleryMode('carousel')}
                  title={lang === 'bn' ? 'স্লাইড ভিউ' : 'Carousel View'}
                  aria-label="Carousel View"
                  className={`px-3 py-2 flex items-center justify-center transition-colors cursor-pointer ${
                    galleryMode === 'carousel'
                      ? 'bg-[#2a3b52] text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GalleryHorizontalEnd className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryMode('grid')}
                  title={lang === 'bn' ? 'গ্রিড ভিউ' : 'Grid View'}
                  aria-label="Grid View"
                  className={`px-3 py-2 flex items-center justify-center border-l border-white/15 transition-colors cursor-pointer ${
                    galleryMode === 'grid'
                      ? 'bg-[#2a3b52] text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {currentVideo ? (
                <button
                  type="button"
                  onClick={() => setTheaterVideo(currentVideo)}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-bold bg-amber-400 hover:bg-amber-300 text-[#091B36] rounded-md transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'bn' ? 'ভিডিও দেখুন' : 'Watch Video'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-bold bg-amber-400 hover:bg-amber-300 text-[#091B36] rounded-md transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'ভিডিও যোগ করুন' : 'Add Video'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Theater Video Player Modal */}
      {theaterVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTheaterVideo(null)}
        >
          <div
            className="w-full max-w-4xl bg-[#0e1926] border border-white/15 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {theaterVideo.title[lang] || theaterVideo.title.en}
              </h3>
              <button
                type="button"
                onClick={() => setTheaterVideo(null)}
                aria-label="Close video player"
                className="p-1.5 text-slate-300 hover:text-white rounded-md hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {theaterVideo.sourceType === 'youtube' ? (
                (() => {
                  const ytId = extractYouTubeId(
                    theaterVideo.youtubeId || theaterVideo.url
                  );
                  const embedUrl = ytId
                    ? `${getYouTubeEmbedUrl(ytId)}&autoplay=1`
                    : '';
                  return embedUrl ? (
                    <iframe
                      key={theaterVideo.id}
                      src={embedUrl}
                      title={theaterVideo.title[lang] || theaterVideo.title.en}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : null;
                })()
              ) : (
                <video
                  key={theaterVideo.id}
                  src={sanitizeImageUrl(theaterVideo.url)}
                  poster={
                    sanitizeImageUrl(theaterVideo.thumbnailUrl) || undefined
                  }
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </div>
            {(theaterVideo.description[lang] || theaterVideo.description.en) && (
              <div className="px-5 py-3.5 bg-[#121f2e] text-xs sm:text-sm text-slate-300 leading-relaxed">
                {theaterVideo.description[lang] || theaterVideo.description.en}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. Global Network & Compliance Callout */}
      <section className="py-14 bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              <span>BIDA/BOI · IEC TOPCon · AQL 1.5/2.5 · ISO 22000 · Subclass 482</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t.home.complianceBandTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.home.complianceBandDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                onNavigate('network');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe2 className="w-4 h-4" />
              <span>{t.home.exploreNetwork}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

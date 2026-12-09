import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { DivisionId, Language, PageId } from '../types';
import { LANGUAGE_LABELS, TranslationBundle } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { sanitizeImageUrl } from '../utils/cmsPayload';

interface FooterProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onNavigate: (page: PageId) => void;
  onSelectDivision: (division: DivisionId) => void;
  t: TranslationBundle;
}

export function Footer({
  lang,
  onChangeLang,
  onNavigate,
  onSelectDivision,
  t,
}: FooterProps) {
  const { settings } = useCms();
  const [logoError, setLogoError] = useState(false);
  const logoSrc = sanitizeImageUrl(settings.logoUrl);

  useEffect(() => {
    setLogoError(false);
  }, [logoSrc]);

  const go = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const verticalIds: DivisionId[] = [
    'solar-epc',
    'ceylon-tea',
    'port-logistics',
    'garments-qc',
    'investment-advisory',
    'australian-visa',
  ];

  return (
    <footer className="bg-[#071529] text-slate-300 border-t border-[#14335E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            {logoSrc && !logoError && (
              <div className="inline-flex items-center bg-white rounded-md px-3 py-1.5 shadow-sm">
                <img
                  src={logoSrc}
                  alt={settings.brandFull}
                  onError={() => setLogoError(true)}
                  className="h-9 w-auto max-w-[180px] object-contain"
                />
              </div>
            )}
            <div className="text-base font-bold tracking-tight text-white">
              {settings.brandFull}
            </div>
            <p className="text-sm text-amber-300/90 font-medium leading-relaxed max-w-xs">
              {t.motto}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              {t.footer.tagline}
            </p>
            <div className="text-xs text-slate-400 leading-relaxed">
              {settings.address}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              {t.footer.divisionsHeading}
            </h4>
            <ul className="space-y-2 text-xs">
              {verticalIds.map((divId) => (
                <li key={divId}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDivision(divId);
                      go('divisions');
                    }}
                    className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer text-start"
                  >
                    {t.divisions[divId].name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              {t.footer.navigationHeading}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => go('about')} className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('catalog')} className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer">
                  {t.nav.catalog}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('network')} className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer">
                  {t.nav.network}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('contact')} className="text-slate-400 hover:text-amber-300 transition-colors cursor-pointer">
                  {t.nav.cta}
                </button>
              </li>
              <li>
                <a
                  href={settings.profilePdfUrl}
                  download="EBBTI_Company_Profile_2026.pdf"
                  className="text-amber-400 hover:text-amber-300 transition-colors text-xs font-semibold"
                >
                  {t.hero.downloadProfilePdf}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('admin')}
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors text-xs font-medium cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>{lang === 'bn' ? 'অ্যাডমিন ও CMS পোর্টাল' : 'Admin & CMS Portal'}</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              {t.footer.complianceHeading}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              {t.footer.complianceNote}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGE_LABELS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === item.code
                      ? 'bg-amber-400 border-amber-400 text-[#091B36]'
                      : 'bg-[#0B1F3A] border-[#1B3B6B] text-slate-300 hover:border-amber-400/50'
                  }`}
                >
                  {item.native}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#14335E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <span>{t.footer.copyright}</span>
          <span className="font-mono-tabular text-amber-300/90">
            {settings.website} · {settings.email} · {settings.phone}
          </span>
        </div>

        <div className="mt-5 pt-5 border-t border-[#14335E]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {lang === 'bn' ? 'ডিজাইন এন্ড ডেভলপ বাই' : 'Design & Developed by'}
            </span>
            <a
              href="https://www.nationalithub.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 group"
            >
              <span className="inline-flex items-center bg-white rounded px-2 py-1 shadow-sm group-hover:ring-2 group-hover:ring-amber-400/70 transition-all">
                <img
                  src="/assets/aistudio/National_iT__side_by_side_2b19d424.png"
                  alt="NATIONAL iT HUB"
                  className="h-7 w-auto object-contain"
                />
              </span>
              <span className="font-bold text-white group-hover:text-amber-300 transition-colors tracking-wide">
                NATIONAL iT HUB
              </span>
            </a>
          </div>
          <a
            href="https://www.nationalithub.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-tabular text-amber-300/90 hover:text-amber-200 hover:underline transition-colors"
          >
            www.nationalithub.com
          </a>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageId } from '../types';
import { TranslationBundle } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { sanitizeImageUrl } from '../utils/cmsPayload';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  t: TranslationBundle;
}

export function Navbar({ activePage, onNavigate, t }: NavbarProps) {
  const { settings } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const logoSrc = sanitizeImageUrl(settings.logoUrl);

  useEffect(() => {
    setLogoError(false);
  }, [logoSrc]);

  const navItems: Array<{ id: PageId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'divisions', label: t.nav.divisions },
    { id: 'catalog', label: t.nav.catalog },
    { id: 'network', label: t.nav.network },
  ];

  const handleNav = (id: PageId) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo or Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label={settings.brandFull || t.brandName}
          className="flex items-center text-lg font-extrabold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
        >
          {logoSrc && !logoError ? (
            <img
              src={logoSrc}
              alt={settings.brandFull || t.brandName}
              onError={() => setLogoError(true)}
              className="h-10 sm:h-11 w-auto max-w-[190px] object-contain"
            />
          ) : (
            <span>{t.brandName}</span>
          )}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600 ${
                  isActive
                    ? 'text-[#0B1F3A] font-bold'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-[19px] h-[3px] transition-opacity duration-150 ${
                    isActive ? 'bg-amber-500 opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
          >
            {t.nav.cta}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-start px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-50 text-[#0B1F3A] font-bold border border-amber-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="w-full py-3 px-4 text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
            >
              {t.nav.cta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

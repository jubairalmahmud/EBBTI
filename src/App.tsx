import { useEffect, useState } from 'react';
import { DivisionId, Language, PageId, RfqPrefill } from './types';
import { TRANSLATIONS } from './data/translations';
import { Navbar } from './components/Navbar';
import { UtilityBar } from './components/UtilityBar';
import { HomeView } from './components/HomeView';
import { AboutView } from './components/AboutView';
import { DivisionsView } from './components/DivisionsView';
import { CatalogView } from './components/CatalogView';
import { NetworkView } from './components/NetworkView';
import { ContactRfqView } from './components/ContactRfqView';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CmsProvider, useCms } from './context/CmsContext';
import { AdminPanel } from './components/admin/AdminPanel';
import { sanitizeImageUrl } from './utils/cmsPayload';

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
    return 'admin';
  }
  return 'home';
}

function AppShell() {
  const { settings } = useCms();
  const [lang, setLang] = useState<Language>('en');
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [selectedDivision, setSelectedDivision] = useState<DivisionId>('solar-epc');
  const [rfqPrefill, setRfqPrefill] = useState<RfqPrefill | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  useEffect(() => {
    const safeFavicon = sanitizeImageUrl(settings.faviconUrl);
    const existingIcon = document.getElementById('ebbti-favicon') as HTMLLinkElement | null;
    const existingApple = document.getElementById('ebbti-apple-icon') as HTMLLinkElement | null;

    if (!safeFavicon) {
      if (existingIcon) existingIcon.remove();
      if (existingApple) existingApple.remove();
      return;
    }

    const iconLink = existingIcon || document.createElement('link');
    iconLink.id = 'ebbti-favicon';
    iconLink.rel = 'icon';
    iconLink.href = safeFavicon;
    if (!existingIcon) {
      document.head.appendChild(iconLink);
    }

    const appleLink = existingApple || document.createElement('link');
    appleLink.id = 'ebbti-apple-icon';
    appleLink.rel = 'apple-touch-icon';
    appleLink.href = safeFavicon;
    if (!existingApple) {
      document.head.appendChild(appleLink);
    }
  }, [settings.faviconUrl]);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
        setActivePage('admin');
      } else if (activePage === 'admin' && window.location.hash !== '#admin') {
        setActivePage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activePage]);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    if (page === 'admin') {
      window.location.hash = 'admin';
    } else if (window.location.hash === '#admin') {
      window.location.hash = '';
    }
  };

  const handleStartRfq = (prefill: RfqPrefill) => {
    setRfqPrefill({ ...prefill });
    navigateTo('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePage === 'admin') {
    return (
      <AdminPanel
        onBackToSite={() => {
          navigateTo('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900"
    >
      {quotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        t={t}
      />

      <UtilityBar
        lang={lang}
        onChangeLang={setLang}
        trustLine={t.hero.trustLine}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            lang={lang}
            t={t}
            onNavigate={navigateTo}
            onSelectDivision={setSelectedDivision}
            onStartRfq={handleStartRfq}
          />
        )}

        {activePage === 'about' && <AboutView lang={lang} t={t} />}

        {activePage === 'divisions' && (
          <DivisionsView
            lang={lang}
            t={t}
            selectedDivision={selectedDivision}
            onSelectDivision={setSelectedDivision}
            onStartRfq={handleStartRfq}
          />
        )}

        {activePage === 'catalog' && (
          <CatalogView lang={lang} t={t} onStartRfq={handleStartRfq} />
        )}

        {activePage === 'network' && (
          <NetworkView lang={lang} t={t} onStartRfq={handleStartRfq} />
        )}

        {activePage === 'contact' && (
          <ContactRfqView lang={lang} t={t} prefill={rfqPrefill} />
        )}
      </main>

      <Footer
        lang={lang}
        onChangeLang={setLang}
        onNavigate={navigateTo}
        onSelectDivision={setSelectedDivision}
        t={t}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <AppShell />
      </CmsProvider>
    </ErrorBoundary>
  );
}


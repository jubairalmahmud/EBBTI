import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  RotateCcw,
  Server,
  ShieldAlert,
  Upload,
  Users,
} from 'lucide-react';
import { DEFAULT_ADMIN_EMAIL, useCms } from '../../context/CmsContext';
import { DivisionId } from '../../types';
import { DIVISION_OPTIONS } from '../../utils/cmsPayload';
import { LeadCrmTab } from './LeadCrmTab';
import { CatalogCmsTab } from './CatalogCmsTab';
import { SiteContentCmsTab } from './SiteContentCmsTab';
import { TeamRbacTab } from './TeamRbacTab';

interface AdminPanelProps {
  onBackToSite: () => void;
}

type AdminTab = 'overview' | 'leads' | 'catalog' | 'content' | 'team';

export function AdminPanel({ onBackToSite }: AdminPanelProps) {
  const {
    backendMode,
    mysqlSeeded,
    currentAdmin,
    hasAnyAdminSetup,
    authReady,
    authError,
    isAdmin,
    isSuperAdmin,
    inquiries,
    products,
    slides,
    hubs,
    signInWithEmailPassword,
    setupInitialAdmin,
    resetLocalAuthStore,
    signOutAdmin,
    seedDefaultsToMysql,
    resetCmsToDefaults,
    exportCmsBackupJson,
    importCmsBackupJson,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [uiLang, setUiLang] = useState<'en' | 'bn'>('bn');

  // Email & Password Auth Form State
  const [authMode, setAuthMode] = useState<'login' | 'setup'>(() =>
    hasAnyAdminSetup ? 'login' : 'setup'
  );
  const [loginEmail, setLoginEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [setupName, setSetupName] = useState('EBBTI Admin');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [confirmAuthReset, setConfirmAuthReset] = useState(false);

  // Sync / Backup / Reset CMS State
  const [seeding, setSeeding] = useState(false);
  const [confirmCmsReset, setConfirmCmsReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAuthMode(hasAnyAdminSetup ? 'login' : 'setup');
  }, [hasAnyAdminSetup]);

  const visibleInquiries = useMemo(() => {
    if (!currentAdmin) return [];
    if (isSuperAdmin || currentAdmin.assignedDivision === 'all') {
      return inquiries;
    }
    return inquiries.filter(
      (i) =>
        i.division === currentAdmin.assignedDivision ||
        i.assignedEmail.toLowerCase() === currentAdmin.email.toLowerCase()
    );
  }, [inquiries, currentAdmin, isSuperAdmin]);

  const handleEmailAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;
    setAuthSubmitting(true);
    try {
      if (authMode === 'setup' && !hasAnyAdminSetup) {
        const ok = await setupInitialAdmin(loginEmail, loginPassword, setupName);
        if (ok) setLoginPassword('');
      } else {
        const ok = await signInWithEmailPassword(loginEmail, loginPassword);
        if (ok) setLoginPassword('');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSeedMysql = async () => {
    setSeeding(true);
    setBackupNotice(null);
    try {
      const ok = await seedDefaultsToMysql();
      setBackupNotice({
        ok,
        text: ok
          ? uiLang === 'bn'
            ? 'সকল ডিফল্ট পণ্য, স্লাইড, হাব এবং সেটিংস MySQL ডাটাবেজে সংরক্ষিত হয়েছে!'
            : 'All default CMS content synced to MySQL database.'
          : uiLang === 'bn'
          ? 'MySQL ডাটাবেজে সিঙ্ক করা যায়নি।'
          : 'Failed to sync defaults to MySQL.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleExportBackup = () => {
    const json = exportCmsBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EBBTI_CMS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupNotice({
      ok: true,
      text:
        uiLang === 'bn'
          ? 'CMS এবং ইনকোয়ারি ব্যাকআপ JSON ডাউনলোড হয়েছে।'
          : 'CMS & inquiries backup JSON exported.',
    });
  };

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importCmsBackupJson(text);
      if (res.ok) {
        setBackupNotice({
          ok: true,
          text:
            uiLang === 'bn'
              ? 'ব্যাকআপ ফাইল সফলভাবে ইমপোর্ট হয়েছে।'
              : 'Backup JSON restored successfully.',
        });
      } else {
        setBackupNotice({
          ok: false,
          text: res.error || 'Failed to restore backup.',
        });
      }
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!authReady || backendMode === 'checking') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm font-semibold text-[#0B1F3A]">
          Connecting to EBBTI CMS...
        </div>
      </div>
    );
  }

  // cPanel MySQL config.php not yet filled screen
  if (backendMode === 'mysql_unconfigured') {
    return (
      <div className="min-h-[85vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-amber-300 rounded-lg p-7 space-y-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-amber-400 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                cPanel MySQL কনফিগারেশন বাকি আছে
              </h2>
              <p className="text-xs text-slate-600">
                সেন্ট্রাল ডাটাবেজ চালু করতে নিচের ৩টি ধাপ সম্পন্ন করুন:
              </p>
            </div>
          </div>

          <ol className="list-decimal ps-5 space-y-2 text-xs text-slate-700 leading-relaxed bg-amber-50/70 border border-amber-200 rounded-md p-4">
            <li>
              <strong>cPanel → File Manager → public_html/api/</strong> ফোল্ডারে গিয়ে{' '}
              <code className="px-1 py-0.5 bg-white border rounded font-mono-tabular">config.php</code>{' '}
              ফাইলটি <strong>Edit</strong> করুন (না থাকলে{' '}
              <code className="px-1 py-0.5 bg-white border rounded font-mono-tabular">config.example.php</code>{' '}
              থেকে কপি করে নিন)।
            </li>
            <li>
              সেখানে <code className="px-1 py-0.5 bg-white border rounded font-mono-tabular">db_name</code> এবং{' '}
              <code className="px-1 py-0.5 bg-white border rounded font-mono-tabular">db_user</code> আগে থেকেই বসানো আছে—শুধু{' '}
              <code className="px-1 py-0.5 bg-white border rounded font-mono-tabular">'db_pass' =&gt; ''</code>{' '}
              জায়গায় আপনার MySQL ইউজারের পাসওয়ার্ডটি লিখে <strong>Save Changes</strong> দিন।
            </li>
            <li>
              এরপর এই পেজটি <strong>Refresh</strong> করলেই ডাটাবেজের সকল টেবিল স্বয়ংক্রিয়ভাবে তৈরি হয়ে যাবে এবং লগইন স্ক্রিন চলে আসবে।
            </li>
          </ol>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full py-2.5 px-4 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </button>
        </div>
      </div>
    );
  }

  // Unauthenticated Login / First-Time Setup Gate
  if (!currentAdmin) {
    return (
      <div className="min-h-[85vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-7 sm:p-8 space-y-5 shadow-sm">
          <div className="space-y-1.5 text-center">
            <div className="w-11 h-11 rounded-lg bg-[#0B1F3A] text-amber-400 flex items-center justify-center mx-auto">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B1F3A]">
              EBBTI Admin & Full CMS
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              {hasAnyAdminSetup
                ? 'ইমেইল এবং পাসওয়ার্ড দিয়ে আপনার অ্যাডমিন প্যানেলে লগইন করুন।'
                : 'প্রথমবার ব্যবহারের জন্য আপনার অ্যাডমিন ইমেইল ও পাসওয়ার্ড সেটআপ করুন।'}
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 text-[11px] font-semibold text-slate-700">
              <Server className="w-3 h-3 text-amber-700" />
              <span>
                {backendMode === 'mysql' ? 'cPanel MySQL Central Server' : 'Local Preview Mode'}
              </span>
            </div>
          </div>

          {/* First-time setup banner vs Sign In */}
          {!hasAnyAdminSetup ? (
            <div className="p-2.5 text-xs bg-amber-50 border border-amber-200 rounded-md text-amber-950 font-medium text-center">
              প্রথমবার সেটআপ — নিচে আপনার পছন্দের পাসওয়ার্ড দিয়ে Super Admin তৈরি করুন।
            </div>
          ) : backendMode === 'local_preview' ? (
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-md border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 rounded cursor-pointer transition-colors ${
                  authMode === 'login' ? 'bg-[#0B1F3A] text-amber-300' : 'text-slate-600'
                }`}
              >
                Sign In (লগইন)
              </button>
              <button
                type="button"
                onClick={() => setConfirmAuthReset((v) => !v)}
                className={`py-2 rounded cursor-pointer transition-colors ${
                  confirmAuthReset ? 'bg-amber-400 text-[#091B36]' : 'text-slate-600'
                }`}
              >
                Reset Local Password
              </button>
            </div>
          ) : null}

          {confirmAuthReset && hasAnyAdminSetup && backendMode === 'local_preview' && (
            <div className="p-3.5 text-xs bg-amber-50 border border-amber-300 rounded-md space-y-2.5 text-slate-800">
              <div className="font-bold text-[#0B1F3A]">লোকাল পাসওয়ার্ড রিসেট করতে চান?</div>
              <p className="leading-relaxed">
                প্রিভিউ ব্রাউজারের লোকাল পাসওয়ার্ড রিসেট করলে নতুন করে সেটআপ করতে পারবেন।
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetLocalAuthStore();
                    setConfirmAuthReset(false);
                    setAuthMode('setup');
                  }}
                  className="px-3 py-1.5 text-xs font-bold bg-[#0B1F3A] text-amber-300 rounded cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAuthReset(false)}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {authError && (
            <div className="p-3 text-xs text-red-900 bg-red-50 border border-red-200 rounded-md leading-relaxed">
              {authError}
            </div>
          )}

          <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
            {!hasAnyAdminSetup && (
              <div>
                <label htmlFor="admin-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Name (নাম)
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email (ইমেইল) *
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="elitebanglabridge@gmail.com"
                className="w-full px-3 py-2.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                Password (পাসওয়ার্ড) *
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-3 pe-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 px-4 text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {authSubmitting
                ? '...'
                : !hasAnyAdminSetup
                ? 'Set Password & Open Admin Panel'
                : 'Login to Admin Panel'}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full py-2 px-4 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-lg p-8 space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h2 className="text-xl font-bold text-[#0B1F3A]">Access Denied</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {authError || `Account ${currentAdmin.email} is currently inactive.`}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#0B1F3A] rounded-md cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full py-2 px-4 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
            >
              Return to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const newLeadsCount = visibleInquiries.filter((i) => i.status === 'new').length;
  const quotedCount = visibleInquiries.filter(
    (i) => i.status === 'quoted' || i.status === 'closed'
  ).length;

  const countByDivision = (div: DivisionId) =>
    visibleInquiries.filter((i) => i.division === div).length;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin Top Header */}
      <header className="bg-[#0B1F3A] text-white border-b border-[#1B3B6B] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#14335E] hover:bg-[#1B3B6B] rounded-md cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{uiLang === 'bn' ? 'ওয়েবসাইটে ফিরুন' : 'Public Site'}</span>
            </button>
            <div className="truncate">
              <div className="text-sm font-bold tracking-tight truncate flex items-center gap-2">
                <span>EBBTI CMS & Lead Control</span>
                <span className="hidden md:inline-block px-2 py-0.5 text-[10px] font-mono-tabular bg-[#14335E] text-emerald-300 rounded">
                  {backendMode === 'mysql' ? 'MySQL Live' : 'Local Preview'}
                </span>
              </div>
              <div className="text-[11px] text-amber-300 font-mono-tabular truncate">
                {currentAdmin.email} · {isSuperAdmin ? 'Super Admin' : `Manager (${currentAdmin.assignedDivision})`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded border border-[#1B3B6B] overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setUiLang('bn')}
                className={`px-2.5 py-1 font-semibold cursor-pointer ${
                  uiLang === 'bn' ? 'bg-amber-400 text-[#091B36]' : 'bg-[#071529] text-slate-300'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setUiLang('en')}
                className={`px-2.5 py-1 font-semibold cursor-pointer ${
                  uiLang === 'en' ? 'bg-amber-400 text-[#091B36]' : 'bg-[#071529] text-slate-300'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-amber-300 bg-[#071529] border border-[#1B3B6B] rounded-md cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{uiLang === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* One-click seed banner when MySQL is fresh and unseeded */}
        {backendMode === 'mysql' && !mysqlSeeded && isSuperAdmin && (
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
                <Database className="w-4 h-4 text-amber-700" />
                <span>
                  {uiLang === 'bn'
                    ? 'MySQL ডাটাবেজে ডিফল্ট কনটেন্ট সিঙ্ক করুন'
                    : 'Initialize MySQL CMS Database'}
                </span>
              </div>
              <p className="text-xs text-slate-700">
                {uiLang === 'bn'
                  ? 'বর্তমান ওয়েবসাইটের সকল পণ্য, স্লাইডার, গ্লোবাল হাব, নেতৃত্ব ও সেটিংস এক ক্লিকে cPanel MySQL ডাটাবেজে সেভ করুন।'
                  : 'Sync all default products, slides, hubs, leadership, certifications, and settings into your MySQL database.'}
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedMysql}
              className="px-4 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-md cursor-pointer shrink-0"
            >
              {seeding
                ? 'Syncing...'
                : uiLang === 'bn'
                ? 'MySQL-এ ডিফল্ট ডাটা সেভ করুন'
                : 'Sync Defaults to MySQL'}
            </button>
          </div>
        )}

        {/* Main Tab Navigation */}
        <nav className="flex flex-wrap gap-2 bg-white p-1.5 border border-slate-200 rounded-lg">
          {(
            [
              { id: 'overview', label: uiLang === 'bn' ? 'ড্যাশবোর্ড' : 'Overview', icon: LayoutDashboard },
              {
                id: 'leads',
                label:
                  uiLang === 'bn'
                    ? `লিড ও RFQ (${visibleInquiries.length})`
                    : `Inquiries & CRM (${visibleInquiries.length})`,
                icon: Inbox,
              },
              { id: 'catalog', label: uiLang === 'bn' ? 'প্রোডাক্ট ক্যাটালগ' : 'Product Catalog', icon: Package },
              { id: 'content', label: uiLang === 'bn' ? 'সম্পূর্ণ CMS কনটেন্ট' : 'Site & CMS Content', icon: Layers },
              ...(isSuperAdmin
                ? [{ id: 'team' as AdminTab, label: uiLang === 'bn' ? 'টিম ও RBAC' : 'Team & Access', icon: Users }]
                : []),
            ] as Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }>
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  active ? 'bg-[#0B1F3A] text-amber-300' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tab 1: Overview */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
                <div className="text-xs text-slate-500">
                  {uiLang === 'bn' ? 'মোট RFQ / ইনকোয়ারি' : 'Total Inquiries'}
                </div>
                <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {visibleInquiries.length}
                </div>
                <div className="text-xs text-amber-700 font-semibold">
                  {newLeadsCount} {uiLang === 'bn' ? 'টি নতুন অপেক্ষমাণ' : 'new awaiting review'}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
                <div className="text-xs text-slate-500">
                  {uiLang === 'bn' ? 'কোটেশন / ক্লোজড' : 'Quoted & Closed'}
                </div>
                <div className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {quotedCount}
                </div>
                <div className="text-xs text-slate-500">Active commercial pipeline</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
                <div className="text-xs text-slate-500">
                  {uiLang === 'bn' ? 'সক্রিয় ক্যাটালগ পণ্য' : 'Catalog Products'}
                </div>
                <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {products.length}
                </div>
                <div className="text-xs text-slate-500">
                  {slides.length} hero slides active
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
                <div className="text-xs text-slate-500">
                  {uiLang === 'bn' ? 'গ্লোবাল নেটওয়ার্ক হাব' : 'Global Network Hubs'}
                </div>
                <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {hubs.length}
                </div>
                <div className="text-xs text-slate-500">South Asia · EU · CIS · AU</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold text-[#0B1F3A]">
                  {uiLang === 'bn' ? '৬টি খাত অনুযায়ী লিড পরিসংখ্যান' : 'Inquiry Breakdown by Business Vertical'}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{uiLang === 'bn' ? 'ব্যাকআপ ডাউনলোড' : 'Export JSON Backup'}</span>
                  </button>
                  {isSuperAdmin && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportBackup}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uiLang === 'bn' ? 'ব্যাকআপ ইমপোর্ট' : 'Restore JSON'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCmsReset((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{uiLang === 'bn' ? 'ডিফল্ট রিসেট' : 'Reset Defaults'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {confirmCmsReset && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-md flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#0B1F3A]">
                    {uiLang === 'bn'
                      ? 'আপনি কি সকল CMS কনটেন্ট (প্রোডাক্ট, স্লাইড, হাব, সেটিংস) মূল ডিফল্ট অবস্থায় ফিরিয়ে নিতে চান?'
                      : 'Restore all CMS content (products, slides, hubs, settings) back to corporate defaults?'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await resetCmsToDefaults();
                        setConfirmCmsReset(false);
                        setBackupNotice({
                          ok: true,
                          text:
                            uiLang === 'bn'
                              ? 'সকল CMS কনটেন্ট ডিফল্ট অবস্থায় রিসেট করা হয়েছে।'
                              : 'CMS content restored to corporate defaults.',
                        });
                      }}
                      className="px-3 py-1.5 font-bold bg-[#0B1F3A] text-amber-300 rounded cursor-pointer"
                    >
                      {uiLang === 'bn' ? 'হ্যাঁ, রিসেট করুন' : 'Confirm Reset'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCmsReset(false)}
                      className="px-3 py-1.5 font-semibold bg-white border border-slate-300 rounded cursor-pointer"
                    >
                      {uiLang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              {backupNotice && (
                <div
                  className={`p-3 rounded-md text-xs font-semibold flex items-center gap-2 border ${
                    backupNotice.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{backupNotice.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {DIVISION_OPTIONS.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between"
                  >
                    <span className="text-xs font-semibold text-[#0B1F3A]">
                      {uiLang === 'bn' ? d.labelBn : d.labelEn}
                    </span>
                    <span className="text-base font-bold font-mono-tabular text-amber-700">
                      {countByDivision(d.id)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'leads' && <LeadCrmTab uiLang={uiLang} />}
        {tab === 'catalog' && <CatalogCmsTab uiLang={uiLang} />}
        {tab === 'content' && <SiteContentCmsTab uiLang={uiLang} />}
        {tab === 'team' && <TeamRbacTab uiLang={uiLang} />}
      </div>
    </div>
  );
}

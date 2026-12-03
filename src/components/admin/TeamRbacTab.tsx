import { FormEvent, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { AdminRole, DivisionId } from '../../types';
import { DIVISION_OPTIONS } from '../../utils/cmsPayload';

interface TeamRbacTabProps {
  uiLang: 'en' | 'bn';
}

export function TeamRbacTab({ uiLang }: TeamRbacTabProps) {
  const {
    admins,
    currentAdmin,
    isSuperAdmin,
    createTeamAccount,
    toggleTeamAccountActive,
    deleteTeamAccount,
  } = useCms();

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('division_manager');
  const [assignedDivision, setAssignedDivision] = useState<'all' | DivisionId>('ceylon-tea');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await createTeamAccount({
        email,
        displayName,
        password,
        role,
        assignedDivision: role === 'super_admin' ? 'all' : assignedDivision,
      });
      if (res.ok) {
        setEmail('');
        setDisplayName('');
        setPassword('');
        setFeedback({
          ok: true,
          text:
            uiLang === 'bn'
              ? 'নতুন টিম অ্যাকাউন্ট তৈরি হয়েছে।'
              : 'Team admin account created successfully.',
        });
      } else {
        setFeedback({
          ok: false,
          text: res.error || 'Could not create team account.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-600">
        Only Super Admins can manage team roles and accounts.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create Team Account Form */}
      <form
        onSubmit={handleCreateAccount}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-base font-bold text-[#0B1F3A]">
          <UserPlus className="w-5 h-5 text-amber-600" />
          <span>
            {uiLang === 'bn'
              ? 'নতুন বিভাগীয় ম্যানেজার বা অ্যাডমিন যোগ করুন'
              : 'Create Team Member Account'}
          </span>
        </div>
        <p className="text-xs text-slate-600">
          {uiLang === 'bn'
            ? 'নতুন অফিসারের ইমেইল, পাসওয়ার্ড এবং নির্ধারিত বিভাগ সেট করুন। তারা সাথে সাথেই লগইন করতে পারবেন।'
            : 'Create an Email & Password account for a division officer or co-admin.'}
        </p>

        {feedback && (
          <div
            className={`p-3 text-xs rounded-md border font-semibold ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@ebbti.com"
              className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Officer Name *</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Desk Lead Name"
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 chars"
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            >
              <option value="division_manager">Division Manager</option>
              <option value="super_admin">Super Admin (Full CMS)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Assigned Vertical</label>
            <select
              disabled={role === 'super_admin'}
              value={role === 'super_admin' ? 'all' : assignedDivision}
              onChange={(e) => setAssignedDivision(e.target.value as 'all' | DivisionId)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md disabled:bg-slate-100"
            >
              {role === 'super_admin' ? (
                <option value="all">All 6 Verticals</option>
              ) : (
                DIVISION_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.labelEn}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md cursor-pointer"
          >
            {submitting ? 'Saving...' : uiLang === 'bn' ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create Admin Account'}
          </button>
        </div>
      </form>

      {/* Active Admin Accounts */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <h4 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2 border-b pb-3">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>Admin Accounts ({admins.length})</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {admins.map((member) => (
            <div key={member.uid} className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#0B1F3A]">{member.displayName}</div>
                <div className="text-xs font-mono-tabular text-slate-600">{member.email}</div>
                <div className="text-[11px] font-semibold text-amber-800 mt-0.5">
                  {member.role} · {member.assignedDivision}
                </div>
              </div>
              {member.uid !== currentAdmin?.uid ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleTeamAccountActive(member.uid)}
                    className={`px-3 py-1 text-xs font-bold rounded cursor-pointer ${
                      member.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {member.active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTeamAccount(member.uid)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    title="Delete Account"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-amber-100 text-amber-900 rounded">
                  Current Session
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

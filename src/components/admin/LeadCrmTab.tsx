import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Mail,
  Phone,
  Search,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { DivisionId, InquiryStatus } from '../../types';
import { DIVISION_OPTIONS, clampStr } from '../../utils/cmsPayload';

interface LeadCrmTabProps {
  uiLang: 'en' | 'bn';
}

const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: 'bg-amber-100 text-amber-900 border-amber-300',
  reviewing: 'bg-blue-100 text-blue-900 border-blue-300',
  quoted: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

export function LeadCrmTab({ uiLang }: LeadCrmTabProps) {
  const { inquiries, currentAdmin, isSuperAdmin, updateInquiry, deleteInquiry } = useCms();
  const [divisionFilter, setDivisionFilter] = useState<'all' | DivisionId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [editStatus, setEditStatus] = useState<InquiryStatus>('new');
  const [editOfficer, setEditOfficer] = useState('');
  const [editAssignedEmail, setEditAssignedEmail] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const scopedInquiries = useMemo(() => {
    const base =
      isSuperAdmin || !currentAdmin || currentAdmin.assignedDivision === 'all'
        ? inquiries
        : inquiries.filter(
            (i) =>
              i.division === currentAdmin.assignedDivision ||
              i.assignedEmail.toLowerCase() === currentAdmin.email.toLowerCase()
          );

    return [...base].sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
  }, [inquiries, currentAdmin, isSuperAdmin]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedInquiries.filter((item) => {
      if (divisionFilter !== 'all' && item.division !== divisionFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.ticketId.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.contactName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.productName || '').toLowerCase().includes(q)
      );
    });
  }, [scopedInquiries, divisionFilter, statusFilter, search]);

  const selectedInquiry = useMemo(
    () => scopedInquiries.find((i) => i.id === selectedId) || filtered[0] || null,
    [scopedInquiries, filtered, selectedId]
  );

  useEffect(() => {
    if (selectedInquiry) {
      setEditStatus(selectedInquiry.status);
      setEditOfficer(selectedInquiry.assignedOfficer || '');
      setEditAssignedEmail(selectedInquiry.assignedEmail || '');
      setEditNotes(selectedInquiry.adminNotes || '');
      setSaveMessage('');
    }
  }, [selectedInquiry?.id]);

  const handleSaveInquiry = async () => {
    if (!selectedInquiry) return;
    setSaving(true);
    setSaveMessage('');
    try {
      await updateInquiry(selectedInquiry.id, {
        status: editStatus,
        assignedOfficer: clampStr(editOfficer, 120),
        adminNotes: clampStr(editNotes, 2000),
        ...(isSuperAdmin && editAssignedEmail.trim()
          ? { assignedEmail: clampStr(editAssignedEmail.toLowerCase(), 140) }
          : {}),
      });
      setSaveMessage(uiLang === 'bn' ? 'আপডেট সংরক্ষিত হয়েছে' : 'Inquiry updated');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!isSuperAdmin) return;
    await deleteInquiry(id);
    if (selectedId === id) setSelectedId(null);
  };

  const handleExportCsv = () => {
    const headers = [
      'Ticket ID',
      'Status',
      'Division',
      'Source',
      'Company',
      'Contact Name',
      'Email',
      'Phone',
      'Product / Vertical',
      'Quantity',
      'Incoterm',
      'Destination',
      'Vertical Details',
      'CV File',
      'Notes',
      'Assigned Officer',
      'Assigned Email',
      'Admin Notes',
    ];
    const escapeCell = (val: unknown) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = filtered.map((item) =>
      [
        item.ticketId,
        item.status,
        item.division,
        item.source,
        item.company,
        item.contactName,
        item.email,
        item.phone,
        item.productName || '',
        item.quantity || '',
        item.incoterm || '',
        item.destination || '',
        item.verticalDetails || '',
        item.cvFileName ? `${item.cvFileName} (${item.cvFileSizeKb || 0} KB)` : '',
        item.notes || '',
        item.assignedOfficer || '',
        item.assignedEmail,
        item.adminNotes || '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EBBTI_Inquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={uiLang === 'bn' ? 'টিকেট, কোম্পানি বা ইমেইল খুঁজুন...' : 'Search ticket, company, email...'}
              className="w-full ps-9 pe-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>

          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value as 'all' | DivisionId)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md"
          >
            <option value="all">{uiLang === 'bn' ? 'সকল বিভাগ' : 'All Verticals'}</option>
            {DIVISION_OPTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {uiLang === 'bn' ? d.labelBn : d.labelEn}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | InquiryStatus)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md"
          >
            <option value="all">{uiLang === 'bn' ? 'সকল স্ট্যাটাস' : 'All Statuses'}</option>
            <option value="new">New</option>
            <option value="reviewing">Reviewing</option>
            <option value="quoted">Quoted</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{uiLang === 'bn' ? 'CSV ডাউনলোড' : 'Export CSV'} ({filtered.length})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0B1F3A]">
            {uiLang === 'bn' ? 'কোনো ইনকোয়ারি পাওয়া যায়নি' : 'No inquiries found yet'}
          </p>
          <p className="text-xs text-slate-500">
            {uiLang === 'bn'
              ? 'ওয়েবসাইটের RFQ, ফ্রেইট বা ভিসা ফর্ম সাবমিট হলে এখানে স্বয়ংক্রিয়ভাবে চলে আসবে।'
              : 'Submissions from the website RFQ, Freight, QC, Legal, or Subclass 482 forms appear here immediately.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Inquiries Table List */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200">
            {filtered.map((item) => {
              const active = selectedInquiry?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-start p-4 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    active ? 'bg-amber-50/70 border-s-4 border-s-amber-500' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono-tabular font-bold text-[#0B1F3A]">
                        {item.ticketId}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${STATUS_STYLES[item.status]}`}>
                        {item.status}
                      </span>
                      <span className="text-[11px] font-medium text-amber-800">
                        {item.division}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {item.company} — {item.contactName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.productName || item.verticalDetails || item.email}
                    </div>
                  </div>
                  <div className="text-end shrink-0 text-[11px] text-slate-400 font-mono-tabular">
                    {item.source}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Inquiry Inspector & Status Workflow */}
          {selectedInquiry && (
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5 sticky top-20">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-amber-700">
                    {selectedInquiry.ticketId} · {selectedInquiry.division}
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
                    {selectedInquiry.company}
                  </h3>
                  <div className="text-xs text-slate-600">{selectedInquiry.contactName}</div>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                    title="Delete Inquiry"
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-amber-700" />
                  <span className="font-mono-tabular">{selectedInquiry.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-amber-700" />
                  <span className="font-mono-tabular">{selectedInquiry.phone}</span>
                </div>
                {selectedInquiry.productName && (
                  <div>
                    <span className="font-semibold">Item/Scope:</span> {selectedInquiry.productName}
                  </div>
                )}
                {(selectedInquiry.quantity || selectedInquiry.incoterm || selectedInquiry.destination) && (
                  <div className="p-2.5 bg-slate-50 rounded border border-slate-200 font-mono-tabular">
                    Qty: {selectedInquiry.quantity || '-'} · {selectedInquiry.incoterm || '-'} · Dest: {selectedInquiry.destination || '-'}
                  </div>
                )}
                {selectedInquiry.meetingDate && (
                  <div className="p-2.5 bg-slate-50 rounded border border-slate-200">
                    Meeting: {selectedInquiry.meetingDate} ({selectedInquiry.meetingFormat || 'Video'})
                  </div>
                )}
                {selectedInquiry.verticalDetails && (
                  <div className="p-2.5 bg-slate-50 rounded border border-slate-200 leading-relaxed">
                    <div className="font-semibold text-[#0B1F3A] mb-0.5">Vertical Parameters:</div>
                    {selectedInquiry.verticalDetails}
                  </div>
                )}
                {selectedInquiry.cvFileName && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-50 border border-amber-200 rounded text-amber-900 font-semibold">
                    <FileText className="w-3.5 h-3.5" />
                    <span>CV Attached: {selectedInquiry.cvFileName} ({selectedInquiry.cvFileSizeKb || 0} KB)</span>
                  </div>
                )}
                {selectedInquiry.notes && (
                  <div className="p-2.5 bg-slate-50 rounded border border-slate-200">
                    <div className="font-semibold text-[#0B1F3A] mb-0.5">Client Notes:</div>
                    {selectedInquiry.notes}
                  </div>
                )}
              </div>

              {/* Admin Triage Controls */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {uiLang === 'bn' ? 'স্ট্যাটাস' : 'Lead Status'}
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as InquiryStatus)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="quoted">Quoted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {uiLang === 'bn' ? 'দায়িত্বপ্রাপ্ত কর্মকর্তা' : 'Assigned Officer'}
                    </label>
                    <input
                      type="text"
                      value={editOfficer}
                      onChange={(e) => setEditOfficer(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                {isSuperAdmin && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {uiLang === 'bn' ? 'রাউটেড ম্যানেজার ইমেইল' : 'Assigned Manager Email'}
                    </label>
                    <input
                      type="email"
                      value={editAssignedEmail}
                      onChange={(e) => setEditAssignedEmail(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {uiLang === 'bn' ? 'অভ্যন্তরীণ নোট' : 'Internal Admin Notes'}
                  </label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Quotation price sent, follow-up date, LC terms..."
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  {saveMessage ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{saveMessage}</span>
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveInquiry}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] disabled:opacity-60 rounded-md cursor-pointer"
                  >
                    {saving ? '...' : uiLang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Update'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

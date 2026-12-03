import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  Mail,
  MapPin,
  Phone,
  Route,
} from 'lucide-react';
import { DivisionId, Language, RfqPrefill } from '../types';
import { TranslationBundle } from '../data/translations';
import { DEPARTMENT_ROUTING } from '../data/corporateData';
import { useCms } from '../context/CmsContext';
import { downloadRfqSummary } from '../utils/downloads';
import { GopalganjGoogleMap } from './GopalganjGoogleMap';

interface ContactRfqViewProps {
  lang: Language;
  t: TranslationBundle;
  prefill: RfqPrefill | null;
}

export function ContactRfqView({ lang, t, prefill }: ContactRfqViewProps) {
  const { products, hubs, settings, submitInquiry } = useCms();
  const [mode, setMode] = useState<'rfq' | 'meeting'>(prefill?.mode || 'rfq');
  const [division, setDivision] = useState<DivisionId>(prefill?.division || 'solar-epc');
  const [productId, setProductId] = useState<string>(prefill?.productId || products[0]?.id || '');
  const [quantity, setQuantity] = useState('');
  const [incoterm, setIncoterm] = useState('CIF');
  const [destination, setDestination] = useState('');
  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingFormat, setMeetingFormat] = useState(t.contact.meetingFormats[0]);
  const [message, setMessage] = useState(prefill?.notes || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) {
      if (prefill.mode) setMode(prefill.mode);
      if (prefill.division) setDivision(prefill.division);
      if (prefill.productId) setProductId(prefill.productId);
      if (prefill.notes) setMessage(prefill.notes);
      setSubmittedTicket(null);
    }
  }, [prefill]);

  const selectedProductObj = products.find((p) => p.id === productId) || products[0];
  const activeRoute = DEPARTMENT_ROUTING[division];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!company.trim() || !name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg(t.contact.errorRequired);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg(t.contact.errorEmail);
      return;
    }

    const ticket = `EBBTI-${mode === 'rfq' ? 'RFQ' : 'MTG'}-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmitting(true);
    try {
      await submitInquiry({
        ticketId: ticket,
        source: mode === 'rfq' ? 'contact-rfq' : 'contact-meeting',
        division,
        productId: mode === 'rfq' ? selectedProductObj?.id : undefined,
        productName: mode === 'rfq' ? selectedProductObj?.name.en : undefined,
        company,
        contactName: name,
        email,
        phone,
        quantity: mode === 'rfq' ? quantity || selectedProductObj?.moq : undefined,
        incoterm: mode === 'rfq' ? incoterm : undefined,
        destination: mode === 'rfq' ? destination : undefined,
        meetingDate: mode === 'meeting' ? meetingDate : undefined,
        meetingFormat: mode === 'meeting' ? meetingFormat : undefined,
        notes: message,
      });
      setSubmittedTicket(ticket);
    } catch {
      setErrorMsg('Unable to save inquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedTicket(null);
    setQuantity('');
    setDestination('');
    setMessage('');
    setErrorMsg('');
  };

  const featuredOffices = hubs.slice(0, 4);

  return (
    <div className="bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
            {t.contact.title}
          </h1>
          <p className="mt-2 text-base text-slate-600">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Smart Lead-Routed RFQ / Meeting Form */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              {submittedTicket ? (
                <div className="py-6 space-y-6">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="w-8 h-8 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold text-[#0B1F3A]">
                        {t.contact.successTitle}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {t.contact.successDesc}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#0B1F3A] text-white rounded-md space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1B3B6B] pb-2">
                      <span className="text-xs text-slate-300">{t.contact.ticketLabel}</span>
                      <span className="text-base font-bold font-mono-tabular text-amber-400">
                        {submittedTicket}
                      </span>
                    </div>
                    <div className="text-xs space-y-1 pt-1">
                      <div>
                        <span className="text-slate-300">Routed Desk: </span>
                        <span className="font-semibold text-white">{activeRoute.deskName[lang]}</span>
                      </div>
                      <div>
                        <span className="text-slate-300">Assigned Lead: </span>
                        <span className="font-semibold text-amber-300">{activeRoute.leadOfficer}</span>
                      </div>
                      <div className="font-mono-tabular text-slate-300">
                        {activeRoute.deskEmail} · SLA: {activeRoute.sla}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadRfqSummary({
                          ticketId: submittedTicket,
                          mode,
                          division: `${t.divisions[division].name} -> ${activeRoute.deskEmail} (${activeRoute.leadOfficer})`,
                          product: selectedProductObj.name[lang],
                          quantity: quantity || selectedProductObj.moq,
                          incoterm,
                          destination: destination || 'TBD',
                          company,
                          name,
                          email,
                          phone,
                          meetingDate,
                          meetingFormat,
                          message,
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.contact.downloadReceipt}</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                    >
                      {t.contact.newInquiry}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div
                    role="tablist"
                    aria-label="Inquiry type"
                    className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'rfq'}
                      onClick={() => setMode('rfq')}
                      className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        mode === 'rfq'
                          ? 'bg-[#0B1F3A] text-amber-300'
                          : 'text-slate-700 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {t.contact.modeRfq}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'meeting'}
                      onClick={() => setMode('meeting')}
                      className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        mode === 'meeting'
                          ? 'bg-[#0B1F3A] text-amber-300'
                          : 'text-slate-700 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {t.contact.modeMeeting}
                    </button>
                  </div>

                  {/* Smart Department Lead Routing Banner */}
                  <div className="p-4 rounded-md bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <Route className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold text-[#0B1F3A]">
                          {t.contact.routedDeskTitle}: {activeRoute.deskName[lang]}
                        </div>
                        <div className="text-slate-700">
                          {activeRoute.leadOfficer} · SLA: {activeRoute.sla}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono-tabular font-bold text-[#0B1F3A] bg-white px-2.5 py-1 rounded border border-amber-300 shrink-0">
                      {activeRoute.deskEmail}
                    </span>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 text-xs font-medium text-red-900 bg-red-50 border border-red-200 rounded-md"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="rfq-division" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.divisionLabel} *
                      </label>
                      <select
                        id="rfq-division"
                        value={division}
                        onChange={(e) => setDivision(e.target.value as DivisionId)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      >
                        <option value="solar-epc">{t.divisions['solar-epc'].name}</option>
                        <option value="ceylon-tea">{t.divisions['ceylon-tea'].name}</option>
                        <option value="port-logistics">{t.divisions['port-logistics'].name}</option>
                        <option value="garments-qc">{t.divisions['garments-qc'].name}</option>
                        <option value="investment-advisory">{t.divisions['investment-advisory'].name}</option>
                        <option value="australian-visa">{t.divisions['australian-visa'].name}</option>
                      </select>
                    </div>

                    {mode === 'rfq' ? (
                      <div>
                        <label htmlFor="rfq-product" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.contact.productLabel}
                        </label>
                        <select
                          id="rfq-product"
                          value={productId}
                          onChange={(e) => setProductId(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.sku} — {p.name[lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="mtg-format" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.contact.meetingFormatLabel}
                        </label>
                        <select
                          id="mtg-format"
                          value={meetingFormat}
                          onChange={(e) => setMeetingFormat(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                        >
                          {t.contact.meetingFormats.map((fmt) => (
                            <option key={fmt} value={fmt}>
                              {fmt}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {mode === 'rfq' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label htmlFor="rfq-qty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.contact.quantityLabel}
                        </label>
                        <input
                          id="rfq-qty"
                          type="text"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          placeholder={`e.g. ${selectedProductObj.moq}`}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                        />
                      </div>
                      <div>
                        <label htmlFor="rfq-incoterm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.contact.incotermLabel}
                        </label>
                        <select
                          id="rfq-incoterm"
                          value={incoterm}
                          onChange={(e) => setIncoterm(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                        >
                          <option value="FOB">FOB (Free On Board)</option>
                          <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
                          <option value="CFR">CFR (Cost and Freight)</option>
                          <option value="DDP">DDP (Delivered Duty Paid)</option>
                          <option value="EXW">EXW (Ex Works)</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="rfq-dest" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {t.contact.destinationLabel}
                        </label>
                        <input
                          id="rfq-dest"
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder="Chattogram / Zurich / Colombo / Sydney"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="mtg-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.meetingDateLabel}
                      </label>
                      <input
                        id="mtg-date"
                        type="date"
                        value={meetingDate}
                        onChange={(e) => setMeetingDate(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-200">
                    <div>
                      <label htmlFor="corp-company" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.companyLabel} *
                      </label>
                      <input
                        id="corp-company"
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="corp-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.nameLabel} *
                      </label>
                      <input
                        id="corp-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="corp-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.emailLabel} *
                      </label>
                      <input
                        id="corp-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="corp-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contact.phoneLabel} *
                      </label>
                      <input
                        id="corp-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="corp-msg" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.contact.messageLabel}
                    </label>
                    <textarea
                      id="corp-msg"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
                    >
                      {submitting
                        ? '...'
                        : mode === 'rfq'
                        ? t.contact.submitRfq
                        : t.contact.submitMeeting}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Interactive Google Map of EBBTI Headquarters in Gopalganj */}
            <GopalganjGoogleMap
              lang={lang}
              title={t.contact.hqMapTitle}
              openExternalLabel={t.contact.hqMapOpenExternal}
            />
          </div>

          {/* Right Column: Official EBBTI HQ & Regional Desks */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-[#0B1F3A] text-white rounded-lg p-6 space-y-5 border border-[#14335E]">
              <div>
                <h2 className="text-lg font-bold">
                  {t.contact.officesTitle}
                </h2>
                <div className="mt-3 space-y-2 text-xs text-slate-300 border-b border-[#1B3B6B] pb-4">
                  <div className="font-bold text-white">
                    {settings.brandFull}
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{settings.address}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{settings.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{settings.email}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{settings.website}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 divide-y divide-[#1B3B6B]">
                {featuredOffices.map((hub) => (
                  <div key={hub.id} className="pt-4 first:pt-0 space-y-1">
                    <div className="text-sm font-semibold text-white">
                      {hub.city[lang]}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {hub.address}
                    </p>
                    <div className="text-xs font-mono-tabular text-amber-300">
                      {hub.deskEmail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

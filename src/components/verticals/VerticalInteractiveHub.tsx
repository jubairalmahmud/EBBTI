import { FormEvent, useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  CheckCircle2,
  Download,
  FileCheck2,
  Leaf,
  Package,
  Ship,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import { DivisionId, Language, RfqPrefill } from '../../types';
import { TranslationBundle } from '../../data/translations';
import {
  DEPARTMENT_ROUTING,
  LEGAL_ROADMAP_STEPS,
  QC_AUDIT_CHECKLIST,
  QC_SAMPLE_REPORT,
  SUBCLASS_482_CRITERIA,
  TEA_GRADES,
  TEA_OEM_GALLERY,
} from '../../data/corporateData';
import { ResilientImage } from '../ResilientImage';
import { downloadRfqSummary } from '../../utils/downloads';
import { useCms } from '../../context/CmsContext';

interface VerticalInteractiveHubProps {
  division: DivisionId;
  lang: Language;
  t: TranslationBundle;
  onStartRfq: (prefill: RfqPrefill) => void;
}

export function VerticalInteractiveHub({
  division,
  lang,
  t,
  onStartRfq,
}: VerticalInteractiveHubProps) {
  const { submitInquiry } = useCms();
  const route = DEPARTMENT_ROUTING[division];

  // Solar Calculator state
  const [roofSqFt, setRoofSqFt] = useState<number>(35000);
  const [monthlyBillUsd, setMonthlyBillUsd] = useState<number>(18000);
  const [tariffUsd, setTariffUsd] = useState<number>(0.11);

  // Shared inline vertical form state
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specFieldA, setSpecFieldA] = useState('');
  const [specFieldB, setSpecFieldB] = useState('');
  const [notes, setNotes] = useState('');

  // Tea specific
  const [teaRequestType, setTeaRequestType] = useState<'sample' | 'bulk'>('sample');
  const [teaGrade, setTeaGrade] = useState('OPA');
  const [teaPackFormat, setTeaPackFormat] = useState('Biodegradable Pyramid Tea Bags');

  // Port C&F specific
  const [cargoType, setCargoType] = useState('40ft FCL Container');
  const [portGateway, setPortGateway] = useState('Chattogram Seaport');

  // Garments QC specific
  const [qcStage, setQcStage] = useState('Pre-Shipment Inspection (AQL 1.5/2.5)');

  // Legal Advisory specific
  const [entityType, setEntityType] = useState('100% Foreign-Owned Private Ltd (RJSC + BIDA)');

  // Subclass 482 CV upload & eligibility
  const [occupation, setOccupation] = useState('Industrial Electrician / Metal Fabricator');
  const [expYears, setExpYears] = useState<number>(4);
  const [englishScore, setEnglishScore] = useState<string>('IELTS 6.0 / PTE 50+');
  const [cvFileName, setCvFileName] = useState<string>('');
  const [cvFileSizeKb, setCvFileSizeKb] = useState<number>(0);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  // Derived Solar ROI math (realistic Bangladesh industrial irradiance ~1,450 kWh/kWp/year, ~100 sq.ft/kWp)
  const solarMetrics = useMemo(() => {
    const capByRoof = Math.round(Math.max(10, roofSqFt) / 100);
    const estKwp = Math.min(Math.max(50, capByRoof), 5000);
    const annualKwh = Math.round(estKwp * 1450);
    const maxAnnualOffsetFromBill = monthlyBillUsd * 12 * 0.85;
    const rawAnnualSavings = Math.round(annualKwh * tariffUsd);
    const annualSavings = Math.min(rawAnnualSavings, Math.round(maxAnnualOffsetFromBill));
    const estCapex = estKwp * 640; // Industrial EPC benchmark $/kWp
    const paybackYears = annualSavings > 0 ? (estCapex / annualSavings).toFixed(1) : '3.8';
    const co2Tonnes = Math.round((annualKwh * 0.62) / 1000);
    return {
      estKwp,
      annualMwh: Math.round(annualKwh / 1000),
      annualSavings,
      paybackYears,
      co2Tonnes,
    };
  }, [roofSqFt, monthlyBillUsd, tariffUsd]);

  const visaReadiness = useMemo(() => {
    if (expYears >= 2 && englishScore.includes('6.0')) {
      return {
        badge: 'High Readiness (Direct Employer Sponsorship Eligible)',
        color: 'text-amber-700 bg-amber-50 border-amber-300',
      };
    }
    return {
      badge: 'Assessment Required (TRA / IELTS Bridging Pathway)',
      color: 'text-[#0B1F3A] bg-slate-100 border-slate-300',
    };
  }, [expYears, englishScore]);

  const handleInlineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setFormError(t.contact.errorRequired);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim())) {
      setFormError(t.contact.errorEmail);
      return;
    }
    const codeMap: Record<DivisionId, string> = {
      'solar-epc': 'SOL',
      'ceylon-tea': 'TEA',
      'port-logistics': 'CNF',
      'garments-qc': 'AQL',
      'investment-advisory': 'BIDA',
      'australian-visa': 'AU482',
    };
    const ticket = `EBBTI-${codeMap[division]}-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmitting(true);
    try {
      await submitInquiry({
        ticketId: ticket,
        source: 'vertical-hub',
        division,
        productName: t.divisions[division].name,
        company: orgName.trim() || 'Direct Applicant / Client',
        contactName,
        email: contactEmail,
        phone: contactPhone,
        verticalDetails: getCustomSummaryText(),
        cvFileName: division === 'australian-visa' ? cvFileName : undefined,
        cvFileSizeKb: division === 'australian-visa' ? cvFileSizeKb : undefined,
        notes,
      });
      setSubmittedTicket(ticket);
    } catch {
      setFormError('Unable to submit inquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedTicket(null);
    setFormError('');
    setNotes('');
  };

  const getCustomSummaryText = () => {
    if (division === 'solar-epc') {
      return `Rooftop: ${roofSqFt} sq.ft | Est Capacity: ${solarMetrics.estKwp} kWp | Annual Savings: $${solarMetrics.annualSavings.toLocaleString()} | ${notes}`;
    }
    if (division === 'ceylon-tea') {
      return `Type: ${teaRequestType} | Grade: ${teaGrade} | Packaging: ${teaPackFormat} | Qty: ${specFieldA || 'MOQ Lot'} | ${notes}`;
    }
    if (division === 'port-logistics') {
      return `Cargo: ${cargoType} | Port: ${portGateway} | HS Code: ${specFieldA || 'TBD'} | Weight/Vol: ${specFieldB || 'TBD'} | ${notes}`;
    }
    if (division === 'garments-qc') {
      return `Stage: ${qcStage} | Factory City: ${specFieldA || 'Dhaka/Gazipur/Chattogram'} | Qty: ${specFieldB || '3,000+ pcs'} | ${notes}`;
    }
    if (division === 'investment-advisory') {
      return `Entity: ${entityType} | Origin Country: ${specFieldA || 'International'} | Sector: ${specFieldB || 'Manufacturing/Trading'} | ${notes}`;
    }
    return `Occupation: ${occupation} | Experience: ${expYears} yrs | English: ${englishScore} | CV: ${cvFileName || 'Not attached'} | ${notes}`;
  };

  return (
    <div className="space-y-10">
      {/* VERTICAL-SPECIFIC TECHNICAL TOOLS & INTERACTIVE PROOF */}
      {division === 'solar-epc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 mb-1">
                  <Calculator className="w-4 h-4" />
                  <span>SOLAR ROI & SAVINGS CALCULATOR</span>
                </div>
                <h3 className="text-xl font-bold text-[#0B1F3A]">
                  {t.verticalTools.solarTitle}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {t.verticalTools.solarSubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
              <div>
                <label htmlFor="calc-roof" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.verticalTools.roofAreaLabel}
                </label>
                <input
                  id="calc-roof"
                  type="number"
                  min={1000}
                  max={500000}
                  step={1000}
                  value={roofSqFt}
                  onChange={(e) => setRoofSqFt(Number(e.target.value) || 1000)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>
              <div>
                <label htmlFor="calc-bill" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.verticalTools.monthlyBillLabel}
                </label>
                <input
                  id="calc-bill"
                  type="number"
                  min={500}
                  max={500000}
                  step={500}
                  value={monthlyBillUsd}
                  onChange={(e) => setMonthlyBillUsd(Number(e.target.value) || 500)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>
              <div>
                <label htmlFor="calc-tariff" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.verticalTools.tariffLabel}
                </label>
                <input
                  id="calc-tariff"
                  type="number"
                  min={0.05}
                  max={0.4}
                  step={0.01}
                  value={tariffUsd}
                  onChange={(e) => setTariffUsd(Number(e.target.value) || 0.11)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              <div className="p-3.5 bg-[#0B1F3A] text-white rounded-md">
                <div className="text-[11px] text-slate-300">{t.verticalTools.estCapacityLabel}</div>
                <div className="text-lg font-bold text-amber-400 font-mono-tabular mt-1">
                  {solarMetrics.estKwp} kWp
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="text-[11px] text-slate-500">{t.verticalTools.annualGenLabel}</div>
                <div className="text-lg font-bold text-[#0B1F3A] font-mono-tabular mt-1">
                  {solarMetrics.annualMwh} MWh
                </div>
              </div>
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-md">
                <div className="text-[11px] text-amber-900">{t.verticalTools.annualSavingsLabel}</div>
                <div className="text-lg font-bold text-[#0B1F3A] font-mono-tabular mt-1">
                  ${solarMetrics.annualSavings.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="text-[11px] text-slate-500">{t.verticalTools.paybackLabel}</div>
                <div className="text-lg font-bold text-[#0B1F3A] font-mono-tabular mt-1">
                  {solarMetrics.paybackYears} Yrs
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="text-[11px] text-slate-500">{t.verticalTools.co2OffsetLabel}</div>
                <div className="text-lg font-bold text-[#0B1F3A] font-mono-tabular mt-1">
                  {solarMetrics.co2Tonnes} tCO2
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                * Preliminary yield benchmarked on 1,450 kWh/kWp/yr for Austrian 580–620Wp TOPCon modules.
              </span>
              <button
                type="button"
                onClick={() =>
                  onStartRfq({
                    mode: 'rfq',
                    division: 'solar-epc',
                    productId: 'prod-topcon-solar',
                    notes: `Calculated Rooftop: ${roofSqFt} sq.ft | Target Capacity: ${solarMetrics.estKwp} kWp | Est. Annual Savings: $${solarMetrics.annualSavings.toLocaleString()}`,
                  })
                }
                className="px-4 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
              >
                {t.verticalTools.sendCalcToQuote}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0B1F3A] text-white border border-[#14335E] rounded-lg p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
                <Sun className="w-4 h-4" />
                <span>SREDA NET METERING & BESS</span>
              </div>
              <h3 className="text-lg font-bold">{t.verticalTools.netMeteringTitle}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.verticalTools.netMeteringDesc}
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-200 border-t border-[#1B3B6B] pt-4">
              <li>• Bi-directional digital meter installation & utility NOC</li>
              <li>• Zero-export / DG Reverse-Power relay synchronization</li>
              <li>• Tier-1 Austrian N-Type TOPCon 30-year output warranty</li>
              <li>• Full LEED Gold/Platinum ESG carbon reporting readiness</li>
            </ul>
          </div>
        </div>
      )}

      {division === 'ceylon-tea' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <Leaf className="w-4 h-4" />
              <span>COLOMBO TEA AUCTION PROCUREMENT</span>
            </div>
            <h3 className="text-xl font-bold text-[#0B1F3A]">{t.verticalTools.teaGradesTitle}</h3>
            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-xs sm:text-sm text-start">
                <thead className="bg-[#0B1F3A] text-white text-xs">
                  <tr>
                    <th className="px-4 py-3 text-start">Grade</th>
                    <th className="px-4 py-3 text-start">Standard</th>
                    <th className="px-4 py-3 text-start">Leaf Profile</th>
                    <th className="px-4 py-3 text-start">Liquor Profile</th>
                    <th className="px-4 py-3 text-start">Primary Market</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TEA_GRADES.map((g) => (
                    <tr key={g.code} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold font-mono-tabular text-amber-700">{g.code}</td>
                      <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{g.name}</td>
                      <td className="px-4 py-3 text-slate-600">{g.leaf}</td>
                      <td className="px-4 py-3 text-slate-600">{g.liquor}</td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{g.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <Package className="w-4 h-4" />
              <span>ISO 22000 · HACCP · EU MRL</span>
            </div>
            <h3 className="text-xl font-bold text-[#0B1F3A]">{t.verticalTools.teaGalleryTitle}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TEA_OEM_GALLERY.map((item) => (
                <div key={item.id} className="border border-slate-200 rounded-md overflow-hidden bg-slate-50">
                  <div className="h-36 overflow-hidden border-b border-slate-200">
                    <ResilientImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-mono-tabular font-bold text-amber-700">{item.code}</div>
                    <div className="text-sm font-bold text-[#0B1F3A]">{item.title}</div>
                    <p className="text-xs text-slate-600">{item.spec}</p>
                    <div className="text-[11px] font-mono-tabular text-[#0B1F3A] font-semibold pt-1">
                      MOQ: {item.moq}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {division === 'port-logistics' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <Ship className="w-4 h-4" />
            <span>CUSTOMS BROKERAGE & BONDED HAULAGE</span>
          </div>
          <h3 className="text-xl font-bold text-[#0B1F3A]">{t.verticalTools.portWorkflowTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Pre-Arrival HS & Tariff Audit', desc: 'ASYCUDA World Bill of Entry filing, BIDA/EPZ bond entitlement & valuation verification before vessel berthing.' },
              { step: '02', title: 'Port & Airport Release (24–48h)', desc: 'Dedicated customs clearance teams stationed at Chattogram, Mongla & HSIA Air Cargo Terminal.' },
              { step: '03', title: 'Bonded Warehouse & De-stuffing', desc: 'Duty-free customs-approved warehousing and moisture-safe handling for industrial machinery & solar equipment.' },
              { step: '04', title: 'GPS-Tracked Inland Haulage', desc: 'Sealed container trailers and covered vans delivering nationwide to EPZs and factory gates.' },
            ].map((w) => (
              <div key={w.step} className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                <div className="text-sm font-mono-tabular font-bold text-amber-700">{w.step}.</div>
                <div className="text-sm font-bold text-[#0B1F3A]">{w.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {division === 'garments-qc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <ShieldCheck className="w-4 h-4" />
              <span>EUROPEAN APPAREL COMPLIANCE</span>
            </div>
            <h3 className="text-lg font-bold text-[#0B1F3A]">{t.verticalTools.qcAuditTitle}</h3>
            <div className="space-y-3">
              {QC_AUDIT_CHECKLIST.map((item) => (
                <div key={item.code} className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B1F3A]">{item.title}</span>
                    <span className="text-[11px] font-mono-tabular font-bold text-amber-700">{item.code}</span>
                  </div>
                  <p className="text-xs text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#0B1F3A] text-white border border-[#14335E] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
                <FileCheck2 className="w-4 h-4" />
                <span>SAMPLE PSI REPORT PREVIEW</span>
              </div>
              <span className="text-xs font-mono-tabular text-slate-300">{QC_SAMPLE_REPORT.reportNo}</span>
            </div>
            <h3 className="text-lg font-bold">{t.verticalTools.qcReportTitle}</h3>
            <div className="p-3 rounded bg-[#071529] border border-[#1B3B6B] text-xs space-y-1">
              <div><span className="text-slate-400">Buyer:</span> {QC_SAMPLE_REPORT.buyer}</div>
              <div><span className="text-slate-400">Lot:</span> {QC_SAMPLE_REPORT.style}</div>
              <div className="text-amber-300 font-mono-tabular">{QC_SAMPLE_REPORT.standard}</div>
            </div>
            <div className="overflow-x-auto border border-[#1B3B6B] rounded-md">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#071529] text-slate-300">
                  <tr>
                    <th className="px-3 py-2 text-start">Inspection Checkpoint</th>
                    <th className="px-3 py-2 text-start">Result</th>
                    <th className="px-3 py-2 text-end">Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B3B6B]">
                  {QC_SAMPLE_REPORT.findings.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-slate-200">{row.category}</td>
                      <td className="px-3 py-2 font-mono-tabular text-slate-300">{row.found}</td>
                      <td className="px-3 py-2 text-end font-bold font-mono-tabular text-amber-400">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-[11px] text-slate-300">{QC_SAMPLE_REPORT.turnaround}</div>
          </div>
        </div>
      )}

      {division === 'investment-advisory' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <Award className="w-4 h-4" />
            <span>BIDA · RJSC · BEPZA · DTAA</span>
          </div>
          <h3 className="text-xl font-bold text-[#0B1F3A]">{t.verticalTools.legalRoadmapTitle}</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {LEGAL_ROADMAP_STEPS.map((st) => (
              <div key={st.step} className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-amber-700">STEP {st.step}</div>
                  <div className="text-sm font-bold text-[#0B1F3A] mt-1">{st.agency}</div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{st.detail}</p>
                </div>
                <div className="pt-2 border-t border-slate-200 text-[11px] font-mono-tabular font-semibold text-[#0B1F3A]">
                  SLA: {st.timeline}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {division === 'australian-visa' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <CheckCircle2 className="w-4 h-4" />
            <span>SUBCLASS 482 SKILLED MOBILITY</span>
          </div>
          <h3 className="text-xl font-bold text-[#0B1F3A]">{t.verticalTools.visaCriteriaTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUBCLASS_482_CRITERIA.map((c) => (
              <div key={c.code} className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                <div className="text-[11px] font-mono-tabular font-bold text-amber-700">{c.code}</div>
                <div className="text-sm font-bold text-[#0B1F3A]">{c.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{c.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DEDICATED CUSTOM INQUIRY FORM PER VERTICAL (WITH SMART ROUTING) */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-bold text-amber-700">
              {t.verticalTools.routedToLabel}: {route.deskName[lang]}
            </div>
            <h3 className="text-xl font-bold text-[#0B1F3A] mt-1">
              {division === 'solar-epc' && `Solar EPC Engineering Quote (${solarMetrics.estKwp} kWp Benchmark)`}
              {division === 'ceylon-tea' && t.verticalTools.teaFormTitle}
              {division === 'port-logistics' && t.verticalTools.portFormTitle}
              {division === 'garments-qc' && t.verticalTools.qcFormTitle}
              {division === 'investment-advisory' && t.verticalTools.legalFormTitle}
              {division === 'australian-visa' && t.verticalTools.visaFormTitle}
            </h3>
          </div>
          <div className="text-xs font-mono-tabular px-3 py-2 rounded bg-[#0B1F3A] text-amber-300 shrink-0">
            {route.deskEmail} · {route.sla}
          </div>
        </div>

        {submittedTicket ? (
          <div className="py-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-amber-600 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-[#0B1F3A]">
                  {t.verticalTools.submittedVerticalSuccess}
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  Assigned Officer: <strong>{route.leadOfficer}</strong> ({route.deskEmail})
                </p>
                <div className="text-xs font-mono-tabular text-amber-800 font-bold mt-2">
                  Ticket ID: {submittedTicket}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  downloadRfqSummary({
                    ticketId: submittedTicket,
                    mode: division === 'investment-advisory' || division === 'australian-visa' ? 'meeting' : 'rfq',
                    division: `${t.divisions[division].name} [${route.deskEmail}]`,
                    product: t.divisions[division].subbrand,
                    quantity: specFieldA || `${solarMetrics.estKwp} kWp`,
                    incoterm: division === 'ceylon-tea' ? 'FOB Colombo' : 'CIF / Custom',
                    destination: specFieldB || 'Bangladesh / Global',
                    company: orgName || 'Individual / Direct Applicant',
                    name: contactName,
                    email: contactEmail,
                    phone: contactPhone,
                    message: getCustomSummaryText(),
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.verticalTools.downloadVerticalDossier}</span>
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
          <form onSubmit={handleInlineSubmit} className="mt-6 space-y-5" noValidate>
            {formError && (
              <div role="alert" className="p-3 text-xs font-medium text-red-900 bg-red-50 border border-red-200 rounded-md">
                {formError}
              </div>
            )}

            {/* Vertical-specific custom inputs */}
            {division === 'ceylon-tea' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Request Type</label>
                  <select
                    value={teaRequestType}
                    onChange={(e) => setTeaRequestType(e.target.value as 'sample' | 'bulk')}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option value="sample">{t.verticalTools.teaSampleOption}</option>
                    <option value="bulk">{t.verticalTools.teaBulkOption}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Ceylon Tea Grade</label>
                  <select
                    value={teaGrade}
                    onChange={(e) => setTeaGrade(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    {TEA_GRADES.map((g) => (
                      <option key={g.code} value={g.code}>{g.code} — {g.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Packaging Format (OEM/Bulk)</label>
                  <select
                    value={teaPackFormat}
                    onChange={(e) => setTeaPackFormat(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    {TEA_OEM_GALLERY.map((item) => (
                      <option key={item.id} value={item.title}>{item.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {division === 'port-logistics' && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cargo Mode</label>
                  <select
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option>20ft / 40ft FCL Container</option>
                    <option>LCL Consolidated Cargo</option>
                    <option>Heavy Project / Solar EPC</option>
                    <option>Priority Air Freight (HSIA)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gateway Port</label>
                  <select
                    value={portGateway}
                    onChange={(e) => setPortGateway(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option>Chattogram Seaport (CGP)</option>
                    <option>Mongla Seaport (MGL)</option>
                    <option>HSIA Airport Dhaka (DAC)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">HS Code / Commodity</label>
                  <input
                    type="text"
                    value={specFieldA}
                    onChange={(e) => setSpecFieldA(e.target.value)}
                    placeholder="e.g. 8541.43.00 Solar"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Est. Weight / CBM</label>
                  <input
                    type="text"
                    value={specFieldB}
                    onChange={(e) => setSpecFieldB(e.target.value)}
                    placeholder="e.g. 24 Tons / 28 CBM"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            )}

            {division === 'garments-qc' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Inspection Stage</label>
                  <select
                    value={qcStage}
                    onChange={(e) => setQcStage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option>Pre-Shipment Inspection (AQL 1.5/2.5)</option>
                    <option>During Production (DUPRO)</option>
                    <option>4-Point Fabric Inspection</option>
                    <option>BSCI / SEDEX / RSC Factory Audit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Factory Zone (BD)</label>
                  <input
                    type="text"
                    value={specFieldA}
                    onChange={(e) => setSpecFieldA(e.target.value)}
                    placeholder="Gazipur / Ashulia / Chattogram EPZ"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Order Lot Volume</label>
                  <input
                    type="text"
                    value={specFieldB}
                    onChange={(e) => setSpecFieldB(e.target.value)}
                    placeholder="e.g. 15,000 pcs Knitwear"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            )}

            {division === 'investment-advisory' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Planned Entity Structure</label>
                  <select
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  >
                    <option>100% Foreign-Owned Private Ltd (RJSC + BIDA)</option>
                    <option>Joint Venture (JV) with Local Partner</option>
                    <option>BEPZA / BEZA Export Manufacturing Unit</option>
                    <option>Foreign Branch / Liaison Office</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Investor Origin Country</label>
                  <input
                    type="text"
                    value={specFieldA}
                    onChange={(e) => setSpecFieldA(e.target.value)}
                    placeholder="Switzerland / Germany / Austria / UAE"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Sector</label>
                  <input
                    type="text"
                    value={specFieldB}
                    onChange={(e) => setSpecFieldB(e.target.value)}
                    placeholder="Renewable Energy / RMG / IT / Trade"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            )}

            {division === 'australian-visa' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nominated Trade / Profession</label>
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Verified Experience (Years)</label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={expYears}
                      onChange={(e) => setExpYears(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">IELTS / PTE Proficiency</label>
                    <select
                      value={englishScore}
                      onChange={(e) => setEnglishScore(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    >
                      <option>IELTS 6.0 / PTE 50+ (All Bands 5.0+)</option>
                      <option>IELTS 5.0–5.5 / PTE 36–49</option>
                      <option>Scheduled / Preparing for Exam</option>
                    </select>
                  </div>
                </div>

                {/* Live Preliminary Eligibility Bar + CV Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className={`px-3.5 py-2.5 rounded-md border text-xs font-semibold ${visaReadiness.color}`}>
                    Preliminary Eligibility Status: {visaReadiness.badge}
                  </div>
                  <div>
                    <label
                      htmlFor="cv-upload"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 border border-dashed border-[#0B1F3A]/40 rounded-md bg-slate-50 hover:bg-amber-50/40 cursor-pointer text-xs"
                    >
                      <span className="inline-flex items-center gap-2 font-semibold text-[#0B1F3A] truncate">
                        <Upload className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>
                          {cvFileName
                            ? `${cvFileName} (${cvFileSizeKb} KB)`
                            : t.verticalTools.cvUploadLabel}
                        </span>
                      </span>
                      <span className="text-[11px] text-amber-700 font-bold shrink-0">Browse</span>
                    </label>
                    <input
                      id="cv-upload"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCvFileName(file.name);
                          setCvFileSizeKb(Math.max(1, Math.round(file.size / 1024)));
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Common Contact Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {division === 'australian-visa' ? 'Current Employer (Optional)' : `${t.contact.companyLabel}`}
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.contact.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.contact.emailLabel} *
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.contact.phoneLabel} *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.contact.messageLabel}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  division === 'solar-epc'
                    ? `E.g., Factory located in Gazipur EPZ, calculated ~${solarMetrics.estKwp} kWp rooftop system.`
                    : ''
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Routed Officer: <strong className="text-[#0B1F3A]">{route.leadOfficer}</strong>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[42px]"
              >
                {submitting ? '...' : t.verticalTools.submitVerticalInquiry}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

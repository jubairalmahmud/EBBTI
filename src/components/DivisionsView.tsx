import { ArrowRight, Download } from 'lucide-react';
import { DivisionId, Language, RfqPrefill } from '../types';
import { TranslationBundle } from '../data/translations';
import { IMAGES } from '../data/corporateData';
import { useCms } from '../context/CmsContext';
import { ResilientImage } from './ResilientImage';
import { downloadProductBrochure } from '../utils/downloads';
import { VerticalInteractiveHub } from './verticals/VerticalInteractiveHub';

interface DivisionsViewProps {
  lang: Language;
  t: TranslationBundle;
  selectedDivision: DivisionId;
  onSelectDivision: (division: DivisionId) => void;
  onStartRfq: (prefill: RfqPrefill) => void;
}

const DIVISION_IMAGES: Record<DivisionId, string> = {
  'solar-epc': IMAGES.heroSolar,
  'ceylon-tea': IMAGES.heroTea,
  'port-logistics': IMAGES.heroPort,
  'garments-qc': IMAGES.heroGarments,
  'investment-advisory': IMAGES.consultancyBoardroom,
  'australian-visa': IMAGES.heroAustralia,
};

export function DivisionsView({
  lang,
  t,
  selectedDivision,
  onSelectDivision,
  onStartRfq,
}: DivisionsViewProps) {
  const { products } = useCms();
  const divisionIds: DivisionId[] = [
    'solar-epc',
    'ceylon-tea',
    'port-logistics',
    'garments-qc',
    'investment-advisory',
    'australian-visa',
  ];
  const current = t.divisions[selectedDivision];
  const divisionProducts = products.filter((p) => p.division === selectedDivision);

  return (
    <div className="bg-slate-50">
      {/* Divisional Switcher Strip */}
      <section className="bg-white border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              {t.home.divisionsTitle}
            </h1>
            <p className="mt-2 text-base text-slate-600">
              {t.home.divisionsSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Core Business Verticals"
            className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-lg border border-slate-200"
          >
            {divisionIds.map((id) => {
              const active = selectedDivision === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onSelectDivision(id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-amber-300 shadow-xs'
                      : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-white/70'
                  }`}
                >
                  {t.divisions[id].name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Division Focused Detail + Specialized Tools */}
      <section className="py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
                <div className="text-xs font-bold text-amber-700">
                  {current.subbrand}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  {current.name}
                </h2>
                <p className="text-base font-semibold text-slate-800">
                  {current.tagline}
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {current.description}
                </p>

                <div className="pt-2 border-t border-slate-200 text-sm text-slate-700">
                  <span className="font-bold text-[#0B1F3A]">{t.verticalTools.targetLabel}: </span>
                  {current.clientProfile}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {current.metrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-md"
                    >
                      <div className="text-base font-bold text-[#0B1F3A] tabular-nums">
                        {metric.value}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onStartRfq({
                        division: selectedDivision,
                        mode:
                          selectedDivision === 'investment-advisory' ||
                          selectedDivision === 'australian-visa'
                            ? 'meeting'
                            : 'rfq',
                      })
                    }
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
                  >
                    <span>{current.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 min-h-[300px] bg-slate-100 border-t lg:border-t-0 lg:border-s border-slate-200">
                <ResilientImage
                  src={DIVISION_IMAGES[selectedDivision]}
                  alt={current.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Numbered Services within Selected Vertical */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {current.services.map((service, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5"
              >
                <h3 className="text-base font-bold text-[#0B1F3A]">
                  {service.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {service.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Dedicated Vertical Interactive Module + Custom Lead-Routed Form */}
          <VerticalInteractiveHub
            division={selectedDivision}
            lang={lang}
            t={t}
            onStartRfq={onStartRfq}
          />
        </div>
      </section>

      {/* Sector-Specific Supply Portfolio */}
      {divisionProducts.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-xl font-bold text-[#0B1F3A] mb-6">
              {current.name} — {t.catalog.title}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {divisionProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden border-b border-slate-200">
                      <ResilientImage
                        src={product.image}
                        alt={product.name[lang]}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="text-xs font-mono-tabular font-semibold text-amber-700">
                        {product.sku} · HS {product.hsCode}
                      </div>
                      <h4 className="text-base font-bold text-[#0B1F3A]">
                        {product.name[lang]}
                      </h4>
                      <p className="text-sm text-slate-600">
                        {product.summary[lang]}
                      </p>
                      <div className="text-xs text-slate-700 pt-1">
                        <span className="font-semibold">{t.catalog.moqLabel}:</span>{' '}
                        <span className="font-mono-tabular">{product.moq}</span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onStartRfq({
                          mode: 'rfq',
                          division: product.division,
                          productId: product.id,
                        })
                      }
                      className="flex-1 py-2 px-3 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md cursor-pointer"
                    >
                      {t.catalog.requestQuote}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadProductBrochure(product, lang)}
                      className="py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-700" />
                      <span>Spec</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

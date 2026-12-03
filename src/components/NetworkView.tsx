import { useMemo, useState } from 'react';
import { ArrowRight, Download, MapPin } from 'lucide-react';
import { GlobalHub, Language, RfqPrefill } from '../types';
import { TranslationBundle } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { downloadComplianceDossier } from '../utils/downloads';

interface NetworkViewProps {
  lang: Language;
  t: TranslationBundle;
  onStartRfq: (prefill: RfqPrefill) => void;
}

type RegionFilter = 'all' | GlobalHub['region'];

export function NetworkView({ lang, t, onStartRfq }: NetworkViewProps) {
  const { hubs, certifications } = useCms();
  const [region, setRegion] = useState<RegionFilter>('all');
  const [selectedHubId, setSelectedHubId] = useState<string>('gopalganj-hq');

  const filteredHubs = useMemo(() => {
    if (region === 'all') return hubs;
    return hubs.filter((h) => h.region === region);
  }, [region, hubs]);

  const activeHub = useMemo(() => {
    const found = hubs.find((h) => h.id === selectedHubId);
    return found || hubs[0];
  }, [selectedHubId, hubs]);

  const handleSelectRegion = (r: RegionFilter) => {
    setRegion(r);
    if (r !== 'all') {
      const firstMatch = hubs.find((h) => h.region === r);
      if (firstMatch) setSelectedHubId(firstMatch.id);
    }
  };

  return (
    <div className="bg-slate-50">
      <section className="bg-white border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              {t.network.title}
            </h1>
            <p className="mt-2 text-base text-slate-600">
              {t.network.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Global regions"
            className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {(
              [
                ['all', t.network.regions.all],
                ['south-asia', t.network.regions['south-asia']],
                ['europe', t.network.regions.europe],
                ['cis', t.network.regions.cis],
                ['australia', t.network.regions.australia],
              ] as Array<[RegionFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={region === key}
                onClick={() => handleSelectRegion(key)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  region === key
                    ? 'bg-[#0B1F3A] text-amber-300'
                    : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive World Trade Corridor Map & Hub Inspector */}
      <section className="py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 bg-[#071529] border border-[#14335E] rounded-lg p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-amber-300 mb-3">
              <span className="font-mono-tabular">EBBTI CORRIDORS · BANGLADESH · AUSTRIA · SRI LANKA · CH · DE · CIS · AUSTRALIA</span>
              <span className="font-mono-tabular">{filteredHubs.length} Active Hubs</span>
            </div>

            <div className="relative w-full aspect-[16/9] bg-[#0B1F3A] rounded border border-[#1B3B6B] overflow-hidden">
              <svg
                viewBox="0 0 1000 500"
                className="w-full h-full"
                role="img"
                aria-label="Interactive EBBTI Global Trade Corridor Map"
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

                {activeHub.activeCorridors.map((targetId) => {
                  const target = hubs.find((h) => h.id === targetId);
                  if (!target) return null;
                  const midX = (activeHub.coordinates.x + target.coordinates.x) / 2;
                  const midY = Math.min(activeHub.coordinates.y, target.coordinates.y) - 35;
                  return (
                    <path
                      key={targetId}
                      d={`M ${activeHub.coordinates.x} ${activeHub.coordinates.y} Q ${midX} ${midY} ${target.coordinates.x} ${target.coordinates.y}`}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="2.2"
                      strokeDasharray="5 4"
                      opacity="0.9"
                    />
                  );
                })}

                {hubs.map((hub) => {
                  const isVisible = region === 'all' || hub.region === region;
                  const isSelected = hub.id === activeHub.id;
                  return (
                    <g
                      key={hub.id}
                      onClick={() => setSelectedHubId(hub.id)}
                      className="cursor-pointer"
                      opacity={isVisible ? 1 : 0.25}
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
                        {hub.id.split('-')[0].toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {filteredHubs.map((hub) => {
                const selected = hub.id === activeHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHubId(hub.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-400 border-amber-400 text-[#091B36]'
                        : 'bg-[#0B1F3A] border-[#1B3B6B] text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {hub.city[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Hub Operations Card */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{activeHub.country[lang]}</span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#0B1F3A]">
                  {activeHub.city[lang]}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {activeHub.role[lang]}
                </p>
              </div>

              <dl className="border-y border-slate-200 py-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">{t.network.portLabel}</dt>
                  <dd className="font-semibold text-[#0B1F3A] font-mono-tabular text-end">
                    {activeHub.portCode}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">{t.network.volumeLabel}</dt>
                  <dd className="font-semibold text-[#0B1F3A] font-mono-tabular text-end">
                    {activeHub.annualVolume}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">{t.network.slaLabel}</dt>
                  <dd className="font-semibold text-amber-700 font-mono-tabular text-end">
                    {activeHub.customsSla}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#0B1F3A]">
                  {t.network.commoditiesLabel}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeHub.commodities[lang]}
                </p>
              </div>

              <div className="text-xs text-slate-500 space-y-1 pt-2">
                <div>{activeHub.address}</div>
                <div className="font-mono-tabular text-[#0B1F3A] font-semibold">{activeHub.deskEmail}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartRfq({ mode: 'rfq', division: 'port-logistics' })}
              className="w-full py-3 px-4 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.network.contactDesk}</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>
      </section>

      {/* Compliance & Certifications Registry Table */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {t.network.complianceTableTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.network.complianceTableSubtitle}
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-sm text-start">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-[#0B1F3A]">
                <tr>
                  <th className="px-4 py-3.5 text-start">{t.network.colCert}</th>
                  <th className="px-4 py-3.5 text-start">{t.network.colAuthority}</th>
                  <th className="px-4 py-3.5 text-start">{t.network.colScope}</th>
                  <th className="px-4 py-3.5 text-start whitespace-nowrap">{t.network.colValid}</th>
                  <th className="px-4 py-3.5 text-end whitespace-nowrap">{t.network.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {certifications.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-4">
                      <div className="font-semibold text-[#0B1F3A]">{cert.title[lang]}</div>
                      <div className="text-xs font-mono-tabular text-amber-700 mt-0.5">{cert.code}</div>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{cert.authority}</td>
                    <td className="px-4 py-4 text-slate-600 max-w-sm">{cert.scope[lang]}</td>
                    <td className="px-4 py-4 font-mono-tabular text-slate-800 whitespace-nowrap">
                      {cert.validUntil}
                    </td>
                    <td className="px-4 py-4 text-end whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => downloadComplianceDossier(cert, lang)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-amber-100 rounded-md cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-700" />
                        <span>Dossier</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

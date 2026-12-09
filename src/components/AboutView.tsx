import { useState } from 'react';
import { Award, CheckCircle2, Download, FileDown, ShieldCheck, X } from 'lucide-react';
import { CertificationItem, Language } from '../types';
import { TranslationBundle } from '../data/translations';
import { IMAGES } from '../data/corporateData';
import { useCms } from '../context/CmsContext';
import { ResilientImage } from './ResilientImage';
import { downloadComplianceDossier } from '../utils/downloads';
import { sanitizeImageUrl } from '../utils/cmsPayload';

interface AboutViewProps {
  lang: Language;
  t: TranslationBundle;
}

export function AboutView({ lang, t }: AboutViewProps) {
  const { leadership, certifications, settings } = useCms();
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Record<string, boolean>>({});

  return (
    <div className="bg-slate-50">
      {/* Header Banner */}
      <section className="bg-white border-b border-slate-200 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-bold text-amber-700">
              {settings.brandFull} · {t.motto}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              {t.about.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t.about.subtitle}
            </p>
            <div className="pt-2">
              <a
                href={settings.profilePdfUrl}
                download="EBBTI_Company_Profile_2026.pdf"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>{t.about.downloadFullProfile}</span>
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200">
              <ResilientImage
                src={IMAGES.consultancyBoardroom}
                alt={t.about.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Introduction & Mission (6 Commitments) */}
      <section className="py-14 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {t.about.storyTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {t.about.storyBody}
            </p>
          </div>

          <div className="space-y-6">
            <div className="max-w-3xl">
              <h3 className="text-xl font-bold text-[#0B1F3A]">
                {t.about.missionTitle}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {t.about.missionIntro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {t.about.missionCommitments.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-6 space-y-2"
                >
                  <div className="text-sm font-bold text-amber-700 font-mono-tabular">
                    0{idx + 1}.
                  </div>
                  <h4 className="text-base font-bold text-[#0B1F3A]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Vision (4 Strategic Horizons) */}
      <section className="py-14 bg-[#0B1F3A] text-white border-b border-[#14335E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-2xl font-bold">
              {t.about.visionTitle}
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              {t.about.visionStatement}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.about.visionHorizons.map((horizon, idx) => (
              <div
                key={idx}
                className="p-5 bg-[#071529] border border-[#1B3B6B] rounded-lg space-y-2"
              >
                <h3 className="text-sm font-bold text-amber-400">
                  {horizon.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {horizon.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Philosophy (5 Foundational Principles) */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#0B1F3A] mb-8">
            {t.about.ethicsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.about.ethicsPillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-6 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[#0B1F3A] text-sm font-bold">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{pillar.title}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Organization — Chairman & Managing Director Messages */}
      <section className="py-14 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {t.about.leadershipTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t.about.leadershipSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leadership.map((member) => {
              const safePhoto = sanitizeImageUrl(member.image);
              const showPhoto = Boolean(safePhoto && !failedPhotoUrls[safePhoto]);
              return (
                <div
                  key={member.id}
                  className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5"
                >
                  {showPhoto ? (
                    <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-xs">
                      <img
                        src={safePhoto}
                        alt={member.name[lang] || member.name.en}
                        loading="lazy"
                        onError={() =>
                          setFailedPhotoUrls((prev) => ({ ...prev, [safePhoto]: true }))
                        }
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-[#0B1F3A] text-amber-400 flex items-center justify-center text-base font-bold tracking-wider shrink-0 border border-amber-400/40">
                      {member.initials}
                    </div>
                  )}
                  <div className="space-y-2 min-w-0">
                    <div className="text-xs text-amber-700 font-semibold">
                      {member.tenure}
                    </div>
                    <h3 className="text-lg font-bold text-[#0B1F3A]">
                      {member.name[lang]}
                    </h3>
                    <div className="text-sm font-semibold text-slate-700">
                      {member.role[lang]}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {member.background[lang]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compliance & Regulatory Standards */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {t.about.complianceTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t.about.complianceSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certifications.map((cert) => (
              <div
                key={cert.id}
                className="p-6 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono-tabular text-amber-700 font-semibold">
                    {cert.code} · {cert.validUntil}
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F3A]">
                    {cert.title[lang]}
                  </h3>
                  <div className="text-xs font-medium text-slate-700">
                    {cert.authority}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {cert.summary[lang]}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-md transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t.about.verifyCert}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadComplianceDossier(cert, lang)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.about.downloadDossier}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verification Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 bg-[#071529]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-amber-700 text-xs font-bold">
                <Award className="w-4 h-4" />
                <span>{selectedCert.code}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 id="cert-modal-title" className="text-xl font-bold text-[#0B1F3A]">
              {selectedCert.title[lang]}
            </h3>
            <div className="space-y-2 text-sm text-slate-600 border-y border-slate-200 py-4">
              <div>
                <span className="font-semibold text-slate-900">Authority:</span> {selectedCert.authority}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Scope:</span> {selectedCert.scope[lang]}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Status:</span>{' '}
                <span className="font-mono-tabular">{selectedCert.validUntil}</span>
              </div>
              <p className="pt-1 leading-relaxed">{selectedCert.summary[lang]}</p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => downloadComplianceDossier(selectedCert, lang)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.about.downloadDossier}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

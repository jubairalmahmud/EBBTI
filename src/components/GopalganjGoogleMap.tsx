import { useCallback, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { COMPANY_CONTACT } from '../data/corporateData';
import { Language } from '../types';

interface GopalganjGoogleMapProps {
  lang: Language;
  title: string;
  openExternalLabel: string;
}

function HeadquartersMarker() {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClose = useCallback(() => setInfoOpen(false), []);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={COMPANY_CONTACT.hqCoords}
        title="Elite Bangla Bridge Trading International (EBBTI) — Gopalganj HQ"
        onClick={() => setInfoOpen(true)}
      >
        <Pin
          background="#0B1F3A"
          borderColor="#E5A93B"
          glyphColor="#FBBF24"
          scale={1.25}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={250} onCloseClick={handleClose}>
          <div className="text-slate-900 space-y-1 p-0.5">
            <div className="text-xs font-bold text-[#0B1F3A]">
              {COMPANY_CONTACT.brandFull} ({COMPANY_CONTACT.brandShort})
            </div>
            <div className="text-[11px] text-slate-700 leading-snug">
              {COMPANY_CONTACT.address}
            </div>
            <div className="text-[11px] font-mono text-amber-700 font-semibold">
              {COMPANY_CONTACT.phone}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function GopalganjGoogleMap({
  lang,
  title,
  openExternalLabel,
}: GopalganjGoogleMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const externalDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${COMPANY_CONTACT.hqCoords.lat},${COMPANY_CONTACT.hqCoords.lng}`;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-[#0B1F3A] text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{title}</span>
        </div>
        <a
          href={externalDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200 transition-colors"
        >
          <span>{openExternalLabel}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {apiKey ? (
        <div className="w-full h-[320px] relative">
          <APIProvider
            apiKey={apiKey}
            language={lang}
            region="BD"
            libraries={['marker']}
          >
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={COMPANY_CONTACT.hqCoords}
              defaultZoom={15}
              gestureHandling="cooperative"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="w-full h-full"
            >
              <HeadquartersMarker />
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div className="w-full h-[220px] bg-slate-100 flex flex-col items-center justify-center p-6 text-center space-y-2">
          <MapPin className="w-6 h-6 text-[#0B1F3A]" />
          <div className="text-xs font-semibold text-slate-800">
            {COMPANY_CONTACT.address}
          </div>
          <div className="text-xs font-mono-tabular text-slate-600">
            23.0051° N, 89.8266° E
          </div>
        </div>
      )}
    </div>
  );
}

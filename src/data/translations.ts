import { DivisionId, Language } from '../types';

export const LANGUAGE_LABELS: Array<{ code: Language; native: string; short: string }> = [
  { code: 'en', native: 'English', short: 'EN' },
  { code: 'bn', native: 'বাংলা', short: 'BN' },
  { code: 'de', native: 'Deutsch', short: 'DE' },
  { code: 'ru', native: 'Русский', short: 'RU' },
  { code: 'ar', native: 'العربية', short: 'AR' },
  { code: 'zh', native: '中文', short: 'ZH' },
  { code: 'fr', native: 'Français', short: 'FR' },
];

export interface TranslationBundle {
  brandName: string;
  motto: string;
  nav: {
    home: string;
    about: string;
    divisions: string;
    catalog: string;
    network: string;
    cta: string;
  };
  hero: {
    trustLine: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    downloadProfilePdf: string;
    exploreActiveVertical: string;
    slideLabel: string;
    kpis: Array<{ value: string; label: string; context: string }>;
  };
  home: {
    divisionsTitle: string;
    divisionsSubtitle: string;
    enterDivision: string;
    featuredCatalogTitle: string;
    featuredCatalogSubtitle: string;
    viewAllCatalog: string;
    partnersTitle: string;
    partnersSubtitle: string;
    proofTitle: string;
    proofCases: Array<{ metric: string; title: string; detail: string }>;
    complianceBandTitle: string;
    complianceBandDesc: string;
    exploreNetwork: string;
  };
  divisions: Record<
    DivisionId,
    {
      name: string;
      subbrand: string;
      tagline: string;
      description: string;
      clientProfile: string;
      services: Array<{ title: string; detail: string }>;
      metrics: Array<{ label: string; value: string }>;
      cta: string;
    }
  >;
  verticalTools: {
    targetLabel: string;
    routedToLabel: string;
    solarTitle: string;
    solarSubtitle: string;
    roofAreaLabel: string;
    monthlyBillLabel: string;
    tariffLabel: string;
    estCapacityLabel: string;
    annualGenLabel: string;
    annualSavingsLabel: string;
    paybackLabel: string;
    co2OffsetLabel: string;
    sendCalcToQuote: string;
    netMeteringTitle: string;
    netMeteringDesc: string;
    teaGradesTitle: string;
    teaGalleryTitle: string;
    teaFormTitle: string;
    teaSampleOption: string;
    teaBulkOption: string;
    portWorkflowTitle: string;
    portFormTitle: string;
    qcAuditTitle: string;
    qcReportTitle: string;
    qcFormTitle: string;
    legalRoadmapTitle: string;
    legalFormTitle: string;
    visaCriteriaTitle: string;
    visaFormTitle: string;
    cvUploadLabel: string;
    cvUploadHint: string;
    submitVerticalInquiry: string;
    submittedVerticalSuccess: string;
    downloadVerticalDossier: string;
  };
  about: {
    title: string;
    subtitle: string;
    storyTitle: string;
    storyBody: string;
    missionTitle: string;
    missionIntro: string;
    missionCommitments: Array<{ title: string; detail: string }>;
    visionTitle: string;
    visionStatement: string;
    visionHorizons: Array<{ title: string; detail: string }>;
    ethicsTitle: string;
    ethicsPillars: Array<{ title: string; detail: string }>;
    leadershipTitle: string;
    leadershipSubtitle: string;
    complianceTitle: string;
    complianceSubtitle: string;
    verifyCert: string;
    downloadDossier: string;
    downloadFullProfile: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    categories: {
      all: string;
      solar: string;
      tea: string;
      apparel: string;
      logistics: string;
    };
    moqLabel: string;
    hsCodeLabel: string;
    leadTimeLabel: string;
    originLabel: string;
    standardsLabel: string;
    packagingLabel: string;
    downloadBrochure: string;
    requestQuote: string;
    viewSpecs: string;
    closeSpecs: string;
    emptyState: string;
  };
  network: {
    title: string;
    subtitle: string;
    regions: {
      all: string;
      'south-asia': string;
      europe: string;
      cis: string;
      australia: string;
    };
    portLabel: string;
    volumeLabel: string;
    slaLabel: string;
    commoditiesLabel: string;
    contactDesk: string;
    complianceTableTitle: string;
    complianceTableSubtitle: string;
    colCert: string;
    colAuthority: string;
    colScope: string;
    colValid: string;
    colAction: string;
  };
  contact: {
    title: string;
    subtitle: string;
    modeRfq: string;
    modeMeeting: string;
    divisionLabel: string;
    routedDeskTitle: string;
    productLabel: string;
    quantityLabel: string;
    incotermLabel: string;
    destinationLabel: string;
    companyLabel: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    meetingDateLabel: string;
    meetingFormatLabel: string;
    meetingFormats: string[];
    messageLabel: string;
    submitRfq: string;
    submitMeeting: string;
    successTitle: string;
    successDesc: string;
    ticketLabel: string;
    downloadReceipt: string;
    newInquiry: string;
    officesTitle: string;
    hqMapTitle: string;
    hqMapOpenExternal: string;
    errorRequired: string;
    errorEmail: string;
  };
  footer: {
    tagline: string;
    divisionsHeading: string;
    navigationHeading: string;
    complianceHeading: string;
    complianceNote: string;
    copyright: string;
  };
}

const ENGLISH_BUNDLE: TranslationBundle = {
  brandName: 'Elite Bangla Bridge',
  motto: 'On the Global Stage with Dreams of Victory',
  nav: {
    home: 'Home',
    about: 'About Us',
    divisions: 'Verticals',
    catalog: 'Catalog',
    network: 'Global Network',
    cta: 'Request Quote',
  },
  hero: {
    trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · Bangladesh · Austria · Sri Lanka · Switzerland · Germany · Russia/CIS · Australia',
    headline: 'On the Global Stage with Dreams of Victory',
    subheadline:
      'Connecting Bangladesh with the global economy across six integrated verticals: Austrian N-Type TOPCon Solar EPC, Pure Ceylon Tea exports, Port C&F logistics, Swiss/German Apparel QC (AQL 1.5/2.5), BIDA Investment Legal Advisory, and Australian Subclass 482 mobility.',
    primaryCta: 'Request Quote (RFQ)',
    secondaryCta: 'Explore B2B Catalog',
    downloadProfilePdf: 'Company Profile PDF',
    exploreActiveVertical: 'Open This Vertical',
    slideLabel: 'Integrated Business Visual Presentation',
    kpis: [
      { value: '6 Verticals', label: 'Dedicated Business Divisions', context: 'Solar EPC, Tea, C&F, Apparel QC, BIDA & AU 482' },
      { value: 'N-Type TOPCon', label: 'Austrian Solar Technology', context: 'RMG factories, EPZs & grid net metering' },
      { value: 'AQL 1.5 / 2.5', label: 'Swiss & German Apparel QC', context: 'Photo-documented PSI report in 24h' },
      { value: 'Subclass 482', label: 'Ethical Australian Mobility', context: 'TRA / VETASSESS & sponsorship' },
    ],
  },
  home: {
    divisionsTitle: 'Quick Vertical Navigation — Six Business Sectors',
    divisionsSubtitle:
      'Select any specialized sector below to open its dedicated landing page with calculators, compliance checklists, packaging galleries, and tailored inquiry forms.',
    enterDivision: 'Open Vertical Page',
    featuredCatalogTitle: 'B2B Catalog, Industrial Specs & MOQ Benchmarks',
    featuredCatalogSubtitle:
      'Built for institutional procurement rather than retail checkout—complete with MOQ, HS Codes, standards, and RFQ routing.',
    viewAllCatalog: 'View Full Catalog',
    partnersTitle: 'Global Footprint & Trade Corridors',
    partnersSubtitle: 'Commercial and legal operations linking Bangladesh with Austria, Sri Lanka, Switzerland, Germany, Russia/CIS, and Australia.',
    proofTitle: 'Vertical Execution Benchmarks',
    proofCases: [
      {
        metric: '24/7 SCADA O&M',
        title: 'Austrian N-Type TOPCon Solar EPC for RMG & EPZs',
        detail: 'Turnkey feasibility, direct Austrian import, national grid Net Metering, and LEED green-factory compliance.',
      },
      {
        metric: 'ISO 22000 & EU MRL',
        title: 'Colombo Tea Auction Direct to Europe, Russia & CIS',
        detail: 'Master tea blending and OEM private-label double-chamber, pyramid bags, metal caddies, and bulk sacks.',
      },
      {
        metric: '24h PSI Reporting',
        title: 'Impartial Apparel QC for Swiss & German Buyers',
        detail: 'BSCI, SEDEX & RSC factory audits, 4-Point fabric inspection, DUPRO, and AQL 1.5/2.5 pre-shipment verification.',
      },
    ],
    complianceBandTitle: 'Statutory Compliance, Gopalganj HQ & Global Trade Network',
    complianceBandDesc:
      'Explore all 7 active regional hubs linking Chattogram, Mongla, Colombo, Vienna, Zurich/Berlin, Moscow/CIS, and Sydney.',
    exploreNetwork: 'Open Interactive Global Map',
  },
  divisions: {
    'solar-epc': {
      name: 'Solar Power & Renewable Energy (EPC)',
      subbrand: 'Austrian N-Type TOPCon & Industrial EPC',
      tagline: 'Direct Austrian solar technology and turnkey EPC for garment factories, EPZs, and utility grids.',
      description:
        'We bypass intermediaries to directly import Tier-1 Austrian N-Type TOPCon solar panels, smart industrial inverters, and heavy-duty lithium-ion BESS engineered for Bangladesh’s high-temperature, high-humidity climate.',
      clientProfile: 'RMG & textile factory owners, EPZ plants, industrial groups, and utility developers.',
      services: [
        { title: '01. Direct Austrian Solar, Inverters & BESS', detail: 'High-efficiency bifacial TOPCon panels, MPPT central/string inverters, and generator-synchronized BESS.' },
        { title: '02. Turnkey EPC & National Grid Net Metering', detail: '3D shading simulations, structural load analysis, in-house Port C&F delivery, and bi-directional net metering.' },
        { title: '03. 24/7 SCADA O&M & LEED Green Compliance', detail: 'Real-time cloud monitoring, thermal imaging inspections, and carbon-reduction compliance for Western apparel buyers.' },
      ],
      metrics: [
        { label: 'Core Technology', value: 'N-Type TOPCon' },
        { label: 'Monitoring SLA', value: '24/7 SCADA O&M' },
        { label: 'Execution Model', value: 'Zero-Disruption EPC' },
      ],
      cta: 'Request Solar EPC Quote',
    },
    'ceylon-tea': {
      name: 'Pure Ceylon Tea Trading & Global Export',
      subbrand: 'Colombo Tea Auction Direct Sourcing',
      tagline: 'Direct Colombo Tea Auction procurement, custom blending, and retail export to Europe, Russia & CIS.',
      description:
        'Evaluated by experienced tea tasters directly at the Colombo Tea Auction, our High, Mid, and Low-Grown Pure Ceylon Teas are custom blended and packed for supermarkets, hypermarkets, and wholesale packers.',
      clientProfile: 'European, Russian, and Central Asian (CIS) supermarket chains, hypermarkets, and wholesale distributors.',
      services: [
        { title: '01. Direct Colombo Tea Auction Procurement', detail: 'Orthodox Black Tea (OPA, FBOP, PEKOE, BOPF), Green Tea, and specialty flavored teas sourced directly at origin.' },
        { title: '02. Custom Blending & OEM Retail Packaging', detail: 'Double-chamber tea bags, pyramid bags, metal caddies, foil pouches, gift boxes, and multi-wall bulk sacks.' },
        { title: '03. ISO 22000, HACCP & EU MRL Compliance', detail: 'Moisture-controlled container logistics meeting stringent European Union Maximum Residue Level (MRL) standards.' },
      ],
      metrics: [
        { label: 'Auction Origin', value: 'Colombo, Sri Lanka' },
        { label: 'Target Corridors', value: 'Europe, Russia & CIS' },
        { label: 'Food Safety', value: 'ISO 22000 & HACCP' },
      ],
      cta: 'Request Tea Sample / Bulk Quote',
    },
    'port-logistics': {
      name: 'Port C&F & Supply Chain Logistics',
      subbrand: 'Port Clearing & Forwarding (C&F)',
      tagline: 'Licensed customs clearance, bonded warehousing, and GPS haulage at Chattogram, Mongla & HSIA.',
      description:
        'Operating directly at Bangladesh’s major seaports and Hazrat Shahjalal International Airport, our brokerage teams handle heavy solar project cargo, raw materials, and time-critical apparel exports without demurrage.',
      clientProfile: 'Importers, exporters, EPC engineering contractors, and BIDA/EPZ manufacturers.',
      services: [
        { title: '01. Seaport & Air Cargo Customs Clearance', detail: 'FCL, LCL, and heavy project cargo at Chattogram & Mongla; priority air freight clearance at HSIA Dhaka.' },
        { title: '02. Tariff Resolution & HS Code Verification', detail: 'Bills of Entry, Certificates of Origin, customs valuation, and BIDA/EPZ bonded duty exemptions.' },
        { title: '03. Bonded Warehousing & Inland Haulage', detail: 'Customs-approved duty-free storage and GPS-tracked container trailers serving factories and EPZs nationwide.' },
      ],
      metrics: [
        { label: 'Seaport Gateways', value: 'Chattogram & Mongla' },
        { label: 'Air Cargo Hub', value: 'HSIA Dhaka' },
        { label: 'Inland Fleet', value: 'GPS-Tracked Trailers' },
      ],
      cta: 'Request Freight / C&F Quote',
    },
    'garments-qc': {
      name: 'Garments Sourcing & Quality Control (QC)',
      subbrand: 'Swiss & German Buyer Quality Assurance',
      tagline: 'Independent factory audits, 4-Point fabric inspection, and AQL 1.5/2.5 QC for European buyers.',
      description:
        'Acting as the trusted eyes and ears on the ground for Swiss and German apparel brands, EBBTI enforces zero-defect production through BSCI/SEDEX/RSC audits, DUPRO, and Pre-Shipment Inspections.',
      clientProfile: 'Swiss, German, and European apparel brands, department stores, and buying houses.',
      services: [
        { title: '01. Technical & Social Factory Audits', detail: 'Machinery capacity, QMS evaluation, fire & building safety, and BSCI, SEDEX & RSC compliance checks.' },
        { title: '02. 4-Point Fabric & OEKO-TEX/REACH Checks', detail: 'Pre-cutting inspection of GSM, color fastness, shrinkage, trims, and European chemical compliance.' },
        { title: '03. AQL 1.5/2.5 (DUPRO & PSI) + 24h Reports', detail: 'Knitwear, woven, denim & outerwear T&A tracking with photo-documented buyer inspection reports within 24 hours.' },
      ],
      metrics: [
        { label: 'Inspection Standard', value: 'AQL 1.5 / 2.5' },
        { label: 'Fabric Method', value: '4-Point System' },
        { label: 'Report Delivery', value: 'Within 24 Hours' },
      ],
      cta: 'Book Apparel Inspection',
    },
    'investment-advisory': {
      name: 'Foreign Investment & Legal Advisory',
      subbrand: 'BIDA/BOI Setup & Cross-Border Law',
      tagline: 'One-stop BIDA/BOI approvals, RJSC company formation, JV structuring, and DTAA tax compliance.',
      description:
        'We empower foreign corporations and multinational investors to establish and scale in Bangladesh with legal certainty—covering BEPZA/BEZA industrial setup, IRC/ERC licensing, and capital repatriation.',
      clientProfile: 'Multinational corporations (MNCs), foreign direct investors, and joint venture partners.',
      services: [
        { title: '01. BIDA/BOI Approvals & EPZ Industrial Setup', detail: '100% foreign-owned or JV BIDA registration, expat work permits, BEPZA/BEZA land, DoE & fire clearances.' },
        { title: '02. RJSC Incorporation & Statutory Licensing', detail: 'Private Limited, Branch & Liaison Offices plus Trade Licenses, e-TIN, VAT/BIN, IRC/ERC, and bank accounts.' },
        { title: '03. JV Structuring, DTAA Tax & Repatriation', detail: 'Shareholders’ agreements, legal due diligence, transfer pricing, and Bangladesh Bank dividend/capital repatriation.' },
      ],
      metrics: [
        { label: 'Investment Authorities', value: 'BIDA / BEPZA / BEZA' },
        { label: 'Corporate Registry', value: 'RJSC End-to-End' },
        { label: 'FX & Tax Advisory', value: 'DTAA & BB Compliant' },
      ],
      cta: 'Book Legal Consultation',
    },
    'australian-visa': {
      name: 'Australian Visa & Immigration (Subclass 482)',
      subbrand: 'Ethical Global Skilled Mobility',
      tagline: 'Transparent, compliant Australian Sponsorship Visa (Subclass 482) processing for skilled professionals.',
      description:
        'Connecting skilled Bangladeshi professionals and tradespeople with legitimate Australian employer sponsorships under strict Department of Home Affairs compliance, full milestone tracking, and pre-departure orientation.',
      clientProfile: 'Skilled Bangladeshi professionals, qualified tradespeople, and approved Australian employer sponsors.',
      services: [
        { title: '01. Subclass 482 Processing & Nomination', detail: 'Eligibility & occupation alignment, approved Australian employer sponsorship coordination, and compliant lodgment.' },
        { title: '02. TRA/VETASSESS & IELTS/PTE Verification', detail: 'Formal skills assessment guidance, verified employment reference compilation, and English credential checks.' },
        { title: '03. Medical, PCC, Family & Pre-Departure', detail: 'Panel clinic medicals, Police Clearance Certificates (PCC), spouse/dependent filings, and settlement orientation.' },
      ],
      metrics: [
        { label: 'Visa Pathway', value: 'Subclass 482' },
        { label: 'Skills Bodies', value: 'TRA / VETASSESS' },
        { label: 'Process Integrity', value: '100% Transparent' },
      ],
      cta: 'Submit Subclass 482 Assessment',
    },
  },
  verticalTools: {
    targetLabel: 'Target Audience',
    routedToLabel: 'Routed Department Desk',
    solarTitle: 'Interactive Solar ROI & Factory Savings Calculator',
    solarSubtitle: 'Estimate your factory’s solar capacity, annual energy yield, savings, and CO2 reduction based on rooftop area or monthly electricity spend.',
    roofAreaLabel: 'Available Factory Rooftop Area (sq.ft)',
    monthlyBillLabel: 'Current Monthly Grid / DG Bill (USD)',
    tariffLabel: 'Effective Tariff ($ / kWh)',
    estCapacityLabel: 'Estimated Capacity',
    annualGenLabel: 'Annual Generation',
    annualSavingsLabel: 'Estimated Annual Savings',
    paybackLabel: 'Estimated Payback',
    co2OffsetLabel: 'Annual CO2 Offset',
    sendCalcToQuote: 'Apply Estimates to Solar EPC Quote',
    netMeteringTitle: 'Bangladesh Net Metering & Grid Integration Guide',
    netMeteringDesc: 'Under SREDA Net Metering guidelines, industrial consumers export surplus daytime solar kWh to the national utility grid (up to 70% of sanctioned load) for direct monthly billing credits, synchronized cleanly alongside factory diesel generators.',
    teaGradesTitle: 'Colombo Tea Auction Grade Matrix',
    teaGalleryTitle: 'OEM / Private Label Packaging Gallery (Europe, Russia & CIS)',
    teaFormTitle: 'Request Ceylon Tea Sample or Bulk Export Quote',
    teaSampleOption: 'Request Evaluation Sample Box (5 Grades)',
    teaBulkOption: 'Bulk / Private Label Container Quote',
    portWorkflowTitle: 'Chattogram, Mongla & HSIA Customs Workflow',
    portFormTitle: 'Freight & Port C&F Instant Quotation Form',
    qcAuditTitle: 'Factory Audit Checklist (BSCI / SEDEX / RSC) & 4-Point Fabric System',
    qcReportTitle: 'Sample 24-Hour Photo-Documented PSI Report (AQL 1.5 / 2.5)',
    qcFormTitle: 'Book a Garments Factory Audit or Pre-Shipment Inspection',
    legalRoadmapTitle: 'Step-by-Step Bangladesh Foreign Investment & Legal Roadmap',
    legalFormTitle: 'Book a Confidential Foreign Investment Legal Consultation',
    visaCriteriaTitle: 'Subclass 482 Sponsorship Eligibility & Assessment Pathway',
    visaFormTitle: 'Free Subclass 482 Eligibility Assessment (With CV Upload)',
    cvUploadLabel: 'Upload Detailed CV / Resume (PDF, DOC, DOCX)',
    cvUploadHint: 'Attach your trade certificate / resume for preliminary TRA/VETASSESS screening.',
    submitVerticalInquiry: 'Submit Directly to Department Desk',
    submittedVerticalSuccess: 'Logged & Routed to Department Officer',
    downloadVerticalDossier: 'Download Routing Receipt',
  },
  about: {
    title: 'About Elite Bangla Bridge Trading International',
    subtitle: '"On the Global Stage with Dreams of Victory" — Built on uncompromising integrity, international compliance, and timely execution.',
    storyTitle: 'Corporate Introduction & Integrated Model',
    storyBody:
      'Headquartered in Bangladesh and led by a visionary Board of Directors, EBBTI serves as a trusted commercial bridge connecting Bangladesh with Europe, Australia, Sri Lanka, and the CIS region—uniting six high-impact verticals under one roof.',
    missionTitle: 'Our Mission — Six Core Commitments',
    missionIntro: 'Building seamless, transparent, and value-driven commercial pathways between Bangladesh and the global market:',
    missionCommitments: [
      { title: 'Clean Industrial Energy', detail: 'Deploying Austrian N-Type TOPCon solar EPC so RMG factories, EPZs, and grids achieve energy independence.' },
      { title: 'Global Commodity Excellence', detail: 'Sourcing pure Ceylon tea from the Colombo Tea Auction for supermarkets across Europe, Russia, and CIS.' },
      { title: 'Cross-Border Logistics', detail: 'Delivering fast Port C&F, bonded warehousing, and container haulage across Chattogram, Mongla, and air hubs.' },
      { title: 'Uncompromising Apparel Quality', detail: 'Safeguarding Swiss and German buyers via independent factory audits and strict AQL 1.5/2.5 quality control.' },
      { title: 'Simplifying Foreign Investment', detail: 'Guiding multinationals through BIDA/BOI registration, RJSC incorporation, JV structuring, and tax compliance.' },
      { title: 'Ethical Global Mobility', detail: 'Providing transparent, compliant Australian Subclass 482 sponsorship visa processing for skilled talent.' },
    ],
    visionTitle: 'Our Vision — Four Strategic Horizons',
    visionStatement:
      'To stand "On the Global Stage with Dreams of Victory" as the most trusted, innovative, and influential multi-sector corporate bridge connecting Bangladesh with the world economy.',
    visionHorizons: [
      { title: 'Greener Industrial Bangladesh', detail: 'Driving the transition to clean energy across major factories, EPZs, and national grids with European solar tech.' },
      { title: 'Global Benchmark in Trade & Quality', detail: 'Earning worldwide recognition in European apparel QC, maritime logistics, and Ceylon tea distribution.' },
      { title: 'Gateway for Foreign Direct Investment', detail: 'Fostering a transparent, compliant, investor-friendly ecosystem for multinationals entering Bangladesh.' },
      { title: 'Empowering Global Talent', detail: 'Building a respected, ethical pathway for skilled Bangladeshi professionals starting with Australia.' },
    ],
    ethicsTitle: 'Our Philosophy — Five Foundational Principles',
    ethicsPillars: [
      { title: '01. Precision Over Volume', detail: 'Technical accuracy and international compliance over shortcuts across solar grids, AQL 1.5/2.5 QC, and BIDA frameworks.' },
      { title: '02. Transparency as a Standard', detail: 'Full client visibility into every cross-border trade, customs clearance, and immigration regulation and milestone.' },
      { title: '03. Integrated Value Creation', detail: 'Uniting energy, commodities, logistics, QC, legal advisory, and mobility under one roof to eliminate friction.' },
      { title: '04. Sustainability & Long-Term Impact', detail: 'Measuring victory by lasting industrial carbon reduction and ethical global career pathways.' },
      { title: '05. Partnerships Built on Trust', detail: 'Serving Swiss apparel brands, CIS supermarket chains, and multinational investors as long-term strategic partners.' },
    ],
    leadershipTitle: 'The Organization — Board of Directors',
    leadershipSubtitle:
      'Strategic governance, operational oversight, and international advisory leadership guiding EBBTI across six global verticals.',
    complianceTitle: 'Regulatory Compliance & International Standards',
    complianceSubtitle: 'Statutory registrations, technical standards, and quality protocols governing every EBBTI vertical.',
    verifyCert: 'Inspect Standard',
    downloadDossier: 'Download Compliance Dossier',
    downloadFullProfile: 'Download Official Company Profile 2026 (PDF)',
  },
  catalog: {
    title: 'B2B Product & Industrial Service Catalog',
    subtitle: 'Institutional specifications with Minimum Order Quantities (MOQ), HS Codes, quality benchmarks, and downloadable datasheets.',
    searchPlaceholder: 'Search by product, SKU, or HS Code...',
    categories: {
      all: 'All Verticals',
      solar: 'Solar EPC',
      tea: 'Ceylon Tea',
      apparel: 'Apparel & QC',
      logistics: 'Port C&F',
    },
    moqLabel: 'Min. Order (MOQ)',
    hsCodeLabel: 'HS Code',
    leadTimeLabel: 'Lead Time',
    originLabel: 'Origin',
    standardsLabel: 'Standards',
    packagingLabel: 'Packaging / Format',
    downloadBrochure: 'Download Spec Sheet',
    requestQuote: 'Request Quote (RFQ)',
    viewSpecs: 'Full Specifications',
    closeSpecs: 'Close',
    emptyState: 'No catalog items matched your filter criteria.',
  },
  network: {
    title: 'Global Presence & Trade Corridors',
    subtitle: 'Connecting Bangladesh (Gopalganj HQ, Dhaka, Chattogram, Mongla) with Colombo, Austria, Switzerland, Germany, Russia/CIS, and Australia.',
    regions: {
      all: 'All Regions (7 Hubs)',
      'south-asia': 'Bangladesh & Sri Lanka',
      europe: 'Europe (AT / CH / DE)',
      cis: 'Russia & CIS',
      australia: 'Australia',
    },
    portLabel: 'Gateway / Corridor',
    volumeLabel: 'Scope',
    slaLabel: 'Standard / SLA',
    commoditiesLabel: 'Active Trade & Advisory Scope',
    contactDesk: 'Initiate RFQ with This Hub',
    complianceTableTitle: 'Vertical Compliance & Standards Registry',
    complianceTableSubtitle: 'Statutory authorities, quality standards, and operational coverage across all six verticals.',
    colCert: 'Compliance / Standard',
    colAuthority: 'Governing Body',
    colScope: 'Covered Scope',
    colValid: 'Status',
    colAction: 'Document',
  },
  contact: {
    title: 'Request for Quote (RFQ) & Smart Department Routing',
    subtitle: 'Select your business vertical below—our smart routing desk assigns your inquiry directly to the responsible division lead.',
    modeRfq: 'Request for Quote (RFQ)',
    modeMeeting: 'Book Meeting / Direct Message',
    divisionLabel: 'Select Department / Business Vertical',
    routedDeskTitle: 'Auto-Routed Destination Desk',
    productLabel: 'Product or Service Package',
    quantityLabel: 'Estimated Quantity / Capacity',
    incotermLabel: 'Preferred Incoterms 2020',
    destinationLabel: 'Destination Port / City',
    companyLabel: 'Company / Organization Name',
    nameLabel: 'Full Name & Title',
    emailLabel: 'Corporate Email Address',
    phoneLabel: 'Phone / WhatsApp Number',
    meetingDateLabel: 'Preferred Date',
    meetingFormatLabel: 'Consultation Format',
    meetingFormats: ['Video Conference (Teams / Zoom)', 'Gopalganj HQ (Jannat Tower)', 'Dhaka Commercial Meeting', 'International Buyer / Investor Call'],
    messageLabel: 'Project Details or Message',
    submitRfq: 'Submit Routed RFQ',
    submitMeeting: 'Confirm Meeting / Send Message',
    successTitle: 'Inquiry Logged & Department Routed',
    successDesc: 'Your inquiry has been routed directly to the specialized vertical desk below.',
    ticketLabel: 'Reference Ticket ID',
    downloadReceipt: 'Download Routed RFQ Summary',
    newInquiry: 'Submit Another Inquiry',
    officesTitle: 'Corporate Headquarters & Desks',
    hqMapTitle: 'EBBTI Headquarters Live Location (Gopalganj, Bangladesh)',
    hqMapOpenExternal: 'Open Directions in Google Maps',
    errorRequired: 'Please complete all required corporate and contact fields.',
    errorEmail: 'Please enter a valid email address.',
  },
  footer: {
    tagline: 'On the Global Stage with Dreams of Victory — Connecting Bangladesh with Europe, Australia, Sri Lanka & CIS.',
    divisionsHeading: 'Six Business Verticals',
    navigationHeading: 'Corporate Pages',
    complianceHeading: 'Headquarters & Languages',
    complianceNote: 'D-1, 4th Floor, Jannat Tower, Ghonapara, Gopalganj-8100 · info@ebbti.com · +880 17121 77 99 95',
    copyright: '© 2026 Elite Bangla Bridge Trading International (EBBTI). All rights reserved.',
  },
};

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: ENGLISH_BUNDLE,
  bn: {
    ...ENGLISH_BUNDLE,
    brandName: 'এলিট বাংলা ব্রিজ',
    motto: 'বিজয়ের স্বপ্ন নিয়ে বিশ্বমঞ্চে (On the Global Stage with Dreams of Victory)',
    nav: {
      home: 'হোম',
      about: 'আমাদের সম্পর্কে',
      divisions: 'ব্যবসায়িক খাত',
      catalog: 'ক্যাটালগ',
      network: 'গ্লোবাল নেটওয়ার্ক',
      cta: 'কোটেশন চান (RFQ)',
    },
    hero: {
      trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · ইউরোপ, অস্ট্রেলিয়া, শ্রীলঙ্কা ও সিআইএস বাণিজ্যিক সেতু',
      headline: 'On the Global Stage with Dreams of Victory',
      subheadline:
        'অস্ট্রিয়ান এন-টাইপ টপকন সোলার ইপিসি, কলম্বো অকশন থেকে খাঁটি সিলন চা রপ্তানি, পোর্ট সিএন্ডএফ লজিস্টিকস, ইউরোপীয় গার্মেন্টস কিউসি (AQL 1.5/2.5), বিডা বিনিয়োগ পরামর্শ ও অস্ট্রেলিয়ান সাবক্লাস ৪৮২ ভিসা—ছয়টি উচ্চ-প্রভাবশালী খাত এক ছাতার নিচে।',
      primaryCta: 'কোটেশন অনুরোধ করুন (RFQ)',
      secondaryCta: 'বিটুবি ক্যাটালগ দেখুন',
      downloadProfilePdf: 'কোম্পানি প্রোফাইল (PDF)',
      exploreActiveVertical: 'এই খাতের বিস্তারিত দেখুন',
      slideLabel: '৬টি খাতের সমন্বিত ভিজ্যুয়াল প্রেজেন্টেশন',
      kpis: [
        { value: '৬টি খাত', label: 'সমন্বিত ব্যবসায়িক ভার্টিক্যাল', context: 'সোলার, চা, সিএন্ডএফ, আরএমজি কিউসি, বিডা ও ভিসা' },
        { value: 'N-Type TOPCon', label: 'অস্ট্রিয়ান সোলার ইপিসি প্রযুক্তি', context: 'আরএমজি ফ্যাক্টরি, ইপিজেড ও নেট-মিটারিং' },
        { value: 'AQL 1.5/2.5', label: 'সুইস ও জার্মান গার্মেন্টস মানদণ্ড', context: '২৪ ঘণ্টায় ফটো-ডকুমেন্টেড রিপোর্ট' },
        { value: 'Subclass 482', label: 'নৈতিক অস্ট্রেলিয়ান মোবিলিটি', context: 'TRA/VETASSESS ও স্পনসরশিপ সমন্বয়' },
      ],
    },
    home: {
      ...ENGLISH_BUNDLE.home,
      divisionsTitle: 'কুইক ভার্টিক্যাল নেভিগেশন — ৬টি প্রধান সেক্টর',
      divisionsSubtitle: 'কাঙ্ক্ষিত সেবার পেজে যেতে নিচের যেকোনো কার্ডে ক্লিক করুন—ক্যালকুলেটর, কমপ্লায়েন্স ও কাস্টম ইনকোয়ারি ফর্মসহ।',
      enterDivision: 'সেবার পেজে যান',
      featuredCatalogTitle: 'বিটুবি ক্যাটালগ, স্পেসিফিকেশন ও MOQ',
      featuredCatalogSubtitle: 'সরাসরি ই-কমার্সের বদলে MOQ, HS কোড, মানদণ্ড এবং RFQ কোটেশন ব্যবস্থাসহ প্রাতিষ্ঠানিক ক্যাটালগ।',
      viewAllCatalog: 'সম্পূর্ণ ক্যাটালগ দেখুন',
      partnersTitle: 'গ্লোবাল ফুটপ্রিন্ট ও বাণিজ্য করিডোর',
      partnersSubtitle: 'বাংলাদেশ, অস্ট্রিয়া, শ্রীলঙ্কা, সুইজারল্যান্ড, জার্মানি, রাশিয়া, সিআইএস ও অস্ট্রেলিয়ার সাথে বাণিজ্যিক সংযোগ।',
      proofTitle: 'খাতভিত্তিক বাস্তবায়ন ও মানদণ্ড',
      complianceBandTitle: 'কমপ্লায়েন্স, গোপালগঞ্জ হেডকোয়ার্টার ও গ্লোবাল নেটওয়ার্ক',
      complianceBandDesc: 'চট্টগ্রাম, মোংলা, কলম্বো, ভিয়েনা, জুরিখ/বার্লিন, মস্কো/সিআইএস এবং সিডনি হাবের সমন্বিত ইন্টারঅ্যাক্টিভ ম্যাপ।',
      exploreNetwork: 'গ্লোবাল ফুটপ্রিন্ট ম্যাপ দেখুন',
    },
    verticalTools: {
      ...ENGLISH_BUNDLE.verticalTools,
      targetLabel: 'টার্গেট অডিয়েন্স',
      routedToLabel: 'নির্ধারিত ডিপার্টমেন্ট ডেস্ক',
      solarTitle: 'ইন্টারঅ্যাক্টিভ সোলার ROI ও সাশ্রয় ক্যালকুলেটর',
      solarSubtitle: 'ফ্যাক্টরির ছাদের আয়তন বা মাসিক বিদ্যুৎ বিল দিয়ে সোলার ক্যাপাসিটি, বার্ষিক সাশ্রয় ও পে-ব্যাক সময় হিসাব করুন।',
      roofAreaLabel: 'ফ্যাক্টরির ছাদের আয়তন (বর্গফুট / sq.ft)',
      monthlyBillLabel: 'মাসিক গড় বিদ্যুৎ/ডিজেল বিল (USD)',
      tariffLabel: 'বিদ্যুৎ ট্যারিফ ($ / kWh)',
      estCapacityLabel: 'আনুমানিক সোলার ক্ষমতা',
      annualGenLabel: 'বার্ষিক বিদ্যুৎ উৎপাদন',
      annualSavingsLabel: 'বার্ষিক আনুমানিক সাশ্রয়',
      paybackLabel: 'আনুমানিক পে-ব্যাক সময়',
      co2OffsetLabel: 'বার্ষিক CO2 হ্রাস',
      sendCalcToQuote: 'এই হিসাবসহ সোলার RFQ পাঠান',
      netMeteringTitle: 'নেট মিটারিং ও জাতীয় গ্রিড ইন্টিগ্রেশন গাইড',
      netMeteringDesc: 'স্রেডা (SREDA) নেট মিটারিং নীতিমালা অনুযায়ী শিল্প কারখানা দিনব্যাপী উৎপাদিত উদ্বৃত্ত সৌর বিদ্যুৎ জাতীয় গ্রিডে রপ্তানি করে মাসিক বিলে সমন্বয় করতে পারে।',
      teaGradesTitle: 'কলম্বো টি অকশন গ্রেড ও মানদণ্ড',
      teaGalleryTitle: 'OEM / প্রাইভেট লেবেল প্যাকেজিং গ্যালারি (ইউরোপ, রাশিয়া ও CIS)',
      teaFormTitle: 'সিলন চা স্যাম্পল / বাল্ক কোটেশন ফর্ম',
      portWorkflowTitle: 'চট্টগ্রাম, মোংলা ও বিমানবন্দর কাস্টমস ক্লিয়ারেন্স ধাপ',
      portFormTitle: 'ফ্রেইট ও পোর্ট সিএন্ডএফ (C&F) কোটেশন ফর্ম',
      qcAuditTitle: 'ফ্যাক্টরি অডিট চেকলিস্ট (BSCI / SEDEX / RSC) ও ৪-পয়েন্ট ফেব্রিক সিস্টেম',
      qcReportTitle: 'স্যাম্পল ২৪-ঘণ্টা ফটো-ডকুমেন্টেড PSI রিপোর্ট (AQL 1.5 / 2.5)',
      qcFormTitle: 'ফ্যাক্টরি অডিট বা প্রি-শিপমেন্ট ইন্সপেকশন বুক করুন',
      legalRoadmapTitle: 'বাংলাদেশে বিদেশি বিনিয়োগের ধাপে ধাপে আইনি গাইড (BIDA → RJSC → BEPZA)',
      legalFormTitle: 'বিনিয়োগ ও কর্পোরেট লিগ্যাল কনসালটেশন বুক করুন',
      visaCriteriaTitle: 'অস্ট্রেলিয়ান Subclass 482 যোগ্যতা ও TRA/VETASSESS ধাপ',
      visaFormTitle: 'ফ্রি Subclass 482 যোগ্যতা যাচাই ফর্ম (সিভি আপলোডসহ)',
      cvUploadLabel: 'আপনার পূর্ণাঙ্গ সিভি আপলোড করুন (PDF, DOC, DOCX)',
      cvUploadHint: 'প্রাথমিক স্ক্রিনিংয়ের জন্য আপনার সিভি/অভিজ্ঞতা সনদ সংযুক্ত করুন।',
      submitVerticalInquiry: 'সরাসরি সংশ্লিষ্ট ডেস্কে পাঠান',
      submittedVerticalSuccess: 'অনুরোধ গৃহীত ও সংশ্লিষ্ট অফিসারের নিকট প্রেরিত',
      downloadVerticalDossier: 'রাউটিং রিসিট ডাউনলোড করুন',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      title: 'স্মার্ট ডিপার্টমেন্ট লিড রাউটিং ও RFQ ডেস্ক',
      subtitle: 'আপনার কাঙ্ক্ষিত খাত নির্বাচন করুন—ফর্মটি স্বয়ংক্রিয়ভাবে সংশ্লিষ্ট ডিপার্টমেন্ট অফিসারের নিকট রাউট হবে।',
      routedDeskTitle: 'স্বয়ংক্রিয় নির্ধারিত ডেস্ক',
      hqMapTitle: 'গোপালগঞ্জ হেডকোয়ার্টার লাইভ গুগল ম্যাপ লোকেশন',
      hqMapOpenExternal: 'Google Maps-এ দিকনির্দেশনা দেখুন',
    },
  },
  de: {
    ...ENGLISH_BUNDLE,
    brandName: 'Elite Bangla Bridge',
    motto: 'On the Global Stage with Dreams of Victory',
    nav: {
      home: 'Startseite',
      about: 'Über uns',
      divisions: 'Geschäftsfelder',
      catalog: 'B2B-Katalog',
      network: 'Globales Netzwerk',
      cta: 'Angebot anfordern',
    },
    hero: {
      ...ENGLISH_BUNDLE.hero,
      trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · Österreich · Schweiz · Deutschland · Bangladesch · Sri Lanka · GUS · Australien',
      headline: 'On the Global Stage with Dreams of Victory',
      subheadline:
        'Sechs spezialisierte B2B-Divisionen unter einem Dach: Österreichisches N-Type TOPCon Solar-EPC, reiner Ceylon-Tee-Export, Hafen-Zollabfertigung (C&F), Schweizer & deutsche Textil-QC (AQL 1.5/2.5), BIDA-Rechtsberatung und Australien-Visaservice Subclass 482.',
      primaryCta: 'Angebot anfordern (RFQ)',
      secondaryCta: 'B2B-Katalog ansehen',
      downloadProfilePdf: 'Unternehmensprofil (PDF)',
      exploreActiveVertical: 'Bereich öffnen',
      slideLabel: 'Integrierte Sektor-Präsentation',
    },
    home: {
      ...ENGLISH_BUNDLE.home,
      divisionsTitle: 'Schnellnavigation — Unsere sechs Geschäftsbereiche',
      divisionsSubtitle: 'Wählen Sie einen Sektor für spezialisierte Tools, ROI-Rechner, Compliance-Prüflisten und direkte Anfragen.',
      enterDivision: 'Zum Geschäftsfeld',
      featuredCatalogTitle: 'B2B-Katalog, HS-Codes & MOQ-Spezifikationen',
      viewAllCatalog: 'Gesamten Katalog öffnen',
      partnersTitle: 'Globales Handelsnetzwerk',
      partnersSubtitle: 'Aktive Korridore zwischen Bangladesch, Österreich, der Schweiz, Deutschland, Sri Lanka, Russland/GUS und Australien.',
      exploreNetwork: 'Interaktive Weltkarte öffnen',
    },
    verticalTools: {
      ...ENGLISH_BUNDLE.verticalTools,
      solarTitle: 'Interaktiver Solar-ROI & Ersparnis-Rechner',
      teaFormTitle: 'Musterbox oder Großhandelsangebot anfordern',
      portFormTitle: 'Fracht- & Hafen-C&F-Angebot anfordern',
      qcFormTitle: 'Fabrikaudit oder AQL 1.5/2.5 Inspektion buchen',
      legalFormTitle: 'Vertrauliche Rechts- & BIDA-Beratung buchen',
      visaFormTitle: 'Kostenlose Subclass 482 Eignungsprüfung (inkl. Lebenslauf-Upload)',
      cvUploadLabel: 'Lebenslauf / CV hochladen (PDF, DOC, DOCX)',
      submitVerticalInquiry: 'Direkt an Fachabteilung senden',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      title: 'Angebotsanfrage (RFQ) & Abteilungs-Routing',
      subtitle: 'Ihre Anfrage wird automatisch an den zuständigen Fachbereichsleiter bei EBBTI weitergeleitet.',
      routedDeskTitle: 'Zugewiesenes Fachbüro',
      hqMapTitle: 'Live-Standort des Hauptsitzes (Gopalganj, Bangladesch)',
      hqMapOpenExternal: 'Route in Google Maps öffnen',
    },
  },
  ru: {
    ...ENGLISH_BUNDLE,
    brandName: 'Elite Bangla Bridge',
    motto: 'On the Global Stage with Dreams of Victory',
    nav: {
      home: 'Главная',
      about: 'О компании',
      divisions: 'Направления',
      catalog: 'Каталог B2B',
      network: 'Глобальная сеть',
      cta: 'Запросить расчёт',
    },
    hero: {
      ...ENGLISH_BUNDLE.hero,
      trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · Россия и СНГ · Европа · Бангладеш · Шри-Ланка · Австралия',
      headline: 'On the Global Stage with Dreams of Victory',
      subheadline:
        'Шесть ключевых бизнес-направлений под единым управлением: австрийский солнечный EPC (N-Type TOPCon), экспорт чистого цейлонского чая для сетей РФ и СНГ, портовый C&F, контроль качества одежды (AQL 1.5/2.5), консалтинг BIDA и рабочие визы в Австралию Subclass 482.',
      primaryCta: 'Запросить квоту (RFQ)',
      secondaryCta: 'Открыть B2B каталог',
      downloadProfilePdf: 'Профиль компании (PDF)',
      exploreActiveVertical: 'Перейти в раздел',
      slideLabel: 'Презентация 6 бизнес-направлений',
    },
    home: {
      ...ENGLISH_BUNDLE.home,
      divisionsTitle: 'Быстрая навигация — 6 бизнес-вертикалей',
      divisionsSubtitle: 'Выберите отраслевой раздел для доступа к калькуляторам, каталогу упаковки, чек-листам аудита и профильной форме заявки.',
      enterDivision: 'Открыть раздел',
      featuredCatalogTitle: 'Промышленный B2B каталог и коды ТН ВЭД (HS)',
      viewAllCatalog: 'Весь каталог',
      partnersTitle: 'Глобальные торговые коридоры',
      partnersSubtitle: 'Активная работа между Бангладеш, Шри-Ланкой, Австрией, Швейцарией, Германией, Россией, странами СНГ и Австралией.',
      exploreNetwork: 'Открыть карту присутствия',
    },
    verticalTools: {
      ...ENGLISH_BUNDLE.verticalTools,
      solarTitle: 'Калькулятор окупаемости (ROI) солнечной электростанции',
      teaGradesTitle: 'Сорта цейлонского чая с аукциона Коломбо',
      teaGalleryTitle: 'Галерея упаковки OEM / СТМ (Европа, Россия и СНГ)',
      teaFormTitle: 'Запрос образцов или оптового контракта на чай',
      portFormTitle: 'Расчёт фрахта и таможенного оформления (C&F)',
      qcFormTitle: 'Заказать аудит фабрики или инспекцию AQL 1.5/2.5',
      legalFormTitle: 'Записаться на юридическую консультацию (BIDA/RJSC)',
      visaFormTitle: 'Бесплатная оценка шансов по визе Subclass 482 (с загрузкой резюме)',
      cvUploadLabel: 'Прикрепить резюме / CV (PDF, DOC, DOCX)',
      submitVerticalInquiry: 'Отправить в профильный департамент',
    },
    contact: {
      ...ENGLISH_BUNDLE.contact,
      title: 'Запрос котировки (RFQ) и умная маршрутизация заявок',
      subtitle: 'Выберите направление бизнеса — система мгновенно направит заявку ответственному руководителю департамента.',
      routedDeskTitle: 'Назначенный профильный отдел',
      hqMapTitle: 'Штаб-квартира EBBTI на карте Google (Гопалгандж, Бангладеш)',
      hqMapOpenExternal: 'Открыть маршрут в Google Maps',
    },
  },
  ar: {
    ...ENGLISH_BUNDLE,
    brandName: 'إيليت بنغلا بريدج',
    motto: 'على الساحة العالمية بأحلام النصر (On the Global Stage with Dreams of Victory)',
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      divisions: 'القطاعات',
      catalog: 'الكتالوج',
      network: 'الشبكة العالمية',
      cta: 'طلب عرض سعر',
    },
    hero: {
      ...ENGLISH_BUNDLE.hero,
      trustLine: 'إيليت بنغلا بريدج للتجارة الدولية (EBBTI) · بنغلاديش · النمسا · سريلانكا · سويسرا · ألمانيا · روسيا/CIS · أستراليا',
      headline: 'On the Global Stage with Dreams of Victory',
      primaryCta: 'طلب عرض سعر (RFQ)',
      secondaryCta: 'استعراض الكتالوج',
      downloadProfilePdf: 'ملف الشركة (PDF)',
    },
  },
  zh: {
    ...ENGLISH_BUNDLE,
    brandName: '孟加拉精英桥梁 (EBBTI)',
    motto: '怀揣胜利之梦登上世界舞台 (On the Global Stage with Dreams of Victory)',
    nav: {
      home: '首页',
      about: '关于我们',
      divisions: '六大板块',
      catalog: '产品目录',
      network: '全球网络',
      cta: '获取报价',
    },
    hero: {
      ...ENGLISH_BUNDLE.hero,
      trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · 孟加拉 · 奥地利 · 斯里兰卡 · 瑞士 · 德国 · 独联体 · 澳大利亚',
      headline: 'On the Global Stage with Dreams of Victory',
      primaryCta: '发起询价 (RFQ)',
      secondaryCta: '浏览 B2B 产品目录',
      downloadProfilePdf: '下载公司画册 (PDF)',
    },
  },
  fr: {
    ...ENGLISH_BUNDLE,
    brandName: 'Elite Bangla Bridge',
    motto: 'Sur la scène mondiale avec des rêves de victoire',
    nav: {
      home: 'Accueil',
      about: 'À propos',
      divisions: 'Divisions',
      catalog: 'Catalogue B2B',
      network: 'Réseau mondial',
      cta: 'Demander un devis',
    },
    hero: {
      ...ENGLISH_BUNDLE.hero,
      trustLine: 'Elite Bangla Bridge Trading International (EBBTI) · Europe · Australie · Sri Lanka · Russie/CEI · Bangladesh',
      headline: 'On the Global Stage with Dreams of Victory',
      primaryCta: 'Demander un devis (RFQ)',
      secondaryCta: 'Explorer le catalogue B2B',
      downloadProfilePdf: 'Profil Entreprise (PDF)',
    },
  },
};

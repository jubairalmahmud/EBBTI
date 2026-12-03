import { CertificationItem, Language, ProductItem } from '../types';
import { COMPANY_CONTACT } from '../data/corporateData';

function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadProductBrochure(product: ProductItem, lang: Language) {
  const specsText = product.specifications
    .map((s) => `- ${s.label[lang]}: ${s.value}`)
    .join('\n');

  const content = [
    '====================================================================',
    `${COMPANY_CONTACT.brandFull.toUpperCase()} (${COMPANY_CONTACT.brandShort})`,
    `"${COMPANY_CONTACT.motto}"`,
    'OFFICIAL B2B SPECIFICATION & SERVICE DATASHEET',
    '====================================================================',
    `SKU: ${product.sku}`,
    `Item / Service: ${product.name[lang]}`,
    `HS Code / Classification: ${product.hsCode}`,
    `Vertical: ${product.division.toUpperCase()}`,
    `Origin: ${product.origin}`,
    `Minimum Order Quantity (MOQ): ${product.moq}`,
    `Standard Lead Time: ${product.leadTime}`,
    `Packaging / Format: ${product.packaging}`,
    `Standards & Compliance: ${product.standards.join(' | ')}`,
    '',
    'OVERVIEW',
    '--------',
    product.summary[lang],
    '',
    'TECHNICAL SPECIFICATIONS',
    '------------------------',
    specsText,
    '',
    'HEADQUARTERS & TRADE DESK',
    '-------------------------',
    `Address: ${COMPANY_CONTACT.address}`,
    `Email: ${COMPANY_CONTACT.email} | Web: ${COMPANY_CONTACT.website}`,
    `Phone: ${COMPANY_CONTACT.phone}`,
    '====================================================================',
  ].join('\n');

  triggerTextDownload(`${product.sku}_Spec_Brochure.txt`, content);
}

export function downloadComplianceDossier(cert: CertificationItem, lang: Language) {
  const content = [
    '====================================================================',
    `${COMPANY_CONTACT.brandFull.toUpperCase()} (${COMPANY_CONTACT.brandShort})`,
    'COMPLIANCE & STANDARDS VERIFICATION DOSSIER',
    '====================================================================',
    `Standard / Credential: ${cert.title[lang]}`,
    `Code / Framework: ${cert.code}`,
    `Authority: ${cert.authority}`,
    `Status / Validity: ${cert.validUntil}`,
    `Covered Scope: ${cert.scope[lang]}`,
    '',
    'SUMMARY',
    '-------',
    cert.summary[lang],
    '',
    `Contact: ${COMPANY_CONTACT.email} | ${COMPANY_CONTACT.phone}`,
    `Address: ${COMPANY_CONTACT.address}`,
    '====================================================================',
  ].join('\n');

  triggerTextDownload(`${cert.id}_compliance_dossier.txt`, content);
}

export function downloadRfqSummary(payload: {
  ticketId: string;
  mode: 'rfq' | 'meeting';
  division: string;
  product: string;
  quantity: string;
  incoterm: string;
  destination: string;
  company: string;
  name: string;
  email: string;
  phone: string;
  meetingDate?: string;
  meetingFormat?: string;
  message: string;
}) {
  const content = [
    '====================================================================',
    `${COMPANY_CONTACT.brandFull.toUpperCase()} (${COMPANY_CONTACT.brandShort})`,
    'OFFICIAL INQUIRY ACKNOWLEDGMENT',
    '====================================================================',
    `Reference Ticket: ${payload.ticketId}`,
    `Inquiry Type: ${payload.mode === 'rfq' ? 'Request for Quotation (RFQ)' : 'Executive Consultation / Message'}`,
    `Business Vertical: ${payload.division}`,
    payload.mode === 'rfq'
      ? `Product / Scope: ${payload.product}\nQuantity: ${payload.quantity}\nIncoterms: ${payload.incoterm}\nDestination Port: ${payload.destination}`
      : `Preferred Date: ${payload.meetingDate || 'Flexible'}\nFormat: ${payload.meetingFormat || 'Video'}`,
    '',
    'CORPORATE CONTACT DETAILS',
    '-------------------------',
    `Organization: ${payload.company}`,
    `Contact Person: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    '',
    'NOTES / SPECIFICATIONS',
    '----------------------',
    payload.message || 'N/A',
    '',
    `Headquarters: ${COMPANY_CONTACT.address}`,
    `Desk: ${COMPANY_CONTACT.email} | ${COMPANY_CONTACT.phone}`,
    '====================================================================',
  ].join('\n');

  triggerTextDownload(`${payload.ticketId}_summary.txt`, content);
}

import { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { DivisionId, ProductCategory, ProductItem } from '../../types';
import { IMAGES } from '../../data/corporateData';
import {
  DIVISION_OPTIONS,
  buildLangMap,
  clampStr,
  sanitizeId,
} from '../../utils/cmsPayload';

interface CatalogCmsTabProps {
  uiLang: 'en' | 'bn';
}

const IMAGE_PRESETS = [
  { label: 'Solar Grid', url: IMAGES.heroSolar },
  { label: 'Ceylon Tea', url: IMAGES.heroTea },
  { label: 'Port Cargo', url: IMAGES.heroPort },
  { label: 'Garments QC', url: IMAGES.heroGarments },
  { label: 'Australia Mobility', url: IMAGES.heroAustralia },
  { label: 'Textile Fabric', url: IMAGES.productTextile },
  { label: 'Agro Export', url: IMAGES.productAgro },
  { label: 'Industrial Steel', url: IMAGES.productSteel },
  { label: 'Boardroom Legal', url: IMAGES.consultancyBoardroom },
];

export function CatalogCmsTab({ uiLang }: CatalogCmsTabProps) {
  const { allProducts, currentAdmin, isSuperAdmin, saveProduct, deleteProduct } = useCms();
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Form states
  const [sku, setSku] = useState('');
  const [division, setDivision] = useState<DivisionId>('solar-epc');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'all'>>('solar');
  const [hsCode, setHsCode] = useState('');
  const [moq, setMoq] = useState('');
  const [moqNumeric, setMoqNumeric] = useState(1);
  const [unit, setUnit] = useState('');
  const [leadTime, setLeadTime] = useState('');
  const [origin, setOrigin] = useState('');
  const [packaging, setPackaging] = useState('');
  const [image, setImage] = useState(IMAGES.heroSolar);
  const [standardsText, setStandardsText] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryBn, setSummaryBn] = useState('');
  const [sortOrder, setSortOrder] = useState(10);
  const [published, setPublished] = useState(true);
  const [specs, setSpecs] = useState<Array<{ labelEn: string; labelBn: string; value: string }>>([]);
  const [saving, setSaving] = useState(false);

  const displayList = useMemo(
    () => [...allProducts].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [allProducts]
  );

  const canEditDivision = (div: DivisionId) => {
    if (isSuperAdmin || currentAdmin?.assignedDivision === 'all') {
      return true;
    }
    return currentAdmin?.assignedDivision === div;
  };

  const openEditor = (prod: ProductItem | null) => {
    if (!prod) {
      const defaultDiv =
        currentAdmin?.assignedDivision && currentAdmin.assignedDivision !== 'all'
          ? currentAdmin.assignedDivision
          : 'solar-epc';
      const nextSku = `EBBTI-${Math.floor(100 + Math.random() * 900)}`;
      setIsNew(true);
      setEditing({
        id: `prod-${Date.now()}`,
        sku: nextSku,
        division: defaultDiv,
        category: 'solar',
        hsCode: '8541.43',
        moq: '100 kWp',
        moqNumeric: 100,
        unit: 'kWp',
        leadTime: '21–30 Days',
        origin: 'Austria / Sri Lanka / Bangladesh',
        standards: ['ISO 9001', 'IEC 61215'],
        packaging: 'Export Standard',
        image: IMAGES.heroSolar,
        name: buildLangMap('New B2B Product'),
        summary: buildLangMap('Product description'),
        specifications: [],
        sortOrder: displayList.length + 1,
        published: true,
      });
      setSku(nextSku);
      setDivision(defaultDiv);
      setCategory('solar');
      setHsCode('8541.43');
      setMoq('100 kWp');
      setMoqNumeric(100);
      setUnit('kWp');
      setLeadTime('21–30 Days');
      setOrigin('Austria / Bangladesh');
      setPackaging('Export Standard Crate');
      setImage(IMAGES.heroSolar);
      setStandardsText('ISO 9001, CE Certified');
      setNameEn('');
      setNameBn('');
      setSummaryEn('');
      setSummaryBn('');
      setSortOrder(displayList.length + 1);
      setPublished(true);
      setSpecs([{ labelEn: 'Grade / Capacity', labelBn: 'গ্রেড / ক্ষমতা', value: '' }]);
      return;
    }

    setIsNew(false);
    setEditing(prod);
    setSku(prod.sku);
    setDivision(prod.division);
    setCategory(prod.category);
    setHsCode(prod.hsCode);
    setMoq(prod.moq);
    setMoqNumeric(prod.moqNumeric);
    setUnit(prod.unit);
    setLeadTime(prod.leadTime);
    setOrigin(prod.origin);
    setPackaging(prod.packaging);
    setImage(prod.image);
    setStandardsText(prod.standards.join(', '));
    setNameEn(prod.name.en);
    setNameBn(prod.name.bn);
    setSummaryEn(prod.summary.en);
    setSummaryBn(prod.summary.bn);
    setSortOrder(prod.sortOrder ?? 10);
    setPublished(prod.published !== false);
    setSpecs(
      prod.specifications.map((s) => ({
        labelEn: s.label.en,
        labelBn: s.label.bn,
        value: s.value,
      }))
    );
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    const docId = sanitizeId(isNew ? sku : editing.id, 'prod');

    const standards = standardsText
      .split(',')
      .map((s) => clampStr(s, 80))
      .filter(Boolean)
      .slice(0, 10);

    const formattedSpecs = specs
      .filter((s) => s.labelEn.trim() && s.value.trim())
      .slice(0, 15)
      .map((s) => ({
        label: buildLangMap(s.labelEn, s.labelBn || s.labelEn),
        value: clampStr(s.value, 160),
      }));

    try {
      await saveProduct({
        id: docId,
        sku: sanitizeId(sku, 'SKU'),
        division,
        category,
        hsCode: clampStr(hsCode, 40, 'N/A'),
        moq: clampStr(moq, 80, '1 Lot'),
        moqNumeric: Math.max(0, Number(moqNumeric) || 0),
        unit: clampStr(unit, 60, 'Unit'),
        leadTime: clampStr(leadTime, 80, '14-21 Days'),
        origin: clampStr(origin, 120, 'Bangladesh'),
        standards,
        packaging: clampStr(packaging, 200, 'Export Packaging'),
        image: clampStr(image, 400, IMAGES.heroSolar),
        name: buildLangMap(nameEn, nameBn || nameEn, editing.name),
        summary: buildLangMap(summaryEn, summaryBn || summaryEn, editing.summary),
        specifications: formattedSpecs,
        sortOrder: Math.min(1000, Math.max(0, Number(sortOrder) || 1)),
        published,
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (prod: ProductItem) => {
    await saveProduct({
      ...prod,
      published: !(prod.published !== false),
    });
  };

  const handleDelete = async (id: string) => {
    await deleteProduct(id);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            {uiLang === 'bn' ? 'B2B প্রোডাক্ট ক্যাটালগ ম্যানেজার' : 'B2B Product Catalog Manager'}
          </h3>
          <p className="text-xs text-slate-500">
            {uiLang === 'bn'
              ? `বর্তমানে ${displayList.length}টি প্রোডাক্ট রয়েছে। যেকোনো পণ্য এডিট বা নতুন যোগ করুন।`
              : `${displayList.length} products configured in CMS.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(null)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{uiLang === 'bn' ? 'নতুন পণ্য যোগ করুন' : 'Add Product'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayList.map((prod) => {
          const isPub = prod.published !== false;
          const editable = canEditDivision(prod.division);

          return (
            <div
              key={prod.id}
              className={`bg-white border rounded-lg overflow-hidden flex flex-col justify-between ${
                isPub ? 'border-slate-200' : 'border-amber-300 opacity-75'
              }`}
            >
              <div>
                <div className="h-36 bg-slate-100 border-b border-slate-200 relative overflow-hidden">
                  <img src={prod.image} alt={prod.name.en} className="w-full h-full object-cover" />
                  <div className="absolute top-2 end-2 flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        isPub ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-[#091B36]'
                      }`}
                    >
                      {isPub ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-[11px] font-mono-tabular font-bold text-amber-700">
                    {prod.sku} · {prod.division} · HS {prod.hsCode}
                  </div>
                  <h4 className="text-sm font-bold text-[#0B1F3A] line-clamp-1">
                    {uiLang === 'bn' ? prod.name.bn : prod.name.en}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {uiLang === 'bn' ? prod.summary.bn : prod.summary.en}
                  </p>
                  <div className="text-[11px] text-slate-500 font-mono-tabular pt-1">
                    MOQ: {prod.moq} · {prod.leadTime}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => openEditor(prod)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{uiLang === 'bn' ? 'এডিট' : 'Edit'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {editable && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(prod)}
                        title={isPub ? 'Hide from website' : 'Publish to website'}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        {isPub ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-700" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod.id)}
                        title="Delete product"
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#071529]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#0B1F3A]">
                {isNew
                  ? uiLang === 'bn'
                    ? 'নতুন প্রোডাক্ট যোগ করুন'
                    : 'Create CMS Product'
                  : uiLang === 'bn'
                  ? `এডিট: ${editing.sku}`
                  : `Edit Product: ${editing.sku}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">SKU *</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Vertical *</label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value as DivisionId)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                >
                  {DIVISION_OPTIONS.filter((d) => canEditDivision(d.id)).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catalog Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Exclude<ProductCategory, 'all'>)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                >
                  <option value="solar">Solar & Energy</option>
                  <option value="tea">Ceylon Tea & Agro</option>
                  <option value="apparel">Apparel & QC</option>
                  <option value="logistics">Port C&F & Advisory</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product Name (English) *</label>
                <input
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Product Name (বাংলা)</label>
                <input
                  type="text"
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Summary (English) *</label>
                <textarea
                  rows={2}
                  value={summaryEn}
                  onChange={(e) => setSummaryEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Summary (বাংলা)</label>
                <textarea
                  rows={2}
                  value={summaryBn}
                  onChange={(e) => setSummaryBn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">HS Code</label>
                <input
                  type="text"
                  value={hsCode}
                  onChange={(e) => setHsCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">MOQ Label</label>
                <input
                  type="text"
                  value={moq}
                  onChange={(e) => setMoq(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lead Time</label>
                <input
                  type="text"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Origin</label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Image URL / Preset</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-md font-mono-tabular"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setImage(e.target.value);
                    }}
                    className="px-2 py-2 border border-slate-300 rounded-md bg-slate-50"
                  >
                    <option value="">Presets...</option>
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Packaging</label>
                <input
                  type="text"
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs items-end">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Standards (comma-separated)
                </label>
                <input
                  type="text"
                  value={standardsText}
                  onChange={(e) => setStandardsText(e.target.value)}
                  placeholder="IEC 61215, TUV Austria, ISO 9001"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <label className="inline-flex items-center gap-2 py-2 font-semibold text-[#0B1F3A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#0B1F3A]"
                />
                <span>Published on Website</span>
              </label>
            </div>

            {/* Technical Spec Table Editor */}
            <div className="space-y-2 border-t border-slate-200 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0B1F3A]">Technical Specifications</span>
                <button
                  type="button"
                  onClick={() => setSpecs((prev) => [...prev, { labelEn: '', labelBn: '', value: '' }])}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded font-semibold cursor-pointer"
                >
                  + Add Row
                </button>
              </div>
              {specs.map((sp, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Label (EN)"
                    value={sp.labelEn}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, labelEn: e.target.value } : row))
                      )
                    }
                    className="sm:col-span-4 px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Label (BN)"
                    value={sp.labelBn}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, labelBn: e.target.value } : row))
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder="Spec Value"
                    value={sp.value}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row))
                      )
                    }
                    className="sm:col-span-4 px-2.5 py-1.5 border border-slate-300 rounded font-mono-tabular"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || !nameEn.trim() || !sku.trim()}
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-md cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

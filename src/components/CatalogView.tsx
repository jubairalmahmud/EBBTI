import { useMemo, useState } from 'react';
import { Download, FileText, Search, X } from 'lucide-react';
import { Language, ProductCategory, ProductItem, RfqPrefill } from '../types';
import { TranslationBundle } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { ResilientImage } from './ResilientImage';
import { downloadProductBrochure } from '../utils/downloads';

interface CatalogViewProps {
  lang: Language;
  t: TranslationBundle;
  onStartRfq: (prefill: RfqPrefill) => void;
}

export function CatalogView({ lang, t, onStartRfq }: CatalogViewProps) {
  const { products } = useCms();
  const [category, setCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  const categories: Array<{ id: ProductCategory; label: string }> = [
    { id: 'all', label: t.catalog.categories.all },
    { id: 'solar', label: t.catalog.categories.solar },
    { id: 'tea', label: t.catalog.categories.tea },
    { id: 'apparel', label: t.catalog.categories.apparel },
    { id: 'logistics', label: t.catalog.categories.logistics },
  ];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat = category === 'all' || item.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name[lang].toLowerCase().includes(q) ||
        item.summary[lang].toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.hsCode.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery, lang, products]);

  return (
    <div className="bg-slate-50 min-h-[75vh]">
      <section className="bg-white border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              {t.catalog.title}
            </h1>
            <p className="mt-2 text-base text-slate-600">
              {t.catalog.subtitle}
            </p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Product categories"
              className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-amber-300'
                        : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-white/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                aria-label={t.catalog.searchPlaceholder}
                className="w-full ps-9 pe-4 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F3A] focus:ring-1 focus:ring-[#0B1F3A]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-4">
              <p className="text-sm text-slate-600">{t.catalog.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0B1F3A] rounded-md cursor-pointer"
              >
                {t.catalog.categories.all}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100 border-b border-slate-200">
                      <ResilientImage
                        src={product.image}
                        alt={product.name[lang]}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="text-xs text-amber-700 font-semibold font-mono-tabular">
                        {product.sku} · {t.catalog.hsCodeLabel}: {product.hsCode}
                      </div>
                      <h2 className="text-lg font-bold text-[#0B1F3A] leading-snug">
                        {product.name[lang]}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {product.summary[lang]}
                      </p>

                      <dl className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500">{t.catalog.moqLabel}</dt>
                          <dd className="font-semibold text-[#0B1F3A] font-mono-tabular">{product.moq}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500">{t.catalog.leadTimeLabel}</dt>
                          <dd className="font-medium text-slate-800 font-mono-tabular">{product.leadTime}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500">{t.catalog.originLabel}</dt>
                          <dd className="font-medium text-slate-800">{product.origin}</dd>
                        </div>
                      </dl>

                      <div className="pt-2 text-xs text-amber-800 font-semibold">
                        {product.standards.join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onStartRfq({
                            mode: 'rfq',
                            division: product.division,
                            productId: product.id,
                          })
                        }
                        className="flex-1 py-2.5 px-3 text-xs font-bold text-white bg-[#0B1F3A] hover:bg-[#14335E] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {t.catalog.requestQuote}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="py-2.5 px-3 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{t.catalog.viewSpecs}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadProductBrochure(product, lang)}
                      className="w-full py-2 px-3 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 bg-white rounded-md transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-700" />
                      <span>{t.catalog.downloadBrochure}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Product Specification Drawer Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#071529]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="spec-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-amber-700 font-bold">
                  {activeProduct.sku} · HS {activeProduct.hsCode}
                </div>
                <h3 id="spec-modal-title" className="text-xl font-bold text-[#0B1F3A] mt-1">
                  {activeProduct.name[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label={t.catalog.closeSpecs}
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {activeProduct.summary[lang]}
            </p>

            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-sm text-start">
                <tbody className="divide-y divide-slate-200">
                  {activeProduct.specifications.map((spec, idx) => (
                    <tr key={idx} className="bg-white">
                      <th className="px-4 py-3 text-start font-medium text-slate-600 bg-slate-50 w-2/5">
                        {spec.label[lang]}
                      </th>
                      <td className="px-4 py-3 text-slate-900 font-mono-tabular">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <th className="px-4 py-3 text-start font-medium text-slate-600 bg-slate-50">
                      {t.catalog.moqLabel}
                    </th>
                    <td className="px-4 py-3 text-[#0B1F3A] font-semibold font-mono-tabular">
                      {activeProduct.moq}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-4 py-3 text-start font-medium text-slate-600 bg-slate-50">
                      {t.catalog.packagingLabel}
                    </th>
                    <td className="px-4 py-3 text-slate-900">
                      {activeProduct.packaging}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-4 py-3 text-start font-medium text-slate-600 bg-slate-50">
                      {t.catalog.standardsLabel}
                    </th>
                    <td className="px-4 py-3 text-amber-800 font-semibold">
                      {activeProduct.standards.join(' · ')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => downloadProductBrochure(activeProduct, lang)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.catalog.downloadBrochure}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = activeProduct;
                  setActiveProduct(null);
                  onStartRfq({
                    mode: 'rfq',
                    division: p.division,
                    productId: p.id,
                  });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#091B36] bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer"
              >
                <span>{t.catalog.requestQuote}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

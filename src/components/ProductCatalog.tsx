import React, { useState } from 'react';
import { Crown, Sparkles, Plus, Search, Eye, Feather } from 'lucide-react';
import { MuskFragrance, CollectionItem } from '../types';
import { COLLECTOR_CAROUSEL_SET } from '../data/perfumes';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { WhatsAppProductButton } from './WhatsAppProductButton';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { getMuskDisplay, getItemDisplay } from '../utils/i18n';

interface ProductCatalogProps {
  onSelectMusk: (musk: MuskFragrance) => void;
  onAddToCart: (item: MuskFragrance | CollectionItem | typeof COLLECTOR_CAROUSEL_SET) => void;
  onOpenEngravingModal: (musk: MuskFragrance) => void;
  onQuickView: (item: MuskFragrance | CollectionItem) => void;
  getCartQtyForId: (id: string) => number;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  onSelectMusk,
  onAddToCart,
  onOpenEngravingModal,
  onQuickView,
  getCartQtyForId,
}) => {
  const { language, musks, collections, formatPrice } = useStore();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const categories = [
    {
      id: 'all',
      en: 'All Creations',
      ar: 'جميع المنتجات',
    },
    {
      id: 'musks',
      en: '12 IBRAQ Musks',
      ar: 'مسك إبراق ١٢',
    },
    {
      id: 'haute-parfumerie',
      en: 'Haute Parfumerie',
      ar: 'العطور المركزة',
    },
    {
      id: 'oud-attars',
      en: 'Royal Oud & Attars',
      ar: 'العود ودهن العطر',
    },
    {
      id: 'maquillage',
      en: 'Couture Makeup',
      ar: 'المكياج الفاخر',
    },
    {
      id: 'skincare',
      en: '24K Skincare & Serums',
      ar: 'العناية بالبشرة ٢٤ قيراط',
    },
    {
      id: 'cheveux',
      en: 'Hair Mists & Silk',
      ar: 'عطور وإكسير الشعر',
    },
    {
      id: 'bain-corps',
      en: 'Bath & Body Spa',
      ar: 'الحمام الملكي والجسم',
    },
    {
      id: 'maison',
      en: 'Home & Bakhoor',
      ar: 'البخور والشموع',
    },
    {
      id: 'coffrets',
      en: 'VIP Gift Coffrets',
      ar: 'صناديق الهدايا',
    },
  ];

  // Filtering Musks
  const filteredMusks = musks.filter((musk) => {
    if (activeCategory !== 'all' && activeCategory !== 'musks') return false;
    if (searchQuery.trim() === '') return true;
    const query = searchQuery.toLowerCase();
    return (
      musk.name.toLowerCase().includes(query) ||
      musk.nameEn.toLowerCase().includes(query) ||
      musk.arabicName.includes(query) ||
      musk.familyEn.toLowerCase().includes(query) ||
      musk.familyAr.includes(query) ||
      musk.topNotesEn.toLowerCase().includes(query) ||
      musk.topNotesAr.includes(query)
    );
  });

  // Filtering Extended Beauty & Perfume Categories
  const filteredExtended = collections.filter((item) => {
    if (activeCategory !== 'all' && activeCategory !== item.category) return false;
    if (searchQuery.trim() === '') return true;
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.nameEn.toLowerCase().includes(query) ||
      item.arabicName.includes(query) ||
      item.notesEn.toLowerCase().includes(query) ||
      item.notesAr.includes(query) ||
      item.descEn.toLowerCase().includes(query) ||
      item.descAr.includes(query)
    );
  });

  // Sorting
  const sortedMusks = [...filteredMusks].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return 0;
  });

  const sortedExtended = [...filteredExtended].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return 0;
  });

  const handleCategoryChange = (id: string) => {
    luxuryAudio.playChime(1.1);
    setActiveCategory(id);
  };

  return (
    <section id="catalogue" className="py-24 bg-burgundy-texture border-t border-gold/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.22em] font-cinzel mb-3">
            <Crown className="w-3.5 h-3.5 text-gold-light" />
            <span dir="ltr">LA DOLCE MAISON — {language === 'ar' ? 'المتجر الملكي' : 'IMPERIAL BOUTIQUE'}</span>
          </div>

          {language === 'ar' ? (
            <>
              <h2 className="font-arabic-ui text-3xl sm:text-5xl font-bold text-white mb-2">
                تشكيلة العطور ومستحضرات التجميل الفاخرة
              </h2>
              <p className="font-arabic-ui text-base sm:text-xl text-gold-light/90">
                « عطور مركزة، دهن عود ملكي، مكياج فاخر، سيروم الذهب ٢٤ قيراط وطقوس العناية بالشعر والجسم »
              </p>
            </>
          ) : language === 'en' ? (
            <>
              <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
                Haute Parfumerie & Luxury Beauty Emporium
              </h2>
              <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
                “Rare parfum extraits, couture makeup, 24K cellular skincare, silk hair mists & royal gift trunks”
              </p>
            </>
          ) : (
            <>
              <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-2">
                Haute Parfumerie & Beauty Collections
              </h2>
              <p className="font-arabic-ui text-lg sm:text-2xl text-gold-light font-semibold mb-1">
                تشكيلة العطور الملكية ومستحضرات التجميل والعناية الفاخرة
              </p>
              <p className="font-cormorant italic text-base sm:text-xl text-champagne/80">
                “Extraits, Royal Oud, Couture Makeup, 24K Skincare, Hair Mists & Ceremonial Coffrets”
              </p>
            </>
          )}

          {/* Search bar & Sorting */}
          <div className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gold/60" />
              <input
                type="text"
                placeholder={
                  language === 'ar'
                    ? 'ابحث عن عطر، مسك، مكياج، سيروم، عود أو هدية...'
                    : language === 'en'
                    ? 'Search perfume, oud, lipstick, 24K serum, hair mist...'
                    : 'Search fragrance, makeup, skincare... | ابحث عن عطر أو مستحضر تجميل'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-burgundy-950/85 border border-gold/30 rounded-full pl-10 pr-4 py-2.5 text-xs text-champagne placeholder:text-champagne/45 focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="bg-burgundy-950/85 border border-gold/30 rounded-full px-4 py-2.5 text-xs text-champagne font-cinzel uppercase tracking-wider focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="featured">
                {language === 'ar' ? 'اختيارات الدار المميزة' : 'Maison Curated'}
              </option>
              <option value="price-asc">
                {language === 'ar' ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}
              </option>
              <option value="price-desc">
                {language === 'ar' ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}
              </option>
            </select>
          </div>

          {/* Category Filter Pills (All Luxury Perfumery & Beauty Departments) */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {categories.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs transition-all duration-300 border ${
                    isActive
                      ? 'bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-bold border-gold shadow-md shadow-gold/25 scale-105'
                      : 'glass-panel text-champagne/85 hover:text-gold border-gold/20 hover:border-gold/50'
                  }`}
                >
                  {language === 'ar' ? (
                    <span className="font-arabic-ui font-bold">{tab.ar}</span>
                  ) : language === 'en' ? (
                    <span className="font-cinzel uppercase tracking-wider text-[11px]">{tab.en}</span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <span className="font-cinzel uppercase tracking-wider text-[10px] font-bold">
                        {tab.en}
                      </span>
                      <span className={isActive ? 'text-burgundy-900/60' : 'text-gold/50'}>•</span>
                      <span className="font-arabic-ui text-[11px] font-semibold">{tab.ar}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
          
          {/* 1. Extended Beauty & Perfumery Collections FIRST when viewing specific beauty category, or alongside Musks */}
          {sortedExtended.map((item) => {
            const disp = getItemDisplay(item, language);
            const stock = item.stock ?? 20;
            const isSoldOut = stock <= 0;
            const stockLimitReached = !isSoldOut && getCartQtyForId(item.id) >= stock;
            return (
              <div
                key={item.id}
                className="group glass-panel rounded-3xl p-5 border border-gold/25 hover:border-gold transition-all duration-500 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(0,0,0,0.85)] relative bg-gradient-to-b from-burgundy-900/45 to-burgundy-950/90"
              >
                {/* Badge */}
                <div className="absolute top-4 right-4 z-20">
                  <span
                    className={`text-[9px] font-cinzel uppercase px-2.5 py-1 rounded-full shadow-md backdrop-blur-md border ${
                      isSoldOut
                        ? 'bg-rose-950/95 border-rose-500/60 text-rose-300 font-bold'
                        : 'bg-burgundy-950/90 border-gold/45 text-gold'
                    }`}
                  >
                    {isSoldOut ? (language === 'ar' ? 'نفدت الكمية' : 'Sold Out') : disp.tag}
                  </span>
                </div>

                <div>
                  {/* High-Resolution Editorial Product Image */}
                  <div
                    className="h-52 w-full rounded-2xl overflow-hidden border border-gold/30 shadow-xl cursor-pointer relative bg-burgundy-950"
                    onClick={() => onQuickView(item)}
                  >
                    <img
                      src={item.image || COLLECTOR_CAROUSEL_SET.image}
                      alt={disp.primaryTitle}
                      width={1408}
                      height={768}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950/70 via-transparent to-transparent opacity-70 group-hover:opacity-40 transition-opacity" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickView(item);
                      }}
                      className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-burgundy-950/85 border border-gold/40 text-gold opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Quick View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Product Titles (Bilingual / EN / AR hierarchy) */}
                  <div className="mt-4 space-y-1">
                    <span className="text-[10px] font-cinzel uppercase text-gold tracking-wider block truncate">
                      {disp.categoryLabel}
                    </span>

                    <h3
                      className={`${
                        language === 'ar' ? 'font-arabic-ui text-base' : 'font-cinzel text-sm sm:text-base'
                      } font-bold text-white group-hover:text-gold transition-colors line-clamp-2 leading-snug`}
                    >
                      {disp.primaryTitle}
                    </h3>

                    {/* Secondary Rank Comprehension Line (Arabic in Bilingual mode, or Latin in AR mode) */}
                    {disp.secondaryTitle && (
                      <div
                        className={`${
                          language === 'bilingual'
                            ? 'font-arabic-ui text-xs text-gold-light/90 font-semibold'
                            : 'font-cinzel text-[10px] text-gold-light/70 uppercase tracking-wider'
                        } line-clamp-1`}
                      >
                        {disp.secondaryTitle}
                      </div>
                    )}

                    <p className="text-xs text-champagne/75 font-light line-clamp-2 pt-1 leading-relaxed">
                      {disp.desc}
                    </p>

                    {/* In Bilingual mode, subtle 2nd-rank Arabic description for full clarity */}
                    {language === 'bilingual' && disp.secondaryDesc && (
                      <p
                        dir="rtl"
                        className="font-arabic-ui text-[11px] text-champagne/65 line-clamp-2 leading-relaxed pt-0.5"
                      >
                        {disp.secondaryDesc}
                      </p>
                    )}

                    <p className="text-[11px] font-cormorant italic text-gold-light/85 pt-1 line-clamp-1">
                      ✦ {disp.notes}
                    </p>
                  </div>
                </div>

                {/* Footer Price, Cart & Direct WhatsApp Button */}
                <div className="pt-4 mt-4 border-t border-gold/15 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-cinzel text-lg font-bold text-gold-emboss">
                        {formatPrice(item.price)}
                      </div>
                      <div className="text-[9px] text-champagne/55 uppercase truncate max-w-[130px]">
                        {disp.volume}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onQuickView(item)}
                        className="p-2.5 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all"
                        title="Quick View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isSoldOut || stockLimitReached}
                        onClick={() => onAddToCart(item)}
                        className="px-3.5 py-2 rounded-full bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 border border-gold/45 font-cinzel text-[10px] font-bold uppercase tracking-wider transition-all shadow-md flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {isSoldOut
                            ? language === 'ar'
                              ? 'نفد'
                              : 'Sold Out'
                            : stockLimitReached
                            ? language === 'ar'
                              ? 'الحد الأقصى'
                              : 'Max'
                            : language === 'ar'
                            ? 'أضف'
                            : 'Add'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Direct Product Card WhatsApp Button */}
                  <WhatsAppProductButton
                    productName={item.nameEn}
                    arabicName={item.arabicName}
                    price={item.price}
                    volume={item.volume}
                    outOfStock={isSoldOut}
                    variant="card"
                  />
                </div>
              </div>
            );
          })}

          {/* 2. IBRAQ 12 Musks */}
          {sortedMusks.map((musk) => {
            const disp = getMuskDisplay(musk, language);
            const stock = musk.stock ?? 20;
            const isSoldOut = stock <= 0;
            const stockLimitReached = !isSoldOut && getCartQtyForId(musk.id) >= stock;
            return (
              <div
                key={musk.id}
                className="group glass-panel rounded-3xl p-5 border border-gold/25 hover:border-gold/70 transition-all duration-500 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(0,0,0,0.85)] relative bg-gradient-to-b from-burgundy-900/45 to-burgundy-950/90"
              >
                {/* Badge */}
                <div className="absolute top-4 right-4 z-20">
                  <span
                    className={`text-[9px] font-cinzel uppercase px-2.5 py-1 rounded-full shadow-md border ${
                      isSoldOut
                        ? 'bg-rose-950/95 border-rose-500/60 text-rose-300 font-bold'
                        : 'bg-burgundy-950/90 border-gold/40 text-gold'
                    }`}
                  >
                    {isSoldOut ? (language === 'ar' ? 'نفدت الكمية' : 'Sold Out') : disp.badge}
                  </span>
                </div>

                {/* Clickable Area for focus & visual */}
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    onSelectMusk(musk);
                    const heroElem = document.getElementById('musk-zodiac');
                    if (heroElem) heroElem.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="h-52 flex items-center justify-center">
                    <PerfumeBottleVisual musk={musk} isHero={false} />
                  </div>

                  <div className="text-center mt-2 space-y-1">
                    {/* Primary Title */}
                    <h3
                      className={`${
                        language === 'ar' ? 'font-arabic-ui text-lg' : 'font-cinzel text-base'
                      } font-bold text-white group-hover:text-gold transition-colors`}
                    >
                      {disp.primaryTitle}
                    </h3>

                    {/* Secondary Title (Arabic in Bilingual mode so Latin leads design while Arabic ensures comprehension) */}
                    {disp.secondaryTitle && (
                      <div
                        className={
                          language === 'bilingual'
                            ? 'font-amiri text-base text-gold-light font-bold'
                            : 'font-cinzel text-[10px] text-gold-light/75 uppercase tracking-widest'
                        }
                      >
                        {disp.secondaryTitle}
                      </div>
                    )}

                    <p className="font-cormorant italic text-xs text-champagne/75">
                      {disp.subTitle}
                    </p>

                    <p className="text-[11px] text-champagne/65 font-light line-clamp-2 mt-1.5">
                      {disp.description}
                    </p>

                    {language === 'bilingual' && disp.secondaryDescription && (
                      <p
                        dir="rtl"
                        className="font-arabic-ui text-[11px] text-champagne/60 line-clamp-2 leading-relaxed pt-0.5"
                      >
                        {disp.secondaryDescription}
                      </p>
                    )}
                  </div>
                </div>

                {/* Accords preview */}
                <div className="my-3 pt-2.5 border-t border-gold/15 text-[10px] text-champagne/65 font-cinzel uppercase flex justify-between items-center">
                  <span className="truncate max-w-[130px]">{disp.family}</span>
                  <span className="text-gold font-bold">{disp.concentration}</span>
                </div>

                {/* Footer Actions + WhatsApp Button */}
                <div className="pt-2.5 border-t border-gold/15 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-cinzel text-lg font-bold text-gold-emboss">
                        {formatPrice(musk.price)}
                      </div>
                      <div className="text-[9px] text-champagne/50 uppercase">100 ml EDP</div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onQuickView(musk)}
                        className="p-2 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all"
                        title="Quick View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onOpenEngravingModal(musk)}
                        className="p-2 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all disabled:opacity-40 disabled:pointer-events-none"
                        title="24K Gold Engraving"
                      >
                        <Feather className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isSoldOut || stockLimitReached}
                        onClick={() => onAddToCart(musk)}
                        className="px-3 py-2 rounded-full bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 border border-gold/45 font-cinzel text-[10px] font-bold uppercase tracking-wider transition-all shadow-md flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
                        title="Add to Bag"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {isSoldOut
                            ? language === 'ar'
                              ? 'نفد'
                              : 'Sold Out'
                            : stockLimitReached
                            ? language === 'ar'
                              ? 'الحد الأقصى'
                              : 'Max'
                            : language === 'ar'
                            ? 'أضف'
                            : 'Add'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Direct Product Card WhatsApp Button */}
                  <WhatsAppProductButton
                    productName={musk.nameEn}
                    arabicName={musk.arabicName}
                    price={musk.price}
                    volume={musk.volume}
                    outOfStock={isSoldOut}
                    variant="card"
                  />
                </div>
              </div>
            );
          })}

        </div>

        {/* Empty state when search produces no results */}
        {sortedMusks.length === 0 && sortedExtended.length === 0 && (
          <div className="text-center py-20">
            <Sparkles className="w-10 h-10 text-gold/40 mx-auto mb-3" />
            <h4 className="font-cinzel text-lg text-white">
              {language === 'ar' ? 'لا توجد منتجات مطابقة للبحث' : 'No matching creations found'}
            </h4>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 px-6 py-2 rounded-full border border-gold text-gold text-xs font-cinzel uppercase tracking-widest hover:bg-gold hover:text-burgundy-950 transition-colors"
            >
              {language === 'ar' ? 'إعادة ضبط البحث' : 'Reset Filters'}
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

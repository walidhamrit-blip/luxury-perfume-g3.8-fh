import React, { useState } from 'react';
import { Crown, Sparkles, Plus, Search, Eye, Feather } from 'lucide-react';
import { MuskFragrance, CollectionItem } from '../types';
import { MUSK_COLLECTION, EXTENDED_COLLECTIONS, COLLECTOR_CAROUSEL_SET } from '../data/perfumes';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { luxuryAudio } from '../services/audio';

interface ProductCatalogProps {
  onSelectMusk: (musk: MuskFragrance) => void;
  onAddToCart: (item: MuskFragrance | CollectionItem | typeof COLLECTOR_CAROUSEL_SET) => void;
  onOpenEngravingModal: (musk: MuskFragrance) => void;
  onQuickView: (item: MuskFragrance | CollectionItem) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  onSelectMusk,
  onAddToCart,
  onOpenEngravingModal,
  onQuickView,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const categories = [
    { id: 'all', label: 'Toutes les Œuvres' },
    { id: 'musks', label: 'Les 12 Muscs IBRAQ' },
    { id: 'haute-parfumerie', label: 'Haute Parfumerie (32%)' },
    { id: 'maison', label: 'Art de Vivre & Bougies' },
    { id: 'soins', label: 'Rituels Or 24K & Soins' },
  ];

  // Filtering Musks
  const filteredMusks = MUSK_COLLECTION.filter((musk) => {
    if (activeCategory !== 'all' && activeCategory !== 'musks') return false;
    if (searchQuery.trim() === '') return true;
    const query = searchQuery.toLowerCase();
    return (
      musk.name.toLowerCase().includes(query) ||
      musk.arabicName.includes(query) ||
      musk.family.toLowerCase().includes(query) ||
      musk.topNotes.toLowerCase().includes(query) ||
      musk.heartNotes.toLowerCase().includes(query) ||
      musk.baseNotes.toLowerCase().includes(query)
    );
  });

  // Filtering Extended
  const filteredExtended = EXTENDED_COLLECTIONS.filter((item) => {
    if (activeCategory !== 'all' && activeCategory !== item.category) return false;
    if (searchQuery.trim() === '') return true;
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.notes.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query) ||
      item.tag.toLowerCase().includes(query)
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
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.25em] font-cinzel mb-3">
            <Crown className="w-3.5 h-3.5 text-gold-light" />
            <span>La Boutique Impériale</span>
          </div>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
            Toutes nos Collections Rares
          </h2>
          <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
            « Extraits d'élixir, créations d'intérieur et onguents d'or précieux »
          </p>

          {/* Search bar & Sorting */}
          <div className="mt-8 max-w-xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gold/60" />
              <input
                type="text"
                placeholder="Rechercher une note, un musc ou un rituel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-burgundy-950/80 border border-gold/30 rounded-full pl-10 pr-4 py-2.5 text-xs text-champagne placeholder:text-champagne/40 focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="bg-burgundy-950/80 border border-gold/30 rounded-full px-4 py-2.5 text-xs text-champagne font-cinzel uppercase tracking-wider focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="featured">Sélection de la Maison</option>
              <option value="price-asc">Prix Croissant</option>
              <option value="price-desc">Prix Décroissant</option>
            </select>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-8">
            {categories.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleCategoryChange(tab.id)}
                className={`px-5 py-2.5 rounded-full font-cinzel text-xs uppercase tracking-widest transition-all duration-300 ${
                  activeCategory === tab.id
                    ? 'bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-bold shadow-md shadow-gold/25 scale-105'
                    : 'glass-panel text-champagne/80 hover:text-gold border border-gold/20 hover:border-gold/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          
          {/* 1. IBRAQ 12 Musks */}
          {sortedMusks.map((musk) => (
            <div
              key={musk.id}
              className="group glass-panel rounded-3xl p-6 border border-gold/25 hover:border-gold/70 transition-all duration-500 flex flex-col justify-between hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.8)] relative bg-gradient-to-b from-burgundy-900/40 to-burgundy-950/80"
            >
              {/* Badge */}
              <div className="absolute top-4 right-4 z-20">
                <span className="text-[9px] font-cinzel uppercase bg-burgundy-950/90 border border-gold/40 text-gold px-2.5 py-1 rounded-full shadow-md">
                  {musk.badge}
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
                <div className="h-56 flex items-center justify-center">
                  <PerfumeBottleVisual musk={musk} isHero={false} />
                </div>

                <div className="text-center mt-3 space-y-1">
                  <div className="font-amiri text-lg text-gold-light font-bold">
                    {musk.arabicName}
                  </div>
                  <h3 className="font-cinzel text-base font-bold text-white group-hover:text-gold transition-colors">
                    {musk.name}
                  </h3>
                  <p className="font-cormorant italic text-xs text-champagne/70">
                    {musk.subTitle}
                  </p>
                  <p className="text-[11px] text-champagne/60 font-light line-clamp-2 mt-2">
                    {musk.description}
                  </p>
                </div>
              </div>

              {/* Accords preview */}
              <div className="my-3 pt-3 border-t border-gold/15 text-[10px] text-champagne/60 font-cinzel uppercase flex justify-between">
                <span>{musk.family.split(' ')[0]}</span>
                <span className="text-gold font-bold">Extrait 28%</span>
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-gold/15 flex items-center justify-between gap-2">
                <div>
                  <div className="font-cinzel text-lg font-bold text-gold-emboss">
                    {musk.price} €
                  </div>
                  <div className="text-[9px] text-champagne/50 uppercase">100 ml EDP</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onQuickView(musk)}
                    className="p-2.5 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all"
                    title="Aperçu Rapide"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onOpenEngravingModal(musk)}
                    className="p-2.5 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all"
                    title="Graver ce flacon"
                  >
                    <Feather className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onAddToCart(musk)}
                    className="p-2.5 rounded-full bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 border border-gold/40 transition-colors shadow-md"
                    title="Ajouter au Panier"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* 2. Extended Collections (Haute Parfumerie, Maison, Soins) */}
          {sortedExtended.map((item) => (
            <div
              key={item.id}
              className="group glass-panel rounded-3xl p-6 border border-gold/25 hover:border-gold transition-all duration-500 flex flex-col justify-between hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.8)] relative bg-gradient-to-b from-burgundy-900/40 to-burgundy-950/80"
            >
              <div className="absolute top-4 right-4 z-20">
                <span className="text-[9px] font-cinzel uppercase bg-burgundy-950/90 border border-gold/40 text-gold px-2.5 py-1 rounded-full shadow-md">
                  {item.tag}
                </span>
              </div>

              <div>
                {/* Visual Image */}
                <div className="h-52 flex items-center justify-center p-2 cursor-pointer" onClick={() => onQuickView(item)}>
                  <div className="w-36 h-44 rounded-2xl overflow-hidden border border-gold/30 shadow-xl group-hover:scale-105 transition-transform duration-500 relative bg-burgundy-950">
                    <img
                      src={item.image || COLLECTOR_CAROUSEL_SET.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gold/10 group-hover:bg-transparent transition-colors" />
                  </div>
                </div>

                <div className="text-center mt-3 space-y-1">
                  <span className="text-[10px] font-cinzel uppercase text-gold tracking-widest block">
                    {item.categoryName.split('&')[0]}
                  </span>
                  <h3 className="font-cinzel text-base font-bold text-white group-hover:text-gold transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-champagne/70 font-light line-clamp-2 mt-2">
                    {item.desc}
                  </p>
                  <p className="text-[11px] font-cormorant italic text-gold-light mt-1">
                    {item.notes}
                  </p>
                </div>
              </div>

              <div className="border-t border-gold/15 pt-4 mt-4 flex items-center justify-between">
                <div>
                  <div className="font-cinzel text-lg font-bold text-gold-emboss">
                    {item.price} €
                  </div>
                  <div className="text-[9px] text-champagne/50 uppercase">{item.volume}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onQuickView(item)}
                    className="p-2.5 rounded-full glass-panel border border-gold/30 text-gold hover:border-gold hover:text-white transition-all"
                    title="Aperçu Rapide"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onAddToCart(item)}
                    className="px-4 py-2 rounded-full bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 border border-gold/40 font-cinzel text-xs font-semibold uppercase tracking-wider transition-all shadow-md"
                  >
                    Commander
                  </button>
                </div>
              </div>
            </div>
          ))}

        </div>

        {/* Empty state when search produces no results */}
        {sortedMusks.length === 0 && sortedExtended.length === 0 && (
          <div className="text-center py-20">
            <Sparkles className="w-10 h-10 text-gold/40 mx-auto mb-3" />
            <h4 className="font-cinzel text-lg text-white">Aucun sillage correspondant</h4>
            <p className="font-cormorant italic text-champagne/70 mt-1">
              Essayez une autre recherche comme « Musc », « Rose », « Ambre » ou « Bougie ».
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 px-6 py-2 rounded-full border border-gold text-gold text-xs font-cinzel uppercase tracking-widest hover:bg-gold hover:text-burgundy-950 transition-colors"
            >
              Réinitialiser
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

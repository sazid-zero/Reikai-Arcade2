'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import type { FilteredCategoryCard, FilteredCategoriesConfig } from '@/lib/filtered-categories';
import { DEFAULT_FILTERED_CATEGORIES } from '@/lib/filtered-categories';

interface FilteredCategoriesProps {
  initialConfig?: FilteredCategoriesConfig;
}

export function FilteredCategories({ initialConfig }: FilteredCategoriesProps) {
  const [config, setConfig] = useState<FilteredCategoriesConfig>(
    initialConfig || DEFAULT_FILTERED_CATEGORIES
  );

  useEffect(() => {
    fetch('/api/filtered-categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FilteredCategoriesConfig | null) => {
        if (data && Array.isArray(data.cards) && data.cards.length > 0) {
          setConfig(data);
        }
      })
      .catch((err) => {
        console.warn('Could not load filtered categories:', err);
      });
  }, []);

  const cards = (config.cards || []).filter((c) => c.active);
  if (cards.length === 0) return null;

  return (
    <section className="sf-section py-8 md:py-12" aria-label="Curated Categories">
      <div className="sf-section-inner">
        {/* Section Header */}
        <div className="mb-5 sm:mb-7" data-reveal>
          <div className="flex items-center gap-2 text-xs font-mono tracking-[0.2em] uppercase text-zinc-400">
            <span className="w-3.5 h-[2px] bg-rose-500 rounded-full inline-block" />
            <span>{config.badgeText || 'FEATURED'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1.5">
            {config.sectionTitle || 'Curated Collections'}
          </h2>
          {config.sectionSubtitle && (
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
              {config.sectionSubtitle}
            </p>
          )}
        </div>

        {/* 2x2 on Mobile/Tablet, 4 Cols on Desktop Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5" data-reveal-group>
          {cards.map((card) => (
            <Link
              key={card.id}
              href={card.linkUrl || '/accessories'}
              className="group relative flex flex-col justify-between rounded-2xl md:rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 md:p-6 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-2xl hover:-translate-y-0.5"
            >
              {/* Subtle top-light gradient line on hover */}
              <div className="absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Header: Title & Subtitle */}
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-white group-hover:text-white transition-colors truncate">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 font-normal mt-0.5 line-clamp-1">
                  {card.subtitle}
                </p>
              </div>

              {/* Middle: 3 Circular Preview Thumbnails side-by-side */}
              <div className="flex items-center gap-2 sm:gap-2.5 my-3.5 sm:my-4">
                {(card.previewImages || []).slice(0, 3).map((imgUrl, i) => (
                  <div
                    key={i}
                    className="relative w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md flex items-center justify-center p-1.5 sm:p-2 overflow-hidden shadow-sm group-hover:border-white/30 group-hover:bg-white/[0.12] transition-all duration-300"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt=""
                        className="w-full h-full object-contain filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.6)] group-hover:scale-110 transition-transform duration-300"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          // Hide broken image and fall back to icon
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Package className="w-4 h-4 text-white/40" />
                    )}
                  </div>
                ))}
                {/* Fallback if less than 3 images provided */}
                {Array.from({ length: Math.max(0, 3 - (card.previewImages?.length || 0)) }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center"
                  >
                    <Package className="w-4 h-4 text-white/20" />
                  </div>
                ))}
              </div>

              {/* Bottom: Item Count & Arrow */}
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-zinc-400 group-hover:text-white transition-colors mt-auto pt-1">
                <span>
                  {card.liveItemCount !== undefined
                    ? `${card.liveItemCount} item${card.liveItemCount !== 1 ? 's' : ''}`
                    : card.itemCount}
                </span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

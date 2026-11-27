'use client';

import React, { useState, useMemo, useRef, useCallback } from 'react';
import {
  ChevronDown,
  ChevronUp,
  X,
  Search,
  RotateCcw,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import type { FilterSettings } from '@/lib/filter-settings';
import { DEFAULT_FILTER_SETTINGS } from '@/lib/filter-settings';

export type AvailabilityOption = 'in_stock' | 'pre_order' | 'out_of_stock';

export interface FilterState {
  minPrice: number;
  maxPrice: number;
  availability: AvailabilityOption[];
  brands: string[];
  categories: string[];
}

export interface CatalogFilterSidebarProps {
  // Database-calculated bounds and available facets
  catalogMinPrice: number;
  catalogMaxPrice: number;
  availableBrands: Array<{ name: string; count: number }>;
  availableCategories: Array<{ name: string; count: number }>;
  stockCounts: {
    inStock: number;
    preOrder: number;
    outOfStock: number;
  };

  // Current filter state and dispatcher
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onResetFilters: () => void;

  // Optional Admin Settings override
  settings?: FilterSettings;

  // Custom labels (e.g. for games 'Platform' or 'Genre')
  brandLabel?: string;
  categoryLabel?: string;

  // Mobile Drawer props
  isMobileDrawer?: boolean;
  onCloseMobileDrawer?: () => void;
}

export function CatalogFilterSidebar({
  catalogMinPrice,
  catalogMaxPrice,
  availableBrands,
  availableCategories,
  stockCounts,
  filters,
  onFilterChange,
  onResetFilters,
  settings = DEFAULT_FILTER_SETTINGS,
  brandLabel = 'Brand',
  categoryLabel = 'Category',
  isMobileDrawer = false,
  onCloseMobileDrawer,
}: CatalogFilterSidebarProps) {
  // Accordion toggle states
  const [availabilityOpen, setAvailabilityOpen] = useState(
    !settings.defaultCollapsed?.availability
  );
  const [brandOpen, setBrandOpen] = useState(!settings.defaultCollapsed?.brand);
  const [categoryOpen, setCategoryOpen] = useState(
    !settings.defaultCollapsed?.category
  );

  // Local brand search filter inside the sidebar
  const [brandSearch, setBrandSearch] = useState('');

  // Effective min and max price limits
  const effectiveMin = catalogMinPrice;
  const effectiveMax = settings.maxPriceLimit || catalogMaxPrice || 100000;

  // Filtered brands for brand search
  const visibleBrands = useMemo(() => {
    if (!brandSearch.trim()) return availableBrands;
    const q = brandSearch.toLowerCase();
    return availableBrands.filter((b) => b.name.toLowerCase().includes(q));
  }, [availableBrands, brandSearch]);

  // Handle price changes
  const handleMinPriceChange = (val: number) => {
    const clamped = Math.max(effectiveMin, Math.min(val, filters.maxPrice));
    onFilterChange({ ...filters, minPrice: clamped });
  };

  const handleMaxPriceChange = (val: number) => {
    const clamped = Math.min(effectiveMax, Math.max(val, filters.minPrice));
    onFilterChange({ ...filters, maxPrice: clamped });
  };

  // Toggle availability checkbox
  const toggleAvailability = (opt: AvailabilityOption) => {
    const next = filters.availability.includes(opt)
      ? filters.availability.filter((a) => a !== opt)
      : [...filters.availability, opt];
    onFilterChange({ ...filters, availability: next });
  };

  // Toggle brand checkbox
  const toggleBrand = (brandName: string) => {
    const next = filters.brands.includes(brandName)
      ? filters.brands.filter((b) => b !== brandName)
      : [...filters.brands, brandName];
    onFilterChange({ ...filters, brands: next });
  };

  // Toggle category checkbox
  const toggleCategory = (catName: string) => {
    const next = filters.categories.includes(catName)
      ? filters.categories.filter((c) => c !== catName)
      : [...filters.categories, catName];
    onFilterChange({ ...filters, categories: next });
  };

  // Calculate if any filter is active
  const hasActiveFilters =
    filters.minPrice > effectiveMin ||
    filters.maxPrice < effectiveMax ||
    filters.availability.length > 0 ||
    filters.brands.length > 0 ||
    filters.categories.length > 0;

  // Percentage calculations for range slider track
  const rangeSpan = Math.max(1, effectiveMax - effectiveMin);
  const minPercent = Math.max(
    0,
    Math.min(100, ((filters.minPrice - effectiveMin) / rangeSpan) * 100)
  );
  const maxPercent = Math.max(
    0,
    Math.min(100, ((filters.maxPrice - effectiveMin) / rangeSpan) * 100)
  );

  // Ref to slider track container for drag calculations
  const sliderTrackRef = useRef<HTMLDivElement>(null);

  // Generic drag starter — works for mouse and touch
  const startDrag = useCallback(
    (thumb: 'min' | 'max') =>
      (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        const container = sliderTrackRef.current;
        if (!container) return;

        const getVal = (clientX: number) => {
          const rect = container.getBoundingClientRect();
          const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
          return Math.round(effectiveMin + pct * rangeSpan);
        };

        const onMove = (clientX: number) => {
          if (thumb === 'min') handleMinPriceChange(getVal(clientX));
          else handleMaxPriceChange(getVal(clientX));
        };

        const onMouseMove = (ev: MouseEvent) => onMove(ev.clientX);
        const onTouchMove = (ev: TouchEvent) => onMove(ev.touches[0].clientX);
        const cleanup = () => {
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', cleanup);
          document.removeEventListener('touchmove', onTouchMove);
          document.removeEventListener('touchend', cleanup);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', cleanup);
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', cleanup);

        // Fire immediately on the initial click/tap position
        const clientX =
          'touches' in e ? e.touches[0].clientX : e.clientX;
        onMove(clientX);
      },
    [effectiveMin, rangeSpan, handleMinPriceChange, handleMaxPriceChange]
  );

  return (
    <aside
      className={`flex flex-col bg-[#0b0c10]/95 md:bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-3xl p-5 shadow-2xl transition-all duration-300 ${
        isMobileDrawer ? 'h-full w-full' : 'w-full'
      }`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-white/70" />
          <h2 className="text-base font-bold tracking-tight text-white">Filters</h2>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white font-mono transition"
            >
              <RotateCcw className="h-3 w-3" />
              Clear
            </button>
          )}

          {isMobileDrawer && onCloseMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobileDrawer}
              className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition"
              aria-label="Close filters"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6 overflow-y-auto pr-1 flex-1 custom-scrollbar">
        {/* ── 1. PRICE RANGE (Exact Match to Screenshot) ── */}
        {settings.showPriceRange && (
          <div className="border-b border-white/10 pb-6">
            <h3 className="text-sm font-bold text-white tracking-wide mb-4">
              Price Range
            </h3>

            {/* Dual Slider Bar with Circular Thumbs — custom drag, no overlapping inputs */}
            {/* px-3 gives 12px room on each side so thumbs (w-6=24px, half=12px) never clip */}
            <div className="relative pt-5 pb-4 px-3">
              {/* Track container — drag on track also works */}
              <div
                ref={sliderTrackRef}
                className="relative h-2 w-full rounded-full bg-white/15 cursor-pointer select-none overflow-visible"
              >
                {/* Active White Bar */}
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-white/70 pointer-events-none"
                  style={{
                    left: `${minPercent}%`,
                    right: `${100 - maxPercent}%`,
                  }}
                />

                {/* Min Thumb */}
                <div
                  onMouseDown={startDrag('min')}
                  onTouchStart={startDrag('min')}
                  className="absolute top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-grab active:cursor-grabbing items-center justify-center rounded-full border-2 border-white/80 bg-zinc-900 shadow-md touch-none z-10"
                  style={{ left: `${minPercent}%`, transform: 'translate(-50%, -50%)' }}
                  role="slider"
                  aria-label="Minimum Price"
                  aria-valuenow={filters.minPrice}
                  aria-valuemin={effectiveMin}
                  aria-valuemax={filters.maxPrice}
                >
                  <div className="h-2 w-2 rounded-full bg-white/90 pointer-events-none" />
                </div>

                {/* Max Thumb */}
                <div
                  onMouseDown={startDrag('max')}
                  onTouchStart={startDrag('max')}
                  className="absolute top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-grab active:cursor-grabbing items-center justify-center rounded-full border-2 border-white/80 bg-zinc-900 shadow-md touch-none z-10"
                  style={{ left: `${maxPercent}%`, transform: 'translate(-50%, -50%)' }}
                  role="slider"
                  aria-label="Maximum Price"
                  aria-valuenow={filters.maxPrice}
                  aria-valuemin={filters.minPrice}
                  aria-valuemax={effectiveMax}
                >
                  <div className="h-2 w-2 rounded-full bg-white/90 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Min and Max Numeric Input Boxes (as in screenshot) */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <div>
                <span className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                  Min (৳)
                </span>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleMinPriceChange(Number(e.target.value))}
                  min={effectiveMin}
                  max={filters.maxPrice}
                  className="w-full h-9 rounded-lg border border-white/15 bg-white/5 px-2.5 text-center text-xs font-mono font-bold text-white focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 transition"
                />
              </div>
              <div>
                <span className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                  Max (৳)
                </span>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleMaxPriceChange(Number(e.target.value))}
                  min={filters.minPrice}
                  max={effectiveMax}
                  className="w-full h-9 rounded-lg border border-white/15 bg-white/5 px-2.5 text-center text-xs font-mono font-bold text-white focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 transition"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── 2. AVAILABILITY (Collapsible Accordion with Chevrons) ── */}
        {settings.showAvailability && (
          <div className="border-b border-white/10 pb-6">
            <button
              type="button"
              onClick={() => setAvailabilityOpen(!availabilityOpen)}
              className="flex w-full items-center justify-between py-1 text-sm font-bold text-white tracking-wide"
            >
              <span>Availability</span>
              {availabilityOpen ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {availabilityOpen && (
              <div className="mt-3.5 space-y-2.5">
                {[
                  { id: 'in_stock', label: 'In Stock', count: stockCounts.inStock },
                  { id: 'pre_order', label: 'Pre Order', count: stockCounts.preOrder },
                  { id: 'out_of_stock', label: 'Up Coming / Out of Stock', count: stockCounts.outOfStock },
                ].map(({ id, label, count }) => {
                  const isChecked = filters.availability.includes(
                    id as AvailabilityOption
                  );
                  return (
                    <label
                      key={id}
                      className="flex items-center justify-between cursor-pointer group select-none py-0.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          onClick={(e) => {
                            e.preventDefault();
                            toggleAvailability(id as AvailabilityOption);
                          }}
                          className={`h-4 w-4 rounded border transition flex items-center justify-center ${
                            isChecked
                              ? 'bg-white border-white text-black'
                              : 'border-white/20 bg-white/5 group-hover:border-white/40'
                          }`}
                        >
                          {isChecked && <Check className="h-3 w-3 stroke-[3] text-black" />}
                        </div>
                        <span className="text-xs text-zinc-300 group-hover:text-white transition">
                          {label}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-500">
                        ({count})
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── 3. BRAND (Collapsible Accordion + Search) ── */}
        {settings.showBrands && availableBrands.length > 0 && (
          <div className="border-b border-white/10 pb-6">
            <button
              type="button"
              onClick={() => setBrandOpen(!brandOpen)}
              className="flex w-full items-center justify-between py-1 text-sm font-bold text-white tracking-wide"
            >
              <span>{brandLabel}</span>
              {brandOpen ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {brandOpen && (
              <div className="mt-3 space-y-2.5">
                {/* Search Brands (if more than 5 brands in DB) */}
                {settings.enableBrandSearch && availableBrands.length > 5 && (
                  <div className="relative mb-2">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/40" />
                    <input
                      type="text"
                      placeholder="Search brands..."
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                      className="w-full h-7 rounded-lg border border-white/10 bg-white/5 pl-7 pr-2 text-[11px] text-white placeholder:text-white/40 focus:outline-none focus:border-white/30"
                    />
                  </div>
                )}

                {/* Brands Scrollable List */}
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {visibleBrands.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic py-1">No brands match</p>
                  ) : (
                    visibleBrands.map(({ name, count }) => {
                      const isChecked = filters.brands.includes(name);
                      return (
                        <label
                          key={name}
                          className="flex items-center justify-between cursor-pointer group select-none py-0.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              onClick={(e) => {
                                e.preventDefault();
                                toggleBrand(name);
                              }}
                              className={`h-4 w-4 rounded border transition flex items-center justify-center ${
                                isChecked
                                  ? 'bg-white border-white text-black'
                                  : 'border-white/20 bg-white/5 group-hover:border-white/40'
                              }`}
                            >
                              {isChecked && <Check className="h-3 w-3 stroke-[3] text-black" />}
                            </div>
                            <span className="text-xs text-zinc-300 group-hover:text-white transition">
                              {name}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-zinc-500">
                            ({count})
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── 4. CATEGORIES (Collapsible Accordion) ── */}
        {settings.showCategories && availableCategories.length > 0 && (
          <div className="pb-2">
            <button
              type="button"
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="flex w-full items-center justify-between py-1 text-sm font-bold text-white tracking-wide"
            >
              <span>{categoryLabel}</span>
              {categoryOpen ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {categoryOpen && (
              <div className="mt-3.5 space-y-2.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                {availableCategories.map(({ name, count }) => {
                  const isChecked = filters.categories.includes(name);
                  return (
                    <label
                      key={name}
                      className="flex items-center justify-between cursor-pointer group select-none py-0.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          onClick={(e) => {
                            e.preventDefault();
                            toggleCategory(name);
                          }}
                          className={`h-4 w-4 rounded border transition flex items-center justify-center ${
                            isChecked
                              ? 'bg-white border-white text-black'
                              : 'border-white/20 bg-white/5 group-hover:border-white/40'
                          }`}
                        >
                          {isChecked && <Check className="h-3 w-3 stroke-[3] text-black" />}
                        </div>
                        <span className="text-xs text-zinc-300 group-hover:text-white transition">
                          {name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-500">
                        ({count})
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Drawer Bottom Apply button */}
      {isMobileDrawer && (
        <div className="pt-4 mt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            className="w-full rounded-xl bg-white py-3 text-xs font-bold uppercase tracking-wider text-black shadow-lg active:scale-95 transition"
          >
            Apply Filters
          </button>
        </div>
      )}
    </aside>
  );
}

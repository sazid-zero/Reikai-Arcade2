'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  Eye,
  Database,
  ExternalLink,
  DollarSign,
  Tag,
  Layers,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import type { FilterSettings } from '@/lib/filter-settings';
import { DEFAULT_FILTER_SETTINGS } from '@/lib/filter-settings';

export function FilterSettingsAdminClient() {
  const [settings, setSettings] = useState<FilterSettings>(DEFAULT_FILTER_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live database stats fetched for the admin
  const [dbStats, setDbStats] = useState<{
    totalProducts: number;
    brandsCount: number;
    categoriesCount: number;
    minPrice: number;
    maxPrice: number;
    brandsSample: string[];
  }>({
    totalProducts: 0,
    brandsCount: 0,
    categoriesCount: 0,
    minPrice: 0,
    maxPrice: 0,
    brandsSample: [],
  });

  useEffect(() => {
    // Load filter settings
    fetch('/api/filter-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FilterSettings | null) => {
        if (data) setSettings(data);
      })
      .catch((err) => console.warn('Could not load filter settings:', err))
      .finally(() => setLoading(false));

    // Load active catalog to display live database stats
    fetch('/api/catalog?type=accessory')
      .then((res) => (res.ok ? res.json() : []))
      .then((items: any[]) => {
        if (Array.isArray(items)) {
          const brands = new Set<string>();
          const cats = new Set<string>();
          let min = Infinity;
          let max = 0;

          items.forEach((item) => {
            if (item.brand) brands.add(item.brand);
            if (item.category) cats.add(item.category);
            if (item.price != null) {
              const taka = item.price / 100;
              if (taka < min) min = taka;
              if (taka > max) max = taka;
            }
          });

          setDbStats({
            totalProducts: items.length,
            brandsCount: brands.size,
            categoriesCount: cats.size,
            minPrice: Number.isFinite(min) ? Math.floor(min) : 0,
            maxPrice: max > 0 ? Math.ceil(max) : 0,
            brandsSample: Array.from(brands).slice(0, 8),
          });
        }
      })
      .catch((err) => console.warn('Could not load catalog stats:', err));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    try {
      const res = await fetch('/api/filter-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save filter settings');
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Reset filter settings to standard defaults?')) {
      setSettings(DEFAULT_FILTER_SETTINGS);
    }
  };

  if (loading) {
    return (
      <main className="site-shell min-h-screen px-5 py-8 md:px-10 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-400 font-mono text-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          Loading filter configurations...
        </div>
      </main>
    );
  }

  return (
    <main className="site-shell min-h-screen px-4 py-6 md:px-10 md:py-8">
      <div className="mx-auto max-w-5xl">
        {/* Navigation & Header */}
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition"
              title="Back to Admin Dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">Storefront System</p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Catalog Filters <span className="text-orange-400 font-bold">Manager</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>

            <Link
              href="/accessories"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
            >
              <Eye className="h-3.5 w-3.5" />
              View Storefront
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>

            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-black shadow-lg hover:bg-zinc-200 transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Alerts */}
        {savedSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Filter settings saved successfully! Storefront sidebar updated.</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Real Database Auto-Detection Card */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60 mb-2">
            <Database className="h-4 w-4 text-emerald-400" />
            Live Database Facet Engine (Auto Mode)
          </div>
          <p className="text-xs text-zinc-400 max-w-2xl mb-4">
            ReiKai Arcade operates on a real e-commerce faceted search engine. Available brands, categories, price range limits, and stock quantities are automatically derived in real-time from active products in your database.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Live Products</span>
              <p className="text-lg font-bold text-white mt-0.5">{dbStats.totalProducts}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Distinct Brands</span>
              <p className="text-lg font-bold text-white mt-0.5">{dbStats.brandsCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">Distinct Categories</span>
              <p className="text-lg font-bold text-white mt-0.5">{dbStats.categoriesCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-3.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase">DB Price Range</span>
              <p className="text-lg font-bold text-white mt-0.5 font-mono">
                ৳{dbStats.minPrice} - ৳{dbStats.maxPrice.toLocaleString()}
              </p>
            </div>
          </div>

          {dbStats.brandsSample.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-white/5">
              <span className="text-[11px] font-mono text-zinc-400 mr-1">Active Brands:</span>
              {dbStats.brandsSample.map((b) => (
                <span key={b} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-zinc-300">
                  {b}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Sidebar Sections Visibility Toggles */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:p-6 space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60">
            <SlidersHorizontal className="h-4 w-4 text-orange-400" />
            Filter Sections Visibility
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Price Range Section */}
            <div className="flex items-start justify-between rounded-xl border border-white/10 bg-white/[0.01] p-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-orange-400" />
                  Price Range Slider
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Shows interactive dual-thumb range slider with Min and Max numeric inputs.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showPriceRange}
                onChange={(e) => setSettings({ ...settings, showPriceRange: e.target.checked })}
                className="h-5 w-5 rounded accent-orange-500 cursor-pointer shrink-0 mt-0.5"
              />
            </div>

            {/* Availability Section */}
            <div className="flex items-start justify-between rounded-xl border border-white/10 bg-white/[0.01] p-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Tag className="h-4 w-4 text-emerald-400" />
                  Stock Availability Filter
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Filters by In Stock, Pre-Order, and Out of Stock with real item counts.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showAvailability}
                onChange={(e) => setSettings({ ...settings, showAvailability: e.target.checked })}
                className="h-5 w-5 rounded accent-orange-500 cursor-pointer shrink-0 mt-0.5"
              />
            </div>

            {/* Brands Section */}
            <div className="flex items-start justify-between rounded-xl border border-white/10 bg-white/[0.01] p-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Layers className="h-4 w-4 text-sky-400" />
                  Brand Checkbox Filter
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Lists all brand names dynamically extracted from active database items.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showBrands}
                onChange={(e) => setSettings({ ...settings, showBrands: e.target.checked })}
                className="h-5 w-5 rounded accent-orange-500 cursor-pointer shrink-0 mt-0.5"
              />
            </div>

            {/* Category Section */}
            <div className="flex items-start justify-between rounded-xl border border-white/10 bg-white/[0.01] p-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-fuchsia-400" />
                  Category Checkbox Filter
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Lists product categories with item counts for targeted browsing.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showCategories}
                onChange={(e) => setSettings({ ...settings, showCategories: e.target.checked })}
                className="h-5 w-5 rounded accent-orange-500 cursor-pointer shrink-0 mt-0.5"
              />
            </div>
          </div>

          {/* Advanced Configurations */}
          <div className="border-t border-white/10 pt-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-white/60">
              Advanced Adjustments
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Max Price Ceiling (Optional Override)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={settings.maxPriceLimit || ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setSettings({ ...settings, maxPriceLimit: val });
                    }}
                    placeholder={`Auto from DB (৳${dbStats.maxPrice.toLocaleString()})`}
                    className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 font-mono"
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Leave empty to automatically use the highest price from the database.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Brand Search Input
                </label>
                <label className="flex items-center gap-2 cursor-pointer h-10">
                  <input
                    type="checkbox"
                    checked={settings.enableBrandSearch}
                    onChange={(e) => setSettings({ ...settings, enableBrandSearch: e.target.checked })}
                    className="h-5 w-5 rounded accent-orange-500 cursor-pointer"
                  />
                  <span className="text-xs text-zinc-300">
                    Enable quick search box inside Brand list when items exceed 5
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

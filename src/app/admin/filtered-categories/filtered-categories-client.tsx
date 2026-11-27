'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sliders,
  Sparkles,
  ExternalLink,
  Layers,
  ArrowRight,
  Package,
  RotateCcw,
} from 'lucide-react';
import type { FilteredCategoryCard, FilteredCategoriesConfig } from '@/lib/filtered-categories';
import { DEFAULT_FILTERED_CATEGORIES } from '@/lib/filtered-categories';

export function FilteredCategoriesAdminClient() {
  const [cards, setCards] = useState<FilteredCategoryCard[]>([]);
  const [sectionTitle, setSectionTitle] = useState('Curated Collections');
  const [sectionSubtitle, setSectionSubtitle] = useState('Shop curated gear by budget & category');
  const [badgeText, setBadgeText] = useState('FEATURED');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  // File upload state for image replacements
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<{ cardIdx: number; imgIdx: number } | null>(null);
  const [uploading, setUploading] = useState(false);

  // Quick preset transparent PNG items available in the project
  const presetImages = [
    '/filters/wired-earphone.png',
    '/filters/wired-earphone2.png',
    '/filters/neckband.png',
    '/filters/tws.png',
    '/filters/smartwatch.png',
    '/filters/headphone.png',
    '/filters/headphone2.png',
    '/filters/headphone3.png',
    '/filters/controller.png',
    '/filters/vr.png',
  ];

  // Load existing config
  useEffect(() => {
    fetch('/api/filtered-categories?all=true')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FilteredCategoriesConfig | null) => {
        if (data && Array.isArray(data.cards)) {
          setCards(data.cards);
          if (data.sectionTitle) setSectionTitle(data.sectionTitle);
          if (data.sectionSubtitle !== undefined) setSectionSubtitle(data.sectionSubtitle);
          if (data.badgeText) setBadgeText(data.badgeText);
        } else {
          setCards(DEFAULT_FILTERED_CATEGORIES.cards);
        }
      })
      .catch((err) => {
        console.warn('Could not load filtered categories:', err);
        setCards(DEFAULT_FILTERED_CATEGORIES.cards);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    try {
      const payload: FilteredCategoriesConfig = {
        sectionTitle,
        sectionSubtitle,
        badgeText,
        cards: cards.map((c, idx) => ({ ...c, order: idx })),
      };

      const res = await fetch('/api/filtered-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save filtered categories');
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving filtered categories');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCard = () => {
    const newCard: FilteredCategoryCard = {
      id: `cat-${Date.now()}`,
      title: 'New Curated Category',
      subtitle: 'Category highlights & items',
      itemCount: '10 items',
      linkUrl: '/accessories',
      previewImages: [
        '/filters/headphone.png',
        '/filters/controller.png',
        '/filters/tws.png',
      ],
      active: true,
      order: cards.length,
    };
    setCards([...cards, newCard]);
    setActiveCardIdx(cards.length);
  };

  const handleDeleteCard = (index: number) => {
    if (cards.length <= 1) {
      alert('You must have at least one category card.');
      return;
    }
    const updated = cards.filter((_, i) => i !== index);
    setCards(updated);
    if (activeCardIdx >= updated.length) {
      setActiveCardIdx(Math.max(0, updated.length - 1));
    }
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= cards.length) return;

    const copy = [...cards];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    setCards(copy);
    setActiveCardIdx(targetIndex);
  };

  const handleCardChange = (index: number, field: keyof FilteredCategoryCard, value: any) => {
    setCards((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleImageChange = (cardIdx: number, imgIdx: number, value: string) => {
    setCards((prev) => {
      const copy = [...prev];
      const previewImages = [...(copy[cardIdx].previewImages || ['', '', ''])];
      previewImages[imgIdx] = value;
      copy[cardIdx] = { ...copy[cardIdx], previewImages };
      return copy;
    });
  };

  const triggerFileUpload = (cardIdx: number, imgIdx: number) => {
    setUploadTarget({ cardIdx, imgIdx });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const onFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTarget) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to upload image');
      }

      const data = await res.json();
      if (data.url) {
        handleImageChange(uploadTarget.cardIdx, uploadTarget.imgIdx, data.url);
      }
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      setUploadTarget(null);
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Reset to default screenshot categories (Under 500৳, Under 1,000৳, Under 3,000৳, Premium picks)?')) {
      setCards(DEFAULT_FILTERED_CATEGORIES.cards);
      setSectionTitle(DEFAULT_FILTERED_CATEGORIES.sectionTitle || 'Curated Collections');
      setSectionSubtitle(DEFAULT_FILTERED_CATEGORIES.sectionSubtitle || 'Shop curated gear by budget & category');
      setBadgeText(DEFAULT_FILTERED_CATEGORIES.badgeText || 'FEATURED');
      setActiveCardIdx(0);
    }
  };

  if (loading) {
    return (
      <main className="site-shell min-h-screen px-5 py-8 md:px-10 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-400 font-mono text-sm">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          Loading curated categories...
        </div>
      </main>
    );
  }

  const currentCard = cards[activeCardIdx];

  return (
    <main className="site-shell min-h-screen px-4 py-6 md:px-10 md:py-8">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileSelected}
        accept="image/*"
        className="hidden"
      />

      <div className="mx-auto max-w-7xl">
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
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">Storefront Customization</p>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Filtered Categories <span className="text-primary font-bold">Manager</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
              title="Reset to default screenshot categories"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>

            <Link
              href="/#categories"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
            >
              <Eye className="h-3.5 w-3.5" />
              View on Storefront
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
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Alerts */}
        {savedSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Curated categories successfully saved! The storefront has been updated.</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Global Section Settings */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 mb-4 text-xs font-mono uppercase tracking-wider text-white/60">
            <Sliders className="h-4 w-4 text-primary" />
            Section Header Settings
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Section Title</label>
              <input
                type="text"
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
                placeholder="e.g. Curated Collections"
                className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Section Subtitle</label>
              <input
                type="text"
                value={sectionSubtitle}
                onChange={(e) => setSectionSubtitle(e.target.value)}
                placeholder="e.g. Shop curated gear by budget & category"
                className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Badge Label</label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="e.g. FEATURED"
                className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>
        </section>

        {/* LIVE STOREFRONT PREVIEW (Interactive) */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-5 md:p-6 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60">
              <Eye className="h-4 w-4 text-primary" />
              Live Storefront Preview
            </div>
            <span className="text-xs text-zinc-400 font-mono">
              {cards.filter((c) => c.active).length} of {cards.length} cards active
            </span>
          </div>

          <div className="mb-4">
            <div className="flex items-center gap-2 text-xs font-mono tracking-[0.2em] uppercase text-zinc-400">
              <span className="w-3.5 h-[2px] bg-rose-500 rounded-full inline-block" />
              <span>{badgeText || 'FEATURED'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
              {sectionTitle || 'Curated Collections'}
            </h2>
            {sectionSubtitle && <p className="text-xs text-zinc-400 mt-0.5">{sectionSubtitle}</p>}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {cards.map((card, idx) => (
              <div
                key={card.id}
                onClick={() => setActiveCardIdx(idx)}
                className={`relative flex flex-col justify-between rounded-2xl md:rounded-3xl border p-4 sm:p-5 backdrop-blur-xl transition-all cursor-pointer ${
                  activeCardIdx === idx
                    ? 'border-primary bg-primary/[0.08] shadow-lg ring-1 ring-primary/40'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
                } ${!card.active ? 'opacity-40 grayscale' : ''}`}
              >
                {!card.active && (
                  <span className="absolute top-2 right-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-mono text-zinc-400">
                    Draft
                  </span>
                )}

                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                    {card.title || 'Untitled'}
                  </h3>
                  <p className="text-xs text-zinc-400 font-normal mt-0.5 line-clamp-1">
                    {card.subtitle || 'No subtitle'}
                  </p>
                </div>

                {/* 3 Circular Thumbnails */}
                <div className="flex items-center gap-2 my-3.5">
                  {(card.previewImages || []).slice(0, 3).map((img, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md flex items-center justify-center p-1.5 overflow-hidden shadow-sm"
                    >
                      {img ? (
                        <img src={img} alt="" className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
                      ) : (
                        <Package className="w-4 h-4 text-white/30" />
                      )}
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, 3 - (card.previewImages?.length || 0)) }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center"
                    >
                      <Package className="w-4 h-4 text-white/20" />
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs text-zinc-400 mt-auto">
                  <span>{card.itemCount || '0 items'}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EDITOR TABS & FORM */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Card list on left */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white/70">Category Cards</h2>
              <button
                type="button"
                onClick={handleAddCard}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Card
              </button>
            </div>

            <div className="space-y-2">
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  onClick={() => setActiveCardIdx(idx)}
                  className={`flex items-center justify-between rounded-xl border p-3 transition cursor-pointer ${
                    activeCardIdx === idx
                      ? 'border-primary bg-primary/10 text-white'
                      : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/20 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-zinc-500 shrink-0">#{idx + 1}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{card.title || 'Untitled Card'}</p>
                      <p className="text-xs text-zinc-400 truncate">{card.subtitle || card.itemCount}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMove(idx, 'up');
                      }}
                      disabled={idx === 0}
                      className="p-1 text-zinc-400 hover:text-white disabled:opacity-20"
                      title="Move Up"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMove(idx, 'down');
                      }}
                      disabled={idx === cards.length - 1}
                      className="p-1 text-zinc-400 hover:text-white disabled:opacity-20"
                      title="Move Down"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCard(idx);
                      }}
                      className="p-1 text-rose-400 hover:text-rose-300"
                      title="Delete Card"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card Editor on right */}
          <div className="lg:col-span-8">
            {currentCard ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Edit Card #{activeCardIdx + 1}: <span className="text-primary">{currentCard.title}</span>
                    </h2>
                    <p className="text-xs text-zinc-400">Configure text, counts, links, and the 3 circular preview images.</p>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-xs text-zinc-300">Active</span>
                    <input
                      type="checkbox"
                      checked={currentCard.active}
                      onChange={(e) => handleCardChange(activeCardIdx, 'active', e.target.checked)}
                      className="h-4 w-4 rounded accent-primary"
                    />
                  </label>
                </div>

                {/* Form fields */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Card Title (Bold header)
                    </label>
                    <input
                      type="text"
                      value={currentCard.title}
                      onChange={(e) => handleCardChange(activeCardIdx, 'title', e.target.value)}
                      placeholder="e.g. Under 500৳ or Premium picks"
                      className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Subtitle (Descriptive categories)
                    </label>
                    <input
                      type="text"
                      value={currentCard.subtitle}
                      onChange={(e) => handleCardChange(activeCardIdx, 'subtitle', e.target.value)}
                      placeholder="e.g. Sleeves, cables, tips"
                      className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Item Count Text (Shown at bottom with arrow)
                    </label>
                    <input
                      type="text"
                      value={currentCard.itemCount}
                      onChange={(e) => handleCardChange(activeCardIdx, 'itemCount', e.target.value)}
                      placeholder="e.g. 18 items"
                      className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white font-mono focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Target Link URL (Filter destination)
                    </label>
                    <input
                      type="text"
                      value={currentCard.linkUrl}
                      onChange={(e) => handleCardChange(activeCardIdx, 'linkUrl', e.target.value)}
                      placeholder="e.g. /accessories?maxPrice=500"
                      className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white font-mono focus:outline-none focus:border-white/30"
                    />
                    <div className="mt-1 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCardChange(activeCardIdx, 'linkUrl', '/accessories?maxPrice=500')}
                        className="text-[10px] text-zinc-400 hover:text-white underline"
                      >
                        ≤ 500৳
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCardChange(activeCardIdx, 'linkUrl', '/accessories?maxPrice=1000')}
                        className="text-[10px] text-zinc-400 hover:text-white underline"
                      >
                        ≤ 1,000৳
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCardChange(activeCardIdx, 'linkUrl', '/accessories?maxPrice=3000')}
                        className="text-[10px] text-zinc-400 hover:text-white underline"
                      >
                        ≤ 3,000৳
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCardChange(activeCardIdx, 'linkUrl', '/accessories?minPrice=3000')}
                        className="text-[10px] text-zinc-400 hover:text-white underline"
                      >
                        ≥ 3,000৳
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3 PREVIEW IMAGES EDITOR */}
                <div className="border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-white/80">
                      3 Preview Thumbnails (Circular Badges)
                    </label>
                    <span className="text-[11px] text-zinc-400">Upload or enter image path</span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {[0, 1, 2].map((imgIdx) => {
                      const imgUrl = currentCard.previewImages?.[imgIdx] || '';
                      return (
                        <div
                          key={imgIdx}
                          className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono text-zinc-400">Badge #{imgIdx + 1}</span>
                            <button
                              type="button"
                              onClick={() => triggerFileUpload(activeCardIdx, imgIdx)}
                              disabled={uploading}
                              className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-white/20 transition"
                            >
                              <Upload className="h-3 w-3" />
                              Upload
                            </button>
                          </div>

                          {/* Image visual preview */}
                          <div className="flex items-center justify-center h-20 rounded-lg bg-black/40 border border-white/5 overflow-hidden">
                            {imgUrl ? (
                              <img
                                src={imgUrl}
                                alt={`Badge ${imgIdx + 1}`}
                                className="h-16 w-16 object-contain"
                              />
                            ) : (
                              <Package className="h-6 w-6 text-white/20" />
                            )}
                          </div>

                          <input
                            type="text"
                            value={imgUrl}
                            onChange={(e) => handleImageChange(activeCardIdx, imgIdx, e.target.value)}
                            placeholder="/accessories/..."
                            className="w-full h-8 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-white font-mono focus:outline-none focus:border-white/30"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Preset library selector */}
                  <div className="mt-4 pt-3 border-t border-white/5">
                    <p className="text-xs text-zinc-400 mb-2">Quick Pick from Available Accessories:</p>
                    <div className="flex flex-wrap gap-2">
                      {presetImages.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            // Find first empty or replace active badge
                            const images = [...(currentCard.previewImages || ['', '', ''])];
                            const emptyIdx = images.findIndex((img) => !img);
                            const targetIdx = emptyIdx !== -1 ? emptyIdx : 0;
                            handleImageChange(activeCardIdx, targetIdx, preset);
                          }}
                          className="group relative h-9 w-9 rounded-lg border border-white/10 bg-white/5 p-1 hover:border-white/30 hover:bg-white/10 transition"
                          title={`Add ${preset.split('/').pop()}`}
                        >
                          <img src={preset} alt="" className="h-full w-full object-contain" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/10 text-zinc-500">
                Select a card to edit or add a new one.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

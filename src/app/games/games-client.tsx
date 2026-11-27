'use client'

import React, { useMemo, useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useCart } from '@/components/cart-context'
import {
  Search,
  ShoppingCart,
  LayoutGrid,
  List,
  Gamepad2,
  Sparkles,
  Zap,
  ShieldCheck,
  Disc,
  ArrowRight,
  ChevronRight,
  SlidersHorizontal,
  X,
  RotateCcw,
} from 'lucide-react'
import {
  CatalogFilterSidebar,
  type FilterState,
  type AvailabilityOption,
} from '@/components/catalog-filter-sidebar'
import type { FilterSettings } from '@/lib/filter-settings'
import { DEFAULT_FILTER_SETTINGS } from '@/lib/filter-settings'

type Variant = {
  id: string | null
  title: string | null
  sku: string | null
  price: number | null
  compareAtPrice: number | null
  stockQuantity: number | null
}

type Game = {
  id: string
  slug: string
  name: string
  type: string
  shortDescription: string | null
  description: string | null
  brand: string | null
  platform: string | null
  category: string | null
  imageUrl: string | null
  galleryImages: string[]
  tags: string[]
  features: string[]
  specs: Record<string, string>
  rating: number
  reviewCount: number
  featured: boolean
  sortOrder: number
  variants: Variant[]
}

function formatTaka(paisa?: number | null) {
  if (paisa == null) return '৳0'
  return `৳${(paisa / 100).toLocaleString('en-BD')}`
}

function GameCard({ game, viewMode }: { game: Game; viewMode: 'grid' | 'list' }) {
  const { addToCart } = useCart()
  const lowestVariant = game.variants.reduce((prev, curr) => {
    if (!prev) return curr
    if (curr.price != null && (prev.price == null || curr.price < prev.price)) return curr
    return prev
  }, game.variants[0])

  const inStock = lowestVariant ? (lowestVariant.stockQuantity ?? 0) > 0 : false

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!lowestVariant?.id || !inStock) return
    addToCart(
      { id: lowestVariant.id, name: game.name, price: lowestVariant.price! / 100, image: game.imageUrl, type: 'game' } as any,
      { edition: lowestVariant.title ?? 'Standard', price: lowestVariant.price! / 100 }
    )
  }

  if (viewMode === 'list') {
    return (
      <Link
        href={`/games/${game.slug}`}
        className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-2xl group"
      >
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-white/5 border border-white/10 group-hover:border-white/15 transition">
          {game.imageUrl ? (
            <Image src={game.imageUrl} alt={game.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="96px" />
          ) : (
            <span className="flex h-full items-center justify-center text-3xl">🎮</span>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-white/50 uppercase tracking-wider">{game.platform || 'Game'}</span>
              {game.featured && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-white border border-white/20">
                  FEATURED
                </span>
              )}
            </div>
            <p className="font-bold text-white text-base truncate group-hover:text-white transition mt-1">{game.name}</p>
            <p className="text-xs text-white/50 line-clamp-2 mt-0.5">{game.shortDescription || game.category}</p>
          </div>
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
            <div className="flex items-baseline gap-2">
              {lowestVariant ? (
                <>
                  <span className="font-mono font-bold text-base text-white">{formatTaka(lowestVariant.price)}</span>
                  {lowestVariant.compareAtPrice && (
                    <span className="text-xs text-white/40 line-through font-mono">{formatTaka(lowestVariant.compareAtPrice)}</span>
                  )}
                </>
              ) : (
                <span className="text-white/40 text-sm">No price</span>
              )}
            </div>
            {inStock ? (
              <button
                onClick={handleAdd}
                className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition shadow-md"
              >
                Add to Cart
              </button>
            ) : (
              <span className="text-xs font-semibold text-rose-400">Out of Stock</span>
            )}
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={`/games/${game.slug}`}
      className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-2xl"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-white/5">
        {game.imageUrl ? (
          <Image
            src={game.imageUrl}
            alt={game.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-3xl sm:text-5xl">🎮</div>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-xs">
            <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-rose-300">
              OUT OF STOCK
            </span>
          </div>
        )}
        {game.featured && (
          <div className="absolute top-2 left-2 rounded-full bg-white/10 border border-white/20 px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-white backdrop-blur-md shadow-md">
            FEATURED
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 sm:gap-2 p-2.5 sm:p-4 flex-1 justify-between">
        <div>
          <div className="hidden sm:flex flex-wrap gap-1">
            {game.tags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-white/50 uppercase tracking-wider font-mono">
                {t}
              </span>
            ))}
          </div>
          <h3 className="font-bold text-white text-xs sm:text-sm line-clamp-1 sm:line-clamp-2 group-hover:text-white transition mt-0.5">{game.name}</h3>
          {game.platform && <p className="text-[10px] sm:text-xs text-white/40 truncate">{game.platform}</p>}
        </div>
        <div className="mt-2 flex items-center justify-between pt-1.5 border-t border-white/5">
          {lowestVariant ? (
            <div className="min-w-0">
              <span className="font-mono font-bold text-xs sm:text-sm text-white">
                {formatTaka(lowestVariant.price)}
              </span>
              {lowestVariant.compareAtPrice && (
                <span className="ml-1.5 text-[10px] sm:text-xs text-white/40 line-through">
                  {formatTaka(lowestVariant.compareAtPrice)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-white/40 text-xs">No price</span>
          )}
          {inStock && (
            <button
              onClick={handleAdd}
              className="rounded-xl border border-white/20 bg-white/10 p-1.5 sm:p-2 text-white hover:bg-white hover:text-black transition shadow-md shrink-0 ml-1 cursor-pointer"
              aria-label="Add game to bag"
            >
              <ShoppingCart size={14} />
            </button>
          )}
        </div>
      </div>
    </Link>
  )
}

export default function GamesPageClient({ games }: { games: Game[] }) {
  const searchParams = useSearchParams()

  // Filter settings from API
  const [filterSettings, setFilterSettings] = useState<FilterSettings>(DEFAULT_FILTER_SETTINGS)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

  // Local state
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Calculate real database bounds & aggregates
  const { catalogMinPrice, catalogMaxPrice } = useMemo(() => {
    let min = Infinity
    let max = 0
    games.forEach((game) => {
      game.variants.forEach((v) => {
        if (v.price != null) {
          const taka = v.price / 100
          if (taka < min) min = taka
          if (taka > max) max = taka
        }
      })
    })
    return {
      catalogMinPrice: Number.isFinite(min) ? Math.floor(min) : 0,
      catalogMaxPrice: max > 0 ? Math.ceil(max) : 100000,
    }
  }, [games])

  // Extract platforms as brands facet
  const availablePlatforms = useMemo(() => {
    const counts = new Map<string, number>()
    games.forEach((g) => {
      if (g.platform) {
        g.platform.split(',').map((p) => p.trim()).filter(Boolean).forEach((p) => {
          counts.set(p, (counts.get(p) || 0) + 1)
        })
      }
    })
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [games])

  // Extract categories (genres)
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>()
    games.forEach((g) => {
      if (g.category) {
        counts.set(g.category, (counts.get(g.category) || 0) + 1)
      }
    })
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [games])

  // Real stock counts
  const stockCounts = useMemo(() => {
    let inStock = 0
    let preOrder = 0
    let outOfStock = 0
    games.forEach((g) => {
      const firstVar = g.variants[0]
      const qty = firstVar?.stockQuantity ?? 0
      if (qty > 0) inStock++
      else outOfStock++
    })
    return { inStock, preOrder, outOfStock }
  }, [games])

  // Primary filter state
  const [filters, setFilters] = useState<FilterState>({
    minPrice: catalogMinPrice,
    maxPrice: catalogMaxPrice,
    availability: [],
    brands: [],
    categories: [],
  })

  // Load admin filter settings
  useEffect(() => {
    fetch('/api/filter-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FilterSettings | null) => {
        if (data) setFilterSettings(data)
      })
      .catch((err) => console.warn('Could not load filter settings:', err))
  }, [])

  // Sync with searchParams on load
  useEffect(() => {
    const maxParam = searchParams.get('maxPrice')
    const minParam = searchParams.get('minPrice')
    const platformParam = searchParams.get('platform') || searchParams.get('platforms') || searchParams.get('brand') || searchParams.get('brands')
    const catParam = searchParams.get('category') || searchParams.get('categories')
    const availParam = searchParams.get('availability')
    const qParam = searchParams.get('q')

    setFilters((prev) => ({
      ...prev,
      minPrice: minParam && !isNaN(Number(minParam)) ? Number(minParam) : catalogMinPrice,
      maxPrice: maxParam && !isNaN(Number(maxParam)) ? Number(maxParam) : catalogMaxPrice,
      brands: platformParam && platformParam !== 'all' ? platformParam.split(',').map((p) => p.trim()).filter(Boolean) : [],
      categories: catParam && catParam !== 'all' ? catParam.split(',').map((c) => c.trim()).filter(Boolean) : [],
      availability: availParam ? (availParam.split(',').filter(Boolean) as AvailabilityOption[]) : [],
    }))

    if (qParam) setSearchQuery(qParam)
  }, [searchParams, catalogMinPrice, catalogMaxPrice])

  const handleResetFilters = () => {
    setFilters({
      minPrice: catalogMinPrice,
      maxPrice: catalogMaxPrice,
      availability: [],
      brands: [],
      categories: [],
    })
    setSearchQuery('')
  }

  // Filter games based on active state
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchesName = game.name.toLowerCase().includes(q)
        const matchesDesc = game.shortDescription?.toLowerCase().includes(q)
        const matchesTag = game.tags.some((t) => t.toLowerCase().includes(q))
        if (!matchesName && !matchesDesc && !matchesTag) return false
      }

      // 2. Platform / Brand Filter
      if (filters.brands.length > 0) {
        if (!game.platform) return false
        const gamePlatforms = game.platform.toLowerCase()
        const hasMatch = filters.brands.some((selected) => gamePlatforms.includes(selected.toLowerCase()))
        if (!hasMatch) return false
      }

      // 3. Category / Genre Filter
      if (filters.categories.length > 0) {
        if (!game.category || !filters.categories.includes(game.category)) return false
      }

      // 4. Price Filter
      const variantPrices = game.variants
        .filter((v) => v.price != null)
        .map((v) => v.price! / 100)
      const lowestPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : 0

      if (lowestPrice < filters.minPrice || lowestPrice > filters.maxPrice) {
        return false
      }

      // 5. Availability Filter
      if (filters.availability.length > 0) {
        const firstVariant = game.variants[0]
        const inStock = (firstVariant?.stockQuantity ?? 0) > 0
        const matchesInStock = filters.availability.includes('in_stock') && inStock
        const matchesOutOfStock = filters.availability.includes('out_of_stock') && !inStock
        if (!matchesInStock && !matchesOutOfStock) return false
      }

      return true
    }).sort((a, b) => {
      if (sortBy === 'price-low') return (a.variants[0]?.price ?? Infinity) - (b.variants[0]?.price ?? Infinity)
      if (sortBy === 'price-high') return (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0)
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.sortOrder - b.sortOrder
    })
  }, [games, searchQuery, filters, sortBy])

  // Count active filters
  const activeFiltersCount =
    (filters.minPrice > catalogMinPrice ? 1 : 0) +
    (filters.maxPrice < catalogMaxPrice ? 1 : 0) +
    filters.availability.length +
    filters.brands.length +
    filters.categories.length

  return (
    <div className="min-h-screen bg-[#000000] text-[#f4f2ff]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-16">
        {/* Compact Breadcrumb & count */}
        <div className="mb-4 flex items-center justify-between text-xs text-white/50">
          <nav className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/80 font-semibold">Games</span>
          </nav>
          <span className="font-mono text-[11px] text-zinc-400">
            Showing {filteredGames.length} of {games.length} games
          </span>
        </div>

        {/* ── 2-COLUMN LAYOUT: SIDEBAR + GAMES GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Left Sidebar Column */}
          <div className="hidden lg:block lg:col-span-3 sticky top-24">
            <CatalogFilterSidebar
              catalogMinPrice={catalogMinPrice}
              catalogMaxPrice={catalogMaxPrice}
              availableBrands={availablePlatforms}
              availableCategories={availableCategories}
              stockCounts={stockCounts}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={handleResetFilters}
              settings={filterSettings}
              brandLabel="Platform"
              categoryLabel="Genre / Category"
            />
          </div>

          {/* Right Content Column */}
          <div className="lg:col-span-9 min-w-0">
            {/* Top Toolbar (Search, Mobile Filter button, Sort, Views) */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white/[0.02] border border-white/10 rounded-2xl p-3 backdrop-blur-md">
              {/* Left: Mobile Filter Button & Search */}
              <div className="flex items-center gap-2 flex-1 max-w-md">
                {/* Mobile Filter Drawer Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white hover:bg-white/10 transition shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-white/70" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="h-4 w-4 rounded-full bg-white text-black text-[10px] font-mono flex items-center justify-center font-bold ml-0.5">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                {/* Search Box */}
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
                  <input
                    type="text"
                    placeholder="Search games..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-xs sm:text-sm placeholder:text-white/40 focus:outline-none focus:border-white/40 focus:ring-0 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-white/40 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Sort and View mode */}
              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-xl border border-white/10 bg-zinc-950 px-3 text-xs text-white focus:outline-none focus:border-white/40 cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="name">Name A-Z</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>

                <div className="flex gap-1 rounded-xl border border-white/10 p-0.5 bg-white/[0.03] h-9 items-center">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`rounded-lg p-1.5 transition ${viewMode === 'grid' ? 'bg-white text-black' : 'text-white/40 hover:text-white'}`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`rounded-lg p-1.5 transition ${viewMode === 'list' ? 'bg-white text-black' : 'text-white/40 hover:text-white'}`}
                    aria-label="List view"
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips Row */}
            {activeFiltersCount > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-xs text-zinc-400 font-mono">Active:</span>

                {/* Price Chip */}
                {(filters.minPrice > catalogMinPrice || filters.maxPrice < catalogMaxPrice) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-300">
                    ৳{filters.minPrice.toLocaleString()} - ৳{filters.maxPrice.toLocaleString()}
                    <button
                      onClick={() => setFilters({ ...filters, minPrice: catalogMinPrice, maxPrice: catalogMaxPrice })}
                      className="hover:text-white transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}

                {/* Availability Chips */}
                {filters.availability.map((opt) => (
                  <span key={opt} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    {opt === 'in_stock' ? 'In Stock' : opt === 'pre_order' ? 'Pre Order' : 'Out of Stock'}
                    <button
                      onClick={() => setFilters({ ...filters, availability: filters.availability.filter((a) => a !== opt) })}
                      className="hover:text-rose-400 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {/* Platform / Brand Chips */}
                {filters.brands.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    Platform: {b}
                    <button
                      onClick={() => setFilters({ ...filters, brands: filters.brands.filter((brand) => brand !== b) })}
                      className="hover:text-rose-400 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {/* Category Chips */}
                {filters.categories.map((c) => (
                  <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    Genre: {c}
                    <button
                      onClick={() => setFilters({ ...filters, categories: filters.categories.filter((cat) => cat !== c) })}
                      className="hover:text-rose-400 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-zinc-400 hover:text-white underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Results Grid */}
            {filteredGames.length === 0 ? (
              <div className="py-20 text-center rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-8">
                <p className="text-4xl mb-3">🎮</p>
                <h4 className="text-lg font-bold text-white mb-1">No matching games found</h4>
                <p className="text-white/60 text-xs sm:text-sm max-w-md mx-auto">
                  Try adjusting your price range, clearing platform filters, or resetting all filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200 transition shadow-lg cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4' : 'flex flex-col gap-3'}>
                {filteredGames.map((game) => (
                  <GameCard key={game.id} game={game} viewMode={viewMode} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── MOBILE SLIDE-OVER DRAWER (Matching Screenshot with 'X' Close Button) ── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Slide-over Drawer on the Left */}
          <div className="relative z-50 w-full max-w-xs sm:max-w-sm h-full shadow-2xl animate-in slide-in-from-left duration-300">
            <CatalogFilterSidebar
              catalogMinPrice={catalogMinPrice}
              catalogMaxPrice={catalogMaxPrice}
              availableBrands={availablePlatforms}
              availableCategories={availableCategories}
              stockCounts={stockCounts}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={handleResetFilters}
              settings={filterSettings}
              brandLabel="Platform"
              categoryLabel="Genre / Category"
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setMobileDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  )
}

import { NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getAdminSession } from '@lib/admin-auth';
import {
  type FilteredCategoryCard,
  type FilteredCategoriesConfig,
  DEFAULT_FILTERED_CATEGORIES,
} from '@/lib/filtered-categories';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'filtered-categories.json');

async function getStoredFilteredCategories(): Promise<FilteredCategoriesConfig> {
  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_FILTERED_CATEGORIES, ...parsed };
  } catch {
    return DEFAULT_FILTERED_CATEGORIES;
  }
}

/**
 * Parse minPrice / maxPrice (Taka) from a linkUrl like "/accessories?maxPrice=1000&minPrice=200".
 * Returns values in PAISA (multiply by 100) for DB comparison.
 */
function parsePriceRange(linkUrl: string): { minPaisa: number | null; maxPaisa: number | null } {
  try {
    const url = new URL(linkUrl, 'http://localhost');
    const min = url.searchParams.get('minPrice');
    const max = url.searchParams.get('maxPrice');
    return {
      minPaisa: min !== null ? Math.round(Number(min) * 100) : null,
      maxPaisa: max !== null ? Math.round(Number(max) * 100) : null,
    };
  } catch {
    return { minPaisa: null, maxPaisa: null };
  }
}

/**
 * Count distinct active products (accessories) whose cheapest active variant price
 * falls within [minPaisa, maxPaisa]. Falls back to null on any DB error.
 */
async function getLiveItemCount(
  minPaisa: number | null,
  maxPaisa: number | null
): Promise<number | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const { db } = await import('@lib/db');
    const { products, productVariants } = await import('@lib/db/src/schema');
    const { eq, and, gte, lte, sql } = await import('drizzle-orm');

    // Build price conditions on variants
    const variantConditions = [eq(productVariants.active, true)];
    if (minPaisa !== null) variantConditions.push(gte(productVariants.price, minPaisa));
    if (maxPaisa !== null) variantConditions.push(lte(productVariants.price, maxPaisa));

    // Count distinct products of type 'accessory' that have at least one variant in range
    const result = await db
      .selectDistinct({ id: products.id })
      .from(products)
      .innerJoin(
        productVariants,
        and(
          eq(productVariants.productId, products.id),
          ...variantConditions
        )
      )
      .where(and(eq(products.status, 'active'), eq(products.type, 'accessory')));

    return result.length;
  } catch (err) {
    console.warn('[filtered-categories] DB count error:', err);
    return null;
  }
}

export async function GET(request: Request) {
  const config = await getStoredFilteredCategories();
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get('all') === 'true';

  const cards = includeAll
    ? (config.cards || []).sort((a, b) => a.order - b.order)
    : (config.cards || [])
        .filter((c) => c.active)
        .sort((a, b) => a.order - b.order);

  // Enrich each card with a live count from the DB
  const enrichedCards: FilteredCategoryCard[] = await Promise.all(
    cards.map(async (card) => {
      const { minPaisa, maxPaisa } = parsePriceRange(card.linkUrl);
      const liveItemCount = await getLiveItemCount(minPaisa, maxPaisa);
      return { ...card, liveItemCount: liveItemCount ?? undefined };
    })
  );

  return NextResponse.json({ ...config, cards: enrichedCards });
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized. Admin session required.' }, { status: 401 });
    }

    const body = await request.json();

    const updated: FilteredCategoriesConfig = {
      sectionTitle: typeof body.sectionTitle === 'string' ? body.sectionTitle : DEFAULT_FILTERED_CATEGORIES.sectionTitle,
      sectionSubtitle: typeof body.sectionSubtitle === 'string' ? body.sectionSubtitle : DEFAULT_FILTERED_CATEGORIES.sectionSubtitle,
      badgeText: typeof body.badgeText === 'string' ? body.badgeText : DEFAULT_FILTERED_CATEGORIES.badgeText,
      cards: Array.isArray(body.cards)
        ? body.cards.map((c: Partial<FilteredCategoryCard>, idx: number) => ({
            id: c.id || `cat-${Date.now()}-${idx}`,
            title: c.title || 'Curated Category',
            subtitle: c.subtitle || '',
            itemCount: c.itemCount || '0 items',
            linkUrl: c.linkUrl || '/accessories',
            previewImages: Array.isArray(c.previewImages) ? c.previewImages.slice(0, 3) : [],
            active: typeof c.active === 'boolean' ? c.active : true,
            order: typeof c.order === 'number' ? c.order : idx,
          }))
        : DEFAULT_FILTERED_CATEGORIES.cards,
      updatedAt: new Date().toISOString(),
    };

    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(updated, null, 2), 'utf8');

    return NextResponse.json({ success: true, config: updated });
  } catch (err: any) {
    console.error('Failed to update filtered categories:', err);
    return NextResponse.json({ error: err.message || 'Failed to update filtered categories' }, { status: 500 });
  }
}

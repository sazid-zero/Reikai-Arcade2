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

export async function GET(request: Request) {
  const config = await getStoredFilteredCategories();
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get('all') === 'true';

  const cards = includeAll
    ? (config.cards || []).sort((a, b) => a.order - b.order)
    : (config.cards || [])
        .filter((c) => c.active)
        .sort((a, b) => a.order - b.order);

  return NextResponse.json({ ...config, cards });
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

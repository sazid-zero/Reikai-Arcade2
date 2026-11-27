import { NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getAdminSession } from '@lib/admin-auth';
import {
  type FilterSettings,
  DEFAULT_FILTER_SETTINGS,
} from '@/lib/filter-settings';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'filter-settings.json');

async function getStoredSettings(): Promise<FilterSettings> {
  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_FILTER_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_FILTER_SETTINGS;
  }
}

export async function GET() {
  const settings = await getStoredSettings();
  return NextResponse.json(settings);
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized. Admin session required.' }, { status: 401 });
    }

    const body = await request.json();

    const updated: FilterSettings = {
      showPriceRange: typeof body.showPriceRange === 'boolean' ? body.showPriceRange : DEFAULT_FILTER_SETTINGS.showPriceRange,
      showAvailability: typeof body.showAvailability === 'boolean' ? body.showAvailability : DEFAULT_FILTER_SETTINGS.showAvailability,
      showBrands: typeof body.showBrands === 'boolean' ? body.showBrands : DEFAULT_FILTER_SETTINGS.showBrands,
      showCategories: typeof body.showCategories === 'boolean' ? body.showCategories : DEFAULT_FILTER_SETTINGS.showCategories,
      maxPriceLimit: typeof body.maxPriceLimit === 'number' && body.maxPriceLimit > 0 ? body.maxPriceLimit : null,
      enableBrandSearch: typeof body.enableBrandSearch === 'boolean' ? body.enableBrandSearch : DEFAULT_FILTER_SETTINGS.enableBrandSearch,
      defaultCollapsed: {
        availability: !!body.defaultCollapsed?.availability,
        brand: !!body.defaultCollapsed?.brand,
        category: !!body.defaultCollapsed?.category,
      },
      updatedAt: new Date().toISOString(),
    };

    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(updated, null, 2), 'utf8');

    return NextResponse.json({ success: true, settings: updated });
  } catch (err: any) {
    console.error('Failed to update filter settings:', err);
    return NextResponse.json({ error: err.message || 'Failed to update filter settings' }, { status: 500 });
  }
}

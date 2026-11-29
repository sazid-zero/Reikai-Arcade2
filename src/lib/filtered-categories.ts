export type FilteredCategoryCard = {
  id: string;
  title: string;
  subtitle: string;
  itemCount: string;
  liveItemCount?: number; // populated at runtime from DB; undefined if DB unavailable
  linkUrl: string;
  previewImages: string[];
  active: boolean;
  order: number;
};

export type FilteredCategoriesConfig = {
  sectionTitle?: string;
  sectionSubtitle?: string;
  badgeText?: string;
  cards: FilteredCategoryCard[];
  updatedAt?: string;
};

export const DEFAULT_FILTERED_CATEGORIES: FilteredCategoriesConfig = {
  sectionTitle: 'Curated Collections',
  sectionSubtitle: 'Shop curated gear by budget & category',
  badgeText: 'FEATURED',
  cards: [
    {
      id: 'cat-under-500',
      title: 'Under 500৳',
      subtitle: 'Sleeves, cables, tips',
      itemCount: '18 items',
      linkUrl: '/accessories?maxPrice=500',
      previewImages: [
        '/filters/wired-earphone.png',
        '/filters/wired-earphone2.png',
        '/filters/neckband.png',
      ],
      active: true,
      order: 0,
    },
    {
      id: 'cat-under-1000',
      title: 'Under 1,000৳',
      subtitle: 'Earbuds & essentials',
      itemCount: '40 items',
      linkUrl: '/accessories?maxPrice=1000',
      previewImages: [
        '/filters/tws.png',
        '/filters/smartwatch.png',
        '/filters/neckband.png',
      ],
      active: true,
      order: 1,
    },
    {
      id: 'cat-under-3000',
      title: 'Under 3,000৳',
      subtitle: 'IEMs & headsets',
      itemCount: '78 items',
      linkUrl: '/accessories?maxPrice=3000',
      previewImages: [
        '/filters/headphone.png',
        '/filters/headphone2.png',
        '/filters/wired-earphone2.png',
      ],
      active: true,
      order: 2,
    },
    {
      id: 'cat-premium',
      title: 'Premium picks',
      subtitle: 'Coolers & flagship gear',
      itemCount: '9 items',
      linkUrl: '/accessories?minPrice=3000',
      previewImages: [
        '/filters/headphone3.png',
        '/filters/controller.png',
        '/filters/vr.png',
      ],
      active: true,
      order: 3,
    },
  ],
};

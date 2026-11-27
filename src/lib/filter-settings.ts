export type FilterSettings = {
  showPriceRange: boolean;
  showAvailability: boolean;
  showBrands: boolean;
  showCategories: boolean;
  maxPriceLimit?: number | null;
  enableBrandSearch: boolean;
  defaultCollapsed?: {
    availability?: boolean;
    brand?: boolean;
    category?: boolean;
  };
  updatedAt?: string;
};

export const DEFAULT_FILTER_SETTINGS: FilterSettings = {
  showPriceRange: true,
  showAvailability: true,
  showBrands: true,
  showCategories: true,
  maxPriceLimit: null, // null means auto-calculated from database
  enableBrandSearch: true,
  defaultCollapsed: {
    availability: false,
    brand: false,
    category: false,
  },
};

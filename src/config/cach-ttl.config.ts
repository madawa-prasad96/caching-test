export const CacheTTL = {
  // Changes multiple times per day
  PRODUCT_STOCK: 30 * 1000,          // 30 seconds

  // Changes occasionally
  PRODUCT_DETAILS: 5 * 60 * 1000,    // 5 minutes
  PRODUCT_LIST: 2 * 60 * 1000,       // 2 minutes

  // Rarely changes
  CATEGORY_LIST: 60 * 60 * 1000,     // 1 hour
  APP_CONFIG: 24 * 60 * 60 * 1000,   // 24 hours
} as const;
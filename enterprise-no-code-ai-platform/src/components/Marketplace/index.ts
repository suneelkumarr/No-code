/**
 * Component Marketplace Index
 * 
 * Central export file for all marketplace components
 * Exports:
 * - Main dashboard
 * - Individual components
 * - Utility components
 * - Types and interfaces
 */

export { default as MarketplaceDashboard } from './MarketplaceDashboard';
export { default as ComponentCard } from './ComponentCard';
export { default as MarketplaceFilters } from './MarketplaceFilters';
export { default as CategoryGrid } from './CategoryGrid';
export { default as FeaturedHero } from './FeaturedHero';
export { default as PopularThisWeek } from './PopularThisWeek';
export { default as SearchResults } from './SearchResults';
export { default as MarketplaceHeader } from './MarketplaceHeader';

// Re-export types if needed
export type {
  Component,
  SearchFilters,
  ComponentReview,
  SellerProfile,
  PurchaseData
} from '../../../backend/src/services/marketplaceService';

// Component metadata for marketplace
export const marketplaceComponents = {
  dashboard: {
    name: 'MarketplaceDashboard',
    description: 'Main marketplace interface with featured, popular, and recent components',
    features: [
      'Component browsing and search',
      'Advanced filtering system',
      'Grid and list view modes',
      'Category navigation',
      'Featured components showcase'
    ]
  },
  filters: {
    name: 'MarketplaceFilters',
    description: 'Advanced filtering system for component search',
    features: [
      'Category and technology filters',
      'Price range slider',
      'Rating and complexity filters',
      'License type selection',
      'Active filter management'
    ]
  },
  card: {
    name: 'ComponentCard',
    description: 'Reusable component display card for grid and list views',
    features: [
      'Preview images with fallbacks',
      'Rating and download statistics',
      'Favorite and like functionality',
      'Seller information display',
      'Responsive design'
    ]
  },
  header: {
    name: 'MarketplaceHeader',
    description: 'Main navigation header with search and user actions',
    features: [
      'Responsive navigation menu',
      'Integrated search functionality',
      'User dashboard access',
      'Cart and favorites tracking',
      'Mobile-friendly design'
    ]
  }
};
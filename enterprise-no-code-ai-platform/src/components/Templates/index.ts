// Template Store System Components
export { TemplateLibrary } from './TemplateLibrary';
export { TemplatePreview } from './TemplatePreview';
export { TemplateInstallation } from './TemplateInstallation';
export { TemplateCreatorDashboard } from './TemplateCreatorDashboard';
export { TemplateRecommendations } from './TemplateRecommendations';
export { TemplateMarketplace } from './TemplateMarketplace';

// Supporting Components
export { TemplateCard } from './TemplateCard';
export { TemplateFilters } from './TemplateFilters';

// Types and Interfaces
export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  type: string;
  tags: string[];
  preview_images: string[];
  author_name: string;
  tech_stack: string[];
  is_free: boolean;
  price: number;
  currency: string;
  rating_average: number;
  rating_count: number;
  download_count: number;
  view_count: number;
  is_featured: boolean;
  demo_url?: string;
}

export interface SearchFilters {
  category?: string;
  type?: string;
  tags?: string[];
  tech_stack?: string[];
  price_range?: [number, number];
  rating_min?: number;
  is_free?: boolean;
  is_featured?: boolean;
  sort_by?: 'newest' | 'popular' | 'rating' | 'downloads' | 'name';
  limit?: number;
  offset?: number;
}
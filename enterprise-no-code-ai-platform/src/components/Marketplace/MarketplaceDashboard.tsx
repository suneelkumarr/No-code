/**
 * Component Marketplace Main Dashboard
 * 
 * This is the main marketplace interface that displays:
 * - Featured components
 * - Popular components  
 * - Recent components
 * - Search and filtering
 * - Category navigation
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Grid, List, Star, Download, Heart, Eye, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Checkbox } from '../ui/checkbox';
import { Separator } from '../ui/separator';
import { MarketplaceFilters } from './MarketplaceFilters';
import { ComponentCard } from './ComponentCard';
import { CategoryGrid } from './CategoryGrid';
import { FeaturedHero } from './FeaturedHero';
import { PopularThisWeek } from './PopularThisWeek';
import { SearchResults } from './SearchResults';
import { MarketplaceHeader } from './MarketplaceHeader';

interface Component {
  id: string;
  name: string;
  shortDescription: string;
  previewImages: string[];
  rating: number;
  totalReviews: number;
  totalDownloads: number;
  price: number;
  currency: string;
  categoryName: string;
  sellerName: string;
  tags: string[];
  isFeatured: boolean;
  isPremium: boolean;
  complexityLevel: string;
}

interface SearchFilters {
  query: string;
  categoryId: string;
  tags: string[];
  technologies: string[];
  pricingType: string;
  complexityLevel: string;
  minRating: number;
  maxPrice: number;
  licenseType: string;
  commercialUse: boolean;
  sortBy: string;
  sortOrder: string;
}

export const MarketplaceDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // State for different component collections
  const [featuredComponents, setFeaturedComponents] = useState<Component[]>([]);
  const [popularComponents, setPopularComponents] = useState<Component[]>([]);
  const [recentComponents, setRecentComponents] = useState<Component[]>([]);
  const [searchResults, setSearchResults] = useState<Component[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);

  // Filters state
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    categoryId: '',
    tags: [],
    technologies: [],
    pricingType: '',
    complexityLevel: '',
    minRating: 0,
    maxPrice: 1000,
    licenseType: '',
    commercialUse: false,
    sortBy: 'relevance',
    sortOrder: 'desc'
  });

  // Load initial data
  useEffect(() => {
    loadMarketplaceData();
  }, []);

  // Search effect
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch();
    } else {
      setSearchResults([]);
      setSearchTotal(0);
    }
  }, [searchQuery, filters]);

  const loadMarketplaceData = async () => {
    setLoading(true);
    try {
      // Mock data for demonstration
      const mockFeatured = generateMockComponents('featured');
      const mockPopular = generateMockComponents('popular');
      const mockRecent = generateMockComponents('recent');

      setFeaturedComponents(mockFeatured);
      setPopularComponents(mockPopular);
      setRecentComponents(mockRecent);
    } catch (error) {
      console.error('Error loading marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async () => {
    setSearchLoading(true);
    try {
      // Mock search results
      const results = generateMockComponents('search', searchQuery);
      setSearchResults(results);
      setSearchTotal(results.length);
    } catch (error) {
      console.error('Error performing search:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      categoryId: '',
      tags: [],
      technologies: [],
      pricingType: '',
      complexityLevel: '',
      minRating: 0,
      maxPrice: 1000,
      licenseType: '',
      commercialUse: false,
      sortBy: 'relevance',
      sortOrder: 'desc'
    });
    setSearchQuery('');
  };

  const getCurrentComponents = (): Component[] => {
    switch (activeTab) {
      case 'featured':
        return featuredComponents;
      case 'popular':
        return popularComponents;
      case 'recent':
        return recentComponents;
      case 'search':
        return searchResults;
      default:
        return featuredComponents;
    }
  };

  const renderComponentGrid = (components: Component[]) => {
    if (components.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No components found</h3>
          <p className="text-gray-500">Try adjusting your search criteria or browse our categories.</p>
        </div>
      );
    }

    return (
      <div className={`grid gap-6 ${
        viewMode === 'grid' 
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
          : 'grid-cols-1'
      }`}>
        {components.map((component) => (
          <ComponentCard
            key={component.id}
            component={component}
            viewMode={viewMode}
            onFavorite={(id) => handleFavorite(id)}
            onLike={(id) => handleLike(id)}
            onView={(id) => handleView(id)}
          />
        ))}
      </div>
    );
  };

  const handleFavorite = (componentId: string) => {
    // Handle favorite logic
    console.log('Favoriting component:', componentId);
  };

  const handleLike = (componentId: string) => {
    // Handle like logic
    console.log('Liking component:', componentId);
  };

  const handleView = (componentId: string) => {
    // Handle view logic - navigate to component details
    console.log('Viewing component:', componentId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <MarketplaceHeader />

      {/* Hero Section - Only show on featured tab */}
      {activeTab === 'featured' && (
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
          <div className="container mx-auto px-4 py-12">
            <FeaturedHero />
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search Bar */}
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search components, categories, technologies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-3 text-lg border-2 border-gray-200 focus:border-blue-500"
                />
              </div>
            </div>

            {/* View Controls */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Filters
              </Button>

              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-6">
              <MarketplaceFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
              />
            </div>
          )}
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="featured" className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              Featured
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Popular
            </TabsTrigger>
            <TabsTrigger value="recent" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Recent
            </TabsTrigger>
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Results
            </TabsTrigger>
          </TabsList>

          {/* Featured Tab */}
          <TabsContent value="featured" className="mt-8">
            <div className="space-y-8">
              {/* Popular This Week */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Popular This Week</h2>
                  <Button variant="outline">View All</Button>
                </div>
                <PopularThisWeek components={popularComponents} />
              </section>

              <Separator />

              {/* Featured Components */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Featured Components</h2>
                  <div className="text-sm text-gray-500">
                    {featuredComponents.length} components
                  </div>
                </div>
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <div className="aspect-video bg-gray-200 rounded-t-lg" />
                        <CardContent className="p-4">
                          <div className="h-4 bg-gray-200 rounded mb-2" />
                          <div className="h-3 bg-gray-200 rounded mb-2" />
                          <div className="h-3 bg-gray-200 rounded w-2/3" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  renderComponentGrid(featuredComponents)
                )}
              </section>

              <Separator />

              {/* Categories */}
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
                <CategoryGrid />
              </section>
            </div>
          </TabsContent>

          {/* Popular Tab */}
          <TabsContent value="popular" className="mt-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Most Popular Components</h2>
              <p className="text-gray-600">Components with the highest download counts this month</p>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 rounded-t-lg" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              renderComponentGrid(popularComponents)
            )}
          </TabsContent>

          {/* Recent Tab */}
          <TabsContent value="recent" className="mt-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Recently Added</h2>
              <p className="text-gray-600">Latest components added to the marketplace</p>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 rounded-t-lg" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              renderComponentGrid(recentComponents)
            )}
          </TabsContent>

          {/* Search Results Tab */}
          <TabsContent value="search" className="mt-8">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Search Results</h2>
                  {searchQuery && (
                    <p className="text-gray-600">
                      {searchTotal} results for "{searchQuery}"
                    </p>
                  )}
                </div>
                {searchQuery && (
                  <div className="text-sm text-gray-500">
                    Showing results for: "{searchQuery}"
                  </div>
                )}
              </div>
            </div>

            {searchLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 rounded-t-lg" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              renderComponentGrid(searchResults)
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Mock data generator for demonstration
function generateMockComponents(type: string, query?: string): Component[] {
  const mockComponents: Component[] = [
    {
      id: '1',
      name: 'Advanced Data Table',
      shortDescription: 'Powerful data table component with sorting, filtering, and pagination',
      previewImages: ['/api/placeholder/400/250'],
      rating: 4.8,
      totalReviews: 124,
      totalDownloads: 2340,
      price: 29,
      currency: 'USD',
      categoryName: 'Data Visualization',
      sellerName: 'ComponentCo',
      tags: ['table', 'data', 'react'],
      isFeatured: true,
      isPremium: false,
      complexityLevel: 'intermediate'
    },
    {
      id: '2',
      name: 'Modern Login Form',
      shortDescription: 'Beautiful and responsive login form with validation',
      previewImages: ['/api/placeholder/400/250'],
      rating: 4.6,
      totalReviews: 89,
      totalDownloads: 1890,
      price: 0,
      currency: 'USD',
      categoryName: 'Forms',
      sellerName: 'UI Masters',
      tags: ['login', 'form', 'auth'],
      isFeatured: false,
      isPremium: false,
      complexityLevel: 'beginner'
    },
    {
      id: '3',
      name: 'Interactive Charts Library',
      shortDescription: 'Comprehensive chart library with 20+ chart types',
      previewImages: ['/api/placeholder/400/250'],
      rating: 4.9,
      totalReviews: 203,
      totalDownloads: 4560,
      price: 49,
      currency: 'USD',
      categoryName: 'Data Visualization',
      sellerName: 'ChartPro',
      tags: ['charts', 'visualization', 'd3'],
      isFeatured: true,
      isPremium: true,
      complexityLevel: 'advanced'
    },
    {
      id: '4',
      name: 'Responsive Navigation Bar',
      shortDescription: 'Mobile-first responsive navigation with smooth animations',
      previewImages: ['/api/placeholder/400/250'],
      rating: 4.7,
      totalReviews: 156,
      totalDownloads: 3450,
      price: 19,
      currency: 'USD',
      categoryName: 'Navigation',
      sellerName: 'NavSolutions',
      tags: ['navigation', 'menu', 'responsive'],
      isFeatured: false,
      isPremium: false,
      complexityLevel: 'intermediate'
    }
  ];

  if (query && type === 'search') {
    return mockComponents.filter(component => 
      component.name.toLowerCase().includes(query.toLowerCase()) ||
      component.shortDescription.toLowerCase().includes(query.toLowerCase()) ||
      component.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
  }

  return mockComponents;
}

export default MarketplaceDashboard;
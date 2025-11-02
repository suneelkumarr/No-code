/**
 * Search Results Component
 * 
 * Displays search results with advanced layout options
 * Features:
 * - Search result cards
 * - Pagination controls
 * - Result metadata
 * - Sort options
 * - Empty state handling
 */

import React from 'react';
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  TrendingUp,
  Star
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ComponentCard } from './ComponentCard';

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
  relevanceScore?: number;
}

interface SearchResultsProps {
  results: Component[];
  total: number;
  page: number;
  totalPages: number;
  query: string;
  loading: boolean;
  onPageChange: (page: number) => void;
  onViewModeChange: (mode: 'grid' | 'list') => void;
  viewMode: 'grid' | 'list';
  onSortChange: (sortBy: string, sortOrder: string) => void;
  onFilterToggle: () => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  total,
  page,
  totalPages,
  query,
  loading,
  onPageChange,
  onViewModeChange,
  viewMode,
  onSortChange,
  onFilterToggle
}) => {
  const getSortLabel = (sortBy: string, sortOrder: string) => {
    const sortMap: Record<string, string> = {
      'relevance': 'Relevance',
      'popular': 'Most Popular',
      'recent': 'Most Recent',
      'rating': 'Highest Rated',
      'price-low': 'Price: Low to High',
      'price-high': 'Price: High to Low',
      'downloads': 'Most Downloaded'
    };
    return sortMap[sortBy] || 'Relevance';
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.includes('-') 
      ? value.split('-') 
      : [value, 'desc'];
    onSortChange(sortBy, sortOrder as 'asc' | 'desc');
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const showPages = 5;
      const half = Math.floor(showPages / 2);
      
      let start = Math.max(1, page - half);
      let end = Math.min(totalPages, start + showPages - 1);
      
      if (end - start + 1 < showPages) {
        start = Math.max(1, end - showPages + 1);
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>

        {pageNumbers[0] > 1 && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(1)}
            >
              1
            </Button>
            {pageNumbers[0] > 2 && (
              <span className="px-2 text-gray-500">...</span>
            )}
          </>
        )}

        {pageNumbers.map((pageNum) => (
          <Button
            key={pageNum}
            variant={pageNum === page ? "default" : "outline"}
            size="sm"
            onClick={() => onPageChange(pageNum)}
          >
            {pageNum}
          </Button>
        ))}

        {pageNumbers[pageNumbers.length - 1] < totalPages && (
          <>
            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <span className="px-2 text-gray-500">...</span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </Button>
          </>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    );
  };

  const renderEmptyState = () => (
    <div className="text-center py-16">
      <div className="max-w-md mx-auto">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Search className="w-12 h-12 text-gray-400" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          No results found
        </h3>
        
        <p className="text-gray-600 mb-6">
          {query 
            ? `We couldn't find any components matching "${query}". Try different keywords or browse our categories.`
            : 'Try adjusting your search criteria or browse our categories.'
          }
        </p>
        
        <div className="space-y-3">
          <Button onClick={onFilterToggle} className="w-full">
            <Filter className="w-4 h-4 mr-2" />
            Adjust Filters
          </Button>
          
          <Button variant="outline" className="w-full">
            Browse Categories
          </Button>
        </div>
        
        {/* Suggestions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Popular searches</h4>
          <div className="flex flex-wrap gap-2 justify-center">
            {['React components', 'Data tables', 'Charts', 'Forms', 'Navigation'].map((term) => (
              <Badge 
                key={term} 
                variant="secondary" 
                className="cursor-pointer hover:bg-blue-100"
              >
                {term}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
          </div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse" />
        </div>

        {/* Grid Skeleton */}
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        }`}>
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
      </div>
    );
  }

  if (results.length === 0) {
    return renderEmptyState();
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-gray-900">
            {query ? 'Search Results' : 'Browse Components'}
          </h2>
          <p className="text-gray-600">
            {total.toLocaleString()} {total === 1 ? 'result' : 'results'}
            {query && ` for "${query}"`}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Sort Dropdown */}
          <Select defaultValue="relevance" onValueChange={handleSortChange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="downloads">Most Downloaded</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle */}
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewModeChange('grid')}
              className="rounded-r-none"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewModeChange('list')}
              className="rounded-l-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      {query && (
        <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-800">
              Showing results for: <strong>"{query}"</strong>
            </span>
          </div>
          
          <div className="flex items-center gap-2 ml-auto">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-600">
              Search completed in 0.2s
            </span>
          </div>
        </div>
      )}

      {/* Results Grid */}
      <div className={`grid gap-6 ${
        viewMode === 'grid' 
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
          : 'grid-cols-1'
      }`}>
        {results.map((component) => (
          <ComponentCard
            key={component.id}
            component={component}
            viewMode={viewMode}
            onFavorite={(id) => console.log('Favorite:', id)}
            onLike={(id) => console.log('Like:', id)}
            onView={(id) => console.log('View:', id)}
          />
        ))}
      </div>

      {/* Pagination */}
      {renderPagination()}

      {/* Search Tips */}
      {query && (
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Search tips</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Try different keywords or synonyms</li>
            <li>• Use specific terms like "data table" instead of "table"</li>
            <li>• Include technology names like "React" or "Vue"</li>
            <li>• Use quotes for exact phrases: "component library"</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
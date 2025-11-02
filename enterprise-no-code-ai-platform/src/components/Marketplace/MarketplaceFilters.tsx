/**
 * Marketplace Filters Component
 * 
 * Advanced filtering system for the component marketplace
 * Features:
 * - Category filtering
 * - Technology filtering  
 * - Pricing type filtering
 * - Rating filters
 * - Price range slider
 * - Complexity level
 * - License type
 * - Commercial use toggle
 * - Clear filters
 */

import React, { useState, useEffect } from 'react';
import { X, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Slider } from '../ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';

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

interface FilterFacet {
  id: string;
  name: string;
  count: number;
}

interface MarketplaceFiltersProps {
  filters: SearchFilters;
  onFilterChange: (filters: Partial<SearchFilters>) => void;
  onClearFilters: () => void;
}

export const MarketplaceFilters: React.FC<MarketplaceFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters
}) => {
  const [openSections, setOpenSections] = useState({
    category: true,
    pricing: true,
    rating: true,
    technology: true,
    complexity: false,
    license: false,
    features: false
  });

  // Mock data - in real app, this would come from API
  const [categories] = useState<FilterFacet[]>([
    { id: '1', name: 'UI Components', count: 234 },
    { id: '2', name: 'Data Visualization', count: 156 },
    { id: '3', name: 'Forms', count: 189 },
    { id: '4', name: 'Navigation', count: 98 },
    { id: '5', name: 'Layout', count: 145 },
    { id: '6', name: 'Authentication', count: 67 },
    { id: '7', name: 'Media', count: 89 },
    { id: '8', name: 'Utility', count: 123 }
  ]);

  const [technologies] = useState<FilterFacet[]>([
    { id: 'react', name: 'React', count: 445 },
    { id: 'vue', name: 'Vue.js', count: 234 },
    { id: 'angular', name: 'Angular', count: 189 },
    { id: 'svelte', name: 'Svelte', count: 67 },
    { id: 'javascript', name: 'JavaScript', count: 567 },
    { id: 'typescript', name: 'TypeScript', count: 345 },
    { id: 'css', name: 'CSS', count: 234 },
    { id: 'sass', name: 'Sass', count: 156 },
    { id: 'tailwind', name: 'Tailwind CSS', count: 189 }
  ]);

  const [tags] = useState<FilterFacet[]>([
    { id: 'responsive', name: 'Responsive', count: 345 },
    { id: 'dark-mode', name: 'Dark Mode', count: 234 },
    { id: 'accessible', name: 'Accessible', count: 156 },
    { id: 'animated', name: 'Animated', count: 189 },
    { id: 'interactive', name: 'Interactive', count: 234 },
    { id: 'mobile', name: 'Mobile-first', count: 289 }
  ]);

  const complexityLevels = [
    { value: 'beginner', label: 'Beginner', count: 156 },
    { value: 'intermediate', label: 'Intermediate', count: 289 },
    { value: 'advanced', label: 'Advanced', count: 167 },
    { value: 'expert', label: 'Expert', count: 45 }
  ];

  const pricingTypes = [
    { value: 'free', label: 'Free', count: 234 },
    { value: 'freemium', label: 'Freemium', count: 123 },
    { value: 'paid', label: 'Paid', count: 189 },
    { value: 'subscription', label: 'Subscription', count: 67 }
  ];

  const licenseTypes = [
    { value: 'mit', label: 'MIT License', count: 345 },
    { value: 'apache', label: 'Apache 2.0', count: 234 },
    { value: 'gpl', label: 'GPL', count: 89 },
    { value: 'bsd', label: 'BSD', count: 67 },
    { value: 'custom', label: 'Custom', count: 123 }
  ];

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'recent', label: 'Most Recent' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'downloads', label: 'Most Downloaded' }
  ];

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    onFilterChange({ categoryId: checked ? categoryId : '' });
  };

  const handleTechnologyChange = (techId: string, checked: boolean) => {
    const currentTechs = filters.technologies || [];
    const newTechs = checked
      ? [...currentTechs, techId]
      : currentTechs.filter(t => t !== techId);
    onFilterChange({ technologies: newTechs });
  };

  const handleTagChange = (tagId: string, checked: boolean) => {
    const currentTags = filters.tags || [];
    const newTags = checked
      ? [...currentTags, tagId]
      : currentTags.filter(t => t !== tagId);
    onFilterChange({ tags: newTags });
  };

  const handlePriceChange = (values: number[]) => {
    onFilterChange({ maxPrice: values[1] });
  };

  const handleRatingChange = (minRating: number) => {
    onFilterChange({ minRating });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.categoryId) count++;
    if (filters.technologies.length > 0) count++;
    if (filters.tags.length > 0) count++;
    if (filters.pricingType) count++;
    if (filters.complexityLevel) count++;
    if (filters.licenseType) count++;
    if (filters.commercialUse) count++;
    if (filters.minRating > 0) count++;
    if (filters.maxPrice < 1000) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Badge variant="secondary">
                {activeFiltersCount} active
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="text-gray-500 hover:text-gray-700"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Clear all
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Sort Order */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Sort by
          </label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) => {
              const [sortBy, sortOrder] = value.includes('-') 
                ? value.split('-') 
                : [value, 'desc'];
              onFilterChange({ 
                sortBy, 
                sortOrder: sortOrder as 'asc' | 'desc' 
              });
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Categories */}
        <Collapsible 
          open={openSections.category} 
          onOpenChange={() => toggleSection('category')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Categories</h3>
            {openSections.category ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={category.id}
                    checked={filters.categoryId === category.id}
                    onCheckedChange={(checked) => 
                      handleCategoryChange(category.id, checked as boolean)
                    }
                  />
                  <label 
                    htmlFor={category.id} 
                    className="text-sm text-gray-700 cursor-pointer flex-1"
                  >
                    {category.name}
                  </label>
                </div>
                <Badge variant="outline" className="text-xs">
                  {category.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Pricing */}
        <Collapsible 
          open={openSections.pricing} 
          onOpenChange={() => toggleSection('pricing')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Pricing</h3>
            {openSections.pricing ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            {/* Price Range */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                Max Price: ${filters.maxPrice}
              </label>
              <Slider
                value={[0, filters.maxPrice]}
                onValueChange={handlePriceChange}
                max={1000}
                step={10}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>$0</span>
                <span>$1000</span>
              </div>
            </div>

            {/* Pricing Types */}
            <div className="space-y-2">
              {pricingTypes.map((type) => (
                <div key={type.value} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`pricing-${type.value}`}
                      checked={filters.pricingType === type.value}
                      onCheckedChange={(checked) => {
                        onFilterChange({ 
                          pricingType: checked ? type.value : '' 
                        });
                      }}
                    />
                    <label 
                      htmlFor={`pricing-${type.value}`}
                      className="text-sm text-gray-700 cursor-pointer"
                    >
                      {type.label}
                    </label>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {type.count}
                  </Badge>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Rating */}
        <Collapsible 
          open={openSections.rating} 
          onOpenChange={() => toggleSection('rating')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Minimum Rating</h3>
            {openSections.rating ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {[4.5, 4.0, 3.5, 3.0].map((rating) => (
              <div key={rating} className="flex items-center space-x-2">
                <Checkbox
                  id={`rating-${rating}`}
                  checked={filters.minRating === rating}
                  onCheckedChange={(checked) => {
                    onFilterChange({ 
                      minRating: checked ? rating : 0 
                    });
                  }}
                />
                <label 
                  htmlFor={`rating-${rating}`}
                  className="text-sm text-gray-700 cursor-pointer flex items-center gap-1"
                >
                  {rating}+ stars
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-3 h-3 ${
                          i < Math.floor(rating) 
                            ? 'text-yellow-400 fill-current' 
                            : 'text-gray-300'
                        }`}
                      >
                        ★
                      </div>
                    ))}
                  </div>
                </label>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Technologies */}
        <Collapsible 
          open={openSections.technology} 
          onOpenChange={() => toggleSection('technology')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Technologies</h3>
            {openSections.technology ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {technologies.map((tech) => (
              <div key={tech.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={tech.id}
                    checked={filters.technologies.includes(tech.id)}
                    onCheckedChange={(checked) => 
                      handleTechnologyChange(tech.id, checked as boolean)
                    }
                  />
                  <label 
                    htmlFor={tech.id}
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {tech.name}
                  </label>
                </div>
                <Badge variant="outline" className="text-xs">
                  {tech.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Tags */}
        <Collapsible 
          open={openSections.features} 
          onOpenChange={() => toggleSection('features')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Features</h3>
            {openSections.features ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {tags.map((tag) => (
              <div key={tag.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={tag.id}
                    checked={filters.tags.includes(tag.id)}
                    onCheckedChange={(checked) => 
                      handleTagChange(tag.id, checked as boolean)
                    }
                  />
                  <label 
                    htmlFor={tag.id}
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {tag.name}
                  </label>
                </div>
                <Badge variant="outline" className="text-xs">
                  {tag.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Complexity Level */}
        <Collapsible 
          open={openSections.complexity} 
          onOpenChange={() => toggleSection('complexity')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">Complexity</h3>
            {openSections.complexity ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {complexityLevels.map((level) => (
              <div key={level.value} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={level.value}
                    checked={filters.complexityLevel === level.value}
                    onCheckedChange={(checked) => {
                      onFilterChange({ 
                        complexityLevel: checked ? level.value : '' 
                      });
                    }}
                  />
                  <label 
                    htmlFor={level.value}
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {level.label}
                  </label>
                </div>
                <Badge variant="outline" className="text-xs">
                  {level.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* License Type */}
        <Collapsible 
          open={openSections.license} 
          onOpenChange={() => toggleSection('license')}
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
            <h3 className="text-sm font-medium text-gray-900">License</h3>
            {openSections.license ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {licenseTypes.map((license) => (
              <div key={license.value} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={license.value}
                    checked={filters.licenseType === license.value}
                    onCheckedChange={(checked) => {
                      onFilterChange({ 
                        licenseType: checked ? license.value : '' 
                      });
                    }}
                  />
                  <label 
                    htmlFor={license.value}
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    {license.label}
                  </label>
                </div>
                <Badge variant="outline" className="text-xs">
                  {license.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* Commercial Use Toggle */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="commercial-use"
            checked={filters.commercialUse}
            onCheckedChange={(checked) => {
              onFilterChange({ 
                commercialUse: checked as boolean 
              });
            }}
          />
          <label 
            htmlFor="commercial-use"
            className="text-sm text-gray-700 cursor-pointer"
          >
            Commercial use allowed
          </label>
        </div>

        {/* Active Filters Summary */}
        {activeFiltersCount > 0 && (
          <>
            <Separator />
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Active Filters</h3>
              <div className="flex flex-wrap gap-2">
                {filters.categoryId && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {categories.find(c => c.id === filters.categoryId)?.name}
                    <button
                      onClick={() => handleCategoryChange(filters.categoryId, false)}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
                {filters.technologies.map((techId) => (
                  <Badge key={techId} variant="secondary" className="flex items-center gap-1">
                    {technologies.find(t => t.id === techId)?.name}
                    <button
                      onClick={() => handleTechnologyChange(techId, false)}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {filters.tags.map((tagId) => (
                  <Badge key={tagId} variant="secondary" className="flex items-center gap-1">
                    {tags.find(t => t.id === tagId)?.name}
                    <button
                      onClick={() => handleTagChange(tagId, false)}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {filters.pricingType && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {pricingTypes.find(p => p.value === filters.pricingType)?.label}
                    <button
                      onClick={() => onFilterChange({ pricingType: '' })}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
                {filters.complexityLevel && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {complexityLevels.find(c => c.value === filters.complexityLevel)?.label}
                    <button
                      onClick={() => onFilterChange({ complexityLevel: '' })}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default MarketplaceFilters;
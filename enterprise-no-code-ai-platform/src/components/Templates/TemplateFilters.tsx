import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Slider } from '../ui/slider';
import { Checkbox } from '../ui/checkbox';
import { 
  Filter, 
  X, 
  ChevronDown, 
  ChevronUp,
  Search,
  Tag,
  DollarSign,
  Star,
  Calendar,
  Code,
  Users,
  Download,
  TrendingUp,
  Zap,
  RefreshCw
} from 'lucide-react';

interface TemplateFiltersProps {
  onFiltersChange: (filters: any) => void;
  onClearFilters?: () => void;
  initialFilters?: any;
  className?: string;
}

export const TemplateFilters: React.FC<TemplateFiltersProps> = ({
  onFiltersChange,
  onClearFilters,
  initialFilters = {},
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    category: initialFilters.category || 'all',
    type: initialFilters.type || 'all',
    priceRange: initialFilters.priceRange || [0, 1000],
    rating: initialFilters.rating || 0,
    techStack: initialFilters.techStack || [],
    licenseType: initialFilters.licenseType || 'all',
    features: initialFilters.features || [],
    sortBy: initialFilters.sortBy || 'popular',
    isFree: initialFilters.isFree || false,
    isFeatured: initialFilters.isFeatured || false,
    isTrending: initialFilters.isTrending || false,
    isNew: initialFilters.isNew || false,
    dateRange: initialFilters.dateRange || 'all',
    ...initialFilters
  });

  const categories = [
    { id: 'all', name: 'All Categories', count: 245 },
    { id: 'applications', name: 'Applications', count: 67, icon: '📱' },
    { id: 'dashboards', name: 'Dashboards', count: 56, icon: '📊' },
    { id: 'workflows', name: 'Workflows', count: 43, icon: '⚡' },
    { id: 'ui-kits', name: 'UI Kits', count: 89, icon: '🎨' },
    { id: 'datasets', name: 'Datasets', count: 34, icon: '📋' },
    { id: 'apis', name: 'APIs', count: 28, icon: '🔌' },
    { id: 'ml', name: 'ML Models', count: 19, icon: '🤖' },
    { id: 'ecommerce', name: 'E-commerce', count: 23, icon: '🛒' },
    { id: 'marketing', name: 'Marketing', count: 18, icon: '📢' },
    { id: 'landing-pages', name: 'Landing Pages', count: 12, icon: '🌐' },
    { id: 'admin', name: 'Admin Panels', count: 15, icon: '⚙️' }
  ];

  const templateTypes = [
    { id: 'all', name: 'All Types' },
    { id: 'app', name: 'Applications' },
    { id: 'dashboard', name: 'Dashboards' },
    { id: 'workflow', name: 'Workflows' },
    { id: 'ui_kit', name: 'UI Kits' },
    { id: 'dataset', name: 'Datasets' },
    { id: 'api', name: 'APIs' },
    { id: 'model', name: 'ML Models' },
    { id: 'component', name: 'Components' },
    { id: 'template', name: 'Templates' }
  ];

  const techStacks = [
    'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js',
    'Node.js', 'Python', 'Django', 'Flask', 'FastAPI',
    'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Firebase',
    'Tailwind CSS', 'Bootstrap', 'Material-UI', 'Chakra UI',
    'TypeScript', 'JavaScript', 'PHP', 'Laravel', 'Ruby on Rails',
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud'
  ];

  const licenseTypes = [
    { id: 'all', name: 'All Licenses' },
    { id: 'MIT', name: 'MIT License' },
    { id: 'Apache 2.0', name: 'Apache 2.0' },
    { id: 'GPL', name: 'GPL' },
    { id: 'Commercial', name: 'Commercial' },
    { id: 'Custom', name: 'Custom' }
  ];

  const features = [
    { id: 'responsive', name: 'Responsive Design' },
    { id: 'dark-mode', name: 'Dark Mode' },
    { id: 'seo-optimized', name: 'SEO Optimized' },
    { id: 'pwa-ready', name: 'PWA Ready' },
    { id: 'multi-language', name: 'Multi-language' },
    { id: 'accessibility', name: 'Accessibility' },
    { id: 'analytics', name: 'Analytics' },
    { id: 'real-time', name: 'Real-time Updates' },
    { id: 'mobile-app', name: 'Mobile App' },
    { id: 'payment-integration', name: 'Payment Integration' }
  ];

  const sortOptions = [
    { id: 'popular', name: 'Most Popular', icon: TrendingUp },
    { id: 'newest', name: 'Newest First', icon: Calendar },
    { id: 'rating', name: 'Highest Rated', icon: Star },
    { id: 'downloads', name: 'Most Downloaded', icon: Download },
    { id: 'price-low', name: 'Price: Low to High', icon: DollarSign },
    { id: 'price-high', name: 'Price: High to Low', icon: DollarSign },
    { id: 'name', name: 'Name A-Z', icon: Users }
  ];

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const toggleArrayFilter = (key: string, value: string) => {
    const currentArray = filters[key] || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter((item: string) => item !== value)
      : [...currentArray, value];
    updateFilter(key, newArray);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      search: '',
      category: 'all',
      type: 'all',
      priceRange: [0, 1000],
      rating: 0,
      techStack: [],
      licenseType: 'all',
      features: [],
      sortBy: 'popular',
      isFree: false,
      isFeatured: false,
      isTrending: false,
      isNew: false,
      dateRange: 'all'
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    if (onClearFilters) {
      onClearFilters();
    }
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.category !== 'all') count++;
    if (filters.type !== 'all') count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000) count++;
    if (filters.rating > 0) count++;
    if (filters.techStack.length > 0) count++;
    if (filters.licenseType !== 'all') count++;
    if (filters.features.length > 0) count++;
    if (filters.isFree) count++;
    if (filters.isFeatured) count++;
    if (filters.isTrending) count++;
    if (filters.isNew) count++;
    if (filters.dateRange !== 'all') count++;
    return count;
  };

  const renderPriceRange = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Price Range</Label>
        <span className="text-sm text-gray-500">
          ${filters.priceRange[0]} - ${filters.priceRange[1] === 1000 ? '1000+' : filters.priceRange[1]}
        </span>
      </div>
      <Slider
        value={filters.priceRange}
        onValueChange={(value) => updateFilter('priceRange', value)}
        max={1000}
        step={10}
        className="w-full"
      />
      <div className="flex gap-2">
        <Button
          variant={filters.isFree ? "default" : "outline"}
          size="sm"
          onClick={() => updateFilter('isFree', !filters.isFree)}
          className="flex-1"
        >
          Free Only
        </Button>
      </div>
    </div>
  );

  const renderTechStackFilter = () => (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Technology Stack</Label>
      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
        {techStacks.map((tech) => (
          <div key={tech} className="flex items-center space-x-2">
            <Checkbox
              id={`tech-${tech}`}
              checked={filters.techStack.includes(tech)}
              onCheckedChange={() => toggleArrayFilter('techStack', tech)}
            />
            <Label
              htmlFor={`tech-${tech}`}
              className="text-sm cursor-pointer"
            >
              {tech}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFeaturesFilter = () => (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Features</Label>
      <div className="grid grid-cols-1 gap-2">
        {features.map((feature) => (
          <div key={feature.id} className="flex items-center space-x-2">
            <Checkbox
              id={`feature-${feature.id}`}
              checked={filters.features.includes(feature.id)}
              onCheckedChange={() => toggleArrayFilter('features', feature.id)}
            />
            <Label
              htmlFor={`feature-${feature.id}`}
              className="text-sm cursor-pointer"
            >
              {feature.name}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Quick Filters Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              {getActiveFiltersCount() > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Clear All
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Filters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {filters.isFeatured && (
          <Badge variant="default" className="justify-center py-2 cursor-pointer" onClick={() => updateFilter('isFeatured', false)}>
            <Zap className="w-3 h-3 mr-1" />
            Featured
            <X className="w-3 h-3 ml-1" />
          </Badge>
        )}
        {filters.isTrending && (
          <Badge variant="default" className="justify-center py-2 cursor-pointer" onClick={() => updateFilter('isTrending', false)}>
            <TrendingUp className="w-3 h-3 mr-1" />
            Trending
            <X className="w-3 h-3 ml-1" />
          </Badge>
        )}
        {filters.isNew && (
          <Badge variant="default" className="justify-center py-2 cursor-pointer" onClick={() => updateFilter('isNew', false)}>
            <Zap className="w-3 h-3 mr-1" />
            New
            <X className="w-3 h-3 ml-1" />
          </Badge>
        )}
        {filters.isFree && (
          <Badge variant="default" className="justify-center py-2 cursor-pointer" onClick={() => updateFilter('isFree', false)}>
            <DollarSign className="w-3 h-3 mr-1" />
            Free
            <X className="w-3 h-3 ml-1" />
          </Badge>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="space-y-4">
          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search templates..."
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quick Toggles */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="featured"
                    checked={filters.isFeatured}
                    onCheckedChange={(checked) => updateFilter('isFeatured', checked)}
                  />
                  <Label htmlFor="featured" className="text-sm cursor-pointer">
                    Featured Only
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="trending"
                    checked={filters.isTrending}
                    onCheckedChange={(checked) => updateFilter('isTrending', checked)}
                  />
                  <Label htmlFor="trending" className="text-sm cursor-pointer">
                    Trending Only
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="new"
                    checked={filters.isNew}
                    onCheckedChange={(checked) => updateFilter('isNew', checked)}
                  />
                  <Label htmlFor="new" className="text-sm cursor-pointer">
                    New Only
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category and Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <Label className="text-sm font-medium mb-3 block">Category</Label>
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category.id}`}
                          checked={filters.category === category.id}
                          onCheckedChange={(checked) => 
                            updateFilter('category', checked ? category.id : 'all')
                          }
                        />
                        <Label
                          htmlFor={`category-${category.id}`}
                          className="text-sm cursor-pointer flex items-center gap-2"
                        >
                          <span>{category.icon}</span>
                          {category.name}
                        </Label>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {category.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <Label className="text-sm font-medium mb-3 block">Type</Label>
                <div className="grid grid-cols-1 gap-2">
                  {templateTypes.map((type) => (
                    <div key={type.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type.id}`}
                        checked={filters.type === type.id}
                        onCheckedChange={(checked) => 
                          updateFilter('type', checked ? type.id : 'all')
                        }
                      />
                      <Label
                        htmlFor={`type-${type.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {type.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Price Range and Rating */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                {renderPriceRange()}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Minimum Rating</Label>
                    <span className="text-sm text-gray-500">
                      {filters.rating === 0 ? 'Any' : `${filters.rating}+ stars`}
                    </span>
                  </div>
                  <Slider
                    value={[filters.rating]}
                    onValueChange={(value) => updateFilter('rating', value[0])}
                    max={5}
                    min={0}
                    step={0.5}
                    className="w-full"
                  />
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <Button
                        key={rating}
                        variant={filters.rating === rating ? "default" : "outline"}
                        size="sm"
                        onClick={() => updateFilter('rating', rating)}
                        className="flex-1"
                      >
                        {rating}+
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tech Stack */}
          <Card>
            <CardContent className="p-4">
              {renderTechStackFilter()}
            </CardContent>
          </Card>

          {/* License Type */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">License Type</Label>
                <div className="grid grid-cols-1 gap-2">
                  {licenseTypes.map((license) => (
                    <div key={license.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`license-${license.id}`}
                        checked={filters.licenseType === license.id}
                        onCheckedChange={(checked) => 
                          updateFilter('licenseType', checked ? license.id : 'all')
                        }
                      />
                      <Label
                        htmlFor={`license-${license.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {license.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardContent className="p-4">
              {renderFeaturesFilter()}
            </CardContent>
          </Card>

          {/* Sort By */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Sort By</Label>
                <div className="grid grid-cols-1 gap-2">
                  {sortOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`sort-${option.id}`}
                          checked={filters.sortBy === option.id}
                          onCheckedChange={(checked) => 
                            updateFilter('sortBy', checked ? option.id : 'popular')
                          }
                        />
                        <Label
                          htmlFor={`sort-${option.id}`}
                          className="text-sm cursor-pointer flex items-center gap-2"
                        >
                          <Icon className="w-4 h-4" />
                          {option.name}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clear Filters Button */}
          {getActiveFiltersCount() > 0 && (
            <Card>
              <CardContent className="p-4">
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={clearAllFilters}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Clear All Filters ({getActiveFiltersCount()})
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
/**
 * Category Grid Component
 * 
 * Displays component categories in a visual grid layout
 * Features:
 * - Category cards with icons and counts
 * - Hover effects and animations
 * - Responsive design
 * - Direct navigation to category pages
 */

import React from 'react';
import { 
  Layout, 
  BarChart3, 
  FileText, 
  Navigation, 
  Grid3X3, 
  Shield, 
  Image, 
  Wrench,
  Layers,
  Puzzle
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';

interface Category {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  count: number;
  trending?: boolean;
}

const categories: Category[] = [
  {
    id: 'ui-components',
    name: 'UI Components',
    description: 'Buttons, forms, cards, modals, and more',
    icon: Layout,
    color: 'bg-blue-500',
    count: 234,
    trending: true
  },
  {
    id: 'data-visualization',
    name: 'Data Visualization',
    description: 'Charts, graphs, and dashboards',
    icon: BarChart3,
    color: 'bg-green-500',
    count: 156,
    trending: true
  },
  {
    id: 'forms',
    name: 'Forms',
    description: 'Input fields, validation, and form layouts',
    icon: FileText,
    color: 'bg-purple-500',
    count: 189
  },
  {
    id: 'navigation',
    name: 'Navigation',
    description: 'Menus, breadcrumbs, and navigation bars',
    icon: Navigation,
    color: 'bg-orange-500',
    count: 98
  },
  {
    id: 'layout',
    name: 'Layout',
    description: 'Grids, containers, and layout systems',
    icon: Grid3X3,
    color: 'bg-red-500',
    count: 145
  },
  {
    id: 'authentication',
    name: 'Authentication',
    description: 'Login, signup, and security components',
    icon: Shield,
    color: 'bg-gray-500',
    count: 67,
    trending: true
  },
  {
    id: 'media',
    name: 'Media',
    description: 'Images, videos, and audio components',
    icon: Image,
    color: 'bg-pink-500',
    count: 89
  },
  {
    id: 'utility',
    name: 'Utility',
    description: 'Helpers, tools, and utility components',
    icon: Wrench,
    color: 'bg-teal-500',
    count: 123
  },
  {
    id: 'templates',
    name: 'Templates',
    description: 'Page templates and layout starters',
    icon: Layers,
    color: 'bg-indigo-500',
    count: 87
  },
  {
    id: 'plugins',
    name: 'Plugins',
    description: 'Third-party integrations and plugins',
    icon: Puzzle,
    color: 'bg-yellow-500',
    count: 76
  }
];

export const CategoryGrid: React.FC = () => {
  const handleCategoryClick = (categoryId: string) => {
    // Navigate to category page
    console.log('Navigating to category:', categoryId);
    // In real app: navigate(`/marketplace/category/${categoryId}`)
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {categories.map((category) => {
        const IconComponent = category.icon;
        
        return (
          <Card
            key={category.id}
            className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            onClick={() => handleCategoryClick(category.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${category.color} group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                {category.trending && (
                  <Badge className="bg-orange-100 text-orange-800 border-0">
                    Trending
                  </Badge>
                )}
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {category.description}
                </p>
              </div>
              
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <span className="text-sm text-gray-500">
                  {category.count} components
                </span>
                <div className="flex items-center gap-1 text-blue-600 group-hover:gap-2 transition-all">
                  <span className="text-sm font-medium">Explore</span>
                  <svg 
                    className="w-4 h-4 transition-transform group-hover:translate-x-1" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default CategoryGrid;
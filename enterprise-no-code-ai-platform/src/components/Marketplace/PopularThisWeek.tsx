/**
 * Popular This Week Component
 * 
 * Displays trending and popular components for the week
 * Features:
 * - Horizontal scrollable list
 * - Trending badges
 * - Quick stats display
 * - Navigation controls
 */

import React, { useRef } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  Download, 
  TrendingUp,
  Crown,
  Eye
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface Component {
  id: string;
  name: string;
  shortDescription: string;
  previewImages: string[];
  rating: number;
  totalReviews: number;
  totalDownloads: number;
  weeklyDownloads: number;
  price: number;
  categoryName: string;
  sellerName: string;
  isTrending?: boolean;
  isHot?: boolean;
  growth?: number;
}

interface PopularThisWeekProps {
  components: Component[];
}

export const PopularThisWeek: React.FC<PopularThisWeekProps> = ({ components }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 320; // Width of one component card
      const newScrollPosition = scrollRef.current.scrollLeft + 
        (direction === 'right' ? scrollAmount : -scrollAmount);
      
      scrollRef.current.scrollTo({
        left: newScrollPosition,
        behavior: 'smooth'
      });
    }
  };

  const formatDownloads = (downloads: number) => {
    if (downloads >= 1000000) {
      return `${(downloads / 1000000).toFixed(1)}M`;
    } else if (downloads >= 1000) {
      return `${(downloads / 1000).toFixed(1)}K`;
    }
    return downloads.toString();
  };

  const getPriceDisplay = (price: number) => {
    return price === 0 ? 'Free' : `$${price}`;
  };

  return (
    <div className="relative group">
      {/* Navigation Controls */}
      <div className="absolute top-1/2 -translate-y-1/2 -left-4 z-10">
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-10 h-10 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-lg hover:shadow-xl"
          onClick={() => scroll('left')}
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="absolute top-1/2 -translate-y-1/2 -right-4 z-10">
        <Button
          variant="secondary"
          size="sm"
          className="rounded-full w-10 h-10 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-lg hover:shadow-xl"
          onClick={() => scroll('right')}
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Components Scroll Container */}
      <div 
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {components.map((component, index) => (
          <Card 
            key={component.id} 
            className="flex-shrink-0 w-80 cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group/card"
          >
            <CardContent className="p-0">
              {/* Preview Image */}
              <div className="relative h-48 bg-gray-100 rounded-t-lg overflow-hidden">
                <img
                  src={component.previewImages[0] || '/api/placeholder/320/192'}
                  alt={component.name}
                  className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-300"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                  {component.isTrending && (
                    <Badge className="bg-orange-500 text-white border-0">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Trending
                    </Badge>
                  )}
                  {component.isHot && (
                    <Badge className="bg-red-500 text-white border-0">
                      🔥 Hot
                    </Badge>
                  )}
                  {component.weeklyDownloads > 1000 && (
                    <Badge className="bg-purple-500 text-white border-0">
                      <Crown className="w-3 h-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>

                {/* Price Badge */}
                <div className="absolute top-3 right-3">
                  <Badge variant={component.price > 0 ? "default" : "secondary"} className="font-bold">
                    {getPriceDisplay(component.price)}
                  </Badge>
                </div>

                {/* Growth Indicator */}
                {component.growth && (
                  <div className="absolute bottom-3 right-3">
                    <div className="flex items-center gap-1 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                      <TrendingUp className="w-3 h-3" />
                      +{component.growth}%
                    </div>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Header */}
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900 line-clamp-1 mb-1 group-hover/card:text-blue-600 transition-colors">
                    {component.name}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {component.shortDescription}
                  </p>
                </div>

                {/* Seller */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-500">by {component.sellerName}</span>
                  <Badge variant="outline" className="text-xs">
                    {component.categoryName}
                  </Badge>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{component.rating}</span>
                      <span className="text-xs">({component.totalReviews})</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Download className="w-4 h-4" />
                      <span>{formatDownloads(component.totalDownloads)}</span>
                    </div>
                  </div>
                  
                  {component.weeklyDownloads > 0 && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Eye className="w-4 h-4" />
                      <span className="text-xs font-medium">
                        {formatDownloads(component.weeklyDownloads)} this week
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <Button 
                  className="w-full" 
                  variant={component.price > 0 ? "default" : "outline"}
                  size="sm"
                >
                  {component.price > 0 ? 'View Details' : 'Download Free'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Show All Card */}
        <Card className="flex-shrink-0 w-80 border-dashed border-2 border-gray-300 hover:border-blue-400 transition-colors cursor-pointer group">
          <CardContent className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
              <ChevronRight className="w-8 h-8 text-gray-400 group-hover:text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-700 mb-2">View All Popular</h3>
            <p className="text-sm text-gray-500">
              Discover more trending components this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Scroll Indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {Array.from({ length: Math.ceil(components.length / 3) }).map((_, index) => (
          <div
            key={index}
            className="w-2 h-2 rounded-full bg-gray-300"
          />
        ))}
      </div>
    </div>
  );
};

export default PopularThisWeek;
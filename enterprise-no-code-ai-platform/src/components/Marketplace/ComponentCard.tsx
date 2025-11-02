/**
 * Component Card Component
 * 
 * Displays individual component information in both grid and list views
 * Features:
 * - Preview images
 * - Rating and reviews
 * - Download count
 * - Price display
 * - Favorite/Like actions
 * - Seller information
 * - Tags and category
 */

import React, { useState } from 'react';
import { 
  Star, 
  Download, 
  Heart, 
  Eye, 
  User, 
  Shield, 
  Tag, 
  Clock,
  DollarSign,
  CheckCircle,
  Crown
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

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
  sellerVerification?: string;
  sellerImage?: string;
}

interface ComponentCardProps {
  component: Component;
  viewMode: 'grid' | 'list';
  onFavorite: (id: string) => void;
  onLike: (id: string) => void;
  onView: (id: string) => void;
}

export const ComponentCard: React.FC<ComponentCardProps> = ({
  component,
  viewMode,
  onFavorite,
  onLike,
  onView
}) => {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    onFavorite(component.id);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike(component.id);
  };

  const handleView = () => {
    onView(component.id);
  };

  const formatPrice = (price: number, currency: string) => {
    if (price === 0) return 'Free';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const formatDownloads = (downloads: number) => {
    if (downloads >= 1000000) {
      return `${(downloads / 1000000).toFixed(1)}M`;
    } else if (downloads >= 1000) {
      return `${(downloads / 1000).toFixed(1)}K`;
    }
    return downloads.toString();
  };

  const getComplexityColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-orange-100 text-orange-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isPaid = component.price > 0;

  if (viewMode === 'list') {
    return (
      <Card className="w-full hover:shadow-lg transition-shadow cursor-pointer" onClick={handleView}>
        <CardContent className="p-6">
          <div className="flex gap-6">
            {/* Preview Image */}
            <div className="flex-shrink-0">
              <div className="relative w-48 h-32 bg-gray-100 rounded-lg overflow-hidden">
                {component.previewImages[0] && !imageError ? (
                  <img
                    src={component.previewImages[0]}
                    alt={component.name}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Eye className="w-8 h-8" />
                  </div>
                )}
                {component.isFeatured && (
                  <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">
                    Featured
                  </Badge>
                )}
                {component.isPremium && (
                  <Badge className="absolute top-2 right-2 bg-purple-500 text-white">
                    <Crown className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-gray-900 truncate mb-1">
                    {component.name}
                  </h3>
                  <p className="text-gray-600 line-clamp-2 mb-3">
                    {component.shortDescription}
                  </p>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike();
                    }}
                    className={`p-2 ${isLiked ? 'text-red-500' : 'text-gray-400'}`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFavorite();
                    }}
                    className={`p-2 ${isFavorited ? 'text-yellow-500' : 'text-gray-400'}`}
                  >
                    <Star className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>

              {/* Seller Info */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarImage src={component.sellerImage} />
                    <AvatarFallback className="text-xs">
                      {component.sellerName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-gray-600">{component.sellerName}</span>
                  {component.sellerVerification === 'verified' && (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  )}
                </div>
                <Badge variant="outline" className="text-xs">
                  {component.categoryName}
                </Badge>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 mb-3 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{component.rating}</span>
                  <span>({component.totalReviews})</span>
                </div>
                <div className="flex items-center gap-1">
                  <Download className="w-4 h-4" />
                  <span>{formatDownloads(component.totalDownloads)}</span>
                </div>
                <Badge className={getComplexityColor(component.complexityLevel)}>
                  {component.complexityLevel}
                </Badge>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-4">
                {component.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {component.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{component.tags.length - 3}
                  </Badge>
                )}
              </div>
            </div>

            {/* Price and Actions */}
            <div className="flex flex-col items-end justify-between min-w-[120px]">
              <div className="text-right mb-4">
                <div className="text-2xl font-bold text-gray-900">
                  {formatPrice(component.price, component.currency)}
                </div>
                {isPaid && (
                  <div className="text-sm text-gray-500">
                    One-time purchase
                  </div>
                )}
              </div>

              <div className="space-y-2 w-full">
                <Button 
                  className="w-full"
                  variant={isPaid ? "default" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleView();
                  }}
                >
                  {isPaid ? 'Buy Now' : 'Download Free'}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleView();
                  }}
                >
                  View Details
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid view
  return (
    <Card className="group hover:shadow-lg transition-all cursor-pointer overflow-hidden" onClick={handleView}>
      <div className="relative">
        {/* Preview Image */}
        <div className="aspect-video bg-gray-100 relative overflow-hidden">
          {component.previewImages[0] && !imageError ? (
            <img
              src={component.previewImages[0]}
              alt={component.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <Eye className="w-8 h-8" />
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {component.isFeatured && (
              <Badge className="bg-yellow-500 text-white border-0">
                <Star className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            )}
            {component.isPremium && (
              <Badge className="bg-purple-500 text-white border-0">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
          </div>

          {/* Action Buttons */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleLike();
              }}
              className={`w-8 h-8 p-0 ${isLiked ? 'text-red-500 bg-white' : 'text-gray-600 bg-white/80'}`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleFavorite();
              }}
              className={`w-8 h-8 p-0 ${isFavorited ? 'text-yellow-500 bg-white' : 'text-gray-600 bg-white/80'}`}
            >
              <Star className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
            </Button>
          </div>

          {/* Price Overlay */}
          <div className="absolute bottom-2 right-2">
            <Badge variant={isPaid ? "default" : "secondary"} className="font-bold">
              {isPaid ? (
                <>
                  <DollarSign className="w-3 h-3 mr-1" />
                  {component.price}
                </>
              ) : (
                'Free'
              )}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-4">
          {/* Header */}
          <div className="mb-3">
            <h3 className="font-semibold text-gray-900 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
              {component.name}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-2">
              {component.shortDescription}
            </p>
          </div>

          {/* Seller */}
          <div className="flex items-center gap-2 mb-3">
            <Avatar className="w-6 h-6">
              <AvatarImage src={component.sellerImage} />
              <AvatarFallback className="text-xs">
                {component.sellerName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-600 truncate">{component.sellerName}</span>
            {component.sellerVerification === 'verified' && (
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{component.rating}</span>
              <span>({component.totalReviews})</span>
            </div>
            <div className="flex items-center gap-1">
              <Download className="w-4 h-4" />
              <span>{formatDownloads(component.totalDownloads)}</span>
            </div>
          </div>

          {/* Category and Complexity */}
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {component.categoryName}
            </Badge>
            <Badge className={`text-xs ${getComplexityColor(component.complexityLevel)}`}>
              {component.complexityLevel}
            </Badge>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-4">
            {component.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {component.tags.length > 2 && (
              <Badge variant="secondary" className="text-xs">
                +{component.tags.length - 2}
              </Badge>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <Button 
              className="w-full"
              variant={isPaid ? "default" : "outline"}
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleView();
              }}
            >
              {isPaid ? 'Buy Now' : 'Download Free'}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full text-xs"
              onClick={(e) => {
                e.stopPropagation();
                handleView();
              }}
            >
              View Details
            </Button>
          </div>
        </CardContent>
      </div>
    </Card>
  );
};

export default ComponentCard;
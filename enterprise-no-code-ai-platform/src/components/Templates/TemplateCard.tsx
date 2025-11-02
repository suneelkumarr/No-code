import React, { useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Star, 
  Download, 
  Eye, 
  Heart,
  Share2,
  ExternalLink,
  Crown,
  Zap,
  Play,
  Tag,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface TemplateCardProps {
  template: {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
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
    is_trending: boolean;
    is_new: boolean;
    demo_url?: string;
    license_type: string;
  };
  onPreview?: (template: any) => void;
  onInstall?: (template: any) => void;
  onFavorite?: (template: any) => void;
  onShare?: (template: any) => void;
  variant?: 'default' | 'compact' | 'featured';
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onPreview,
  onInstall,
  onFavorite,
  onShare,
  variant = 'default'
}) => {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    if (onFavorite) {
      onFavorite(template);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) {
      onShare(template);
    }
  };

  const handlePreview = () => {
    if (onPreview) {
      onPreview(template);
    }
  };

  const handleInstall = () => {
    if (onInstall) {
      onInstall(template);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  if (variant === 'compact') {
    return (
      <Card 
        className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
        onClick={handlePreview}
      >
        <div className="flex">
          <img
            src={template.preview_images[0]}
            alt={template.name}
            className="w-24 h-24 object-cover"
          />
          <CardContent className="p-4 flex-1">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm line-clamp-1">{template.name}</h3>
              <p className="text-xs text-gray-600 line-clamp-1">{template.author_name}</p>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {renderStars(template.rating_average)}
                  <span className="text-xs text-gray-500">
                    {template.rating_average} ({template.rating_count})
                  </span>
                </div>
                <Badge className={`text-xs ${template.is_free ? 'bg-blue-500' : 'bg-green-500'}`}>
                  {template.is_free ? 'Free' : `$${template.price}`}
                </Badge>
              </div>
            </div>
          </CardContent>
        </div>
      </Card>
    );
  }

  if (variant === 'featured') {
    return (
      <Card 
        className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105"
        onClick={handlePreview}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative">
          <img
            src={template.preview_images[0]}
            alt={template.name}
            className="w-full h-56 object-cover"
          />
          
          {/* Featured Badge */}
          <div className="absolute top-3 left-3">
            <Badge className="bg-yellow-500 text-white">
              <Crown className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          </div>

          {/* Price Badge */}
          <div className="absolute top-3 right-3">
            {template.is_free ? (
              <Badge className="bg-blue-500 text-white">Free</Badge>
            ) : (
              <Badge className="bg-green-500 text-white">${template.price}</Badge>
            )}
          </div>

          {/* Hover Overlay */}
          <div className={`absolute inset-0 bg-black bg-opacity-0 transition-all duration-300 ${
            isHovered ? 'bg-opacity-20' : ''
          } flex items-center justify-center`}>
            <div className={`opacity-0 transition-opacity duration-300 flex gap-2 ${
              isHovered ? 'opacity-100' : ''
            }`}>
              <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); handlePreview(); }}>
                <Eye className="w-4 h-4 mr-1" />
                Preview
              </Button>
              {template.demo_url && (
                <Button 
                  size="sm" 
                  variant="secondary" 
                  onClick={(e) => { e.stopPropagation(); window.open(template.demo_url, '_blank'); }}
                >
                  <Play className="w-4 h-4 mr-1" />
                  Demo
                </Button>
              )}
            </div>
          </div>
        </div>

        <CardContent className="p-5">
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-xl line-clamp-1 text-gray-900">{template.name}</h3>
              <p className="text-sm text-gray-500 mt-1">by {template.author_name}</p>
            </div>

            <p className="text-gray-600 line-clamp-2">{template.description}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {template.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  <Tag className="w-2 h-2 mr-1" />
                  {tag}
                </Badge>
              ))}
              {template.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{template.tags.length - 3} more
                </Badge>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-1">
                {renderStars(template.rating_average)}
                <span className="ml-1">
                  {template.rating_average} ({template.rating_count})
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Download className="w-3 h-3" />
                  {template.download_count}
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {template.view_count}
                </div>
              </div>
            </div>

            {/* Tech Stack */}
            <div className="text-xs text-gray-500">
              <span className="font-medium">Tech: </span>
              {template.tech_stack.slice(0, 2).join(', ')}
              {template.tech_stack.length > 2 && ' +' + (template.tech_stack.length - 2)}
            </div>

            {/* Action Button */}
            <Button 
              className="w-full" 
              onClick={(e) => { e.stopPropagation(); handleInstall(); }}
            >
              <Download className="w-4 h-4 mr-2" />
              {template.is_free ? 'Install Free' : `Buy $${template.price}`}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default variant
  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
      onClick={handlePreview}
    >
      <div className="relative">
        <img
          src={template.preview_images[0]}
          alt={template.name}
          className="w-full h-48 object-cover"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-2 flex-wrap">
          {template.is_featured && (
            <Badge className="bg-yellow-500 text-white">
              <Crown className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          )}
          {template.is_trending && (
            <Badge className="bg-red-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}
          {template.is_new && (
            <Badge className="bg-green-500 text-white">
              <Zap className="w-3 h-3 mr-1" />
              New
            </Badge>
          )}
        </div>

        {/* Action Buttons Overlay */}
        <div className="absolute top-2 right-2 flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="bg-white/80 hover:bg-white w-8 h-8 p-0"
            onClick={(e) => { e.stopPropagation(); handleFavorite(e); }}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current text-red-500' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="bg-white/80 hover:bg-white w-8 h-8 p-0"
            onClick={(e) => { e.stopPropagation(); handleShare(e); }}
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Price Badge */}
        <div className="absolute bottom-2 right-2">
          {template.is_free ? (
            <Badge className="bg-blue-500 text-white">Free</Badge>
          ) : (
            <Badge className="bg-green-500 text-white">${template.price}</Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">{template.name}</h3>
            <p className="text-sm text-gray-500">by {template.author_name}</p>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2">
            {template.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                <Tag className="w-2 h-2 mr-1" />
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              {renderStars(template.rating_average)}
              <span className="ml-1">
                {template.rating_average} ({template.rating_count})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Download className="w-3 h-3" />
                {template.download_count}
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {template.view_count}
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="text-xs text-gray-500">
            <span className="font-medium">Tech: </span>
            {template.tech_stack.slice(0, 2).join(', ')}
            {template.tech_stack.length > 2 && ' +' + (template.tech_stack.length - 2)}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={(e) => { e.stopPropagation(); handlePreview(); }}
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button 
              size="sm" 
              className="flex-1"
              onClick={(e) => { e.stopPropagation(); handleInstall(); }}
            >
              <Download className="w-4 h-4 mr-2" />
              {template.is_free ? 'Install' : 'Buy'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
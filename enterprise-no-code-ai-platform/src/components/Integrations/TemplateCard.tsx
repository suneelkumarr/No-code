import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Star, 
  Clock, 
  Users, 
  Zap, 
  ExternalLink, 
  Heart, 
  Bookmark,
  Play,
  Settings,
  Download,
  Eye,
  Copy,
  Check
} from 'lucide-react';

interface IntegrationTemplate {
  id: number;
  service_id: number;
  name: string;
  description: string;
  category: string;
  template_data: any;
  input_schema: any;
  output_schema: any;
  tags: string[];
  complexity_level: string;
  use_cases: string[];
  estimated_setup_time: number;
  popularity_score: number;
  is_official: boolean;
  is_featured: boolean;
  created_by: string;
  version: string;
  created_at: string;
  updated_at: string;
  service_name?: string;
  service_logo?: string;
}

interface TemplateCardProps {
  template: IntegrationTemplate;
  onConfigure?: (template: IntegrationTemplate) => void;
  onPreview?: (template: IntegrationTemplate) => void;
  onDuplicate?: (template: IntegrationTemplate) => void;
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onConfigure,
  onPreview,
  onDuplicate
}) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    // This would return appropriate icons based on category
    return Zap;
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // In a real app, this would call an API to save/remove bookmark
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    // In a real app, this would call an API to like/unlike
  };

  const handleCopy = () => {
    setCopied(true);
    // In a real app, this would copy template configuration
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getPopularityColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-gray-600';
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 hover:border-blue-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {template.service_logo ? (
              <img 
                src={template.service_logo} 
                alt={template.service_name}
                className="w-8 h-8 rounded-lg object-contain"
              />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {template.service_name?.charAt(0) || 'T'}
                </span>
              </div>
            )}
            <div>
              <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                {template.name}
              </CardTitle>
              <CardDescription className="text-sm">
                by {template.service_name}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            {template.is_official && (
              <Badge variant="secondary" className="text-xs">
                Official
              </Badge>
            )}
            {template.is_featured && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                <Star className="h-3 w-3 mr-1" />
                Featured
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 line-clamp-2">
          {template.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {template.tags.slice(0, 3).map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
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
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Star className="h-3 w-3" />
              <span className={getPopularityColor(template.popularity_score)}>
                {template.popularity_score}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{formatTime(template.estimated_setup_time)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-3 w-3" />
              <span>{template.use_cases.length} use cases</span>
            </div>
          </div>
          <Badge className={getComplexityColor(template.complexity_level)}>
            {template.complexity_level}
          </Badge>
        </div>

        {/* Use Cases Preview */}
        <div className="text-xs text-gray-600">
          <span className="font-medium">Use cases:</span> {template.use_cases.slice(0, 2).join(', ')}
          {template.use_cases.length > 2 && '...'}
        </div>

        {/* Version and Update Info */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>v{template.version}</span>
          <span>Updated {new Date(template.updated_at).toLocaleDateString()}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 pt-2 border-t">
          <Button 
            size="sm" 
            className="flex-1"
            onClick={() => onConfigure?.(template)}
          >
            <Settings className="h-3 w-3 mr-1" />
            Configure
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onPreview?.(template)}
          >
            <Eye className="h-3 w-3" />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleBookmark}
            className={isBookmarked ? 'bg-blue-50 text-blue-600' : ''}
          >
            <Bookmark className={`h-3 w-3 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleLike}
            className={isLiked ? 'text-red-500' : ''}
          >
            <Heart className={`h-3 w-3 ${isLiked ? 'fill-current' : ''}`} />
          </Button>
        </div>

        {/* Quick Actions Menu */}
        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onDuplicate?.(template)}
            className="text-xs"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3 mr-1" />}
            {copied ? 'Copied!' : 'Duplicate'}
          </Button>
          <Button variant="ghost" size="sm" className="text-xs">
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
          <Button variant="ghost" size="sm" className="text-xs">
            <ExternalLink className="h-3 w-3 mr-1" />
            Docs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TemplateCard;
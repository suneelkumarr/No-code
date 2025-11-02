/**
 * Featured Hero Component
 * 
 * Hero section for the marketplace homepage
 * Features:
 * - Hero image with component showcase
 * - Call-to-action buttons
 * - Statistics display
 * - Featured component carousel
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  Star, 
  Download, 
  Users, 
  ShoppingCart,
  TrendingUp,
  Zap,
  Shield,
  Globe
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';

interface HeroStats {
  totalComponents: number;
  totalSellers: number;
  totalDownloads: number;
  averageRating: number;
}

interface FeaturedComponent {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  rating: number;
  downloads: number;
  seller: string;
  badge: string;
}

const featuredComponents: FeaturedComponent[] = [
  {
    id: '1',
    name: 'Advanced Data Table',
    description: 'Powerful table component with sorting, filtering, and pagination',
    image: '/api/placeholder/300/200',
    price: 29,
    rating: 4.8,
    downloads: 2340,
    seller: 'ComponentCo',
    badge: 'Editor\'s Choice'
  },
  {
    id: '2',
    name: 'Modern Dashboard Kit',
    description: 'Complete dashboard template with charts and analytics',
    image: '/api/placeholder/300/200',
    price: 49,
    rating: 4.9,
    downloads: 1890,
    seller: 'DashboardPro',
    badge: 'Bestseller'
  },
  {
    id: '3',
    name: 'Interactive Charts Library',
    description: 'Beautiful charts with smooth animations and interactions',
    image: '/api/placeholder/300/200',
    price: 39,
    rating: 4.7,
    downloads: 3456,
    seller: 'ChartMaster',
    badge: 'Popular'
  }
];

export const FeaturedHero: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [stats] = useState<HeroStats>({
    totalComponents: 2847,
    totalSellers: 456,
    totalDownloads: 125000,
    averageRating: 4.6
  });

  // Auto-slide for featured components
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredComponents.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredComponents.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredComponents.length) % featuredComponents.length);
  };

  const handleGetStarted = () => {
    // Navigate to marketplace browse
    console.log('Get started clicked');
    // navigate('/marketplace');
  };

  const handleStartSelling = () => {
    // Navigate to seller dashboard
    console.log('Start selling clicked');
    // navigate('/seller/dashboard');
  };

  return (
    <div className="relative">
      {/* Main Hero Content */}
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Left Column - Text Content */}
        <div className="text-white space-y-8">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
              🚀 New Component Marketplace
            </Badge>
            
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
              Discover Premium
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                Component Library
              </span>
            </h1>
            
            <p className="text-xl text-blue-100 leading-relaxed max-w-lg">
              Find, download, and use high-quality components for your projects. 
              From UI elements to complete templates, everything you need in one place.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              size="lg" 
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-4 text-lg"
              onClick={handleGetStarted}
            >
              Browse Components
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-blue-600 font-semibold px-8 py-4 text-lg"
              onClick={handleStartSelling}
            >
              Start Selling
              <ShoppingCart className="w-5 h-5 ml-2" />
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Zap className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-sm text-blue-100">Fast Integration</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-sm text-blue-100">Secure & Licensed</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Globe className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-sm text-blue-100">Cross-Platform</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-sm text-blue-100">Always Updated</div>
            </div>
          </div>
        </div>

        {/* Right Column - Featured Components Showcase */}
        <div className="relative">
          <div className="relative h-96 rounded-xl overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20">
            {/* Current Slide */}
            <div className="absolute inset-0 transition-all duration-500 transform">
              {featuredComponents.map((component, index) => (
                <div
                  key={component.id}
                  className={`absolute inset-0 transition-all duration-500 ${
                    index === currentSlide 
                      ? 'opacity-100 transform translate-x-0' 
                      : index < currentSlide 
                        ? 'opacity-0 transform -translate-x-full'
                        : 'opacity-0 transform translate-x-full'
                  }`}
                >
                  <div className="h-full p-6 flex flex-col justify-between text-white">
                    <div>
                      <Badge className="mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                        {component.badge}
                      </Badge>
                      
                      <h3 className="text-2xl font-bold mb-2">{component.name}</h3>
                      <p className="text-blue-100 mb-4">{component.description}</p>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span>{component.rating}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Download className="w-4 h-4" />
                          <span>{(component.downloads / 1000).toFixed(1)}k</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-right">
                        <div className="text-2xl font-bold">${component.price}</div>
                        <div className="text-sm text-blue-100">by {component.seller}</div>
                      </div>
                      
                      <Button size="sm" className="bg-white text-blue-600 hover:bg-blue-50">
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation Dots */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
              {featuredComponents.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentSlide ? 'bg-white' : 'bg-white/50'
                  }`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>

          {/* Navigation Arrows */}
          <button
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-all"
            onClick={prevSlide}
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-all"
            onClick={nextSlide}
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="text-center text-white">
          <div className="text-3xl font-bold mb-2">
            {stats.totalComponents.toLocaleString()}+
          </div>
          <div className="text-blue-200">Components</div>
        </div>
        
        <div className="text-center text-white">
          <div className="text-3xl font-bold mb-2">
            {stats.totalSellers.toLocaleString()}+
          </div>
          <div className="text-blue-200">Verified Sellers</div>
        </div>
        
        <div className="text-center text-white">
          <div className="text-3xl font-bold mb-2">
            {(stats.totalDownloads / 1000).toFixed(0)}k+
          </div>
          <div className="text-blue-200">Downloads</div>
        </div>
        
        <div className="text-center text-white">
          <div className="flex items-center justify-center gap-1 mb-2">
            <Users className="w-6 h-6 text-yellow-400" />
            <span className="text-3xl font-bold">{stats.averageRating}</span>
          </div>
          <div className="text-blue-200">Average Rating</div>
        </div>
      </div>

      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-white/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-white/10 to-transparent rounded-full translate-y-1/2 -translate-x-1/2" />
    </div>
  );
};

export default FeaturedHero;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Badge } from '../ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Download,
  Users,
  Star,
  Eye,
  DollarSign,
  Calendar,
  Smartphone,
  Apple,
  PlayCircle,
  Target,
  Search,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface AnalyticsData {
  downloads: { value: number; change: number; trend: 'up' | 'down' };
  revenue: { value: number; change: number; trend: 'up' | 'down' };
  rating: { value: number; change: number; trend: 'up' | 'down' };
  reviews: { value: number; change: number; trend: 'up' | 'down' };
  activeUsers: { value: number; change: number; trend: 'up' | 'down' };
  conversionRate: { value: number; change: number; trend: 'up' | 'down' };
}

interface StorePerformance {
  store: string;
  downloads: number;
  revenue: number;
  rating: number;
  ranking: number;
  category: string;
  change24h: number;
}

interface KeywordRanking {
  keyword: string;
  position: number;
  searchVolume: number;
  difficulty: number;
  trend: 'up' | 'down' | 'stable';
  change: number;
}

interface ReviewSentiment {
  positive: number;
  negative: number;
  neutral: number;
  total: number;
}

const AppStoreAnalytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedApp, setSelectedApp] = useState('all');
  const [selectedStore, setSelectedStore] = useState('all');
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    downloads: { value: 156432, change: 12.5, trend: 'up' },
    revenue: { value: 45230, change: -3.2, trend: 'down' },
    rating: { value: 4.2, change: 0.1, trend: 'up' },
    reviews: { value: 1247, change: 8.3, trend: 'up' },
    activeUsers: { value: 23567, change: 15.7, trend: 'up' },
    conversionRate: { value: 3.4, change: 0.5, trend: 'up' }
  });

  const [storePerformance, setStorePerformance] = useState<StorePerformance[]>([
    {
      store: 'apple_app_store',
      downloads: 98432,
      revenue: 32100,
      rating: 4.3,
      ranking: 15,
      category: 'Productivity',
      change24h: 5.2
    },
    {
      store: 'google_play_store',
      downloads: 58000,
      revenue: 13130,
      rating: 4.1,
      ranking: 22,
      category: 'Productivity',
      change24h: -2.1
    }
  ]);

  const [keywordRankings, setKeywordRankings] = useState<KeywordRanking[]>([
    {
      keyword: 'task management',
      position: 3,
      searchVolume: 12000,
      difficulty: 65,
      trend: 'up',
      change: 2
    },
    {
      keyword: 'productivity app',
      position: 7,
      searchVolume: 8500,
      difficulty: 78,
      trend: 'down',
      change: -1
    },
    {
      keyword: 'team collaboration',
      position: 12,
      searchVolume: 6200,
      difficulty: 55,
      trend: 'stable',
      change: 0
    },
    {
      keyword: 'project management',
      position: 8,
      searchVolume: 15000,
      difficulty: 82,
      trend: 'up',
      change: 3
    }
  ]);

  const [reviewSentiment, setReviewSentiment] = useState<ReviewSentiment>({
    positive: 72,
    negative: 18,
    neutral: 10,
    total: 1247
  });

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-4 h-4" />;
      case 'google_play_store': return <PlayCircle className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (trend: 'up' | 'down') => {
    return trend === 'up' ? 
      <ArrowUp className="w-3 h-3 text-green-600" /> : 
      <ArrowDown className="w-3 h-3 text-red-600" />;
  };

  const getTrendColor = (trend: 'up' | 'down') => {
    return trend === 'up' ? 'text-green-600' : 'text-red-600';
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">App Store Analytics</h2>
          <p className="text-gray-600 mt-1">
            Track performance metrics across all app stores
          </p>
        </div>
        
        <div className="flex space-x-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedApp} onValueChange={setSelectedApp}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Apps</SelectItem>
              <SelectItem value="taskmaster">TaskMaster Pro</SelectItem>
              <SelectItem value="budgettracker">BudgetTracker</SelectItem>
              <SelectItem value="healthmonitor">HealthMonitor</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedStore} onValueChange={setSelectedStore}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stores</SelectItem>
              <SelectItem value="apple_app_store">App Store</SelectItem>
              <SelectItem value="google_play_store">Play Store</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Downloads</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(analytics.downloads.value)}
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.downloads.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.downloads.trend)}`}>
                    {Math.abs(analytics.downloads.change)}%
                  </span>
                </div>
              </div>
              <Download className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(analytics.revenue.value)}
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.revenue.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.revenue.trend)}`}>
                    {Math.abs(analytics.revenue.change)}%
                  </span>
                </div>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics.rating.value.toFixed(1)}
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.rating.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.rating.trend)}`}>
                    {Math.abs(analytics.rating.change)}
                  </span>
                </div>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reviews</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(analytics.reviews.value)}
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.reviews.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.reviews.trend)}`}>
                    {Math.abs(analytics.reviews.change)}%
                  </span>
                </div>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(analytics.activeUsers.value)}
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.activeUsers.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.activeUsers.trend)}`}>
                    {Math.abs(analytics.activeUsers.change)}%
                  </span>
                </div>
              </div>
              <Users className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conversion</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics.conversionRate.value.toFixed(1)}%
                </p>
                <div className="flex items-center mt-1">
                  {getTrendIcon(analytics.conversionRate.trend)}
                  <span className={`text-sm ml-1 ${getTrendColor(analytics.conversionRate.trend)}`}>
                    {Math.abs(analytics.conversionRate.change)}%
                  </span>
                </div>
              </div>
              <Target className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="aso">ASO & Keywords</TabsTrigger>
          <TabsTrigger value="reviews">Review Analytics</TabsTrigger>
          <TabsTrigger value="comparison">Store Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Download Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Download Trends</CardTitle>
                <CardDescription>Daily download performance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Download trend chart</p>
                    <p className="text-sm text-gray-500">Interactive chart will be rendered here</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Revenue Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Analytics</CardTitle>
                <CardDescription>Revenue breakdown by store and time period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Revenue analytics chart</p>
                    <p className="text-sm text-gray-500">Interactive chart will be rendered here</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="aso" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Keyword Rankings</CardTitle>
              <CardDescription>Track your app's ranking for important keywords</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {keywordRankings.map((keyword, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Badge variant={keyword.position <= 3 ? 'default' : 'secondary'}>
                          #{keyword.position}
                        </Badge>
                        <Search className="w-4 h-4 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium">{keyword.keyword}</p>
                        <p className="text-sm text-gray-600">
                          {formatNumber(keyword.searchVolume)} searches/month
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Difficulty</p>
                        <p className="font-medium">{keyword.difficulty}%</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(keyword.trend)}
                        <span className={`text-sm ${getTrendColor(keyword.trend)}`}>
                          {keyword.change !== 0 ? keyword.change : 'No change'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Review Sentiment */}
            <Card>
              <CardHeader>
                <CardTitle>Review Sentiment</CardTitle>
                <CardDescription>Breakdown of review sentiment over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Positive</span>
                    <span className="text-sm text-green-600">{reviewSentiment.positive}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{width: `${reviewSentiment.positive}%`}}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Negative</span>
                    <span className="text-sm text-red-600">{reviewSentiment.negative}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-600 h-2 rounded-full" style={{width: `${reviewSentiment.negative}%`}}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Neutral</span>
                    <span className="text-sm text-gray-600">{reviewSentiment.neutral}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gray-600 h-2 rounded-full" style={{width: `${reviewSentiment.neutral}%`}}></div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-sm text-gray-600">Total Reviews: {reviewSentiment.total}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
                <CardDescription>Latest customer feedback</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-green-500 pl-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex text-yellow-400">
                        {'★★★★★'.split('').map((star, i) => (
                          <span key={i}>{star}</span>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">2 days ago</span>
                    </div>
                    <p className="text-sm text-gray-900">
                      "Great app for managing tasks! The team collaboration features are amazing."
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-yellow-500 pl-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex text-yellow-400">
                        {'★★★☆☆'.split('').map((star, i) => (
                          <span key={i}>{star}</span>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">1 week ago</span>
                    </div>
                    <p className="text-sm text-gray-900">
                      "Good app but could use better sync. Overall satisfied with the features."
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-red-500 pl-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex text-yellow-400">
                        {'★★☆☆☆'.split('').map((star, i) => (
                          <span key={i}>{star}</span>
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">2 weeks ago</span>
                    </div>
                    <p className="text-sm text-gray-900">
                      "App crashes frequently on startup. Needs more stability."
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Store Performance Comparison</CardTitle>
              <CardDescription>Compare performance metrics across different app stores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {storePerformance.map((store, index) => (
                  <div key={index} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {getStoreIcon(store.store)}
                        <div>
                          <h3 className="font-semibold text-lg">
                            {store.store === 'apple_app_store' ? 'Apple App Store' : 'Google Play Store'}
                          </h3>
                          <p className="text-sm text-gray-600">{store.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">24h Change:</span>
                        <span className={`text-sm font-medium ${store.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {store.change24h >= 0 ? '+' : ''}{store.change24h}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatNumber(store.downloads)}
                        </p>
                        <p className="text-sm text-gray-600">Downloads</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatCurrency(store.revenue)}
                        </p>
                        <p className="text-sm text-gray-600">Revenue</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {store.rating.toFixed(1)}
                        </p>
                        <p className="text-sm text-gray-600">Rating</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          #{store.ranking}
                        </p>
                        <p className="text-sm text-gray-600">Ranking</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppStoreAnalytics;
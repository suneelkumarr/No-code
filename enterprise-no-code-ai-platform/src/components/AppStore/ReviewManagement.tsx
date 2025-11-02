import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Star, 
  MessageSquare, 
  Search, 
  Filter,
  Reply,
  Flag,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Clock,
  Apple,
  PlayCircle,
  Smartphone,
  BarChart3,
  Users,
  Calendar
} from 'lucide-react';

interface Review {
  id: string;
  appName: string;
  storeType: 'apple_app_store' | 'google_play_store';
  reviewerName: string;
  reviewerUrl?: string;
  rating: number;
  title?: string;
  reviewText: string;
  appVersion: string;
  deviceType?: string;
  osVersion?: string;
  helpfulCount: number;
  unhelpfulCount: number;
  developerResponse?: string;
  developerResponseDate?: string;
  isFeatured: boolean;
  flaggedAsInappropriate: boolean;
  status: 'new' | 'reviewed' | 'responded' | 'flagged';
  createdAt: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface ReviewMetrics {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  sentimentBreakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
  responseRate: number;
  averageResponseTime: number;
  topIssues: Array<{
    category: string;
    count: number;
    trend: 'up' | 'down' | 'stable';
  }>;
}

const ReviewManagement: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [metrics, setMetrics] = useState<ReviewMetrics>({
    totalReviews: 0,
    averageRating: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    sentimentBreakdown: { positive: 0, negative: 0, neutral: 0 },
    responseRate: 0,
    averageResponseTime: 0,
    topIssues: []
  });

  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [showResponseDialog, setShowResponseDialog] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, searchTerm, ratingFilter, statusFilter, storeFilter, sentimentFilter]);

  const fetchReviews = async () => {
    try {
      // Simulate API call
      setTimeout(() => {
        const mockReviews: Review[] = [
          {
            id: '1',
            appName: 'TaskMaster Pro',
            storeType: 'apple_app_store',
            reviewerName: 'John Doe',
            rating: 5,
            title: 'Amazing app!',
            reviewText: 'This app has completely transformed how our team manages tasks. The new collaboration features are fantastic and the interface is intuitive.',
            appVersion: '2.1.0',
            deviceType: 'iPhone 14 Pro',
            osVersion: 'iOS 17.0',
            helpfulCount: 12,
            unhelpfulCount: 0,
            isFeatured: true,
            flaggedAsInappropriate: false,
            status: 'responded',
            createdAt: '2025-10-20',
            sentiment: 'positive',
            priority: 'low',
            developerResponse: 'Thank you so much for the positive feedback! We\'re thrilled that TaskMaster Pro is helping your team.',
            developerResponseDate: '2025-10-21'
          },
          {
            id: '2',
            appName: 'TaskMaster Pro',
            storeType: 'google_play_store',
            reviewerName: 'Jane Smith',
            rating: 2,
            title: 'App keeps crashing',
            reviewText: 'Since the latest update, the app crashes every time I try to sync with my team. Very frustrating experience.',
            appVersion: '2.1.0',
            deviceType: 'Samsung Galaxy S23',
            osVersion: 'Android 13',
            helpfulCount: 5,
            unhelpfulCount: 1,
            isFeatured: false,
            flaggedAsInappropriate: false,
            status: 'new',
            createdAt: '2025-10-19',
            sentiment: 'negative',
            priority: 'critical'
          },
          {
            id: '3',
            appName: 'BudgetTracker',
            storeType: 'apple_app_store',
            reviewerName: 'Mike Johnson',
            rating: 4,
            title: 'Good features, needs UI improvements',
            reviewText: 'The budgeting features are comprehensive but the UI could be more user-friendly. Overall satisfied with functionality.',
            appVersion: '1.5.2',
            deviceType: 'iPhone 13',
            osVersion: 'iOS 16.6',
            helpfulCount: 8,
            unhelpfulCount: 2,
            isFeatured: false,
            flaggedAsInappropriate: false,
            status: 'reviewed',
            createdAt: '2025-10-18',
            sentiment: 'neutral',
            priority: 'medium'
          },
          {
            id: '4',
            appName: 'HealthMonitor',
            storeType: 'google_play_store',
            reviewerName: 'Sarah Wilson',
            rating: 1,
            title: 'Worst app ever',
            reviewText: 'This app doesn\'t work at all. Complete waste of money. I want a full refund immediately.',
            appVersion: '3.0.1',
            deviceType: 'Pixel 7',
            osVersion: 'Android 13',
            helpfulCount: 0,
            unhelpfulCount: 15,
            isFeatured: false,
            flaggedAsInappropriate: true,
            status: 'flagged',
            createdAt: '2025-10-17',
            sentiment: 'negative',
            priority: 'high'
          }
        ];

        setReviews(mockReviews);
        calculateMetrics(mockReviews);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      setLoading(false);
    }
  };

  const calculateMetrics = (reviewList: Review[]) => {
    const totalReviews = reviewList.length;
    const averageRating = reviewList.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    
    const ratingDistribution = reviewList.reduce((acc, review) => {
      acc[review.rating as keyof typeof acc]++;
      return acc;
    }, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });

    const sentimentBreakdown = reviewList.reduce((acc, review) => {
      acc[review.sentiment]++;
      return acc;
    }, { positive: 0, negative: 0, neutral: 0 });

    const responseRate = (reviewList.filter(r => r.developerResponse).length / totalReviews) * 100;
    
    const topIssues = [
      { category: 'App Crashes', count: 3, trend: 'up' as const },
      { category: 'UI/UX Issues', count: 2, trend: 'stable' as const },
      { category: 'Sync Problems', count: 2, trend: 'down' as const }
    ];

    setMetrics({
      totalReviews,
      averageRating,
      ratingDistribution,
      sentimentBreakdown,
      responseRate,
      averageResponseTime: 24, // hours
      topIssues
    });
  };

  const filterReviews = () => {
    let filtered = reviews;

    if (searchTerm) {
      filtered = filtered.filter(review => 
        review.reviewText.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.reviewerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (review.title && review.title.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (ratingFilter !== 'all') {
      filtered = filtered.filter(review => review.rating === parseInt(ratingFilter));
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(review => review.status === statusFilter);
    }

    if (storeFilter !== 'all') {
      filtered = filtered.filter(review => review.storeType === storeFilter);
    }

    if (sentimentFilter !== 'all') {
      filtered = filtered.filter(review => review.sentiment === sentimentFilter);
    }

    setFilteredReviews(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-red-100 text-red-800';
      case 'reviewed': return 'bg-yellow-100 text-yellow-800';
      case 'responded': return 'bg-green-100 text-green-800';
      case 'flagged': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      case 'neutral': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-4 h-4" />;
      case 'google_play_store': return <PlayCircle className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  const handleResponse = async () => {
    if (!selectedReview) return;

    try {
      // Simulate API call
      const updatedReview = {
        ...selectedReview,
        developerResponse: responseText,
        developerResponseDate: new Date().toISOString().split('T')[0],
        status: 'responded' as const
      };

      setReviews(prev => prev.map(review => 
        review.id === selectedReview.id ? updatedReview : review
      ));

      setShowResponseDialog(false);
      setResponseText('');
      setSelectedReview(null);
    } catch (error) {
      console.error('Failed to respond to review:', error);
    }
  };

  const handleFlagReview = (reviewId: string) => {
    setReviews(prev => prev.map(review =>
      review.id === reviewId
        ? { ...review, flaggedAsInappropriate: true, status: 'flagged' as const }
        : review
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Review Management</h2>
          <p className="text-gray-600 mt-1">
            Monitor and respond to app store reviews across all platforms
          </p>
        </div>
      </div>

      {/* Review Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalReviews}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.averageRating.toFixed(1)}
                </p>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Response Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.responseRate.toFixed(0)}%
                </p>
              </div>
              <Reply className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.averageResponseTime}h
                </p>
              </div>
              <Clock className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Positive</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.sentimentBreakdown.positive}
                </p>
              </div>
              <ThumbsUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Negative</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.sentimentBreakdown.negative}
                </p>
              </div>
              <ThumbsDown className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="reviews" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="w-full sm:w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="5">5 Stars</SelectItem>
                    <SelectItem value="4">4 Stars</SelectItem>
                    <SelectItem value="3">3 Stars</SelectItem>
                    <SelectItem value="2">2 Stars</SelectItem>
                    <SelectItem value="1">1 Star</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="responded">Responded</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sentiment</SelectItem>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={storeFilter} onValueChange={setStoreFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stores</SelectItem>
                    <SelectItem value="apple_app_store">App Store</SelectItem>
                    <SelectItem value="google_play_store">Play Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Reviews List */}
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <Card key={review.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        {getStoreIcon(review.storeType)}
                        <span className="text-sm font-medium">{review.appName}</span>
                      </div>
                      <Badge className={getStatusColor(review.status)}>
                        {review.status}
                      </Badge>
                      <Badge className={getPriorityColor(review.priority)}>
                        {review.priority}
                      </Badge>
                      {review.isFeatured && (
                        <Badge variant="outline">
                          Featured
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      {review.createdAt}
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex text-yellow-400">
                          {'★'.repeat(review.rating)}
                          {'☆'.repeat(5 - review.rating)}
                        </div>
                        <span className={`text-sm font-medium ${getSentimentColor(review.sentiment)}`}>
                          {review.sentiment}
                        </span>
                      </div>
                      
                      {review.title && (
                        <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                      )}
                      
                      <p className="text-gray-700 mb-3">{review.reviewText}</p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>By {review.reviewerName}</span>
                        <span>v{review.appVersion}</span>
                        {review.deviceType && <span>{review.deviceType}</span>}
                      </div>

                      {review.developerResponse && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                          <div className="flex items-center space-x-2 mb-2">
                            <Reply className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-900">Developer Response</span>
                            <span className="text-xs text-blue-600">
                              {review.developerResponseDate}
                            </span>
                          </div>
                          <p className="text-blue-800">{review.developerResponse}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{review.helpfulCount} helpful</span>
                      </div>
                      
                      {!review.developerResponse && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedReview(review);
                            setShowResponseDialog(true);
                          }}
                        >
                          <Reply className="w-3 h-3 mr-1" />
                          Respond
                        </Button>
                      )}
                      
                      {!review.flaggedAsInappropriate && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleFlagReview(review.id)}
                        >
                          <Flag className="w-3 h-3 mr-1" />
                          Flag
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredReviews.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
                <p className="text-gray-600">
                  Try adjusting your filters or search terms
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rating Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Rating Distribution</CardTitle>
                <CardDescription>Breakdown of reviews by star rating</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(metrics.ratingDistribution).reverse().map(([rating, count]) => (
                    <div key={rating} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{rating} stars</span>
                        <div className="flex text-yellow-400">
                          {'★'.repeat(parseInt(rating))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{width: `${(count / metrics.totalReviews) * 100}%`}}
                          ></div>
                        </div>
                        <span className="text-sm font-medium w-8">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Issues */}
            <Card>
              <CardHeader>
                <CardTitle>Top Issues</CardTitle>
                <CardDescription>Most common issues reported by users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics.topIssues.map((issue, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{issue.category}</p>
                        <p className="text-sm text-gray-600">{issue.count} mentions</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {issue.trend === 'up' ? (
                          <TrendingUp className="w-4 h-4 text-red-600" />
                        ) : issue.trend === 'down' ? (
                          <TrendingDown className="w-4 h-4 text-green-600" />
                        ) : (
                          <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Review Settings</CardTitle>
              <CardDescription>Configure review management preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Review Settings</h3>
                <p className="text-gray-600 mb-4">
                  Configure automatic responses, notifications, and review policies
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Configure Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Response Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Respond to Review</DialogTitle>
            <DialogDescription>
              Write a professional response to this review
            </DialogDescription>
          </DialogHeader>
          
          {selectedReview && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="flex text-yellow-400">
                    {'★'.repeat(selectedReview.rating)}
                  </div>
                  <span className="text-sm font-medium">{selectedReview.reviewerName}</span>
                </div>
                <p className="text-sm text-gray-700">{selectedReview.reviewText}</p>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="response">Your Response</Label>
                <Textarea
                  id="response"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Thank you for your feedback..."
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleResponse} disabled={!responseText.trim()}>
              Send Response
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReviewManagement;
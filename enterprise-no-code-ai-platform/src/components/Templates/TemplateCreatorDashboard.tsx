import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Download, 
  Star, 
  TrendingUp,
  DollarSign,
  Calendar,
  Users,
  BarChart3,
  Settings,
  FileText,
  Image,
  Tag,
  ExternalLink,
  Filter,
  Search,
  MoreHorizontal,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  MessageSquare
} from 'lucide-react';

interface CreatorStats {
  total_templates: number;
  total_downloads: number;
  total_revenue: number;
  total_views: number;
  average_rating: number;
  pending_reviews: number;
  approved_templates: number;
  draft_templates: number;
}

interface TemplateAnalytics {
  id: string;
  name: string;
  slug: string;
  status: string;
  downloads: number;
  views: number;
  revenue: number;
  rating: number;
  rating_count: number;
  revenue_growth: number;
  download_growth: number;
  view_growth: number;
  conversion_rate: number;
}

interface CreatorDashboardProps {
  creatorId: string;
}

export const TemplateCreatorDashboard: React.FC<CreatorDashboardProps> = ({
  creatorId
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<CreatorStats | null>(null);
  const [templates, setTemplates] = useState<TemplateAnalytics[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<TemplateAnalytics[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('downloads');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [creatorId]);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, statusFilter, sortBy]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock stats data
      const mockStats: CreatorStats = {
        total_templates: 12,
        total_downloads: 45672,
        total_revenue: 8745.99,
        total_views: 156780,
        average_rating: 4.6,
        pending_reviews: 2,
        approved_templates: 9,
        draft_templates: 3
      };

      // Mock templates data
      const mockTemplates: TemplateAnalytics[] = [
        {
          id: '1',
          name: 'E-commerce Dashboard',
          slug: 'ecommerce-dashboard',
          status: 'approved',
          downloads: 1247,
          views: 3891,
          revenue: 1247.50,
          rating: 4.8,
          rating_count: 89,
          revenue_growth: 15.3,
          download_growth: 8.2,
          view_growth: 12.1,
          conversion_rate: 32.0
        },
        {
          id: '2',
          name: 'Modern E-commerce Template',
          slug: 'modern-ecommerce',
          status: 'approved',
          downloads: 2156,
          views: 6789,
          revenue: 2156.00,
          rating: 4.9,
          rating_count: 234,
          revenue_growth: 22.7,
          download_growth: 18.4,
          view_growth: 31.2,
          conversion_rate: 31.8
        },
        {
          id: '3',
          name: 'Customer Support Workflow',
          slug: 'customer-support-workflow',
          status: 'approved',
          downloads: 892,
          views: 1456,
          revenue: 0.00,
          rating: 4.6,
          rating_count: 67,
          revenue_growth: 0,
          download_growth: -5.2,
          view_growth: 3.1,
          conversion_rate: 61.3
        },
        {
          id: '4',
          name: 'AI Analytics Platform',
          slug: 'ai-analytics-platform',
          status: 'pending_review',
          downloads: 0,
          views: 234,
          revenue: 0.00,
          rating: 0,
          rating_count: 0,
          revenue_growth: 0,
          download_growth: 0,
          view_growth: 0,
          conversion_rate: 0
        },
        {
          id: '5',
          name: 'Marketing Landing Page',
          slug: 'marketing-landing-page',
          status: 'draft',
          downloads: 0,
          views: 0,
          revenue: 0.00,
          rating: 0,
          rating_count: 0,
          revenue_growth: 0,
          download_growth: 0,
          view_growth: 0,
          conversion_rate: 0
        }
      ];

      setStats(mockStats);
      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.slug.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(template => template.status === statusFilter);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'downloads':
          return b.downloads - a.downloads;
        case 'revenue':
          return b.revenue - a.revenue;
        case 'rating':
          return b.rating - a.rating;
        case 'views':
          return b.views - a.views;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredTemplates(filtered);
  };

  const handleCreateTemplate = () => {
    // Navigate to template creation page
    console.log('Create new template');
  };

  const handleEditTemplate = (templateId: string) => {
    // Navigate to template edit page
    console.log('Edit template:', templateId);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      // Delete template logic
      setTemplates(prev => prev.filter(t => t.id !== templateId));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending_review':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Review</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'draft':
        return <Badge variant="outline">Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderStatsOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Templates</p>
              <p className="text-2xl font-bold">{stats?.total_templates}</p>
              <p className="text-sm text-green-600 flex items-center mt-1">
                <ArrowUp className="w-3 h-3 mr-1" />
                {stats?.approved_templates} approved
              </p>
            </div>
            <FileText className="w-8 h-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Downloads</p>
              <p className="text-2xl font-bold">{stats?.total_downloads.toLocaleString()}</p>
              <p className="text-sm text-green-600 flex items-center mt-1">
                <ArrowUp className="w-3 h-3 mr-1" />
                +12.3% this month
              </p>
            </div>
            <Download className="w-8 h-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold">${stats?.total_revenue.toLocaleString()}</p>
              <p className="text-sm text-green-600 flex items-center mt-1">
                <ArrowUp className="w-3 h-3 mr-1" />
                +18.7% this month
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-yellow-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold">{stats?.average_rating}</p>
              <p className="text-sm text-gray-600 flex items-center mt-1">
                <Star className="w-3 h-3 mr-1 fill-current text-yellow-400" />
                From 390 reviews
              </p>
            </div>
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTemplatesTable = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>My Templates</CardTitle>
            <CardDescription>
              Manage and monitor your template performance
            </CardDescription>
          </div>
          <Button onClick={handleCreateTemplate}>
            <Plus className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending_review">Pending Review</option>
            <option value="draft">Draft</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="downloads">Most Downloaded</option>
            <option value="revenue">Highest Revenue</option>
            <option value="rating">Highest Rated</option>
            <option value="views">Most Viewed</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        {/* Templates List */}
        <div className="space-y-4">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold">{template.name}</h3>
                    {getStatusBadge(template.status)}
                    <Badge variant="outline" className="text-xs">
                      {template.slug}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Downloads</span>
                      <div className="font-medium flex items-center gap-1">
                        {template.downloads.toLocaleString()}
                        {template.download_growth > 0 && (
                          <span className="text-green-600 text-xs">
                            +{template.download_growth}%
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Views</span>
                      <div className="font-medium flex items-center gap-1">
                        {template.views.toLocaleString()}
                        {template.view_growth > 0 && (
                          <span className="text-green-600 text-xs">
                            +{template.view_growth}%
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Revenue</span>
                      <div className="font-medium flex items-center gap-1">
                        ${template.revenue.toLocaleString()}
                        {template.revenue_growth > 0 && (
                          <span className="text-green-600 text-xs">
                            +{template.revenue_growth}%
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Rating</span>
                      <div className="font-medium flex items-center gap-1">
                        {template.rating > 0 ? (
                          <>
                            {template.rating}
                            <Star className="w-3 h-3 fill-current text-yellow-400" />
                          </>
                        ) : (
                          'N/A'
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Conversion</span>
                      <div className="font-medium">{template.conversion_rate.toFixed(1)}%</div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Reviews</span>
                      <div className="font-medium">{template.rating_count}</div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleEditTemplate(template.id)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDeleteTemplate(template.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600 mb-4">
              Create your first template to get started
            </p>
            <Button onClick={handleCreateTemplate}>
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderAnalytics = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
          <CardDescription>Monthly revenue over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { month: 'Oct 2024', revenue: 1247, growth: 15.3 },
              { month: 'Nov 2024', revenue: 1389, growth: 11.4 },
              { month: 'Dec 2024', revenue: 1567, growth: 12.8 },
              { month: 'Jan 2024', revenue: 1734, growth: 10.7 },
              { month: 'Feb 2024', revenue: 1923, growth: 10.9 },
              { month: 'Mar 2024', revenue: 2189, growth: 13.8 }
            ].map((item) => (
              <div key={item.month} className="flex items-center justify-between">
                <span className="text-sm font-medium">{item.month}</span>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">${item.revenue}</span>
                  <span className="text-green-600 text-sm">+{item.growth}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Templates</CardTitle>
          <CardDescription>Based on download count this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {templates
              .filter(t => t.status === 'approved')
              .sort((a, b) => b.downloads - a.downloads)
              .slice(0, 5)
              .map((template, index) => (
                <div key={template.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium">{template.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">{template.downloads} downloads</span>
                    <Badge variant="outline">{template.status}</Badge>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>Template discovery to installation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { stage: 'Views', count: 15678, percentage: 100 },
              { stage: 'Detail Views', count: 4567, percentage: 29.1 },
              { stage: 'Downloads', count: 1456, percentage: 9.3 },
              { stage: 'Installations', count: 1234, percentage: 7.9 }
            ].map((stage) => (
              <div key={stage.stage} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{stage.stage}</span>
                  <span className="text-gray-600">{stage.count.toLocaleString()}</span>
                </div>
                <Progress value={stage.percentage} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews</CardTitle>
          <CardDescription>Latest customer feedback</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                template: 'E-commerce Dashboard',
                reviewer: 'John Smith',
                rating: 5,
                comment: 'Excellent template, exactly what we needed!',
                date: '2024-02-20'
              },
              {
                template: 'Modern E-commerce',
                reviewer: 'Sarah Johnson',
                rating: 4,
                comment: 'Great design, easy to customize',
                date: '2024-02-18'
              },
              {
                template: 'Support Workflow',
                reviewer: 'Mike Chen',
                rating: 5,
                comment: 'Perfect for our customer support team',
                date: '2024-02-15'
              }
            ].map((review, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{review.template}</span>
                  <span className="text-xs text-gray-500">{review.date}</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">{review.comment}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">by {review.reviewer}</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderReviews = () => (
    <Card>
      <CardHeader>
        <CardTitle>Review Management</CardTitle>
        <CardDescription>Moderate and respond to customer reviews</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {[
            {
              id: '1',
              template: 'E-commerce Dashboard',
              reviewer: 'Alex Wilson',
              rating: 2,
              comment: 'The template has some bugs and the documentation is unclear.',
              date: '2024-02-22',
              status: 'pending',
              verified: true
            },
            {
              id: '2',
              template: 'Modern E-commerce',
              reviewer: 'Lisa Brown',
              rating: 5,
              comment: 'Amazing template! Saved us weeks of development time.',
              date: '2024-02-21',
              status: 'approved',
              verified: true
            },
            {
              id: '3',
              template: 'Support Workflow',
              reviewer: 'David Lee',
              rating: 4,
              comment: 'Good overall, but the mobile layout could be improved.',
              date: '2024-02-20',
              status: 'approved',
              verified: false
            }
          ].map((review) => (
            <div key={review.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{review.template}</span>
                    <Badge variant={review.verified ? "default" : "outline"}>
                      {review.verified ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>by {review.reviewer}</span>
                    <span>•</span>
                    <span>{review.date}</span>
                  </div>
                </div>
                <Badge variant={review.status === 'approved' ? 'default' : 'secondary'}>
                  {review.status}
                </Badge>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              
              <p className="text-gray-700 mb-3">{review.comment}</p>
              
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">Approve</Button>
                <Button variant="outline" size="sm">Reject</Button>
                <Button variant="outline" size="sm">Reply</Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Creator Dashboard</h1>
              <p className="text-gray-600">Manage your templates and track performance</p>
            </div>
            <Button onClick={handleCreateTemplate}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Template
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        {stats && renderStatsOverview()}

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {renderTemplatesTable()}
              </div>
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Template
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      View Analytics
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Settings className="w-4 h-4 mr-2" />
                      Account Settings
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <FileText className="w-4 h-4 mr-2" />
                      Documentation
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Approved</span>
                      <Badge variant="default">{stats?.approved_templates}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Pending Review</span>
                      <Badge variant="secondary">{stats?.pending_reviews}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Draft</span>
                      <Badge variant="outline">{stats?.draft_templates}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="templates">
            {renderTemplatesTable()}
          </TabsContent>

          <TabsContent value="analytics">
            {renderAnalytics()}
          </TabsContent>

          <TabsContent value="reviews">
            {renderReviews()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
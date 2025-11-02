import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  Smartphone, 
  Apple, 
  PlayCircle, 
  TrendingUp, 
  Star, 
  Users, 
  BarChart3,
  Upload,
  Settings,
  Shield,
  TestTube,
  Download
} from 'lucide-react';

interface AppStoreDashboardProps {
  className?: string;
}

interface AppMetrics {
  totalApps: number;
  activeDistributions: number;
  totalDownloads: number;
  averageRating: number;
  pendingApprovals: number;
  activeBetaTests: number;
}

interface RecentApp {
  id: string;
  name: string;
  version: string;
  status: string;
  storeType: string;
  lastUpdate: string;
}

const AppStoreDashboard: React.FC<AppStoreDashboardProps> = ({ className }) => {
  const [metrics, setMetrics] = useState<AppMetrics>({
    totalApps: 0,
    activeDistributions: 0,
    totalDownloads: 0,
    averageRating: 0,
    pendingApprovals: 0,
    activeBetaTests: 0
  });

  const [recentApps, setRecentApps] = useState<RecentApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Simulate API call
      setTimeout(() => {
        setMetrics({
          totalApps: 12,
          activeDistributions: 8,
          totalDownloads: 156432,
          averageRating: 4.2,
          pendingApprovals: 3,
          activeBetaTests: 2
        });

        setRecentApps([
          {
            id: '1',
            name: 'TaskMaster Pro',
            version: '2.1.0',
            status: 'Live',
            storeType: 'apple_app_store',
            lastUpdate: '2025-10-15'
          },
          {
            id: '2',
            name: 'BudgetTracker',
            version: '1.5.2',
            status: 'Under Review',
            storeType: 'google_play_store',
            lastUpdate: '2025-10-14'
          },
          {
            id: '3',
            name: 'HealthMonitor',
            version: '3.0.1',
            status: 'Beta Testing',
            storeType: 'apple_app_store',
            lastUpdate: '2025-10-13'
          }
        ]);

        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'live': return 'bg-green-100 text-green-800';
      case 'under review': return 'bg-yellow-100 text-yellow-800';
      case 'beta testing': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-4 h-4" />;
      case 'google_play_store': return <PlayCircle className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">App Store Management</h1>
          <p className="text-gray-600 mt-1">
            Manage your mobile app distributions across multiple app stores
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Upload className="w-4 h-4 mr-2" />
          Submit New App
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Apps</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalApps}</p>
              </div>
              <Smartphone className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Distributions</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.activeDistributions}</p>
              </div>
              <Upload className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Downloads</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(metrics.totalDownloads / 1000).toFixed(1)}K
                </p>
              </div>
              <Download className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.averageRating.toFixed(1)}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.pendingApprovals}</p>
              </div>
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Beta Tests</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.activeBetaTests}</p>
              </div>
              <TestTube className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="apps">Apps</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="beta">Beta Testing</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Apps */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Apps</CardTitle>
                <CardDescription>Your latest app submissions and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentApps.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getStoreIcon(app.storeType)}
                        <div>
                          <p className="font-medium">{app.name}</p>
                          <p className="text-sm text-gray-600">v{app.version}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(app.status)}>
                          {app.status}
                        </Badge>
                        <span className="text-xs text-gray-500">{app.lastUpdate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>Key metrics across all stores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Store Rankings</span>
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Apple App Store</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                        </div>
                        <span className="text-sm font-medium">75%</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Google Play Store</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{width: '82%'}}></div>
                        </div>
                        <span className="text-sm font-medium">82%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Monthly Growth</span>
                      <span className="text-sm text-green-600">+12.5%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{width: '62%'}}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="apps">
          <Card>
            <CardHeader>
              <CardTitle>App Management</CardTitle>
              <CardDescription>Manage your app submissions and distributions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Smartphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">App Management</h3>
                <p className="text-gray-600 mb-4">
                  Manage your app submissions, track approval status, and handle updates
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  View All Apps
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>App Analytics</CardTitle>
              <CardDescription>Track performance metrics across all app stores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Dashboard</h3>
                <p className="text-gray-600 mb-4">
                  Monitor downloads, ratings, user engagement, and store performance
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  View Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="beta">
          <Card>
            <CardHeader>
              <CardTitle>Beta Testing</CardTitle>
              <CardDescription>Manage TestFlight and Google Play beta testing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <TestTube className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Beta Testing</h3>
                <p className="text-gray-600 mb-4">
                  Set up beta testing programs and manage tester feedback
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Manage Beta Tests
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Review Management</CardTitle>
              <CardDescription>Monitor and respond to app store reviews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Review Management</h3>
                <p className="text-gray-600 mb-4">
                  Track reviews across all stores and respond to user feedback
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Manage Reviews
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Store Settings</CardTitle>
              <CardDescription>Configure app store integrations and credentials</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Store Configuration</h3>
                <p className="text-gray-600 mb-4">
                  Set up API credentials and configure store integrations
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Configure Stores
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppStoreDashboard;
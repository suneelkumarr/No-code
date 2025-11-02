import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Target,
  Clock,
  BarChart3,
  PieChart,
  Calendar,
  Filter,
  Download,
  Eye,
  MousePointer,
  Heart
} from 'lucide-react';

interface UserAnalyticsData {
  date: string;
  total_users: number;
  active_users: number;
  new_users: number;
  returning_users: number;
  churned_users: number;
  activation_rate: number;
  retention_rate: number;
  user_acquisition_cost: number;
  lifetime_value: number;
  engagement_score: number;
  feature_adoption_rate: Record<string, number>;
  usage_frequency: Record<string, number>;
}

interface CohortData {
  cohort_date: string;
  cohort_size: number;
  period_number: number;
  retained_users: number;
  retention_rate: number;
  revenue_generated: number;
  lifetime_value: number;
}

interface UserSegment {
  segment_name: string;
  customer_count: number;
  average_ltv: number;
  average_engagement: number;
  retention_rate: number;
  characteristics: string[];
}

interface UserAnalyticsProps {
  timeRange?: '7d' | '30d' | '90d' | '1y';
}

const UserAnalytics: React.FC<UserAnalyticsProps> = ({ timeRange = '30d' }) => {
  const [currentData, setCurrentData] = useState<UserAnalyticsData | null>(null);
  const [userHistory, setUserHistory] = useState<UserAnalyticsData[]>([]);
  const [cohortData, setCohortData] = useState<CohortData[]>([]);
  const [userSegments, setUserSegments] = useState<UserSegment[]>([]);
  const [selectedView, setSelectedView] = useState<'overview' | 'cohorts' | 'segments' | 'engagement'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserAnalytics();
  }, [timeRange]);

  const fetchUserAnalytics = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API calls
      const mockCurrent: UserAnalyticsData = {
        date: new Date().toISOString().split('T')[0],
        total_users: 8945,
        active_users: 5623,
        new_users: 145,
        returning_users: 5478,
        churned_users: 23,
        activation_rate: 73.5,
        retention_rate: 78.5,
        user_acquisition_cost: 85.50,
        lifetime_value: 1247.80,
        engagement_score: 82.3,
        feature_adoption_rate: {
          'Dashboard': 94.2,
          'Reports': 87.1,
          'API Access': 65.8,
          'Analytics': 72.4,
          'Collaboration': 58.9,
          'Mobile App': 45.3
        },
        usage_frequency: {
          'Daily': 1245,
          'Weekly': 2156,
          'Monthly': 3124,
          'Occasional': 2420
        }
      };

      const mockHistory: UserAnalyticsData[] = [
        {
          date: '2025-10-25',
          total_users: 8623,
          active_users: 5234,
          new_users: 132,
          returning_users: 5102,
          churned_users: 28,
          activation_rate: 68.2,
          retention_rate: 76.8,
          user_acquisition_cost: 92.30,
          lifetime_value: 1189.45,
          engagement_score: 79.1,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-10-26',
          total_users: 8727,
          active_users: 5345,
          new_users: 138,
          returning_users: 5207,
          churned_users: 34,
          activation_rate: 69.5,
          retention_rate: 77.2,
          user_acquisition_cost: 89.15,
          lifetime_value: 1201.23,
          engagement_score: 80.2,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-10-27',
          total_users: 8831,
          active_users: 5456,
          new_users: 141,
          returning_users: 5315,
          churned_users: 37,
          activation_rate: 71.1,
          retention_rate: 77.8,
          user_acquisition_cost: 87.20,
          lifetime_value: 1213.67,
          engagement_score: 81.0,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-10-28',
          total_users: 8935,
          active_users: 5567,
          new_users: 143,
          returning_users: 5424,
          churned_users: 39,
          activation_rate: 72.3,
          retention_rate: 78.1,
          user_acquisition_cost: 86.10,
          lifetime_value: 1226.89,
          engagement_score: 81.7,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-10-29',
          total_users: 9039,
          active_users: 5678,
          new_users: 144,
          returning_users: 5534,
          churned_users: 40,
          activation_rate: 73.0,
          retention_rate: 78.3,
          user_acquisition_cost: 85.75,
          lifetime_value: 1238.12,
          engagement_score: 82.0,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-10-30',
          total_users: 9143,
          active_users: 5789,
          new_users: 145,
          returning_users: 5644,
          churned_users: 41,
          activation_rate: 73.2,
          retention_rate: 78.4,
          user_acquisition_cost: 85.60,
          lifetime_value: 1242.96,
          engagement_score: 82.1,
          feature_adoption_rate: {},
          usage_frequency: {}
        },
        {
          date: '2025-11-01',
          total_users: 8945,
          active_users: 5623,
          new_users: 145,
          returning_users: 5478,
          churned_users: 23,
          activation_rate: 73.5,
          retention_rate: 78.5,
          user_acquisition_cost: 85.50,
          lifetime_value: 1247.80,
          engagement_score: 82.3,
          feature_adoption_rate: {},
          usage_frequency: {}
        }
      ];

      const mockCohorts: CohortData[] = [
        { cohort_date: '2025-01-01', cohort_size: 1200, period_number: 0, retained_users: 1200, retention_rate: 100, revenue_generated: 0, lifetime_value: 0 },
        { cohort_date: '2025-01-01', cohort_size: 1200, period_number: 1, retained_users: 1080, retention_rate: 90, revenue_generated: 54000, lifetime_value: 1150 },
        { cohort_date: '2025-01-01', cohort_size: 1200, period_number: 3, retained_users: 972, retention_rate: 81, revenue_generated: 145800, lifetime_value: 1320 },
        { cohort_date: '2025-01-01', cohort_size: 1200, period_number: 6, retained_users: 876, retention_rate: 73, revenue_generated: 210240, lifetime_value: 1456 },
        { cohort_date: '2025-01-01', cohort_size: 1200, period_number: 12, retained_users: 780, retention_rate: 65, revenue_generated: 312000, lifetime_value: 1680 },
        
        { cohort_date: '2025-04-01', cohort_size: 1450, period_number: 0, retained_users: 1450, retention_rate: 100, revenue_generated: 0, lifetime_value: 0 },
        { cohort_date: '2025-04-01', cohort_size: 1450, period_number: 1, retained_users: 1334, retention_rate: 92, revenue_generated: 66700, lifetime_value: 1180 },
        { cohort_date: '2025-04-01', cohort_size: 1450, period_number: 3, retained_users: 1224, retention_rate: 84.4, revenue_generated: 183600, lifetime_value: 1356 },
        { cohort_date: '2025-04-01', cohort_size: 1450, period_number: 6, retained_users: 1118, retention_rate: 77.1, revenue_generated: 268320, lifetime_value: 1489 },
        
        { cohort_date: '2025-07-01', cohort_size: 1680, period_number: 0, retained_users: 1680, retention_rate: 100, revenue_generated: 0, lifetime_value: 0 },
        { cohort_date: '2025-07-01', cohort_size: 1680, period_number: 1, retained_users: 1565, retention_rate: 93.2, revenue_generated: 78250, lifetime_value: 1205 },
        { cohort_date: '2025-07-01', cohort_size: 1680, period_number: 3, retained_users: 1459, retention_rate: 86.8, revenue_generated: 218850, lifetime_value: 1380 },
        
        { cohort_date: '2025-10-01', cohort_size: 1920, period_number: 0, retained_users: 1920, retention_rate: 100, revenue_generated: 0, lifetime_value: 0 },
        { cohort_date: '2025-10-01', cohort_size: 1920, period_number: 1, retained_users: 1814, retention_rate: 94.5, revenue_generated: 90700, lifetime_value: 1225 }
      ];

      const mockSegments: UserSegment[] = [
        {
          segment_name: 'Champions',
          customer_count: 1245,
          average_ltv: 2456.78,
          average_engagement: 92.3,
          retention_rate: 94.5,
          characteristics: ['High usage', 'Multi-feature adoption', 'Premium users', 'Long tenure']
        },
        {
          segment_name: 'Loyal',
          customer_count: 2134,
          average_ltv: 1456.23,
          average_engagement: 78.9,
          retention_rate: 87.2,
          characteristics: ['Regular users', 'Core features', 'Stable revenue', 'Supportive']
        },
        {
          segment_name: 'Potential',
          customer_count: 1876,
          average_ltv: 892.45,
          average_engagement: 65.4,
          retention_rate: 72.8,
          characteristics: ['Growing usage', 'Feature discovery', 'Upsell opportunity', 'Newer customers']
        },
        {
          segment_name: 'At Risk',
          customer_count: 456,
          average_ltv: 567.89,
          average_engagement: 34.2,
          retention_rate: 45.6,
          characteristics: ['Declining usage', 'Limited features', 'Support issues', 'Price sensitive']
        },
        {
          segment_name: 'Lost',
          customer_count: 234,
          average_ltv: 234.56,
          average_engagement: 12.1,
          retention_rate: 12.3,
          characteristics: ['Very low usage', 'Single feature', 'Churned', 'Inactive']
        }
      ];

      setCurrentData(mockCurrent);
      setUserHistory(mockHistory);
      setCohortData(mockCohorts);
      setUserSegments(mockSegments);
    } catch (error) {
      console.error('Error fetching user analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getSegmentColor = (segmentName: string) => {
    switch (segmentName.toLowerCase()) {
      case 'champions':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'loyal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'potential':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'at risk':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'lost':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading user analytics...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Analytics</h1>
          <p className="text-muted-foreground">
            User behavior, retention, and engagement analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={() => {}}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cohorts">Cohorts</TabsTrigger>
          <TabsTrigger value="segments">Segments</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key User Metrics */}
          {currentData && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(currentData.total_users)}</div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <UserPlus className="h-3 w-3 text-green-500" />
                    <span>+{currentData.new_users} this month</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(currentData.active_users)}</div>
                  <div className="text-xs text-muted-foreground">
                    {((currentData.active_users / currentData.total_users) * 100).toFixed(1)}% of total
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.retention_rate.toFixed(1)}%</div>
                  <Progress value={currentData.retention_rate} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Engagement Score</CardTitle>
                  <Heart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{currentData.engagement_score.toFixed(0)}</div>
                  <Progress value={currentData.engagement_score} className="mt-2" />
                </CardContent>
              </Card>
            </div>
          )}

          {/* User Metrics Details */}
          {currentData && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>User Growth</CardTitle>
                  <CardDescription>New users, returning users, and churn</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <UserPlus className="h-4 w-4 text-green-500" />
                        <span className="text-sm">New Users</span>
                      </div>
                      <span className="text-sm font-medium text-green-600">+{formatNumber(currentData.new_users)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">Returning Users</span>
                      </div>
                      <span className="text-sm font-medium">{formatNumber(currentData.returning_users)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <UserMinus className="h-4 w-4 text-red-500" />
                        <span className="text-sm">Churned Users</span>
                      </div>
                      <span className="text-sm font-medium text-red-600">-{formatNumber(currentData.churned_users)}</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Net User Growth</span>
                      <span className="text-sm font-medium text-green-600">
                        +{formatNumber(currentData.new_users - currentData.churned_users)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Financial Metrics</CardTitle>
                  <CardDescription>CAC, LTV, and activation rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">User Acquisition Cost</span>
                      <span className="text-sm font-medium">{formatCurrency(currentData.user_acquisition_cost)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Lifetime Value</span>
                      <span className="text-sm font-medium">{formatCurrency(currentData.lifetime_value)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">LTV:CAC Ratio</span>
                      <span className="text-sm font-medium text-green-600">
                        {(currentData.lifetime_value / currentData.user_acquisition_cost).toFixed(1)}x
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Activation Rate</span>
                      <span className="text-sm font-medium">{currentData.activation_rate.toFixed(1)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="cohorts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Cohorts</CardTitle>
              <CardDescription>Retention analysis by signup cohort</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cohort Month</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Period 0</TableHead>
                      <TableHead>Period 1</TableHead>
                      <TableHead>Period 3</TableHead>
                      <TableHead>Period 6</TableHead>
                      <TableHead>Period 12</TableHead>
                      <TableHead>LTV</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.from(new Set(cohortData.map(c => c.cohort_date)))
                      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
                      .slice(0, 5)
                      .map(cohortDate => {
                        const cohortRows = cohortData.filter(c => c.cohort_date === cohortDate);
                        const period0 = cohortRows.find(c => c.period_number === 0);
                        const period1 = cohortRows.find(c => c.period_number === 1);
                        const period3 = cohortRows.find(c => c.period_number === 3);
                        const period6 = cohortRows.find(c => c.period_number === 6);
                        const period12 = cohortRows.find(c => c.period_number === 12);
                        
                        return (
                          <TableRow key={cohortDate}>
                            <TableCell className="font-medium">
                              {new Date(cohortDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </TableCell>
                            <TableCell>{formatNumber(period0?.cohort_size || 0)}</TableCell>
                            <TableCell>
                              {period0 ? `${period0.retention_rate.toFixed(0)}%` : '-'}
                            </TableCell>
                            <TableCell>
                              {period1 ? `${period1.retention_rate.toFixed(0)}%` : '-'}
                            </TableCell>
                            <TableCell>
                              {period3 ? `${period3.retention_rate.toFixed(0)}%` : '-'}
                            </TableCell>
                            <TableCell>
                              {period6 ? `${period6.retention_rate.toFixed(0)}%` : '-'}
                            </TableCell>
                            <TableCell>
                              {period12 ? `${period12.retention_rate.toFixed(0)}%` : '-'}
                            </TableCell>
                            <TableCell>
                              {period12 ? formatCurrency(period12.lifetime_value) : 
                               period6 ? formatCurrency(period6.lifetime_value) :
                               period3 ? formatCurrency(period3.lifetime_value) : '-'}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          <div className="grid gap-4">
            {userSegments.map((segment, index) => (
              <Card key={index} className={`border-2 ${getSegmentColor(segment.segment_name)}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        segment.segment_name === 'Champions' ? 'bg-green-500' :
                        segment.segment_name === 'Loyal' ? 'bg-blue-500' :
                        segment.segment_name === 'Potential' ? 'bg-yellow-500' :
                        segment.segment_name === 'At Risk' ? 'bg-orange-500' : 'bg-red-500'
                      }`} />
                      <CardTitle className="text-lg">{segment.segment_name}</CardTitle>
                      <Badge variant="secondary">{formatNumber(segment.customer_count)} users</Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Retention Rate</div>
                      <div className="text-lg font-bold">{segment.retention_rate.toFixed(1)}%</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Average LTV</div>
                      <div className="text-lg font-semibold">{formatCurrency(segment.average_ltv)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Engagement Score</div>
                      <div className="text-lg font-semibold">{segment.average_engagement.toFixed(1)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">% of Total</div>
                      <div className="text-lg font-semibold">
                        {((segment.customer_count / currentData!.total_users) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium mb-2">Characteristics</div>
                    <div className="flex flex-wrap gap-2">
                      {segment.characteristics.map((char, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {char}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          {currentData && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Feature Adoption</CardTitle>
                  <CardDescription>Usage rate of key features</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(currentData.feature_adoption_rate).map(([feature, rate]) => (
                      <div key={feature}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{feature}</span>
                          <span>{rate.toFixed(1)}%</span>
                        </div>
                        <Progress value={rate} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Usage Frequency</CardTitle>
                  <CardDescription>How often users engage with the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(currentData.usage_frequency).map(([frequency, count]) => (
                      <div key={frequency} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${
                            frequency === 'Daily' ? 'bg-green-500' :
                            frequency === 'Weekly' ? 'bg-blue-500' :
                            frequency === 'Monthly' ? 'bg-yellow-500' : 'bg-gray-500'
                          }`} />
                          <span className="text-sm">{frequency} Users</span>
                        </div>
                        <span className="text-sm font-medium">{formatNumber(count)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* User Activity Trends */}
          <Card>
            <CardHeader>
              <CardTitle>User Activity Trends</CardTitle>
              <CardDescription>Daily active users over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {userHistory.slice(-7).reverse().map((data, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium">
                        {new Date(data.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm">
                        <div className="font-medium">{formatNumber(data.active_users)} active users</div>
                        <div className="text-muted-foreground">
                          {formatNumber(data.new_users)} new, {formatNumber(data.churned_users)} churned
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{data.activation_rate.toFixed(1)}% activation</div>
                      <div className="text-xs text-muted-foreground">
                        {data.engagement_score.toFixed(0)} engagement score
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

export default UserAnalytics;
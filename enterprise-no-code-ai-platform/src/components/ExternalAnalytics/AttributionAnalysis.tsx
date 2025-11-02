import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  Target,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  MousePointer,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Calendar,
  Download,
  RefreshCw,
  Settings,
  Zap
} from 'lucide-react';

interface AttributionModel {
  id?: number;
  name: string;
  model_type: 'first_touch' | 'last_touch' | 'linear' | 'time_decay' | 'position_based';
  description: string;
  weight_config: Record<string, number>;
  lookback_window: number; // days
  is_active: boolean;
  created_at?: Date;
}

interface AttributionData {
  touchpoint: string;
  platform: string;
  channel: string;
  timestamp: string;
  attribution_weight: number;
  attribution_value: number;
  conversions: number;
  revenue: number;
}

interface ConversionEvent {
  id?: number;
  user_id: string;
  conversion_value: number;
  conversion_type: string;
  timestamp: string;
  touchpoints: AttributionData[];
}

export function AttributionAnalysis() {
  const [selectedModel, setSelectedModel] = useState<string>('current');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('30d');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');

  // Mock attribution models
  const [attributionModels] = useState<AttributionModel[]>([
    {
      id: 1,
      name: 'Default Linear Model',
      model_type: 'linear',
      description: 'Distributes credit equally across all touchpoints',
      weight_config: {
        'Google Analytics': 0.25,
        'Mixpanel': 0.25,
        'Amplitude': 0.25,
        'Segment': 0.25
      },
      lookback_window: 30,
      is_active: true
    },
    {
      id: 2,
      name: 'Time Decay Model',
      model_type: 'time_decay',
      description: 'Recent touchpoints get more credit with exponential decay',
      weight_config: {
        'Google Analytics': 0.4,
        'Mixpanel': 0.3,
        'Amplitude': 0.2,
        'Segment': 0.1
      },
      lookback_window: 14,
      is_active: false
    },
    {
      id: 3,
      name: 'Position Based Model',
      model_type: 'position_based',
      description: 'First and last touchpoints get more credit (40% each)',
      weight_config: {
        'Google Analytics': 0.4,
        'Mixpanel': 0.1,
        'Amplitude': 0.1,
        'Segment': 0.4
      },
      lookback_window: 21,
      is_active: false
    }
  ]);

  // Mock attribution data
  const [attributionData] = useState<AttributionData[]>([
    {
      touchpoint: 'google_ads_click',
      platform: 'Google Analytics',
      channel: 'Paid Search',
      timestamp: '2025-11-01T10:00:00Z',
      attribution_weight: 0.3,
      attribution_value: 150.00,
      conversions: 3,
      revenue: 450.00
    },
    {
      touchpoint: 'facebook_ad_view',
      platform: 'Facebook Pixel',
      channel: 'Paid Social',
      timestamp: '2025-11-01T09:30:00Z',
      attribution_weight: 0.2,
      attribution_value: 100.00,
      conversions: 2,
      revenue: 300.00
    },
    {
      touchpoint: 'organic_search',
      platform: 'Google Analytics',
      channel: 'Organic Search',
      timestamp: '2025-11-01T09:00:00Z',
      attribution_weight: 0.25,
      attribution_value: 125.00,
      conversions: 2,
      revenue: 375.00
    },
    {
      touchpoint: 'email_click',
      platform: 'Mixpanel',
      channel: 'Email',
      timestamp: '2025-11-01T08:45:00Z',
      attribution_weight: 0.25,
      attribution_value: 125.00,
      conversions: 2,
      revenue: 375.00
    }
  ]);

  // Mock conversion events
  const [conversionEvents] = useState<ConversionEvent[]>([
    {
      id: 1,
      user_id: 'user_123',
      conversion_value: 199.99,
      conversion_type: 'purchase',
      timestamp: '2025-11-01T10:30:00Z',
      touchpoints: attributionData.slice(0, 3)
    }
  ]);

  // Calculate aggregated metrics
  const totalAttributedRevenue = attributionData.reduce((sum, item) => sum + item.revenue, 0);
  const totalConversions = attributionData.reduce((sum, item) => sum + item.conversions, 0);
  const averageAttributionValue = totalAttributedRevenue / attributionData.length;

  // Platform breakdown
  const platformBreakdown = attributionData.reduce((acc, item) => {
    const existing = acc.find(p => p.platform === item.platform);
    if (existing) {
      existing.revenue += item.revenue;
      existing.conversions += item.conversions;
      existing.touchpoints += 1;
    } else {
      acc.push({
        platform: item.platform,
        revenue: item.revenue,
        conversions: item.conversions,
        touchpoints: 1
      });
    }
    return acc;
  }, [] as Array<{ platform: string; revenue: number; conversions: number; touchpoints: number }>);

  // Channel performance
  const channelData = attributionData.reduce((acc, item) => {
    const existing = acc.find(c => c.channel === item.channel);
    if (existing) {
      existing.revenue += item.revenue;
      existing.conversions += item.conversions;
    } else {
      acc.push({
        channel: item.channel,
        revenue: item.revenue,
        conversions: item.conversions
      });
    }
    return acc;
  }, [] as Array<{ channel: string; revenue: number; conversions: number }>);

  // Touchpoint performance
  const touchpointData = attributionData.map(item => ({
    touchpoint: item.touchpoint,
    platform: item.platform,
    revenue: item.revenue,
    conversions: item.conversions,
    attribution_weight: item.attribution_weight,
    value_per_conversion: item.revenue / item.conversions
  }));

  const renderOverviewMetrics = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Attributed Revenue</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${totalAttributedRevenue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3 inline mr-1" />
            +12% from last period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Conversions</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalConversions}</div>
          <p className="text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3 inline mr-1" />
            +8% from last period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Attribution Value</CardTitle>
          <MousePointer className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${averageAttributionValue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            <TrendingDown className="h-3 w-3 inline mr-1" />
            -3% from last period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Models</CardTitle>
          <Settings className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{attributionModels.filter(m => m.is_active).length}</div>
          <p className="text-xs text-muted-foreground">
            {attributionModels.length} total models
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const renderPlatformPerformance = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Platform Attribution</CardTitle>
          <CardDescription>Revenue attribution by platform</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={platformBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="platform" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Channel Performance</CardTitle>
          <CardDescription>Conversions and revenue by marketing channel</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={channelData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="conversions"
                label={({ channel, conversions }) => `${channel}: ${conversions}`}
              >
                {channelData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6'][index % 5]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );

  const renderTouchpointAnalysis = () => (
    <Card>
      <CardHeader>
        <CardTitle>Touchpoint Analysis</CardTitle>
        <CardDescription>Individual touchpoint performance and attribution</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Touchpoint</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Conversions</TableHead>
              <TableHead>Attributed Revenue</TableHead>
              <TableHead>Value/Conversion</TableHead>
              <TableHead>Performance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {touchpointData.map((touchpoint, index) => {
              const performance = touchpoint.value_per_conversion > 150 ? 'high' : 
                                touchpoint.value_per_conversion > 100 ? 'medium' : 'low';
              const performanceColor = performance === 'high' ? 'text-green-600' :
                                     performance === 'medium' ? 'text-yellow-600' : 'text-red-600';

              return (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{touchpoint.touchpoint}</div>
                  </TableCell>
                  <TableCell>{touchpoint.platform}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{touchpointData.find(t => t.touchpoint === touchpoint.touchpoint)?.channel}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${touchpoint.attribution_weight * 100}%` }}
                        />
                      </div>
                      <span className="text-sm">{(touchpoint.attribution_weight * 100).toFixed(1)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{touchpoint.conversions}</TableCell>
                  <TableCell className="font-medium">${touchpoint.revenue.toFixed(2)}</TableCell>
                  <TableCell className={performanceColor}>
                    ${touchpoint.value_per_conversion.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={performance === 'high' ? 'default' : performance === 'medium' ? 'secondary' : 'destructive'}>
                      {performance}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderAttributionModels = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Attribution Models</h3>
        <Button>
          <Settings className="h-4 w-4 mr-2" />
          Create Model
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {attributionModels.map((model) => (
          <Card key={model.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">{model.name}</CardTitle>
                  <CardDescription>{model.description}</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  {model.is_active && (
                    <Badge variant="default">Active</Badge>
                  )}
                  <Badge variant="outline">{model.model_type.replace('_', ' ')}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>Lookback Window</span>
                  <span>{model.lookback_window} days</span>
                </div>
                
                <div className="space-y-2">
                  <span className="text-sm font-medium">Platform Weights</span>
                  {Object.entries(model.weight_config).map(([platform, weight]) => (
                    <div key={platform} className="flex items-center justify-between text-sm">
                      <span>{platform}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${weight * 100}%` }}
                          />
                        </div>
                        <span>{(weight * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderConversionJourney = () => (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Journey Analysis</CardTitle>
        <CardDescription>Path to conversion with attribution tracking</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {conversionEvents.map((event) => (
            <div key={event.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-medium">Conversion Event</h4>
                  <p className="text-sm text-muted-foreground">
                    {event.conversion_type} • {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">${event.conversion_value.toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground">User: {event.user_id}</div>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-sm font-medium">Attribution Path</h5>
                <div className="flex items-center space-x-2 overflow-x-auto">
                  {event.touchpoints.map((touchpoint, index) => (
                    <React.Fragment key={index}>
                      <div className="flex flex-col items-center space-y-1 min-w-0">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Zap className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="text-xs text-center max-w-16 truncate">
                          {touchpoint.platform}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {(touchpoint.attribution_weight * 100).toFixed(0)}%
                        </div>
                      </div>
                      {index < event.touchpoints.length - 1 && (
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
                <div>
                  <div className="text-sm font-medium">Attributed Revenue</div>
                  <div className="text-lg font-bold text-green-600">
                    ${event.touchpoints.reduce((sum, tp) => sum + tp.attribution_value, 0).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium">Touchpoints</div>
                  <div className="text-lg font-bold">{event.touchpoints.length}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Attribution Analysis</h2>
          <p className="text-muted-foreground">
            Analyze cross-platform attribution and optimize marketing channel performance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      {renderOverviewMetrics()}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="journeys">Conversion Journeys</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {renderPlatformPerformance()}
          {renderTouchpointAnalysis()}
        </TabsContent>

        <TabsContent value="models" className="space-y-4">
          {renderAttributionModels()}
        </TabsContent>

        <TabsContent value="journeys" className="space-y-4">
          {renderConversionJourney()}
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Alert>
            <Target className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <h4 className="font-medium">Key Insights</h4>
                <ul className="text-sm space-y-1">
                  <li>• Google Analytics attribution shows 23% higher conversion value in paid search campaigns</li>
                  <li>• Time decay model reveals recent touchpoints have 40% more influence on conversions</li>
                  <li>• Multi-touch attribution shows email campaigns contribute to 35% of conversions</li>
                  <li>• Consider increasing investment in organic search based on high attribution scores</li>
                </ul>
              </div>
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Optimization Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <TrendingUp className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <div className="font-medium">Increase Email Marketing</div>
                    <div className="text-sm text-muted-foreground">
                      Email touchpoints show 25% higher attribution value
                    </div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <DollarSign className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <div className="font-medium">Optimize Paid Search</div>
                    <div className="text-sm text-muted-foreground">
                      High conversion rate but room for improvement in attribution
                    </div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Target className="h-5 w-5 text-purple-500 mt-0.5" />
                  <div>
                    <div className="font-medium">Review Social Media Strategy</div>
                    <div className="text-sm text-muted-foreground">
                      Lower attribution suggests need for better targeting
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    { model: 'First Touch', accuracy: 65 },
                    { model: 'Last Touch', accuracy: 72 },
                    { model: 'Linear', accuracy: 78 },
                    { model: 'Time Decay', accuracy: 82 },
                    { model: 'Position Based', accuracy: 85 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="model" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill="#22c55e" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
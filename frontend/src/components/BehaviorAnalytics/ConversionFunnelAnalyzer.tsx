import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Target,
  TrendingUp,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  BarChart3,
  Eye,
  Settings,
  Play,
  Pause,
  Plus,
  Edit,
  Trash2,
  Download,
  Filter,
} from 'lucide-react';

interface ConversionFunnelAnalyzerProps {
  dateRange: { start: Date; end: Date };
  filters: {
    deviceType: string;
    browserType: string;
    sourceChannel: string;
  };
}

interface ConversionFunnel {
  id: number;
  funnel_name: string;
  description: string;
  funnel_steps: Array<{
    step_number: number;
    step_name: string;
    step_type: string;
    event_conditions: any;
    time_limit_seconds?: number;
  }>;
  is_active: boolean;
  conversion_goal: string;
  conversion_value: number;
  time_window_hours: number;
  created_by: number;
  tenant_id: number;
  created_at: string;
  updated_at: string;
}

interface FunnelStepAnalysis {
  step_number: number;
  step_name: string;
  total_sessions: number;
  completed_sessions: number;
  completion_rate: number;
  avg_time_to_complete: number;
  drop_off_rate: number;
  sessions_that_reached_step: number;
}

interface FunnelPerformance {
  funnel_id: number;
  funnel_name: string;
  total_sessions: number;
  completed_conversions: number;
  conversion_rate: number;
  total_revenue: number;
  avg_time_to_conversion: number;
  step_analysis: FunnelStepAnalysis[];
  drop_off_analysis: FunnelStepAnalysis[];
  device_breakdown: Array<{
    device_type: string;
    sessions: number;
    conversions: number;
    conversion_rate: number;
  }>;
  time_analysis: Array<{
    hour: number;
    sessions: number;
    conversions: number;
  }>;
}

const ConversionFunnelAnalyzer: React.FC<ConversionFunnelAnalyzerProps> = ({
  dateRange,
  filters,
}) => {
  const [funnels, setFunnels] = useState<ConversionFunnel[]>([]);
  const [selectedFunnel, setSelectedFunnel] = useState<number | null>(null);
  const [funnelPerformance, setFunnelPerformance] = useState<FunnelPerformance | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editFunnel, setEditFunnel] = useState<ConversionFunnel | null>(null);

  // Load funnels
  const loadFunnels = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchFunnels();
      setFunnels(response);
      if (response.length > 0 && !selectedFunnel) {
        setSelectedFunnel(response[0].id);
      }
    } catch (error) {
      console.error('Failed to load funnels:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedFunnel]);

  useEffect(() => {
    loadFunnels();
  }, [loadFunnels]);

  // Load funnel performance
  useEffect(() => {
    if (selectedFunnel) {
      loadFunnelPerformance(selectedFunnel);
    }
  }, [selectedFunnel, dateRange, filters]);

  const loadFunnelPerformance = async (funnelId: number) => {
    setLoading(true);
    try {
      const response = await fetchFunnelPerformance(funnelId, dateRange, filters);
      setFunnelPerformance(response);
    } catch (error) {
      console.error('Failed to load funnel performance:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mock API functions
  const fetchFunnels = async (): Promise<ConversionFunnel[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return [
      {
        id: 1,
        funnel_name: 'Purchase Flow',
        description: 'Complete purchase journey from landing to checkout',
        funnel_steps: [
          {
            step_number: 1,
            step_name: 'Landing Page Visit',
            step_type: 'page_view',
            event_conditions: { page_url: '/landing' }
          },
          {
            step_number: 2,
            step_name: 'Product Browse',
            step_type: 'interaction',
            event_conditions: { event_type: 'click', element_selector: '.product-link' }
          },
          {
            step_number: 3,
            step_name: 'Add to Cart',
            step_type: 'interaction',
            event_conditions: { event_type: 'click', element_selector: '.add-to-cart' }
          },
          {
            step_number: 4,
            step_name: 'Checkout Start',
            step_type: 'page_view',
            event_conditions: { page_url: '/checkout' }
          },
          {
            step_number: 5,
            step_name: 'Payment Complete',
            step_type: 'conversion',
            event_conditions: { event_type: 'purchase', value: { min: 0 } }
          }
        ],
        is_active: true,
        conversion_goal: 'Purchase Completed',
        conversion_value: 0,
        time_window_hours: 24,
        created_by: 1,
        tenant_id: 1,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-15T00:00:00Z'
      },
      {
        id: 2,
        funnel_name: 'Lead Generation',
        description: 'Lead capture and qualification process',
        funnel_steps: [
          {
            step_number: 1,
            step_name: 'Homepage Visit',
            step_type: 'page_view',
            event_conditions: { page_url: '/' }
          },
          {
            step_number: 2,
            step_name: 'Demo Request',
            step_type: 'interaction',
            event_conditions: { event_type: 'form_submit', form_name: 'demo-request' }
          },
          {
            step_number: 3,
            step_name: 'Demo Completed',
            step_type: 'interaction',
            event_conditions: { event_type: 'demo_completed' }
          },
          {
            step_number: 4,
            step_name: 'Sales Contact',
            step_type: 'interaction',
            event_conditions: { event_type: 'form_submit', form_name: 'sales-contact' }
          }
        ],
        is_active: true,
        conversion_goal: 'Sales Qualified Lead',
        conversion_value: 100,
        time_window_hours: 72,
        created_by: 1,
        tenant_id: 1,
        created_at: '2025-01-05T00:00:00Z',
        updated_at: '2025-01-12T00:00:00Z'
      }
    ];
  };

  const fetchFunnelPerformance = async (
    funnelId: number,
    dateRange: any,
    filters: any
  ): Promise<FunnelPerformance> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockStepAnalysis: FunnelStepAnalysis[] = [
      {
        step_number: 1,
        step_name: 'Landing Page Visit',
        total_sessions: 1000,
        completed_sessions: 850,
        completion_rate: 85.0,
        avg_time_to_complete: 12,
        drop_off_rate: 15.0,
        sessions_that_reached_step: 1000
      },
      {
        step_number: 2,
        step_name: 'Product Browse',
        total_sessions: 850,
        completed_sessions: 680,
        completion_rate: 80.0,
        avg_time_to_complete: 45,
        drop_off_rate: 20.0,
        sessions_that_reached_step: 850
      },
      {
        step_number: 3,
        step_name: 'Add to Cart',
        total_sessions: 680,
        completed_sessions: 340,
        completion_rate: 50.0,
        avg_time_to_complete: 23,
        drop_off_rate: 50.0,
        sessions_that_reached_step: 680
      },
      {
        step_number: 4,
        step_name: 'Checkout Start',
        total_sessions: 340,
        completed_sessions: 255,
        completion_rate: 75.0,
        avg_time_to_complete: 67,
        drop_off_rate: 25.0,
        sessions_that_reached_step: 340
      },
      {
        step_number: 5,
        step_name: 'Payment Complete',
        total_sessions: 255,
        completed_sessions: 204,
        completion_rate: 80.0,
        avg_time_to_complete: 134,
        drop_off_rate: 20.0,
        sessions_that_reached_step: 255
      }
    ];

    return {
      funnel_id: funnelId,
      funnel_name: funnelId === 1 ? 'Purchase Flow' : 'Lead Generation',
      total_sessions: 1000,
      completed_conversions: 204,
      conversion_rate: 20.4,
      total_revenue: 40800,
      avg_time_to_conversion: 281,
      step_analysis: mockStepAnalysis,
      drop_off_analysis: mockStepAnalysis,
      device_breakdown: [
        { device_type: 'desktop', sessions: 600, conversions: 140, conversion_rate: 23.3 },
        { device_type: 'mobile', sessions: 300, conversions: 48, conversion_rate: 16.0 },
        { device_type: 'tablet', sessions: 100, conversions: 16, conversion_rate: 16.0 }
      ],
      time_analysis: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        sessions: Math.floor(Math.random() * 50) + 10,
        conversions: Math.floor(Math.random() * 10) + 1
      }))
    };
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600';
    if (rate >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getConversionRateColor = (rate: number) => {
    if (rate >= 15) return 'text-green-600';
    if (rate >= 10) return 'text-yellow-600';
    if (rate >= 5) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Conversion Funnel Analysis
              </CardTitle>
              <CardDescription>
                Analyze user conversion paths and identify drop-off points
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-2">
              <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Funnel
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Funnel</DialogTitle>
                    <DialogDescription>
                      Set up a new conversion funnel to track user journeys
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Funnel Name</label>
                      <Input placeholder="e.g., Newsletter Signup Flow" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Input placeholder="Brief description of the funnel purpose" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Conversion Goal</label>
                      <Input placeholder="e.g., Newsletter Subscription" />
                    </div>
                    <Button className="w-full">Create Funnel</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Funnel Selector */}
          <div className="flex items-center gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Funnel</label>
              <Select value={selectedFunnel?.toString()} onValueChange={(v) => setSelectedFunnel(Number(v))}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Choose a funnel" />
                </SelectTrigger>
                <SelectContent>
                  {funnels.map((funnel) => (
                    <SelectItem key={funnel.id} value={funnel.id.toString()}>
                      {funnel.funnel_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedFunnel && funnelPerformance && (
              <div className="flex items-center gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold">{funnelPerformance.total_sessions.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Total Sessions</div>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-bold ${getConversionRateColor(funnelPerformance.conversion_rate)}`}>
                    {funnelPerformance.conversion_rate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-500">Conversion Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{funnelPerformance.completed_conversions.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Conversions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">${funnelPerformance.total_revenue.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Revenue</div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedFunnel && funnelPerformance ? (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="steps">Step Analysis</TabsTrigger>
            <TabsTrigger value="dropoffs">Drop-offs</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="time">Time Analysis</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Funnel Visualization */}
            <Card>
              <CardHeader>
                <CardTitle>Funnel Visualization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnelPerformance.step_analysis.map((step, index) => (
                    <div key={step.step_number} className="relative">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                            {step.step_number}
                          </div>
                          <div>
                            <h4 className="font-semibold">{step.step_name}</h4>
                            <p className="text-sm text-gray-500">
                              {step.completed_sessions} of {step.total_sessions} sessions
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-xl font-bold ${getCompletionRateColor(step.completion_rate)}`}>
                            {step.completion_rate.toFixed(1)}%
                          </div>
                          <div className="text-sm text-gray-500">completion rate</div>
                        </div>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="mt-2">
                        <Progress value={step.completion_rate} className="h-2" />
                      </div>
                      
                      {/* Connector arrow */}
                      {index < funnelPerformance.step_analysis.length - 1 && (
                        <div className="flex justify-center my-4">
                          <ArrowRight className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overall Conversion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${getConversionRateColor(funnelPerformance.conversion_rate)}`}>
                    {funnelPerformance.conversion_rate.toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {funnelPerformance.completed_conversions} conversions
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Time to Convert</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatDuration(funnelPerformance.avg_time_to_conversion)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From first visit to conversion
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${funnelPerformance.total_revenue.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Revenue from conversions
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue per Session</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${(funnelPerformance.total_revenue / funnelPerformance.total_sessions).toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Average revenue per session
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Step Analysis Tab */}
          <TabsContent value="steps" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Detailed Step Analysis</CardTitle>
                <CardDescription>
                  Breakdown of each funnel step performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Step</TableHead>
                      <TableHead>Sessions</TableHead>
                      <TableHead>Completed</TableHead>
                      <TableHead>Completion Rate</TableHead>
                      <TableHead>Avg. Time</TableHead>
                      <TableHead>Drop-off Rate</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {funnelPerformance.step_analysis.map((step) => (
                      <TableRow key={step.step_number}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                              {step.step_number}
                            </div>
                            <span className="font-medium">{step.step_name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{step.total_sessions.toLocaleString()}</TableCell>
                        <TableCell>{step.completed_sessions.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className={`font-medium ${getCompletionRateColor(step.completion_rate)}`}>
                            {step.completion_rate.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>{formatDuration(step.avg_time_to_complete)}</TableCell>
                        <TableCell>
                          <div className="font-medium text-red-600">
                            {step.drop_off_rate.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          {step.completion_rate >= 80 ? (
                            <Badge variant="default" className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Good
                            </Badge>
                          ) : step.completion_rate >= 60 ? (
                            <Badge variant="secondary">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Moderate
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <XCircle className="h-3 w-3 mr-1" />
                              Poor
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Drop-offs Tab */}
          <TabsContent value="dropoffs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Drop-off Analysis</CardTitle>
                <CardDescription>
                  Identify where users are leaving the funnel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnelPerformance.drop_off_analysis
                    .filter(step => step.drop_off_rate > 0)
                    .map((step, index) => (
                      <div key={step.step_number} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{step.step_name}</h4>
                          <Badge variant="destructive">
                            {step.drop_off_rate.toFixed(1)}% drop-off
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Users reached:</span>
                            <div className="font-medium">{step.sessions_that_reached_step}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Users dropped:</span>
                            <div className="font-medium text-red-600">
                              {Math.round(step.sessions_that_reached_step * step.drop_off_rate / 100)}
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-500">Potential revenue loss:</span>
                            <div className="font-medium">
                              ${Math.round(step.sessions_that_reached_step * step.drop_off_rate / 100 * 50)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <Progress value={100 - step.drop_off_rate} className="h-2" />
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Device Breakdown Tab */}
          <TabsContent value="devices" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Device Performance</CardTitle>
                <CardDescription>
                  Conversion rates by device type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device Type</TableHead>
                      <TableHead>Sessions</TableHead>
                      <TableHead>Conversions</TableHead>
                      <TableHead>Conversion Rate</TableHead>
                      <TableHead>Performance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {funnelPerformance.device_breakdown.map((device) => (
                      <TableRow key={device.device_type}>
                        <TableCell className="capitalize">{device.device_type}</TableCell>
                        <TableCell>{device.sessions}</TableCell>
                        <TableCell>{device.conversions}</TableCell>
                        <TableCell>
                          <div className={`font-medium ${getConversionRateColor(device.conversion_rate)}`}>
                            {device.conversion_rate.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <Progress value={device.conversion_rate} className="h-2" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Time Analysis Tab */}
          <TabsContent value="time" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hourly Performance</CardTitle>
                <CardDescription>
                  Conversion patterns throughout the day
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-12 gap-2">
                  {funnelPerformance.time_analysis.map((hour) => (
                    <div key={hour.hour} className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{hour.hour}:00</div>
                      <div className="h-16 bg-gray-100 rounded flex flex-col justify-end">
                        <div 
                          className="bg-blue-500 rounded-t"
                          style={{ 
                            height: `${Math.max(5, (hour.conversions / Math.max(...funnelPerformance.time_analysis.map(h => h.conversions))) * 60)}px` 
                          }}
                        ></div>
                      </div>
                      <div className="text-xs mt-1">{hour.conversions}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Select a funnel to view analysis</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ConversionFunnelAnalyzer;
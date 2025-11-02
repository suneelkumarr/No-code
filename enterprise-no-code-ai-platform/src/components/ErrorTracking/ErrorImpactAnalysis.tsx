import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  DollarSign, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  MapPin,
  Smartphone,
  Monitor,
  Globe,
  Activity,
  Target,
  Zap,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface UserImpact {
  sessionsAffected: number;
  usersAffected: number;
  relatedErrors: number;
  userJourneyBlocked: boolean;
  criticalSteps: string[];
  alternativePaths: string[];
}

interface BusinessImpact {
  impactLevel: string;
  description: string;
  affectedFeatures: string[];
  revenueImpact?: number;
  customerComplaints?: number;
  supportTickets?: number;
}

interface ErrorImpactAnalysis {
  primaryError: {
    id: string;
    errorType: string;
    errorMessage: string;
    errorCategory: string;
    errorSeverity: string;
    errorPriority: string;
    userImpactCount: number;
    occurredAt: string;
    lastSeenAt: string;
  };
  scope: UserImpact;
  duration: {
    firstOccurrence: string;
    lastOccurrence: string;
    totalDuration: number;
  };
  impact: BusinessImpact & {
    severityScore: number;
  };
  recommendations: string[];
  deviceBreakdown?: Array<{
    device: string;
    count: number;
    percentage: number;
  }>;
  geographicBreakdown?: Array<{
    region: string;
    count: number;
    percentage: number;
  }>;
  timeSeries?: Array<{
    time: string;
    affectedUsers: number;
    errorCount: number;
  }>;
}

interface ErrorImpactAnalysisProps {
  errorId: string;
  open: boolean;
  onClose: () => void;
}

export const ErrorImpactAnalysis: React.FC<ErrorImpactAnalysisProps> = ({ errorId, open, onClose }) => {
  const [analysis, setAnalysis] = useState<ErrorImpactAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (open && errorId) {
      loadImpactAnalysis();
    }
  }, [open, errorId]);

  const loadImpactAnalysis = async () => {
    try {
      setLoading(true);
      
      // Mock data for demonstration
      const mockAnalysis: ErrorImpactAnalysis = {
        primaryError: {
          id: errorId,
          errorType: 'TypeError',
          errorMessage: 'Cannot read property \'map\' of undefined',
          errorCategory: 'frontend',
          errorSeverity: 'high',
          errorPriority: 'high',
          userImpactCount: 23,
          occurredAt: '2025-01-15T10:30:00Z',
          lastSeenAt: '2025-01-15T11:45:00Z'
        },
        scope: {
          sessionsAffected: 23,
          usersAffected: 18,
          relatedErrors: 45,
          userJourneyBlocked: true,
          criticalSteps: ['Data Loading', 'Component Rendering'],
          alternativePaths: ['Refresh Page', 'Clear Browser Cache', 'Contact Support']
        },
        duration: {
          firstOccurrence: '2025-01-15T10:30:00Z',
          lastOccurrence: '2025-01-15T11:45:00Z',
          totalDuration: 75 * 60 * 1000 // 75 minutes in milliseconds
        },
        impact: {
          impactLevel: 'Medium-High',
          description: 'User dashboard analytics unavailable, affecting data visualization',
          affectedFeatures: ['Analytics Dashboard', 'Data Visualization', 'Report Generation'],
          revenueImpact: 1250.00,
          customerComplaints: 3,
          supportTickets: 7,
          severityScore: 7.2
        },
        recommendations: [
          'Implement progressive rollout for frontend fixes',
          'Add comprehensive error boundaries',
          'Monitor user session recovery patterns',
          'Set up automated alerts for user impact spikes'
        ],
        deviceBreakdown: [
          { device: 'Desktop', count: 15, percentage: 65.2 },
          { device: 'Mobile', count: 6, percentage: 26.1 },
          { device: 'Tablet', count: 2, percentage: 8.7 }
        ],
        geographicBreakdown: [
          { region: 'North America', count: 12, percentage: 52.2 },
          { region: 'Europe', count: 7, percentage: 30.4 },
          { region: 'Asia', count: 3, percentage: 13.0 },
          { region: 'Other', count: 1, percentage: 4.4 }
        ],
        timeSeries: [
          { time: '10:30', affectedUsers: 5, errorCount: 8 },
          { time: '10:45', affectedUsers: 12, errorCount: 15 },
          { time: '11:00', affectedUsers: 18, errorCount: 22 },
          { time: '11:15', affectedUsers: 23, errorCount: 28 },
          { time: '11:30', affectedUsers: 21, errorCount: 25 },
          { time: '11:45', affectedUsers: 15, errorCount: 18 }
        ]
      };
      
      setAnalysis(mockAnalysis);
    } catch (error) {
      console.error('Failed to load impact analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getSeverityColor = (score: number) => {
    if (score >= 8) return 'text-red-600 bg-red-50';
    if (score >= 6) return 'text-orange-600 bg-orange-50';
    if (score >= 4) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const getImpactIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high':
      case 'medium-high':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  const renderDeviceChart = () => {
    if (!analysis?.deviceBreakdown) return null;
    
    return (
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={analysis.deviceBreakdown}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ device, percentage }) => `${device}: ${percentage.toFixed(1)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {analysis.deviceBreakdown.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={`hsl(${index * 120}, 70%, 50%)`} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderGeographicChart = () => {
    if (!analysis?.geographicBreakdown) return null;
    
    return (
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={analysis.geographicBreakdown}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="region" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderTimeSeriesChart = () => {
    if (!analysis?.timeSeries) return null;
    
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={analysis.timeSeries}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="affectedUsers" fill="#ef4444" name="Affected Users" />
          <Bar dataKey="errorCount" fill="#3b82f6" name="Error Count" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!analysis) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-lg font-medium">Failed to load impact analysis</p>
              <p className="text-sm text-muted-foreground">Please try again later</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Error Impact Analysis
          </DialogTitle>
          <DialogDescription>
            Comprehensive analysis of user and business impact for this error
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">User Impact</TabsTrigger>
            <TabsTrigger value="business">Business Impact</TabsTrigger>
            <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
          </TabsList>

          <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
            <TabsContent value="overview" className="space-y-6">
              {/* Error Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getImpactIcon(analysis.impact.impactLevel)}
                    Error Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium text-lg">{analysis.primaryError.errorType}</h3>
                        <p className="text-muted-foreground">{analysis.primaryError.errorMessage}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{analysis.primaryError.errorCategory}</Badge>
                        <Badge className={`${getSeverityColor(analysis.primaryError.errorSeverity)} border-0`}>
                          {analysis.primaryError.errorSeverity}
                        </Badge>
                        <Badge variant="outline">Priority: {analysis.primaryError.errorPriority}</Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">First Occurrence</span>
                          <div className="font-medium">
                            {new Date(analysis.duration.firstOccurrence).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last Seen</span>
                          <div className="font-medium">
                            {new Date(analysis.duration.lastOccurrence).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Severity Score</span>
                          <span className="text-lg font-bold">{analysis.impact.severityScore}/10</span>
                        </div>
                        <Progress value={analysis.impact.severityScore * 10} className="h-2" />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-red-600">{analysis.scope.sessionsAffected}</div>
                          <div className="text-xs text-muted-foreground">Sessions</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-blue-600">{analysis.scope.usersAffected}</div>
                          <div className="text-xs text-muted-foreground">Users</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600">{analysis.scope.relatedErrors}</div>
                          <div className="text-xs text-muted-foreground">Errors</div>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <span className="text-sm text-muted-foreground">Duration: </span>
                        <span className="font-medium">{formatDuration(analysis.duration.totalDuration)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Metrics */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-blue-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Users Affected</div>
                        <div className="text-xl font-bold">{analysis.scope.usersAffected}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Revenue Impact</div>
                        <div className="text-xl font-bold">{formatCurrency(analysis.impact.revenueImpact || 0)}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-purple-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Support Tickets</div>
                        <div className="text-xl font-bold">{analysis.impact.supportTickets || 0}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      <div>
                        <div className="text-sm text-muted-foreground">Complaints</div>
                        <div className="text-xl font-bold">{analysis.impact.customerComplaints || 0}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Business Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Business Impact Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium">{analysis.impact.impactLevel} Impact</h3>
                      <p className="text-muted-foreground">{analysis.impact.description}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Affected Features</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.impact.affectedFeatures.map((feature, index) => (
                          <Badge key={index} variant="outline">{feature}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Recommended Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysis.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        <span className="text-sm">{recommendation}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* User Journey Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      User Journey Impact
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        {analysis.scope.userJourneyBlocked ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        <span className="font-medium">
                          {analysis.scope.userJourneyBlocked ? 'Journey Blocked' : 'Journey Impacted'}
                        </span>
                      </div>
                      
                      {analysis.scope.criticalSteps.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Critical Steps Affected</h4>
                          <div className="space-y-2">
                            {analysis.scope.criticalSteps.map((step, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-red-500" />
                                <span className="text-sm">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {analysis.scope.alternativePaths.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Alternative User Paths</h4>
                          <div className="space-y-2">
                            {analysis.scope.alternativePaths.map((path, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <Target className="h-4 w-4 text-blue-500" />
                                <span className="text-sm">{path}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Device Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5" />
                      Device Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderDeviceChart()}
                    <div className="mt-4 space-y-2">
                      {analysis.deviceBreakdown?.map((device, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {device.device === 'Desktop' && <Monitor className="h-4 w-4" />}
                            {device.device === 'Mobile' && <Smartphone className="h-4 w-4" />}
                            {device.device === 'Tablet' && <Monitor className="h-4 w-4" />}
                            <span>{device.device}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {device.count} ({device.percentage.toFixed(1)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Geographic Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Geographic Impact Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderGeographicChart()}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="business" className="space-y-6">
              {/* Revenue Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Financial Impact Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-3">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-3xl font-bold text-red-600">
                        {formatCurrency(analysis.impact.revenueImpact || 0)}
                      </div>
                      <div className="text-sm text-muted-foreground">Direct Revenue Loss</div>
                    </div>
                    
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-3xl font-bold text-blue-600">
                        {analysis.impact.supportTickets || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Support Tickets</div>
                    </div>
                    
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-3xl font-bold text-orange-600">
                        {analysis.impact.customerComplaints || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Customer Complaints</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Feature Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Feature Impact Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.impact.affectedFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="font-medium">{feature}</span>
                        <Badge variant="destructive">High Impact</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis" className="space-y-6">
              {/* Time Series Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Error Timeline Analysis
                  </CardTitle>
                  <CardDescription>
                    User impact and error frequency over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {renderTimeSeriesChart()}
                </CardContent>
              </Card>

              {/* Detailed Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Detailed Impact Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-4">
                      <h3 className="font-medium">User Metrics</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Total Sessions Affected</span>
                          <span className="font-medium">{analysis.scope.sessionsAffected}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Unique Users Affected</span>
                          <span className="font-medium">{analysis.scope.usersAffected}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Related Error Count</span>
                          <span className="font-medium">{analysis.scope.relatedErrors}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Journey Blocked</span>
                          <span className="font-medium">
                            {analysis.scope.userJourneyBlocked ? 'Yes' : 'No'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-medium">Business Metrics</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Revenue Impact</span>
                          <span className="font-medium">
                            {formatCurrency(analysis.impact.revenueImpact || 0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Support Tickets</span>
                          <span className="font-medium">{analysis.impact.supportTickets || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Customer Complaints</span>
                          <span className="font-medium">{analysis.impact.customerComplaints || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Severity Score</span>
                          <span className="font-medium">{analysis.impact.severityScore}/10</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
        
        <div className="flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ErrorImpactAnalysis;
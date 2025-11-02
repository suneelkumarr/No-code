import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  AlertTriangle, 
  CheckCircle, 
  Info,
  BarChart3,
  Database,
  Users,
  Zap,
  TrendingUp,
  Calendar
} from 'lucide-react';

interface UsageData {
  metric_name: string;
  current_usage: number;
  limit: number;
  percentage: number;
}

interface Subscription {
  id: string;
  plan_id: string;
  status: string;
  plan?: {
    limits: Record<string, number>;
    display_name: string;
  };
}

interface UsageTrackerProps {
  usageData: UsageData[];
  subscription: Subscription | null;
}

const metricIcons: Record<string, React.ComponentType<any>> = {
  'projects': BarChart3,
  'storage_gb': Database,
  'api_calls_per_month': Zap,
  'team_members': Users
};

const metricLabels: Record<string, string> = {
  'projects': 'Projects',
  'storage_gb': 'Storage',
  'api_calls_per_month': 'API Calls',
  'team_members': 'Team Members'
};

export function UsageTracker({ usageData, subscription }: UsageTrackerProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'current' | 'last_month' | 'this_year'>('current');

  const getUsageStatus = (percentage: number) => {
    if (percentage >= 100) return 'exceeded';
    if (percentage >= 90) return 'warning';
    if (percentage >= 70) return 'caution';
    return 'good';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'exceeded': return 'text-red-600';
      case 'warning': return 'text-orange-600';
      case 'caution': return 'text-yellow-600';
      case 'good': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'exceeded': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-orange-50 border-orange-200';
      case 'caution': return 'bg-yellow-50 border-yellow-200';
      case 'good': return 'bg-green-50 border-green-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const formatValue = (value: number, metric: string) => {
    switch (metric) {
      case 'storage_gb':
        return `${value} GB`;
      case 'api_calls_per_month':
        return value.toLocaleString();
      default:
        return value.toString();
    }
  };

  const getProjection = (currentUsage: number, daysInPeriod: number, daysPassed: number) => {
    if (daysPassed === 0) return currentUsage;
    const dailyAverage = currentUsage / daysPassed;
    return Math.round(dailyAverage * daysInPeriod);
  };

  const getDaysInCurrentPeriod = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    return daysInMonth;
  };

  const getDaysPassedInPeriod = () => {
    const now = new Date();
    return now.getDate();
  };

  const getUsageRecommendations = () => {
    const recommendations = [];
    
    usageData.forEach(usage => {
      if (usage.percentage >= 90) {
        recommendations.push({
          type: 'upgrade',
          message: `You're approaching your ${metricLabels[usage.metric_name]} limit. Consider upgrading your plan.`,
          metric: usage.metric_name
        });
      }
      
      if (usage.percentage < 30) {
        recommendations.push({
          type: 'optimize',
          message: `You're using only ${usage.percentage.toFixed(0)}% of your ${metricLabels[usage.metric_name]} limit.`,
          metric: usage.metric_name
        });
      }
    });

    return recommendations;
  };

  const daysInPeriod = getDaysInCurrentPeriod();
  const daysPassed = getDaysPassedInPeriod();
  const recommendations = getUsageRecommendations();

  return (
    <div className="space-y-6">
      {/* Usage Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Usage Overview</CardTitle>
              <CardDescription>
                Track your {subscription?.plan?.display_name} plan usage
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {daysPassed}/{daysInPeriod} days into billing period
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {usageData.map((usage) => {
              const Icon = metricIcons[usage.metric_name] || BarChart3;
              const status = getUsageStatus(usage.percentage);
              
              return (
                <div key={usage.metric_name} className={`p-4 rounded-lg border ${getStatusBgColor(status)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Icon className="h-4 w-4" />
                      <span className="font-medium text-sm">
                        {metricLabels[usage.metric_name]}
                      </span>
                    </div>
                    {status === 'exceeded' && (
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {formatValue(usage.current_usage, usage.metric_name)}
                      </span>
                      <span className="text-muted-foreground">
                        {usage.limit === -1 ? 'Unlimited' : formatValue(usage.limit, usage.metric_name)}
                      </span>
                    </div>
                    
                    {usage.limit !== -1 && (
                      <div className="space-y-1">
                        <Progress 
                          value={Math.min(usage.percentage, 100)} 
                          className="h-2"
                        />
                        <div className="flex justify-between text-xs">
                          <span className={getStatusColor(status)}>
                            {usage.percentage.toFixed(0)}% used
                          </span>
                          <span className="text-muted-foreground">
                            {usage.limit - usage.current_usage} remaining
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Usage</CardTitle>
          <CardDescription>Detailed breakdown of your usage by metric</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="current" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="current">Current Period</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="projections">Projections</TabsTrigger>
            </TabsList>

            <TabsContent value="current" className="space-y-4">
              {usageData.map((usage) => {
                const status = getUsageStatus(usage.percentage);
                const projection = getProjection(
                  usage.current_usage, 
                  daysInPeriod, 
                  daysPassed
                );
                
                return (
                  <div key={usage.metric_name} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {React.createElement(metricIcons[usage.metric_name] || BarChart3, {
                          className: "h-5 w-5"
                        })}
                        <h3 className="font-semibold">{metricLabels[usage.metric_name]}</h3>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {status === 'exceeded' && (
                          <Badge variant="destructive">Exceeded</Badge>
                        )}
                        {status === 'warning' && (
                          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                            Warning
                          </Badge>
                        )}
                        {status === 'caution' && (
                          <Badge variant="secondary">Caution</Badge>
                        )}
                        {status === 'good' && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Good
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Current Usage</p>
                        <p className="font-semibold">
                          {formatValue(usage.current_usage, usage.metric_name)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Limit</p>
                        <p className="font-semibold">
                          {usage.limit === -1 ? 'Unlimited' : formatValue(usage.limit, usage.metric_name)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Projected End of Period</p>
                        <p className="font-semibold">
                          {usage.limit === -1 
                            ? 'N/A' 
                            : formatValue(projection, usage.metric_name)
                          }
                        </p>
                      </div>
                    </div>

                    {usage.limit !== -1 && (
                      <div className="space-y-2">
                        <Progress value={Math.min(usage.percentage, 100)} className="h-3" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>0</span>
                          <span>{usage.percentage.toFixed(0)}% used</span>
                          <span>
                            {usage.limit - usage.current_usage} remaining
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </TabsContent>

            <TabsContent value="trends" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Usage trends will be displayed here with historical data</p>
                <p className="text-sm">This feature requires at least 2 months of usage data</p>
              </div>
            </TabsContent>

            <TabsContent value="projections" className="space-y-4">
              <div className="space-y-4">
                {usageData.map((usage) => {
                  const projection = getProjection(
                    usage.current_usage, 
                    daysInPeriod, 
                    daysPassed
                  );
                  
                  return (
                    <div key={usage.metric_name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{metricLabels[usage.metric_name]}</h4>
                        <p className="text-sm text-muted-foreground">
                          Current: {formatValue(usage.current_usage, usage.metric_name)}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-medium">
                          Projected: {formatValue(projection, usage.metric_name)}
                        </p>
                        {usage.limit !== -1 && (
                          <p className={`text-sm ${
                            projection > usage.limit ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {projection > usage.limit ? 'Will exceed' : 'Will not exceed'} limit
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>Suggestions to optimize your usage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className={`p-4 rounded-lg border ${getStatusBgColor(
                  rec.type === 'upgrade' ? 'warning' : 'good'
                )}`}>
                  <div className="flex items-start space-x-3">
                    <Info className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{rec.message}</p>
                      {rec.type === 'upgrade' && (
                        <Button variant="outline" size="sm" className="mt-2">
                          Upgrade Plan
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
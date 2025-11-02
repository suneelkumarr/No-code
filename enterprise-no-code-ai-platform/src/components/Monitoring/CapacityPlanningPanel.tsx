// Capacity Planning Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ComposedChart, Bar } from 'recharts';
import { TrendingUp, Server, Database, Cpu, HardDrive, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

interface CapacityForecast {
  id: string;
  metricName: string;
  forecastPeriod: string;
  currentValue: number;
  predictedValue: number;
  confidenceLevel: number;
  growthRate: number;
  seasonalFactors: any;
  trendAnalysis: any;
  resourceRequirements: any;
  recommendations: string[];
  forecastModel: string;
  modelAccuracy: number;
  lastUpdated: string;
}

interface ResourceProjection {
  metric: string;
  currentUsage: number;
  projectedUsage: number;
  capacityLimit: number;
  daysUntilCapacity: number;
  riskLevel: 'low' | 'medium' | 'high';
}

interface CapacityPlanningPanelProps {
  timeRange: string;
}

const CapacityPlanningPanel: React.FC<CapacityPlanningPanelProps> = ({ timeRange }) => {
  const [forecasts, setForecasts] = useState<CapacityForecast[]>([]);
  const [projections, setProjections] = useState<ResourceProjection[]>([]);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [forecastPeriod, setForecastPeriod] = useState<string>('1 month');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCapacityData();
  }, [timeRange, forecastPeriod]);

  useEffect(() => {
    if (selectedMetric) {
      fetchHistoricalData(selectedMetric);
    }
  }, [selectedMetric, timeRange]);

  const fetchCapacityData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/capacity-planning?forecastPeriod=${forecastPeriod}`);
      const data = await response.json();
      
      setForecasts(data.forecasts || []);
      setProjections(data.projections || []);
      if (data.forecasts && data.forecasts.length > 0) {
        setSelectedMetric(data.forecasts[0].metricName);
      }
    } catch (error) {
      console.error('Error fetching capacity data:', error);
      // Mock data
      setForecasts(generateMockForecasts());
      setProjections(generateMockProjections());
      setSelectedMetric('cpu_utilization');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoricalData = async (metricName: string) => {
    try {
      const response = await fetch(`/api/monitoring/capacity-planning/${metricName}/history?timeRange=${timeRange}`);
      const data = await response.json();
      
      setHistoricalData(data.history || []);
    } catch (error) {
      console.error('Error fetching historical data:', error);
      setHistoricalData(generateMockHistoricalData());
    }
  };

  const generateMockForecasts = (): CapacityForecast[] => [
    {
      id: 'forecast-1',
      metricName: 'cpu_utilization',
      forecastPeriod: '1 month',
      currentValue: 65.5,
      predictedValue: 78.2,
      confidenceLevel: 85.2,
      growthRate: 2.3,
      seasonalFactors: { daily: 1.2, weekly: 0.8, monthly: 1.5 },
      trendAnalysis: { direction: 'increasing', strength: 0.75 },
      resourceRequirements: { additionalServers: 2, estimatedCost: 1200 },
      recommendations: ['Scale up CPU resources', 'Implement load balancing', 'Optimize resource usage'],
      forecastModel: 'linear_regression',
      modelAccuracy: 87.5,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'forecast-2',
      metricName: 'memory_utilization',
      forecastPeriod: '1 month',
      currentValue: 72.8,
      predictedValue: 88.5,
      confidenceLevel: 82.1,
      growthRate: 3.1,
      seasonalFactors: { daily: 1.1, weekly: 1.3, monthly: 0.9 },
      trendAnalysis: { direction: 'increasing', strength: 0.82 },
      resourceRequirements: { additionalRAM: '16GB', estimatedCost: 800 },
      recommendations: ['Increase memory allocation', 'Implement memory pooling', 'Optimize cache strategies'],
      forecastModel: 'polynomial_regression',
      modelAccuracy: 84.2,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'forecast-3',
      metricName: 'disk_usage',
      forecastPeriod: '1 month',
      currentValue: 45.2,
      predictedValue: 52.8,
      confidenceLevel: 91.5,
      growthRate: 1.8,
      seasonalFactors: { daily: 0.9, weekly: 1.1, monthly: 1.4 },
      trendAnalysis: { direction: 'stable', strength: 0.65 },
      resourceRequirements: { additionalStorage: '500GB', estimatedCost: 400 },
      recommendations: ['Implement data archival', 'Optimize storage usage', 'Consider cloud storage'],
      forecastModel: 'exponential_smoothing',
      modelAccuracy: 92.1,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'forecast-4',
      metricName: 'active_users',
      forecastPeriod: '1 month',
      currentValue: 1250,
      predictedValue: 1850,
      confidenceLevel: 78.9,
      growthRate: 12.5,
      seasonalFactors: { daily: 1.4, weekly: 0.7, monthly: 2.1 },
      trendAnalysis: { direction: 'increasing', strength: 0.88 },
      resourceRequirements: { additionalInstances: 3, estimatedCost: 2400 },
      recommendations: ['Scale infrastructure', 'Implement auto-scaling', 'Optimize user experience'],
      forecastModel: 'arima',
      modelAccuracy: 79.3,
      lastUpdated: new Date().toISOString()
    }
  ];

  const generateMockProjections = (): ResourceProjection[] => [
    {
      metric: 'CPU Utilization',
      currentUsage: 65.5,
      projectedUsage: 78.2,
      capacityLimit: 90,
      daysUntilCapacity: 45,
      riskLevel: 'medium'
    },
    {
      metric: 'Memory Usage',
      currentUsage: 72.8,
      projectedUsage: 88.5,
      capacityLimit: 95,
      daysUntilCapacity: 30,
      riskLevel: 'high'
    },
    {
      metric: 'Disk Space',
      currentUsage: 45.2,
      projectedUsage: 52.8,
      capacityLimit: 80,
      daysUntilCapacity: 180,
      riskLevel: 'low'
    },
    {
      metric: 'Network Bandwidth',
      currentUsage: 35.8,
      projectedUsage: 48.2,
      capacityLimit: 75,
      daysUntilCapacity: 120,
      riskLevel: 'low'
    }
  ];

  const generateMockHistoricalData = () => {
    const data = [];
    const now = Date.now();
    
    for (let i = 89; i >= 0; i--) {
      const timestamp = new Date(now - i * 24 * 60 * 60 * 1000).toISOString();
      data.push({
        date: timestamp,
        actual: 60 + Math.random() * 20 + i * 0.2,
        predicted: 60 + Math.random() * 20 + i * 0.19,
        capacity: 100
      });
    }
    
    return data;
  };

  const getRiskColor = (riskLevel: string): string => {
    switch (riskLevel) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'medium': return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'low': return <CheckCircle className="h-4 w-4 text-green-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatMetricName = (name: string): string => {
    return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const selectedForecast = forecasts.find(f => f.metricName === selectedMetric);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Capacity Planning & Forecasting</CardTitle>
          <CardDescription>Loading capacity planning data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                Capacity Planning & Forecasting
              </CardTitle>
              <CardDescription>
                Predictive analysis for resource planning and capacity management
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Forecast Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1 week">1 Week</SelectItem>
                  <SelectItem value="1 month">1 Month</SelectItem>
                  <SelectItem value="3 months">3 Months</SelectItem>
                  <SelectItem value="6 months">6 Months</SelectItem>
                  <SelectItem value="1 year">1 Year</SelectItem>
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-blue-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                Predictive
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Resource Projections Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {projections.map((projection, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{projection.metric}</h4>
                    <p className="text-sm text-gray-600">Current: {projection.currentUsage.toFixed(1)}%</p>
                  </div>
                  {getRiskIcon(projection.riskLevel)}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Projected:</span>
                    <span className="font-medium">{projection.projectedUsage.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Capacity Limit:</span>
                    <span className="font-medium">{projection.capacityLimit}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        projection.riskLevel === 'high' ? 'bg-red-500' :
                        projection.riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min((projection.projectedUsage / projection.capacityLimit) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">
                      {projection.daysUntilCapacity} days until capacity
                    </span>
                    <Badge variant="outline" className={getRiskColor(projection.riskLevel)}>
                      {projection.riskLevel} risk
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Forecast */}
      {selectedForecast && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>{formatMetricName(selectedForecast.metricName)} Forecast</CardTitle>
                <CardDescription>
                  {forecastPeriod} forecast with {selectedForecast.confidenceLevel}% confidence
                </CardDescription>
              </div>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {forecasts.map(forecast => (
                    <SelectItem key={forecast.id} value={forecast.metricName}>
                      {formatMetricName(forecast.metricName)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Forecast Chart */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: any, name: string) => [
                      `${value.toFixed(1)}%`, 
                      name === 'actual' ? 'Actual Usage' : 
                      name === 'predicted' ? 'Predicted Usage' : 'Capacity Limit'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="actual" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.3}
                    name="actual"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="predicted" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="predicted"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="capacity" 
                    stroke="#10b981" 
                    strokeWidth={1}
                    name="capacity"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Forecast Details */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {selectedForecast.currentValue.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Current Usage</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {selectedForecast.predictedValue.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Predicted Usage</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {selectedForecast.growthRate.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Growth Rate</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {selectedForecast.confidenceLevel.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Confidence</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations and Resource Requirements */}
      {selectedForecast && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {selectedForecast.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span className="text-sm">{recommendation}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Resource Requirements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(selectedForecast.resourceRequirements).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center p-3 border rounded-lg">
                    <span className="text-sm font-medium capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="text-sm text-gray-600">{value as string}</span>
                  </div>
                ))}
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-green-800">
                    Estimated Cost: ${selectedForecast.resourceRequirements.estimatedCost || 'N/A'}/month
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Model Information */}
      {selectedForecast && (
        <Card>
          <CardHeader>
            <CardTitle>Forecast Model Information</CardTitle>
            <CardDescription>Details about the forecasting model used</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-lg font-bold text-blue-600">{selectedForecast.forecastModel}</div>
                <div className="text-sm text-gray-600">Model Type</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-lg font-bold text-green-600">{selectedForecast.modelAccuracy.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Model Accuracy</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-lg font-bold text-purple-600">
                  {selectedForecast.trendAnalysis.strength.toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Trend Strength</div>
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Last updated: {new Date(selectedForecast.lastUpdated).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CapacityPlanningPanel;
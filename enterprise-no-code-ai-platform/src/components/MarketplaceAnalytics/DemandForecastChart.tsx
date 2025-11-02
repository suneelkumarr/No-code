import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine, BarChart, Bar } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Target, 
  BarChart3,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface ForecastData {
  date: string;
  actual_demand?: number;
  forecasted_demand: number;
  confidence_lower: number;
  confidence_upper: number;
  forecast_period: string;
  accuracy?: number;
}

interface DemandForecastChartProps {
  productId?: number;
  categoryId?: number;
  forecastPeriod: '1day' | '1week' | '1month' | '3months' | '6months' | '1year';
}

export const DemandForecastChart: React.FC<DemandForecastChartProps> = ({
  productId,
  categoryId,
  forecastPeriod
}) => {
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState(forecastPeriod);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDemandForecast();
  }, [productId, categoryId, selectedPeriod]);

  const fetchDemandForecast = async () => {
    setLoading(true);
    try {
      // Mock forecast data
      const mockData: ForecastData[] = [];
      const historicalDays = 90; // 3 months of historical data
      const forecastDays = {
        '1day': 30,
        '1week': 60,
        '1month': 120,
        '3months': 180,
        '6months': 270,
        '1year': 365
      }[selectedPeriod];

      const totalDays = historicalDays + forecastDays;
      
      for (let i = 0; i < totalDays; i++) {
        const date = new Date();
        date.setDate(date.getDate() - totalDays + i);
        
        const isForecast = i >= historicalDays;
        const baseDemand = 1000 + Math.sin(i / 7) * 200; // Weekly pattern
        const trend = i * 2; // Linear trend
        const noise = (Math.random() - 0.5) * 100;
        const seasonalFactor = 1 + 0.3 * Math.sin(i / 30 * Math.PI); // Monthly seasonality
        
        const demand = (baseDemand + trend + noise) * seasonalFactor;
        
        if (isForecast) {
          // Generate forecast with confidence intervals
          const forecast = demand;
          const confidenceBand = forecast * 0.2; // 20% confidence band
          
          mockData.push({
            date: date.toISOString().split('T')[0],
            forecasted_demand: Math.max(0, forecast),
            confidence_lower: Math.max(0, forecast - confidenceBand),
            confidence_upper: Math.max(0, forecast + confidenceBand),
            forecast_period: selectedPeriod,
            accuracy: undefined // Historical data doesn't have accuracy yet
          });
        } else {
          // Historical actual data
          mockData.push({
            date: date.toISOString().split('T')[0],
            actual_demand: Math.max(0, demand),
            forecasted_demand: Math.max(0, demand),
            confidence_lower: Math.max(0, demand * 0.95),
            confidence_upper: Math.max(0, demand * 1.05),
            forecast_period: selectedPeriod,
            accuracy: 85 + Math.random() * 10 // Mock accuracy for historical forecasts
          });
        }
      }

      setForecastData(mockData);
    } catch (error) {
      console.error('Failed to fetch demand forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(0);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Calculate summary metrics
  const recentActual = forecastData
    .filter(d => d.actual_demand !== undefined)
    .slice(-30)
    .reduce((sum, d) => sum + (d.actual_demand || 0), 0) / 30;

  const futureForecast = forecastData
    .filter(d => d.actual_demand === undefined)
    .slice(0, 30)
    .reduce((sum, d) => sum + d.forecasted_demand, 0) / 30;

  const forecastAccuracy = forecastData
    .filter(d => d.accuracy !== undefined)
    .slice(-10)
    .reduce((sum, d) => sum + (d.accuracy || 0), 0) / 
    Math.max(forecastData.filter(d => d.accuracy !== undefined).length, 1);

  const trendDirection = futureForecast > recentActual ? 'up' : 'down';
  const trendPercentage = Math.abs(((futureForecast - recentActual) / recentActual) * 100);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{formatNumber(recentActual)}</div>
                <div className="text-sm text-gray-600">Current Demand</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{formatNumber(futureForecast)}</div>
                <div className="text-sm text-gray-600">Forecasted Demand</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{forecastAccuracy.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Forecast Accuracy</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              {trendDirection === 'up' ? 
                <TrendingUp className="h-5 w-5 text-green-600" /> : 
                <TrendingDown className="h-5 w-5 text-red-600" />
              }
              <div>
                <div className="text-2xl font-bold">
                  {trendDirection === 'up' ? '+' : ''}{trendPercentage.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Trend Direction</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Forecast Overview</TabsTrigger>
          <TabsTrigger value="accuracy">Accuracy Analysis</TabsTrigger>
          <TabsTrigger value="confidence">Confidence Intervals</TabsTrigger>
          <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Demand Forecast - {selectedPeriod}</CardTitle>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1day">1 Day</SelectItem>
                    <SelectItem value="1week">1 Week</SelectItem>
                    <SelectItem value="1month">1 Month</SelectItem>
                    <SelectItem value="3months">3 Months</SelectItem>
                    <SelectItem value="6months">6 Months</SelectItem>
                    <SelectItem value="1year">1 Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => formatDate(value)}
                      stroke="#666"
                      fontSize={12}
                    />
                    <YAxis 
                      tickFormatter={formatNumber}
                      stroke="#666"
                      fontSize={12}
                      width={80}
                    />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        formatNumber(value),
                        name === 'actual_demand' ? 'Actual Demand' :
                        name === 'forecasted_demand' ? 'Forecasted Demand' :
                        name === 'confidence_lower' ? 'Lower Bound' :
                        name === 'confidence_upper' ? 'Upper Bound' : name
                      ]}
                      labelFormatter={(label) => `Date: ${formatDate(label)}`}
                    />
                    
                    {/* Historical actual data */}
                    <Line
                      type="monotone"
                      dataKey="actual_demand"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ fill: '#2563eb', strokeWidth: 2, r: 3 }}
                      connectNulls={false}
                    />
                    
                    {/* Forecast line */}
                    <Line
                      type="monotone"
                      dataKey="forecasted_demand"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
                      connectNulls={false}
                    />
                    
                    {/* Confidence interval area */}
                    <Area
                      type="monotone"
                      dataKey="confidence_upper"
                      stroke="none"
                      fill="#f59e0b"
                      fillOpacity={0.1}
                    />
                    <Area
                      type="monotone"
                      dataKey="confidence_lower"
                      stroke="none"
                      fill="#f59e0b"
                      fillOpacity={0.1}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend */}
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-blue-600"></div>
                  <span className="text-sm text-gray-600">Actual Demand</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-yellow-500" style={{ background: 'repeating-linear-gradient(to right, #f59e0b 0, #f59e0b 5px, transparent 5px, transparent 10px)' }}></div>
                  <span className="text-sm text-gray-600">Forecasted Demand</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-200" style={{ opacity: 0.5 }}></div>
                  <span className="text-sm text-gray-600">Confidence Interval</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accuracy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Forecast Accuracy Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData.filter(d => d.accuracy !== undefined)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => formatDate(value)}
                    />
                    <YAxis 
                      domain={[70, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      formatter={(value: any) => [`${value.toFixed(1)}%`, 'Accuracy']}
                      labelFormatter={(label) => `Date: ${formatDate(label)}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.3}
                    />
                    <ReferenceLine y={85} stroke="#f59e0b" strokeDasharray="5 5" label="Target Accuracy" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-lg font-bold text-green-600">Excellent</div>
                  <div className="text-sm text-gray-600">≥ 90% Accuracy</div>
                  <div className="text-2xl font-bold mt-1">
                    {forecastData.filter(d => (d.accuracy || 0) >= 90).length}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                  <div className="text-lg font-bold text-yellow-600">Good</div>
                  <div className="text-sm text-gray-600">80-89% Accuracy</div>
                  <div className="text-2xl font-bold mt-1">
                    {forecastData.filter(d => (d.accuracy || 0) >= 80 && (d.accuracy || 0) < 90).length}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
                  <div className="text-lg font-bold text-red-600">Needs Improvement</div>
                  <div className="text-sm text-gray-600">&lt; 80% Accuracy</div>
                  <div className="text-2xl font-bold mt-1">
                    {forecastData.filter(d => (d.accuracy || 0) < 80).length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="confidence" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Confidence Intervals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData.filter(d => d.actual_demand === undefined)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => formatDate(value)}
                    />
                    <YAxis 
                      tickFormatter={formatNumber}
                    />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        formatNumber(value),
                        name === 'forecasted_demand' ? 'Forecast' :
                        name === 'confidence_lower' ? 'Lower Bound (80%)' :
                        name === 'confidence_upper' ? 'Upper Bound (80%)' : name
                      ]}
                    />
                    
                    <Area
                      type="monotone"
                      dataKey="confidence_upper"
                      stroke="none"
                      fill="#f59e0b"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="confidence_lower"
                      stroke="none"
                      fill="#fff"
                      fillOpacity={1}
                    />
                    <Line
                      type="monotone"
                      dataKey="forecasted_demand"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      dot={{ fill: '#f59e0b', r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="confidence_upper"
                      stroke="#f59e0b"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                    <Line
                      type="monotone"
                      dataKey="confidence_lower"
                      stroke="#f59e0b"
                      strokeWidth={1}
                      strokeDasharray="3 3"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium mb-2">Confidence Interval Interpretation</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Forecast:</strong> Point estimate of expected demand
                  </div>
                  <div>
                    <strong>Confidence Bands:</strong> 80% probability that actual demand falls within this range
                  </div>
                  <div>
                    <strong>Upper Bound:</strong> Maximum expected demand
                  </div>
                  <div>
                    <strong>Lower Bound:</strong> Minimum expected demand
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Demand Trend Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forecastData.slice(-60)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date"
                        tickFormatter={(value) => formatDate(value)}
                      />
                      <YAxis 
                        tickFormatter={formatNumber}
                      />
                      <Tooltip
                        formatter={(value: any) => [formatNumber(value), 'Demand']}
                      />
                      <Line
                        type="monotone"
                        dataKey="actual_demand"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="forecasted_demand"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Forecast Error Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { range: '-20% to -10%', count: 2 },
                      { range: '-10% to 0%', count: 8 },
                      { range: '0% to 10%', count: 15 },
                      { range: '10% to 20%', count: 6 },
                      { range: '> 20%', count: 1 }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip
                        formatter={(value: any) => [value, 'Forecast Count']}
                      />
                      <Bar dataKey="count" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Key Insights */}
          <Card>
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Zap className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Growth Trend</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {trendDirection === 'up' ? 
                      `Demand is expected to increase by ${trendPercentage.toFixed(1)}% over the next period.` :
                      `Demand is expected to decrease by ${trendPercentage.toFixed(1)}% over the next period.`
                    }
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Accuracy Rating</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Forecast accuracy of {forecastAccuracy.toFixed(1)}% indicates 
                    {forecastAccuracy >= 90 ? 'excellent' : forecastAccuracy >= 80 ? 'good' : 'moderate'} 
                    {' '}prediction reliability.
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <span className="font-medium">Seasonal Pattern</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Detected weekly and monthly seasonal patterns in demand. 
                    Peak demand typically occurs mid-week.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
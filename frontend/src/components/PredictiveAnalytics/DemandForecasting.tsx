import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  BarChart3, 
  Calendar,
  Target,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';

interface DemandForecastProps {}

interface DemandForecast {
  productId: string;
  productName: string;
  category: string;
  forecastDate: string;
  predictedDemand: number;
  confidenceIntervalLower: number;
  confidenceIntervalUpper: number;
  seasonalComponents: Record<string, number>;
  trendComponents: Record<string, number>;
  forecastHorizon: number;
  modelUsed: string;
}

const DemandForecasting: React.FC<DemandForecastProps> = () => {
  const [forecasts, setForecasts] = useState<DemandForecast[]>([]);
  const [filteredForecasts, setFilteredForecasts] = useState<DemandForecast[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedForecast, setSelectedForecast] = useState<DemandForecast | null>(null);

  useEffect(() => {
    loadDemandForecasts();
  }, []);

  useEffect(() => {
    filterForecasts();
  }, [forecasts, searchTerm, categoryFilter]);

  const loadDemandForecasts = async () => {
    try {
      // Simulate API call to load demand forecasts
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: DemandForecast[] = [
        {
          productId: 'prod_001',
          productName: 'Premium Wireless Headphones',
          category: 'Electronics',
          forecastDate: '2024-12-01',
          predictedDemand: 1250,
          confidenceIntervalLower: 1063,
          confidenceIntervalUpper: 1438,
          seasonalComponents: { yearly: 1.2, weekly: 1.1, daily: 1.0 },
          trendComponents: { short_term: 0.08, long_term: 0.05 },
          forecastHorizon: 30,
          modelUsed: 'ARIMA'
        },
        {
          productId: 'prod_002',
          productName: 'Organic Protein Powder',
          category: 'Health & Fitness',
          forecastDate: '2024-12-01',
          predictedDemand: 890,
          confidenceIntervalLower: 756,
          confidenceIntervalUpper: 1024,
          seasonalComponents: { yearly: 1.0, weekly: 1.3, daily: 1.0 },
          trendComponents: { short_term: 0.12, long_term: 0.08 },
          forecastHorizon: 30,
          modelUsed: 'SARIMA'
        },
        {
          productId: 'prod_003',
          productName: 'Smart Home Hub',
          category: 'Smart Home',
          forecastDate: '2024-12-01',
          predictedDemand: 567,
          confidenceIntervalLower: 482,
          confidenceIntervalUpper: 652,
          seasonalComponents: { yearly: 0.8, weekly: 1.0, daily: 1.0 },
          trendComponents: { short_term: 0.15, long_term: 0.12 },
          forecastHorizon: 30,
          modelUsed: 'ARIMA'
        },
        {
          productId: 'prod_004',
          productName: 'Coffee Maker Deluxe',
          category: 'Kitchen',
          forecastDate: '2024-12-01',
          predictedDemand: 2340,
          confidenceIntervalLower: 1989,
          confidenceIntervalUpper: 2691,
          seasonalComponents: { yearly: 1.5, weekly: 1.0, daily: 1.0 },
          trendComponents: { short_term: 0.03, long_term: 0.02 },
          forecastHorizon: 30,
          modelUsed: 'Prophet'
        },
        {
          productId: 'prod_005',
          productName: 'Yoga Mat Premium',
          category: 'Health & Fitness',
          forecastDate: '2024-12-01',
          predictedDemand: 445,
          confidenceIntervalLower: 378,
          confidenceIntervalUpper: 512,
          seasonalComponents: { yearly: 0.9, weekly: 1.2, daily: 1.0 },
          trendComponents: { short_term: 0.06, long_term: 0.04 },
          forecastHorizon: 30,
          modelUsed: 'SARIMA'
        }
      ];

      setForecasts(mockData);
      setSelectedForecast(mockData[0]);
    } catch (error) {
      console.error('Failed to load demand forecasts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterForecasts = () => {
    let filtered = forecasts;

    if (searchTerm) {
      filtered = filtered.filter(forecast =>
        forecast.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        forecast.productId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(forecast => forecast.category === categoryFilter);
    }

    setFilteredForecasts(filtered);
  };

  const getCategories = () => {
    const categories = [...new Set(forecasts.map(f => f.category))];
    return categories;
  };

  const getConfidenceColor = (interval: number) => {
    const width = ((interval.upper - interval.lower) / interval.predicted) * 100;
    if (width < 15) return 'text-green-600';
    if (width < 25) return 'text-yellow-600';
    return 'text-red-600';
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredForecasts, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `demand_forecasts_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewForecast = () => {
    setIsLoading(true);
    loadDemandForecasts();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalPredictedDemand = forecasts.reduce((sum, f) => sum + f.predictedDemand, 0);
  const avgConfidence = forecasts.reduce((sum, f) => {
    const confidence = ((f.confidenceIntervalUpper - f.confidenceIntervalLower) / f.predictedDemand) * 100;
    return sum + (100 - confidence);
  }, 0) / forecasts.length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Demand Forecasting</h2>
          <p className="text-gray-600 mt-1">Predict future demand with AI-powered models</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewForecast}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Run Forecast
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Predicted Demand</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalPredictedDemand.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                <p className="text-2xl font-bold text-green-600">{avgConfidence.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Products Analyzed</p>
                <p className="text-2xl font-bold text-purple-600">{forecasts.length}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Forecast Horizon</p>
                <p className="text-2xl font-bold text-orange-600">30 days</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Categories</option>
                {getCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forecast List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Demand Forecasts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredForecasts.map((forecast) => (
              <div
                key={forecast.productId}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedForecast(forecast)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{forecast.productName}</h3>
                    <p className="text-sm text-gray-500">{forecast.productId} • {forecast.category}</p>
                  </div>
                  <Badge variant="outline">{forecast.modelUsed}</Badge>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">Predicted Demand</span>
                      <span className="text-lg font-bold text-gray-900">{forecast.predictedDemand.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>Confidence Interval:</span>
                      <span>{forecast.confidenceIntervalLower} - {forecast.confidenceIntervalUpper}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Forecast Date:</span>
                      <span>{new Date(forecast.forecastDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>Short-term trend: {(forecast.trendComponents.short_term * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Forecast Details */}
        <Card>
          <CardHeader>
            <CardTitle>Forecast Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedForecast ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedForecast.productName}</h3>
                  <p className="text-gray-600">{selectedForecast.productId}</p>
                  <p className="text-sm text-gray-500">{selectedForecast.category}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Demand Prediction</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold text-gray-900">
                        {selectedForecast.predictedDemand.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">units</div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Confidence Interval</span>
                        <span className="font-medium">
                          {selectedForecast.confidenceIntervalLower} - {selectedForecast.confidenceIntervalUpper}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ 
                            width: `${((selectedForecast.predictedDemand - selectedForecast.confidenceIntervalLower) / (selectedForecast.confidenceIntervalUpper - selectedForecast.confidenceIntervalLower)) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Model Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Algorithm:</span>
                      <span className="ml-2 font-medium">{selectedForecast.modelUsed}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Forecast Horizon:</span>
                      <span className="ml-2 font-medium">{selectedForecast.forecastHorizon} days</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Forecast Date:</span>
                      <span className="ml-2 font-medium">
                        {new Date(selectedForecast.forecastDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Seasonal Components</h4>
                  <div className="space-y-2">
                    {Object.entries(selectedForecast.seasonalComponents).map(([period, factor]) => (
                      <div key={period} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 capitalize">{period.replace('_', ' ')}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: `${(factor * 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">
                            {(factor * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Trend Analysis</h4>
                  <div className="space-y-2">
                    {Object.entries(selectedForecast.trendComponents).map(([period, trend]) => (
                      <div key={period} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 capitalize">{period.replace('_', ' ')} trend</span>
                        <span className={`text-sm font-medium ${
                          trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {trend > 0 ? '+' : ''}{(trend * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a forecast to view detailed analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DemandForecasting;
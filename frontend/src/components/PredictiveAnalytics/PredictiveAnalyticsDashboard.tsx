import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  AlertTriangle, 
  Target, 
  Settings,
  BarChart3,
  Brain,
  Activity
} from 'lucide-react';
import ChurnPrediction from './ChurnPrediction';
import DemandForecasting from './DemandForecasting';
import CLVPrediction from './CLVPrediction';
import FraudDetection from './FraudDetection';
import RecommendationEngine from './RecommendationEngine';
import ModelMonitoring from './ModelMonitoring';
import PricingOptimization from './PricingOptimization';
import RiskScoring from './RiskScoring';
import PredictiveMaintenance from './PredictiveMaintenance';

interface PredictiveAnalyticsDashboardProps {
  className?: string;
}

interface DashboardMetrics {
  activeModels: number;
  totalPredictions: number;
  averageAccuracy: number;
  recentAlerts: number;
}

const PredictiveAnalyticsDashboard: React.FC<PredictiveAnalyticsDashboardProps> = ({ 
  className = '' 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    activeModels: 0,
    totalPredictions: 0,
    averageAccuracy: 0,
    recentAlerts: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardMetrics();
  }, []);

  const loadDashboardMetrics = async () => {
    try {
      // Simulate API call to fetch dashboard metrics
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMetrics({
        activeModels: 8,
        totalPredictions: 15420,
        averageAccuracy: 84.7,
        recentAlerts: 12
      });
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMetricColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value >= thresholds.good) return 'text-green-600';
    if (value >= thresholds.warning) return 'text-yellow-600';
    return 'text-red-600';
  };

  const quickActions = [
    {
      title: 'Churn Prediction',
      description: 'Identify customers at risk of churning',
      icon: Users,
      color: 'bg-blue-500',
      tab: 'churn'
    },
    {
      title: 'Demand Forecast',
      description: 'Predict future demand for products',
      icon: TrendingUp,
      color: 'bg-green-500',
      tab: 'demand'
    },
    {
      title: 'Fraud Detection',
      description: 'Detect suspicious transactions',
      icon: AlertTriangle,
      color: 'bg-red-500',
      tab: 'fraud'
    },
    {
      title: 'Recommendations',
      description: 'Generate personalized recommendations',
      icon: Target,
      color: 'bg-purple-500',
      tab: 'recommendations'
    }
  ];

  if (isLoading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Predictive Analytics</h1>
          <p className="text-gray-600 mt-2">
            AI-powered predictions and insights for data-driven decisions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sm">
            <Brain className="w-4 h-4 mr-1" />
            ML Models Active
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      {/* Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Models</p>
                <p className={`text-2xl font-bold ${getMetricColor(metrics.activeModels, { good: 5, warning: 3 })}`}>
                  {metrics.activeModels}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Brain className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Predictions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.totalPredictions.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Accuracy</p>
                <p className={`text-2xl font-bold ${getMetricColor(metrics.averageAccuracy, { good: 80, warning: 70 })}`}>
                  {metrics.averageAccuracy}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Recent Alerts</p>
                <p className={`text-2xl font-bold ${getMetricColor(100 - metrics.recentAlerts, { good: 90, warning: 70 })}`}>
                  {metrics.recentAlerts}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <div
                key={index}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setActiveTab(action.tab)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 ${action.color} rounded-full`}>
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{action.title}</h3>
                    <p className="text-sm text-gray-500">{action.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="churn">Churn</TabsTrigger>
          <TabsTrigger value="demand">Demand</TabsTrigger>
          <TabsTrigger value="clv">CLV</TabsTrigger>
          <TabsTrigger value="fraud">Fraud</TabsTrigger>
          <TabsTrigger value="recommendations">Recs</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="risk">Risk</TabsTrigger>
          <TabsTrigger value="monitoring">Monitor</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Model Performance Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Churn Prediction', accuracy: 84.7, status: 'good' },
                    { name: 'Demand Forecasting', accuracy: 89.2, status: 'good' },
                    { name: 'CLV Prediction', accuracy: 78.5, status: 'warning' },
                    { name: 'Fraud Detection', accuracy: 92.1, status: 'excellent' }
                  ].map((model, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{model.name}</p>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                model.status === 'excellent' ? 'bg-green-600' :
                                model.status === 'good' ? 'bg-blue-600' : 'bg-yellow-600'
                              }`}
                              style={{ width: `${model.accuracy}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{model.accuracy}%</span>
                        </div>
                      </div>
                      <Badge variant={model.status === 'excellent' ? 'default' : 'secondary'}>
                        {model.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Predictions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Predictions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { type: 'Churn', entity: 'Customer #1234', probability: 87.3, time: '2 min ago' },
                    { type: 'Fraud', entity: 'Transaction #5678', risk: 'High', time: '5 min ago' },
                    { type: 'Demand', entity: 'Product #9012', forecast: '245 units', time: '8 min ago' },
                    { type: 'CLV', entity: 'Customer #3456', value: '$2,450', time: '12 min ago' }
                  ].map((prediction, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{prediction.type}</p>
                        <p className="text-sm text-gray-600">{prediction.entity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {prediction.probability || prediction.risk || prediction.forecast || prediction.value}
                        </p>
                        <p className="text-xs text-gray-500">{prediction.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Predictive Maintenance Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Predictive Maintenance Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { equipment: 'HVAC Unit A1', risk: 'High', predictedFailure: '2024-12-15', action: 'Schedule maintenance' },
                  { equipment: 'Production Line B3', risk: 'Medium', predictedFailure: '2024-12-28', action: 'Monitor closely' },
                  { equipment: 'Cooling System C2', risk: 'Low', predictedFailure: '2025-01-10', action: 'Continue monitoring' }
                ].map((maintenance, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{maintenance.equipment}</h3>
                      <Badge variant={maintenance.risk === 'High' ? 'destructive' : maintenance.risk === 'Medium' ? 'default' : 'secondary'}>
                        {maintenance.risk}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Predicted failure: {maintenance.predictedFailure}
                    </p>
                    <p className="text-sm font-medium text-blue-600">{maintenance.action}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="churn">
          <ChurnPrediction />
        </TabsContent>

        <TabsContent value="demand">
          <DemandForecasting />
        </TabsContent>

        <TabsContent value="clv">
          <CLVPrediction />
        </TabsContent>

        <TabsContent value="fraud">
          <FraudDetection />
        </TabsContent>

        <TabsContent value="recommendations">
          <RecommendationEngine />
        </TabsContent>

        <TabsContent value="pricing">
          <PricingOptimization />
        </TabsContent>

        <TabsContent value="risk">
          <RiskScoring />
        </TabsContent>

        <TabsContent value="monitoring">
          <ModelMonitoring />
        </TabsContent>

        <TabsContent value="maintenance">
          <PredictiveMaintenance />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PredictiveAnalyticsDashboard;
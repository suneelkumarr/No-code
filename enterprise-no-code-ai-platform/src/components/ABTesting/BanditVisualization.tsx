import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Zap, 
  RefreshCw,
  Info,
  AlertCircle
} from 'lucide-react';
import { ABTestStore } from '../../stores/abTestStore';
import { Variant, BanditState } from '../../types/abTesting';

interface BanditVisualizationProps {
  experimentId: string;
  variants: Variant[];
  className?: string;
}

interface BanditMetrics {
  variantId: string;
  variantName: string;
  currentTraffic: number;
  reward: number;
  confidence: number;
  iterations: number;
  winRate: number;
  recommendation: 'increase' | 'decrease' | 'maintain';
}

export const BanditVisualization: React.FC<BanditVisualizationProps> = ({
  experimentId,
  variants,
  className = ''
}) => {
  const [banditMetrics, setBanditMetrics] = useState<BanditMetrics[]>([]);
  const [banditState, setBanditState] = useState<BanditState[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [activeStrategy, setActiveStrategy] = useState<'thompson' | 'epsilon_greedy' | 'adaptive'>('thompson');

  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    loadBanditData();
    const interval = setInterval(loadBanditData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [experimentId]);

  const loadBanditData = async () => {
    setIsLoading(true);
    try {
      // Load bandit state
      const banditResult = await abTestStore.apiRequest(`/experiments/${experimentId}/bandit/state`);
      if (banditResult.success && banditResult.data) {
        setBanditState(banditResult.data);
      }

      // Load real-time metrics for bandit calculation
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success && metricsResult.data) {
        calculateBanditMetrics(metricsResult.data.variants);
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load bandit data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateBanditMetrics = (variantMetrics: any[]) => {
    const metrics: BanditMetrics[] = variants.map(variant => {
      const metrics = variantMetrics.find(m => m.variantId === variant.id);
      const bandit = banditState.find(b => b.variantId === variant.id);
      
      const winRate = metrics?.conversionRate || 0;
      const reward = bandit?.reward || 0;
      const confidence = bandit?.confidence || 0;
      const iterations = bandit?.iterations || 0;
      
      // Calculate recommendation based on multi-armed bandit algorithm
      let recommendation: 'increase' | 'decrease' | 'maintain' = 'maintain';
      
      if (winRate > 0.15 && confidence > 0.7) {
        recommendation = 'increase';
      } else if (winRate < 0.05 || confidence < 0.3) {
        recommendation = 'decrease';
      }

      return {
        variantId: variant.id,
        variantName: variant.displayName,
        currentTraffic: variant.trafficAllocation,
        reward,
        confidence,
        iterations,
        winRate,
        recommendation,
      };
    });

    // Normalize traffic allocation based on bandit recommendations
    const totalRecommendations = metrics.reduce((sum, m) => {
      switch (m.recommendation) {
        case 'increase': return sum + 2;
        case 'maintain': return sum + 1;
        case 'decrease': return sum + 0.5;
        default: return sum + 1;
      }
    }, 0);

    metrics.forEach(metric => {
      let normalizedTraffic = 50; // Base traffic
      
      switch (metric.recommendation) {
        case 'increase':
          normalizedTraffic = (2 / totalRecommendations) * 100;
          break;
        case 'maintain':
          normalizedTraffic = (1 / totalRecommendations) * 100;
          break;
        case 'decrease':
          normalizedTraffic = (0.5 / totalRecommendations) * 100;
          break;
      }
      
      metric.currentTraffic = Math.min(80, Math.max(5, normalizedTraffic));
    });

    setBanditMetrics(metrics);
  };

  const updateBanditAllocation = async () => {
    try {
      await abTestStore.updateBanditData(experimentId);
      await loadBanditData();
    } catch (error) {
      console.error('Failed to update bandit allocation:', error);
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'increase': return 'bg-green-100 text-green-800';
      case 'decrease': return 'bg-red-100 text-red-800';
      case 'maintain': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'increase': return <TrendingUp className="w-4 h-4" />;
      case 'decrease': return <Target className="w-4 h-4" />;
      case 'maintain': return <Zap className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Multi-Armed Bandit Optimization
            </CardTitle>
            <CardDescription>
              Real-time adaptive traffic allocation using machine learning
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              {activeStrategy.toUpperCase()}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={loadBanditData}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="algorithm">Algorithm</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {banditMetrics.map((metric) => (
                <div key={metric.variantId} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">{metric.variantName}</h4>
                    <Badge className={getRecommendationColor(metric.recommendation)}>
                      {getRecommendationIcon(metric.recommendation)}
                      {metric.recommendation}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current Traffic</span>
                      <span>{metric.currentTraffic.toFixed(1)}%</span>
                    </div>
                    <Progress value={metric.currentTraffic} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Win Rate</span>
                      <div className="font-medium">{(metric.winRate * 100).toFixed(1)}%</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Confidence</span>
                      <div className="font-medium">{(metric.confidence * 100).toFixed(0)}%</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Iterations</span>
                      <div className="font-medium">{metric.iterations}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Reward</span>
                      <div className="font-medium">{metric.reward.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {lastUpdate && (
              <div className="text-sm text-gray-500 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Last updated: {lastUpdate.toLocaleTimeString()}
              </div>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-500" />
                <h3 className="font-medium">Bandit Recommendations</h3>
              </div>
              
              {banditMetrics.map((metric) => (
                <div key={metric.variantId} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{metric.variantName}</h4>
                    <Badge className={getRecommendationColor(metric.recommendation)}>
                      {getRecommendationIcon(metric.recommendation)}
                      {metric.recommendation.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Reasoning:</span>
                      <div className="mt-1">
                        {metric.recommendation === 'increase' && 
                          "High win rate with strong confidence - allocate more traffic"
                        }
                        {metric.recommendation === 'decrease' && 
                          "Low performance or insufficient data - reduce traffic allocation"
                        }
                        {metric.recommendation === 'maintain' && 
                          "Stable performance - maintain current allocation"
                        }
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Expected Impact:</span>
                      <div className="mt-1">
                        {metric.recommendation === 'increase' && 
                          `+${(metric.winRate * 0.1).toFixed(1)}% conversion rate improvement`
                        }
                        {metric.recommendation === 'decrease' && 
                          "Reduced risk of poor variant performance"
                        }
                        {metric.recommendation === 'maintain' && 
                          "Stable experiment performance"
                        }
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm text-gray-500">
                      Suggested traffic: {metric.currentTraffic.toFixed(1)}%
                    </span>
                    <Button size="sm" variant="outline">
                      Apply Recommendation
                    </Button>
                  </div>
                </div>
              ))}

              <div className="flex justify-center pt-4">
                <Button onClick={updateBanditAllocation} disabled={isLoading}>
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Update Traffic Allocation
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="algorithm" className="space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Thompson Sampling</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600 mb-2">
                      Bayesian approach using Beta-Binomial conjugate prior
                    </div>
                    <div className="space-y-1 text-xs">
                      <div>• Samples from posterior distributions</div>
                      <div>• Balances exploration vs exploitation</div>
                      <div>• Handles uncertainty naturally</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Epsilon-Greedy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600 mb-2">
                      Simple exploration strategy with epsilon parameter
                    </div>
                    <div className="space-y-1 text-xs">
                      <div>• ε = 0.1 for exploration rate</div>
                      <div>• Exploits best performing arm</div>
                      <div>• Easy to implement and tune</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Adaptive Allocation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600 mb-2">
                      Dynamic allocation based on performance metrics
                    </div>
                    <div className="space-y-1 text-xs">
                      <div>• Real-time performance tracking</div>
                      <div>• Automatic rebalancing</div>
                      <div>• Statistical significance aware</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Algorithm Status</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Active Strategy</span>
                    <div className="font-medium">{activeStrategy.toUpperCase()}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Total Iterations</span>
                    <div className="font-medium">
                      {banditMetrics.reduce((sum, m) => sum + m.iterations, 0)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Avg Confidence</span>
                    <div className="font-medium">
                      {(banditMetrics.reduce((sum, m) => sum + m.confidence, 0) / banditMetrics.length * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Convergence</span>
                    <div className="font-medium">
                      {banditMetrics.some(m => m.confidence > 0.8) ? 'High' : 'Learning'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
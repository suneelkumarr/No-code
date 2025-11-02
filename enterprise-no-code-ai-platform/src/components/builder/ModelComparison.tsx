import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Award, 
  Zap, 
  Download,
  Share2,
  ArrowUp,
  ArrowDown,
  Minus,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { PerformanceComparison, ModelMetrics } from '../../types';

interface ModelComparisonProps {
  comparison: PerformanceComparison;
  onDownloadReport: () => void;
  onExportModels: () => void;
}

const ModelComparison: React.FC<ModelComparisonProps> = ({
  comparison,
  onDownloadReport,
  onExportModels
}) => {
  const [selectedView, setSelectedView] = useState('overview');

  const getImprovementIcon = (improvement: number) => {
    if (improvement > 0) return <ArrowUp className="w-4 h-4 text-green-500" />;
    if (improvement < 0) return <ArrowDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getImprovementColor = (improvement: number) => {
    if (improvement > 5) return 'text-green-600 bg-green-50';
    if (improvement > 0) return 'text-green-500 bg-green-25';
    if (improvement < -5) return 'text-red-600 bg-red-50';
    if (improvement < 0) return 'text-red-500 bg-red-25';
    return 'text-gray-500 bg-gray-50';
  };

  const getSignificanceIcon = (significant: boolean) => {
    return significant ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : (
      <AlertTriangle className="w-4 h-4 text-yellow-500" />
    );
  };

  const formatMetricValue = (value: number, metric: string) => {
    if (['accuracy', 'precision', 'recall', 'f1', 'bleu'].includes(metric)) {
      return `${(value * 100).toFixed(2)}%`;
    }
    return value.toFixed(4);
  };

  const renderComparisonCard = (title: string, metrics: ModelMetrics, isBaseline = false) => {
    return (
      <Card className={isBaseline ? 'border-gray-300 bg-gray-50' : 'border-blue-300'}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isBaseline ? (
              <Target className="w-5 h-5 text-gray-600" />
            ) : (
              <Zap className="w-5 h-5 text-blue-600" />
            )}
            {title}
          </CardTitle>
          <CardDescription>
            Epoch {metrics.epoch} • Loss: {metrics.valLoss.toFixed(4)}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {Object.entries(metrics.metrics).map(([metric, value]) => (
              <div key={metric} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium capitalize">{metric}</span>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm">
                    {formatMetricValue(value, metric)}
                  </div>
                </div>
              </div>
            ))}
            
            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Learning Rate</span>
                  <p className="font-mono">{metrics.learningRate.toExponential(2)}</p>
                </div>
                <div>
                  <span className="text-gray-600">Grad Norm</span>
                  <p className="font-mono">{metrics.gradNorm.toFixed(3)}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderMetricsComparison = () => {
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {renderComparisonCard('Baseline Model', comparison.baseline, true)}
          {renderComparisonCard('Transfer Learning Model', comparison.transferLearning)}
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance Comparison
            </CardTitle>
            <CardDescription>
              Detailed comparison of metrics between baseline and transfer learning models
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-4">
              {comparison.improvements.map(({ metric, improvement, percentage }) => (
                <div key={metric} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getImprovementIcon(improvement)}
                    <div>
                      <div className="font-medium capitalize">{metric}</div>
                      <div className="text-sm text-gray-600">
                        Baseline: {formatMetricValue(comparison.baseline.metrics[metric] || 0, metric)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-mono text-sm">
                      {formatMetricValue(comparison.transferLearning.metrics[metric] || 0, metric)}
                    </div>
                    <Badge 
                      className={`${getImprovementColor(percentage)} border-0 text-xs`}
                    >
                      {percentage > 0 ? '+' : ''}{percentage.toFixed(2)}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderStatisticalAnalysis = () => {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Statistical Significance
            </CardTitle>
            <CardDescription>
              Analysis of whether the performance differences are statistically significant
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold">Test Details</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Statistical Test:</span>
                    <span className="font-mono">{comparison.significance.test}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>P-value:</span>
                    <span className="font-mono">{comparison.significance.pValue.toFixed(6)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Significant:</span>
                    <div className="flex items-center gap-2">
                      {getSignificanceIcon(comparison.significance.significant)}
                      <Badge variant={comparison.significance.significant ? "default" : "secondary"}>
                        {comparison.significance.significant ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Interpretation</h4>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5" />
                    <div className="text-sm">
                      {comparison.significance.significant ? (
                        <span className="text-blue-800">
                          The transfer learning model shows statistically significant improvement 
                          over the baseline (p &lt; 0.05). This suggests the improvements are 
                          not due to random chance.
                        </span>
                      ) : (
                        <span className="text-blue-800">
                          The performance differences are not statistically significant 
                          (p ≥ 0.05). Additional data or experiments may be needed to 
                          validate the improvements.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderImprovementSummary = () => {
    const positiveImprovements = comparison.improvements.filter(imp => imp.improvement > 0);
    const negativeImprovements = comparison.improvements.filter(imp => imp.improvement < 0);
    const avgImprovement = comparison.improvements.reduce((sum, imp) => sum + imp.percentage, 0) / comparison.improvements.length;
    
    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-green-600">
                +{avgImprovement.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600 mt-1">Average Improvement</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-blue-600">
                {positiveImprovements.length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Improved Metrics</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-purple-600">
                {comparison.significance.significant ? '✓' : '○'}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {comparison.significance.significant ? 'Significant' : 'Not Significant'}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-4">
              {positiveImprovements.length > 0 && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-green-900">Successful Improvements</div>
                      <div className="text-sm text-green-700">
                        The following metrics showed significant improvement:{' '}
                        {positiveImprovements.map(imp => imp.metric).join(', ')}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {negativeImprovements.length > 0 && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingDown className="w-4 h-4 text-red-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-red-900">Areas for Improvement</div>
                      <div className="text-sm text-red-700">
                        The following metrics declined:{' '}
                        {negativeImprovements.map(imp => imp.metric).join(', ')}. 
                        Consider adjusting hyperparameters or training strategy.
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <Award className="w-4 h-4 text-blue-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-blue-900">Recommendation</div>
                    <div className="text-sm text-blue-700">
                      {avgImprovement > 5 ? 
                        'Transfer learning significantly improved model performance. Consider deploying this model.' :
                        avgImprovement > 0 ?
                        'Transfer learning provided modest improvements. Fine-tune hyperparameters for better results.' :
                        'Transfer learning did not improve performance. Try different base models or training strategies.'
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const overallScore = comparison.improvements.reduce((sum, imp) => sum + imp.percentage, 0) / comparison.improvements.length;
  const isSuccessful = overallScore > 5 && comparison.significance.significant;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Model Performance Comparison
              </CardTitle>
              <CardDescription>
                Detailed analysis comparing transfer learning model against baseline
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {overallScore > 0 ? '+' : ''}{overallScore.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Overall Improvement</div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDownloadReport}
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Report
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onExportModels}
                  className="flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Export
                </Button>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Badge className={`${isSuccessful ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} border-0`}>
              {isSuccessful ? 'Success' : 'Needs Attention'}
            </Badge>
            <Badge variant="outline">
              {comparison.significance.significant ? 'Statistically Significant' : 'Not Significant'}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <Tabs value={selectedView} onValueChange={setSelectedView}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Metrics</TabsTrigger>
          <TabsTrigger value="statistics">Statistical Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          {renderImprovementSummary()}
        </TabsContent>

        <TabsContent value="detailed" className="mt-6">
          {renderMetricsComparison()}
        </TabsContent>

        <TabsContent value="statistics" className="mt-6">
          {renderStatisticalAnalysis()}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ModelComparison;
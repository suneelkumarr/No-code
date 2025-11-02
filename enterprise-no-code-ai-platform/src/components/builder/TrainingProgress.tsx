import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Play, 
  Pause, 
  Square, 
  Download, 
  Share2, 
  Eye,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Zap,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Loader2,
  Timer,
  Cpu,
  HardDrive,
  Trophy
} from 'lucide-react';
import { TrainingProgress, ModelMetrics } from '../../types';

interface TrainingProgressProps {
  trainingId: string;
  progress: TrainingProgress;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDownloadModel: () => void;
  onViewLogs: () => void;
  isPaused?: boolean;
}

const TrainingProgressView: React.FC<TrainingProgressProps> = ({
  trainingId,
  progress,
  onPause,
  onResume,
  onStop,
  onDownloadModel,
  onViewLogs,
  isPaused = false
}) => {
  const [selectedMetric, setSelectedMetric] = useState('accuracy');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'training':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'preprocessing':
        return <Loader2 className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'paused':
        return <Pause className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'training':
      case 'preprocessing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getMetricIcon = (current: number, previous?: number) => {
    if (previous === undefined) return <Minus className="w-4 h-4 text-gray-400" />;
    if (current > previous) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (current < previous) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getMetricColor = (current: number, previous?: number, lowerIsBetter = false) => {
    if (previous === undefined) return 'text-gray-600';
    
    const isImprovement = lowerIsBetter ? current < previous : current > previous;
    return isImprovement ? 'text-green-600' : 'text-red-600';
  };

  const renderMetricChart = () => {
    if (progress.metrics.length === 0) return null;

    const data = progress.metrics.map(m => m.metrics[selectedMetric] || 0);
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold">Metric: {selectedMetric}</h4>
          <div className="flex items-center gap-4 text-sm">
            <span>Min: {minValue.toFixed(4)}</span>
            <span>Max: {maxValue.toFixed(4)}</span>
            <span>Current: {data[data.length - 1]?.toFixed(4) || 'N/A'}</span>
          </div>
        </div>
        
        <div className="relative h-32 bg-gray-50 rounded-lg p-4">
          <div className="flex items-end justify-between h-full gap-1">
            {data.map((value, index) => {
              const height = maxValue > minValue ? ((value - minValue) / (maxValue - minValue)) * 100 : 50;
              return (
                <div
                  key={index}
                  className="bg-blue-500 rounded-t-sm transition-all duration-300"
                  style={{ height: `${height}%`, minHeight: '4px', flex: 1 }}
                  title={`Epoch ${index + 1}: ${value.toFixed(4)}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const currentMetrics = progress.metrics[progress.metrics.length - 1];
  const previousMetrics = progress.metrics[progress.metrics.length - 2];

  const formatMetricValue = (value: number, metric: string) => {
    if (['accuracy', 'precision', 'recall', 'f1'].includes(metric)) {
      return `${(value * 100).toFixed(2)}%`;
    }
    return value.toFixed(4);
  };

  const renderTrainingControls = () => {
    return (
      <div className="flex gap-2">
        {progress.status === 'training' && !isPaused && (
          <Button
            variant="outline"
            size="sm"
            onClick={onPause}
            className="flex items-center gap-2"
          >
            <Pause className="w-4 h-4" />
            Pause
          </Button>
        )}
        
        {progress.status === 'paused' && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResume}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Resume
          </Button>
        )}
        
        {(progress.status === 'training' || progress.status === 'paused') && (
          <Button
            variant="outline"
            size="sm"
            onClick={onStop}
            className="flex items-center gap-2 text-red-600 hover:text-red-700"
          >
            <Square className="w-4 h-4" />
            Stop
          </Button>
        )}
        
        {progress.status === 'complete' && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onDownloadModel}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </>
        )}
        
        <Button
          variant="outline"
          size="sm"
          onClick={onViewLogs}
          className="flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          Logs
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(progress.status)}
              <div>
                <CardTitle className="text-xl">Training Session {trainingId}</CardTitle>
                <CardDescription>
                  Epoch {progress.currentEpoch} of {progress.totalEpochs}
                </CardDescription>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge className={`${getStatusColor(progress.status)} border`}>
                {progress.status}
              </Badge>
              {renderTrainingControls()}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                Progress
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Epoch {progress.currentEpoch} / {progress.totalEpochs}</span>
                  <span>{Math.round((progress.currentEpoch / progress.totalEpochs) * 100)}%</span>
                </div>
                <Progress 
                  value={(progress.currentEpoch / progress.totalEpochs) * 100} 
                  className="h-2"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Timer className="w-4 h-4" />
                Time
              </div>
              <div className="text-sm">
                <div>Elapsed: {formatTime(progress.timeElapsed)}</div>
                <div className="text-gray-500">
                  ETA: {formatTime(progress.estimatedTimeRemaining)}
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Cpu className="w-4 h-4" />
                Resources
              </div>
              <div className="text-sm">
                <div>Memory: {progress.memoryUsage}MB</div>
                {progress.gpuMemoryUsage && (
                  <div>GPU: {progress.gpuMemoryUsage}MB</div>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Zap className="w-4 h-4" />
                Performance
              </div>
              <div className="text-sm">
                <div>LR: {currentMetrics?.learningRate.toExponential(2) || 'N/A'}</div>
                <div>Grad Norm: {currentMetrics?.gradNorm.toFixed(3) || 'N/A'}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics */}
      {progress.metrics.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Training Metrics
              </CardTitle>
              
              <div className="flex gap-2">
                {Object.keys(currentMetrics?.metrics || {}).map((metric) => (
                  <Button
                    key={metric}
                    variant={selectedMetric === metric ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedMetric(metric)}
                  >
                    {metric}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                {renderMetricChart()}
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Current Metrics</h4>
                
                {currentMetrics && Object.entries(currentMetrics.metrics).map(([metric, value]) => (
                  <div key={metric} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getMetricIcon(value, previousMetrics?.metrics[metric], metric === 'loss')}
                      <span className="capitalize">{metric}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono ${getMetricColor(value, previousMetrics?.metrics[metric], metric === 'loss')}`}>
                        {formatMetricValue(value, metric)}
                      </span>
                      {previousMetrics && (
                        <span className="text-xs text-gray-500">
                          ({((value - (previousMetrics.metrics[metric] || 0)) / (previousMetrics.metrics[metric] || 1) * 100).toFixed(1)}%)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Train Loss</span>
                      <p className={`font-mono ${getMetricColor(currentMetrics?.trainLoss || 0, previousMetrics?.trainLoss, true)}`}>
                        {currentMetrics?.trainLoss.toFixed(4) || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Val Loss</span>
                      <p className={`font-mono ${getMetricColor(currentMetrics?.valLoss || 0, previousMetrics?.valLoss, true)}`}>
                        {currentMetrics?.valLoss.toFixed(4) || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Best Metrics */}
      {progress.bestMetrics && progress.bestMetrics.epoch > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Best Performance
            </CardTitle>
            <CardDescription>
              Achieved at epoch {progress.bestMetrics.epoch}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(progress.bestMetrics.metrics).map(([metric, value]) => (
                <div key={metric} className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600 capitalize">{metric}</div>
                  <div className="text-lg font-bold text-green-700">
                    {formatMetricValue(value, metric)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TrainingProgressView;
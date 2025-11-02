import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  BarChart3, 
  TrendingUp,
  Clock,
  Cpu,
  MemoryStick,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  Share,
  Maximize
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface TrainingMetrics {
  epoch: number;
  total_epochs: number;
  batch: number;
  total_batches: number;
  loss: number;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  learning_rate: number;
  elapsed_time: number;
  eta: number;
  memory_usage: {
    cpu: number;
    gpu: number[];
    ram: number;
  };
  gradients: {
    norm: number;
    clipped: boolean;
  };
  validation_loss?: number;
  validation_accuracy?: number;
}

interface TrainingLog {
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  data?: any;
}

interface TrainingProgressProps {
  jobId?: string | null;
  status: 'idle' | 'preparing' | 'training' | 'completed' | 'error';
  onMetricsUpdate: (metrics: TrainingMetrics | null) => void;
}

export const TrainingProgress: React.FC<TrainingProgressProps> = ({
  jobId,
  status,
  onMetricsUpdate
}) => {
  const [metrics, setMetrics] = useState<TrainingMetrics | null>(null);
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [chartData, setChartData] = useState<Array<{
    epoch: number;
    loss: number;
    accuracy: number;
    validation_loss: number;
    validation_accuracy: number;
  }>>([]);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection for real-time updates
  useEffect(() => {
    if (jobId && status === 'training') {
      const ws = new WebSocket(`/ws/training/${jobId}`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        toast({
          title: "Connected",
          description: "Real-time training updates enabled",
        });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'metrics') {
            setMetrics(data.payload);
            onMetricsUpdate(data.payload);
            
            // Update chart data
            setChartData(prev => {
              const newData = {
                epoch: data.payload.epoch,
                loss: data.payload.loss,
                accuracy: data.payload.accuracy || 0,
                validation_loss: data.payload.validation_loss || 0,
                validation_accuracy: data.payload.validation_accuracy || 0
              };
              
              const updated = [...prev];
              const existingIndex = updated.findIndex(d => d.epoch === data.payload.epoch);
              
              if (existingIndex >= 0) {
                updated[existingIndex] = newData;
              } else {
                updated.push(newData);
                if (updated.length > 100) {
                  updated.shift(); // Keep only last 100 epochs
                }
              }
              
              return updated;
            });
          } else if (data.type === 'log') {
            setLogs(prev => [...prev, data.payload].slice(-1000)); // Keep last 1000 logs
          } else if (data.type === 'status') {
            // Handle status changes
            if (data.payload === 'completed') {
              toast({
                title: "Training completed",
                description: "Model training finished successfully",
              });
            } else if (data.payload === 'error') {
              toast({
                title: "Training error",
                description: "An error occurred during training",
                variant: "destructive"
              });
            }
          }
        } catch (error) {
          console.error('WebSocket message parse error:', error);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        toast({
          title: "Disconnected",
          description: "Real-time updates disconnected",
        });
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection error",
          description: "Failed to connect to training updates",
          variant: "destructive"
        });
      };

      return () => {
        ws.close();
      };
    }
  }, [jobId, status, onMetricsUpdate]);

  // Auto-scroll logs
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const pauseTraining = async () => {
    if (!jobId) return;
    
    try {
      const response = await fetch(`/api/training/${jobId}/pause`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to pause training');
      
      toast({
        title: "Training paused",
        description: "Training has been paused",
      });
    } catch (error) {
      console.error('Pause training error:', error);
      toast({
        title: "Failed to pause",
        description: "Could not pause training",
        variant: "destructive"
      });
    }
  };

  const resumeTraining = async () => {
    if (!jobId) return;
    
    try {
      const response = await fetch(`/api/training/${jobId}/resume`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to resume training');
      
      toast({
        title: "Training resumed",
        description: "Training has been resumed",
      });
    } catch (error) {
      console.error('Resume training error:', error);
      toast({
        title: "Failed to resume",
        description: "Could not resume training",
        variant: "destructive"
      });
    }
  };

  const stopTraining = async () => {
    if (!jobId) return;
    
    if (!confirm('Are you sure you want to stop training? This cannot be undone.')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/training/${jobId}/stop`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to stop training');
      
      toast({
        title: "Training stopped",
        description: "Training has been stopped",
      });
    } catch (error) {
      console.error('Stop training error:', error);
      toast({
        title: "Failed to stop",
        description: "Could not stop training",
        variant: "destructive"
      });
    }
  };

  const exportLogs = () => {
    const logContent = logs.map(log => 
      `[${log.timestamp}] ${log.level.toUpperCase()}: ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-logs-${jobId || 'export'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'training': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'error': return <XCircle className="w-3 h-3 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-3 h-3 text-yellow-500" />;
      case 'success': return <CheckCircle className="w-3 h-3 text-green-500" />;
      default: return <div className="w-3 h-3 rounded-full bg-blue-500" />;
    }
  };

  const progress = metrics ? (metrics.epoch / metrics.total_epochs) * 100 : 0;

  return (
    <Card className={isExpanded ? 'fixed inset-4 z-50 overflow-auto' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Training Progress</span>
            {jobId && (
              <Badge variant="outline" className="text-xs">
                Job: {jobId.slice(0, 8)}
              </Badge>
            )}
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(status)}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Maximize className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Progress Bar */}
            {status === 'training' && metrics && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Epoch {metrics.epoch} / {metrics.total_epochs}</span>
                  <span>{progress.toFixed(1)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {status === 'training' && metrics ? (
                <>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {metrics.loss.toFixed(4)}
                    </div>
                    <div className="text-sm text-gray-600">Loss</div>
                  </div>
                  
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {(metrics.accuracy || 0).toFixed(3)}
                    </div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                  
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {formatTime(metrics.elapsed_time)}
                    </div>
                    <div className="text-sm text-gray-600">Elapsed</div>
                  </div>
                  
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {formatTime(metrics.eta)}
                    </div>
                    <div className="text-sm text-gray-600">ETA</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">-</div>
                    <div className="text-sm text-gray-600">Loss</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">-</div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">-</div>
                    <div className="text-sm text-gray-600">Elapsed</div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">-</div>
                    <div className="text-sm text-gray-600">ETA</div>
                  </div>
                </>
              )}
            </div>

            {/* Training Controls */}
            {status === 'training' && (
              <div className="flex justify-center space-x-2">
                <Button onClick={pauseTraining} variant="outline">
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button onClick={stopTraining} variant="destructive">
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              </div>
            )}

            {status === 'idle' && (
              <div className="flex justify-center space-x-2">
                <Button onClick={resumeTraining} variant="outline" disabled={!jobId}>
                  <Play className="w-4 h-4 mr-2" />
                  Resume
                </Button>
              </div>
            )}

            {/* Training Chart Placeholder */}
            <Card className="p-4">
              <h4 className="font-medium mb-4 flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Training Progress</span>
              </h4>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                  <p>Training progress will be displayed here</p>
                  <p className="text-sm">Real-time charts coming soon</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4">
            {status === 'training' && metrics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-3">Training Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Loss:</span>
                      <span className="font-mono">{metrics.loss.toFixed(6)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Accuracy:</span>
                      <span className="font-mono">{(metrics.accuracy || 0).toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Learning Rate:</span>
                      <span className="font-mono">{metrics.learning_rate.toExponential(3)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gradient Norm:</span>
                      <span className="font-mono">{metrics.gradients.norm.toFixed(4)}</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-3">Validation Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Val Loss:</span>
                      <span className="font-mono">{(metrics.validation_loss || 0).toFixed(6)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Val Accuracy:</span>
                      <span className="font-mono">{(metrics.validation_accuracy || 0).toFixed(4)}</span>
                    </div>
                    {metrics.precision !== undefined && (
                      <div className="flex justify-between">
                        <span>Precision:</span>
                        <span className="font-mono">{metrics.precision.toFixed(4)}</span>
                      </div>
                    )}
                    {metrics.recall !== undefined && (
                      <div className="flex justify-between">
                        <span>Recall:</span>
                        <span className="font-mono">{metrics.recall.toFixed(4)}</span>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <p>No training metrics available</p>
                <p className="text-sm">Start training to see real-time metrics</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Training Logs</h4>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={exportLogs}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAutoScroll(!autoScroll)}>
                  {autoScroll ? 'Auto-scroll ON' : 'Auto-scroll OFF'}
                </Button>
              </div>
            </div>
            
            <div className="h-64 overflow-y-auto border rounded p-3 bg-gray-50 text-sm font-mono">
              {logs.length > 0 ? (
                <>
                  {logs.map((log, index) => (
                    <div key={index} className="flex items-start space-x-2 py-1">
                      <span className="text-gray-400 text-xs flex-shrink-0">
                        {log.timestamp}
                      </span>
                      {getLogIcon(log.level)}
                      <span className="flex-1">{log.message}</span>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </>
              ) : (
                <div className="text-center text-gray-500">
                  No logs yet
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="resources" className="space-y-4">
            {status === 'training' && metrics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <Cpu className="w-4 h-4" />
                    <span>CPU & GPU Usage</span>
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>CPU:</span>
                        <span>{metrics.memory_usage.cpu.toFixed(1)}%</span>
                      </div>
                      <Progress value={metrics.memory_usage.cpu} className="h-2" />
                    </div>
                    
                    {metrics.memory_usage.gpu.map((gpuUsage, index) => (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>GPU {index}:</span>
                          <span>{gpuUsage.toFixed(1)}%</span>
                        </div>
                        <Progress value={gpuUsage} className="h-2" />
                      </div>
                    ))}
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>RAM:</span>
                        <span>{metrics.memory_usage.ram.toFixed(1)}%</span>
                      </div>
                      <Progress value={metrics.memory_usage.ram} className="h-2" />
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>Performance</span>
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Epoch Time:</span>
                      <span className="font-mono">
                        {formatTime(metrics.elapsed_time / metrics.epoch)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Batches/sec:</span>
                      <span className="font-mono">
                        {metrics.total_batches > 0 ? 
                          (metrics.batch / (metrics.elapsed_time / 60)).toFixed(1) : '0'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Samples/sec:</span>
                      <span className="font-mono">
                        {metrics.total_batches > 0 ?
                          ((metrics.batch * 32) / (metrics.elapsed_time / 60)).toFixed(1) : '0'
                        }
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MemoryStick className="w-12 h-12 mx-auto mb-2" />
                <p>No resource usage data available</p>
                <p className="text-sm">Start training to monitor resource usage</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
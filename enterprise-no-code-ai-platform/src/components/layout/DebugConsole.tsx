import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  X, 
  Filter, 
  Download, 
  Trash2, 
  RefreshCw, 
  AlertTriangle, 
  Info, 
  AlertCircle, 
  CheckCircle,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Zap,
  Database,
  Wifi,
  WifiOff,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { useBuilderState } from '../../stores/builderStore';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';

interface ConsoleMessage {
  id: string;
  timestamp: Date;
  level: 'log' | 'info' | 'warn' | 'error' | 'success';
  message: string;
  source?: string;
  data?: any;
}

export function DebugConsole() {
  const {
    debug,
    setShowDebugConsole,
    addLog,
    addError,
    canvasState,
    ai,
  } = useBuilderState();

  const [activeTab, setActiveTab] = useState('logs');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sample console messages for demonstration
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 300000),
      level: 'info',
      message: 'Canvas initialized with 16px grid',
      source: 'CanvasWorkspace'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 240000),
      level: 'success',
      message: 'Component dragged successfully',
      source: 'DragDropHandler'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 180000),
      level: 'warn',
      message: 'Slow rendering detected on large components',
      source: 'PerformanceMonitor'
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 120000),
      level: 'info',
      message: 'AI suggestion generated',
      source: 'AIService'
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 60000),
      level: 'log',
      message: 'Properties updated for component button-1',
      source: 'PropertiesPanel'
    },
    {
      id: '6',
      timestamp: new Date(Date.now() - 30000),
      level: 'error',
      message: 'Failed to connect to AI provider',
      source: 'AIConnector'
    },
    {
      id: '7',
      timestamp: new Date(Date.now() - 10000),
      level: 'success',
      message: 'Component library loaded (47 components)',
      source: 'ComponentLibrary'
    }
  ]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isAutoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleMessages, isAutoScroll]);

  // Simulate real-time logs
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const levels: ConsoleMessage['level'][] = ['log', 'info', 'warn', 'error', 'success'];
      const level = levels[Math.floor(Math.random() * levels.length)];
      const messages = [
        'Component rendering completed',
        'Network request initiated',
        'AI model response received',
        'Canvas pan updated',
        'User interaction detected',
        'Property change applied',
        'Collaboration sync completed',
        'Performance metrics updated'
      ];
      
      const newMessage: ConsoleMessage = {
        id: Date.now().toString(),
        timestamp: new Date(),
        level,
        message: messages[Math.floor(Math.random() * messages.length)],
        source: 'System'
      };
      
      setConsoleMessages(prev => [newMessage, ...prev.slice(0, 99)]); // Keep last 100 messages
    }, 2000 + Math.random() * 3000); // Random interval between 2-5 seconds

    return () => clearInterval(interval);
  }, [isRunning]);

  const filteredMessages = consoleMessages.filter(message => {
    const matchesLevel = filterLevel === 'all' || message.level === filterLevel;
    const matchesSearch = searchQuery === '' || 
      message.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (message.source && message.source.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesLevel && matchesSearch;
  });

  const getLevelIcon = (level: ConsoleMessage['level']) => {
    switch (level) {
      case 'error': return <AlertCircle className="w-4 h-4 text-error-500" />;
      case 'warn': return <AlertTriangle className="w-4 h-4 text-warning-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-success-500" />;
      case 'info': return <Info className="w-4 h-4 text-primary-500" />;
      default: return <Terminal className="w-4 h-4 text-text-secondary" />;
    }
  };

  const getLevelColor = (level: ConsoleMessage['level']) => {
    switch (level) {
      case 'error': return 'text-error-700 bg-error-50';
      case 'warn': return 'text-warning-700 bg-warning-50';
      case 'success': return 'text-success-700 bg-success-50';
      case 'info': return 'text-primary-700 bg-primary-50';
      default: return 'text-text-secondary bg-neutral-50';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const exportLogs = () => {
    const logData = {
      timestamp: new Date().toISOString(),
      consoleMessages,
      performance: debug.performance,
      network: debug.network
    };
    
    const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug-logs-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearLogs = () => {
    setConsoleMessages([]);
  };

  const renderLogsTab = () => (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="p-4 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Button
              variant={isRunning ? "destructive" : "default"}
              size="sm"
              onClick={() => setIsRunning(!isRunning)}
              className="h-8"
            >
              {isRunning ? (
                <>
                  <Pause className="w-3 h-3 mr-1" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 mr-1" />
                  Start
                </>
              )}
            </Button>
            
            <Button variant="outline" size="sm" onClick={exportLogs} className="h-8">
              <Download className="w-3 h-3 mr-1" />
              Export
            </Button>
            
            <Button variant="outline" size="sm" onClick={clearLogs} className="h-8">
              <Trash2 className="w-3 h-3 mr-1" />
              Clear
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoScroll"
                checked={isAutoScroll}
                onChange={(e) => setIsAutoScroll(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="autoScroll" className="text-xs text-text-secondary">
                Auto-scroll
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3 h-3 text-text-secondary" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-8 text-sm"
            />
          </div>
          
          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-24 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="warn">Warn</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="log">Log</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-4 space-y-1">
          {filteredMessages.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No messages to display</p>
            </div>
          ) : (
            filteredMessages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-3 p-3 rounded-lg hover:bg-neutral-50 transition-colors ${getLevelColor(message.level)}`}
              >
                <div className="mt-0.5">
                  {getLevelIcon(message.level)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-text-secondary">
                      {formatTimestamp(message.timestamp)}
                    </span>
                    {message.source && (
                      <Badge variant="secondary" className="text-xs">
                        {message.source}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-text-primary break-words">
                    {message.message}
                  </p>
                  {message.data && (
                    <details className="mt-2">
                      <summary className="text-xs text-text-secondary cursor-pointer hover:text-text-primary">
                        Show details
                      </summary>
                      <pre className="mt-2 p-2 bg-neutral-100 rounded text-xs overflow-x-auto">
                        {JSON.stringify(message.data, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>
    </div>
  );

  const renderPerformanceTab = () => (
    <div className="p-4 space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-text-secondary mb-1">Render Time</div>
              <div className="text-lg font-semibold text-text-primary">
                {debug.performance.renderTime.toFixed(1)}ms
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-1 mt-1">
                <div 
                  className="bg-primary-500 h-1 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min((debug.performance.renderTime / 16.67) * 100, 100)}%` 
                  }}
                />
              </div>
            </div>
            
            <div>
              <div className="text-xs text-text-secondary mb-1">Memory Usage</div>
              <div className="text-lg font-semibold text-text-primary">
                {(debug.performance.memoryUsage / 1024 / 1024).toFixed(1)}MB
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-1 mt-1">
                <div 
                  className="bg-warning-500 h-1 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min((debug.performance.memoryUsage / 100 * 1024 * 1024 / (100 * 1024 * 1024)) * 100, 100)}%` 
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-text-secondary mb-1">CPU Usage</div>
              <div className="text-lg font-semibold text-text-primary">
                {debug.performance.cpuUsage.toFixed(1)}%
              </div>
            </div>
            
            <div>
              <div className="text-xs text-text-secondary mb-1">Network Requests</div>
              <div className="text-lg font-semibold text-text-primary">
                {debug.performance.networkRequests?.length || 0}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            Network Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Total Requests</span>
            <span className="text-sm font-medium">{debug.network.requests.length}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Avg Response Time</span>
            <span className="text-sm font-medium">{debug.network.averageResponseTime.toFixed(0)}ms</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Data Transferred</span>
            <span className="text-sm font-medium">{(debug.network.totalSize / 1024).toFixed(1)}KB</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Failed Requests</span>
            <span className="text-sm font-medium text-error-600">
              {debug.network.failedRequests}
            </span>
          </div>

          {debug.network.requests.slice(0, 5).map((request, index) => (
            <div key={index} className="flex items-center justify-between text-xs p-2 bg-neutral-50 rounded">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  request.status < 400 ? 'bg-success-500' : 'bg-error-500'
                }`} />
                <span className="truncate max-w-[200px]">{request.url}</span>
              </div>
              <span className="text-text-secondary">{request.duration}ms</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );

  const renderAISuggestionsTab = () => (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">AI Suggestions</h3>
        <Button variant="outline" size="sm" className="h-8">
          <RefreshCw className="w-3 h-3 mr-1" />
          Refresh
        </Button>
      </div>

      {ai.suggestions.length === 0 ? (
        <div className="text-center py-8 text-text-secondary">
          <Zap className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No AI suggestions available</p>
          <p className="text-xs mt-1">Select a component and configure AI to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {ai.suggestions.map((suggestion) => (
            <Card key={suggestion.id} className="cursor-pointer hover:shadow-card-hover transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-medium text-text-primary">{suggestion.title}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(suggestion.confidence * 100)}%
                  </Badge>
                </div>
                
                <p className="text-xs text-text-secondary mb-3">{suggestion.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {suggestion.type === 'error-fix' && <AlertCircle className="w-3 h-3 text-error-500" />}
                    {suggestion.type === 'improvement' && <Info className="w-3 h-3 text-primary-500" />}
                    {suggestion.type === 'optimization' && <Zap className="w-3 h-3 text-warning-500" />}
                    <span className="text-xs text-text-secondary capitalize">{suggestion.type}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Apply
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs">
                      Dismiss
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Database className="w-4 h-4" />
            AI Usage Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Total Requests</span>
            <span className="text-sm font-medium">{ai.usage?.requests || 0}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Tokens Used</span>
            <span className="text-sm font-medium">{ai.usage?.totalTokens?.toLocaleString() || 0}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">Cost</span>
            <span className="text-sm font-medium">${ai.usage?.totalCost?.toFixed(2) || '0.00'}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="h-full bg-bg-elevated border-t border-neutral-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-text-primary" />
          <h3 className="font-semibold text-text-primary">Debug Console</h3>
          <Badge variant="secondary" className="text-xs">
            {consoleMessages.length} logs
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          {isRunning && (
            <div className="flex items-center gap-1 text-xs text-success-600">
              <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse" />
              Live
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDebugConsole(false)}
            className="p-1"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-3 mx-4 mt-4 mb-0">
            <TabsTrigger value="logs" className="text-xs">
              <Terminal className="w-3 h-3 mr-1" />
              Logs
            </TabsTrigger>
            <TabsTrigger value="performance" className="text-xs">
              <BarChart3 className="w-3 h-3 mr-1" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="ai" className="text-xs">
              <Zap className="w-3 h-3 mr-1" />
              AI
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="logs" className="h-full m-0">
              {renderLogsTab()}
            </TabsContent>

            <TabsContent value="performance" className="h-full m-0 overflow-auto">
              {renderPerformanceTab()}
            </TabsContent>

            <TabsContent value="ai" className="h-full m-0 overflow-auto">
              {renderAISuggestionsTab()}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

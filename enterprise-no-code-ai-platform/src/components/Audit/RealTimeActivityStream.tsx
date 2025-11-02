import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { 
  Activity, 
  User, 
  Clock, 
  MapPin, 
  RefreshCw, 
  Play, 
  Pause, 
  Filter,
  Settings,
  Eye,
  AlertTriangle,
  CheckCircle,
  Info,
  AlertCircle
} from 'lucide-react';

interface ActivityEvent {
  id: string;
  actionType: string;
  resourceType: string;
  category: string;
  severity: string;
  status: string;
  userName?: string;
  userEmail?: string;
  ipAddress?: string;
  country?: string;
  createdAt: string;
  riskScore?: number;
  responseTimeMs?: number;
}

interface RealTimeActivityStreamProps {
  teamId: string;
  limit?: number;
  autoRefresh?: boolean;
  refreshInterval?: number;
  showControls?: boolean;
  height?: string;
}

export const RealTimeActivityStream: React.FC<RealTimeActivityStreamProps> = ({ 
  teamId, 
  limit = 50, 
  autoRefresh = true, 
  refreshInterval = 5000,
  showControls = true,
  height = "400px"
}) => {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [isStreaming, setIsStreaming] = useState(autoRefresh);
  const [loading, setLoading] = useState(false);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    severity: 'all',
    category: 'all',
    status: 'all'
  });
  const [stats, setStats] = useState({
    total: 0,
    lastHour: 0,
    errors: 0,
    warnings: 0
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    loadActivities();
    
    if (isStreaming) {
      startStreaming();
    } else {
      stopStreaming();
    }

    return () => stopStreaming();
  }, [teamId, isStreaming, filters, limit]);

  const startStreaming = () => {
    stopStreaming(); // Clear any existing interval
    intervalRef.current = setInterval(() => {
      loadActivities(true);
    }, refreshInterval);
  };

  const stopStreaming = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const loadActivities = async (isStreamUpdate = false) => {
    try {
      if (!isStreamUpdate) setLoading(true);
      
      const params = new URLSearchParams({
        teamId,
        limit: limit.toString(),
        ...(filters.severity !== 'all' && { severity: filters.severity }),
        ...(filters.category !== 'all' && { category: filters.category }),
        ...(filters.status !== 'all' && { status: filters.status })
      });

      const response = await fetch(`/api/audit/activities/stream?${params}`);
      if (response.ok) {
        const data = await response.json();
        const newActivities = data.activities || [];
        
        if (isStreamUpdate && activities.length > 0) {
          // For streaming updates, only add new activities
          const existingIds = new Set(activities.map(a => a.id));
          const uniqueNewActivities = newActivities.filter((a: ActivityEvent) => !existingIds.has(a.id));
          
          if (uniqueNewActivities.length > 0) {
            setActivities(prev => [...uniqueNewActivities, ...prev].slice(0, limit));
            
            // Auto-scroll to top if enabled
            if (autoScroll && scrollRef.current) {
              scrollRef.current.scrollTop = 0;
            }
          }
        } else {
          setActivities(newActivities);
        }
        
        setStats(data.stats || {});
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      if (!isStreamUpdate) setLoading(false);
    }
  };

  const handleToggleStreaming = () => {
    setIsStreaming(!isStreaming);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <Info className="h-4 w-4 text-blue-500" />;
      default: return <CheckCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200';
      case 'error': return 'bg-red-25 border-red-100';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'info': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'failure': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'blocked': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  const formatResponseTime = (ms?: number) => {
    if (!ms) return null;
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const toggleActivitySelection = (activityId: string) => {
    setSelectedActivities(prev => 
      prev.includes(activityId) 
        ? prev.filter(id => id !== activityId)
        : [...prev, activityId]
    );
  };

  const getTimeGradientColor = (createdAt: string) => {
    const created = new Date(createdAt);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - created.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'bg-gradient-to-r from-green-200 to-transparent';
    if (diffInMinutes < 5) return 'bg-gradient-to-r from-blue-200 to-transparent';
    if (diffInMinutes < 15) return 'bg-gradient-to-r from-yellow-200 to-transparent';
    return 'bg-gradient-to-r from-gray-200 to-transparent';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Real-Time Activity Stream
              {isStreaming && (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-normal">Live</span>
                </div>
              )}
            </CardTitle>
            <CardDescription>
              Live activity feed from your organization's systems
            </CardDescription>
          </div>
          
          {showControls && (
            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-scroll"
                  checked={autoScroll}
                  onCheckedChange={setAutoScroll}
                />
                <Label htmlFor="auto-scroll" className="text-sm">Auto-scroll</Label>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleStreaming}
              >
                {isStreaming ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Resume
                  </>
                )}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadActivities()}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="p-2 bg-gray-50 rounded">
            <div className="text-lg font-semibold">{stats.total}</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
          <div className="p-2 bg-blue-50 rounded">
            <div className="text-lg font-semibold">{stats.lastHour}</div>
            <div className="text-xs text-gray-600">Last Hour</div>
          </div>
          <div className="p-2 bg-yellow-50 rounded">
            <div className="text-lg font-semibold">{stats.warnings}</div>
            <div className="text-xs text-gray-600">Warnings</div>
          </div>
          <div className="p-2 bg-red-50 rounded">
            <div className="text-lg font-semibold">{stats.errors}</div>
            <div className="text-xs text-gray-600">Errors</div>
          </div>
        </div>

        {/* Filters */}
        {showControls && (
          <div className="flex gap-4 items-center">
            <select
              className="px-3 py-1 border rounded text-sm"
              value={filters.severity}
              onChange={(e) => setFilters({...filters, severity: e.target.value})}
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
            
            <select
              className="px-3 py-1 border rounded text-sm"
              value={filters.category}
              onChange={(e) => setFilters({...filters, category: e.target.value})}
            >
              <option value="all">All Categories</option>
              <option value="authentication">Authentication</option>
              <option value="project">Project</option>
              <option value="ai_model">AI Model</option>
              <option value="collaboration">Collaboration</option>
            </select>
            
            <select
              className="px-3 py-1 border rounded text-sm"
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        )}

        {/* Activity Stream */}
        <div 
          className="border rounded-lg overflow-hidden"
          style={{ height }}
        >
          <ScrollArea className="h-full" ref={scrollRef}>
            {loading && activities.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                <span>Loading activities...</span>
              </div>
            ) : activities.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-500">
                <div className="text-center">
                  <Activity className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>No activities found</p>
                  <p className="text-sm mt-1">Activities will appear here in real-time</p>
                </div>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className={`p-3 rounded border-l-4 cursor-pointer transition-all hover:shadow-sm ${
                      getSeverityColor(activity.severity)
                    } ${getTimeGradientColor(activity.createdAt)} ${
                      selectedActivities.includes(activity.id) ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => toggleActivitySelection(activity.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="flex-shrink-0 mt-0.5">
                          {getSeverityIcon(activity.severity)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm capitalize">
                              {activity.actionType}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {activity.resourceType}
                            </Badge>
                            <Badge className={getStatusColor(activity.status)}>
                              {activity.status}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-1">
                            {activity.category}
                            {activity.riskScore && activity.riskScore > 0 && (
                              <span className="ml-2 text-orange-600">
                                Risk: {activity.riskScore}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            {activity.userName && (
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                <span>{activity.userName}</span>
                              </div>
                            )}
                            
                            {activity.country && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span>{activity.country}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{formatTime(activity.createdAt)}</span>
                            </div>
                            
                            {activity.responseTimeMs && (
                              <div className="flex items-center gap-1">
                                <span className="text-xs">
                                  {formatResponseTime(activity.responseTimeMs)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        {activity.severity === 'critical' && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle view details
                          }}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Selected Activities Summary */}
        {selectedActivities.length > 0 && (
          <div className="p-3 bg-blue-50 rounded border border-blue-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedActivities.length} activit{selectedActivities.length === 1 ? 'y' : 'ies'} selected
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  Export Selected
                </Button>
                <Button size="sm" variant="outline" onClick={() => setSelectedActivities([])}>
                  Clear Selection
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
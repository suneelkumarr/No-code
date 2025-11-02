import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Cpu, 
  Memory, 
  Clock, 
  Activity, 
  TrendingUp, 
  BarChart3,
  Play,
  Square,
  Download,
  Upload,
  Zap,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';

interface PerformanceProfile {
  id: string;
  sessionId: string;
  profileType: 'cpu' | 'memory' | 'timeline' | 'network' | 'dom';
  profileData: any;
  profileDurationMs: number;
  startTime: string;
  endTime?: string;
  totalSamples: number;
  summary: any;
  hotspots: Array<{
    functionName: string;
    fileName: string;
    lineNumber: number;
    cpuTime: number;
    callCount: number;
  }>;
  recommendations: string[];
}

interface PerformanceProfilingProps {
  teamId?: string;
}

export const PerformanceProfiling: React.FC<PerformanceProfilingProps> = ({ teamId }) => {
  const [profiles, setProfiles] = useState<PerformanceProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<PerformanceProfile | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadProfiles();
  }, [teamId]);

  const loadProfiles = async () => {
    // Mock data for demonstration
    const mockProfiles: PerformanceProfile[] = [
      {
        id: '1',
        sessionId: 'session_1',
        profileType: 'cpu',
        profileData: {
          samples: 1250,
          timeline: [
            { time: 0, value: 10 },
            { time: 100, value: 25 },
            { time: 200, value: 45 },
            { time: 300, value: 30 },
            { time: 400, value: 60 },
            { time: 500, value: 35 }
          ]
        },
        profileDurationMs: 5000,
        startTime: '2025-01-15T10:30:00Z',
        endTime: '2025-01-15T10:30:05Z',
        totalSamples: 1250,
        summary: {
          avgCpuUsage: 35.2,
          peakCpuUsage: 67.8,
          totalCpuTime: 1250,
          functionsAnalyzed: 45
        },
        hotspots: [
          { functionName: 'render', fileName: 'Component.jsx', lineNumber: 45, cpuTime: 234, callCount: 12 },
          { functionName: 'fetchData', fileName: 'API.js', lineNumber: 23, cpuTime: 156, callCount: 8 },
          { functionName: 'updateState', fileName: 'State.js', lineNumber: 67, cpuTime: 89, callCount: 15 }
        ],
        recommendations: [
          'Optimize render function - called 12 times',
          'Implement caching for fetchData function',
          'Consider batch updates for state changes'
        ]
      },
      {
        id: '2',
        sessionId: 'session_1',
        profileType: 'memory',
        profileData: {
          heapSnapshots: [
            { timestamp: 0, usedHeapSize: 32.1, totalHeapSize: 45.2 },
            { timestamp: 100, usedHeapSize: 35.7, totalHeapSize: 48.9 },
            { timestamp: 200, usedHeapSize: 42.3, totalHeapSize: 52.1 },
            { timestamp: 300, usedHeapSize: 38.9, totalHeapSize: 49.7 }
          ]
        },
        profileDurationMs: 3000,
        startTime: '2025-01-15T10:31:00Z',
        endTime: '2025-01-15T10:31:03Z',
        totalSamples: 300,
        summary: {
          avgMemoryUsage: 38.2,
          peakMemoryUsage: 42.3,
          memoryGrowth: 10.2,
          objectsCreated: 1245
        },
        hotspots: [
          { functionName: 'createUserObject', fileName: 'UserManager.js', lineNumber: 89, cpuTime: 0, callCount: 156 },
          { functionName: 'cacheData', fileName: 'Cache.js', lineNumber: 34, cpuTime: 0, callCount: 89 }
        ],
        recommendations: [
          'Memory leak detected in UserManager.js',
          'Implement object pooling for frequent allocations',
          'Clear cache periodically to prevent growth'
        ]
      }
    ];
    
    setProfiles(mockProfiles);
    setActiveProfile(mockProfiles[0]);
  };

  const startRecording = () => {
    setIsRecording(true);
    // Start profiling logic would go here
  };

  const stopRecording = () => {
    setIsRecording(false);
    // Stop profiling and save results
  };

  const renderCPUTimeline = (profile: PerformanceProfile) => {
    const data = profile.profileData.timeline.map((point: any, index: number) => ({
      time: index * 100,
      cpu: point.value
    }));

    return (
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" label={{ value: 'Time (ms)', position: 'insideBottom', offset: -5 }} />
          <YAxis label={{ value: 'CPU %', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Area type="monotone" dataKey="cpu" stroke="#8884d8" fill="#8884d8" />
        </AreaChart>
      </ResponsiveContainer>
    );
  };

  const renderMemoryTimeline = (profile: PerformanceProfile) => {
    const data = profile.profileData.heapSnapshots.map((snapshot: any) => ({
      time: snapshot.timestamp,
      used: snapshot.usedHeapSize,
      total: snapshot.totalHeapSize
    }));

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" label={{ value: 'Time (ms)', position: 'insideBottom', offset: -5 }} />
          <YAxis label={{ value: 'Memory (MB)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Line type="monotone" dataKey="used" stroke="#ef4444" name="Used Memory" />
          <Line type="monotone" dataKey="total" stroke="#22c55e" name="Total Memory" />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderHotspots = (hotspots: PerformanceProfile['hotspots']) => {
    return (
      <div className="space-y-2">
        {hotspots.map((hotspot, index) => (
          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <div className="font-medium">{hotspot.functionName}</div>
              <div className="text-sm text-muted-foreground">
                {hotspot.fileName}:{hotspot.lineNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm">{hotspot.cpuTime}ms</div>
              <div className="text-xs text-muted-foreground">
                {hotspot.callCount} calls
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Performance Profiling
              </CardTitle>
              <CardDescription>
                CPU, memory, and timeline profiling with performance analysis
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {!isRecording ? (
                <Button onClick={startRecording}>
                  <Play className="h-4 w-4 mr-2" />
                  Start Recording
                </Button>
              ) : (
                <Button variant="destructive" onClick={stopRecording}>
                  <Square className="h-4 w-4 mr-2" />
                  Stop Recording
                </Button>
              )}
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Profile
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isRecording && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-red-700">Recording performance data...</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cpu">CPU Analysis</TabsTrigger>
          <TabsTrigger value="memory">Memory Analysis</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">CPU Usage</div>
                    <div className="text-xl font-bold">35.2%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Memory className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Memory Usage</div>
                    <div className="text-xl font-bold">42.3 MB</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-purple-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Response Time</div>
                    <div className="text-xl font-bold">234ms</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-orange-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Throughput</div>
                    <div className="text-xl font-bold">1.2K req/s</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Profiles */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Performance Profiles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      activeProfile?.id === profile.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setActiveProfile(profile)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          profile.profileType === 'cpu' ? 'bg-blue-500' :
                          profile.profileType === 'memory' ? 'bg-green-500' :
                          profile.profileType === 'timeline' ? 'bg-purple-500' : 'bg-gray-500'
                        }`} />
                        <div>
                          <div className="font-medium capitalize">{profile.profileType} Profile</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(profile.startTime).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{profile.profileDurationMs}ms</div>
                        <div className="text-xs text-muted-foreground">
                          {profile.totalSamples} samples
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cpu" className="space-y-6">
          {activeProfile?.profileType === 'cpu' && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Cpu className="h-5 w-5" />
                      CPU Usage Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderCPUTimeline(activeProfile)}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>CPU Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm">Average CPU Usage</span>
                        <span className="font-mono">{activeProfile.summary?.avgCpuUsage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Peak CPU Usage</span>
                        <span className="font-mono">{activeProfile.summary?.peakCpuUsage}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Total CPU Time</span>
                        <span className="font-mono">{activeProfile.summary?.totalCpuTime}ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Functions Analyzed</span>
                        <span className="font-mono">{activeProfile.summary?.functionsAnalyzed}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    CPU Hotspots
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderHotspots(activeProfile.hotspots)}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Optimization Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activeProfile.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="memory" className="space-y-6">
          {activeProfile?.profileType === 'memory' && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Memory className="h-5 w-5" />
                      Memory Usage Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMemoryTimeline(activeProfile)}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Memory Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm">Average Memory</span>
                        <span className="font-mono">{activeProfile.summary?.avgMemoryUsage} MB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Peak Memory</span>
                        <span className="font-mono">{activeProfile.summary?.peakMemoryUsage} MB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Memory Growth</span>
                        <span className="font-mono">+{activeProfile.summary?.memoryGrowth} MB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Objects Created</span>
                        <span className="font-mono">{activeProfile.summary?.objectsCreated}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Memory Issues Detected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activeProfile.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Performance Timeline
              </CardTitle>
              <CardDescription>
                Chronological view of performance events and bottlenecks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="destructive">CPU Spike</Badge>
                    <span className="text-sm">200ms - 400ms</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    High CPU usage detected during render cycle
                  </div>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">Memory Allocation</Badge>
                    <span className="text-sm">150ms - 250ms</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Large object allocation in UserManager.js
                  </div>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Network Request</Badge>
                    <span className="text-sm">300ms - 600ms</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    API call to /api/data taking 300ms
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PerformanceProfiling;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Terminal, 
  Play, 
  Pause, 
  Square, 
  Plus, 
  Trash2, 
  Edit, 
  Eye,
  Monitor,
  Code,
  Cpu,
  Memory,
  Clock,
  Users,
  MessageSquare,
  Download,
  Upload,
  Settings
} from 'lucide-react';

interface DebuggingSession {
  id: string;
  sessionName: string;
  status: 'active' | 'paused' | 'completed';
  targetUrl?: string;
  collaborators: string[];
  breakpoints: Array<{
    id: string;
    fileName: string;
    lineNumber: number;
    condition?: string;
    enabled: boolean;
  }>;
  watches: Array<{
    id: string;
    expression: string;
    value?: any;
  }>;
  consoleLogs: Array<{
    id: string;
    timestamp: string;
    level: 'log' | 'info' | 'warn' | 'error';
    message: string;
  }>;
  cpuProfiling?: any;
  memoryProfiling?: any;
}

interface DebuggingWorkspaceProps {
  teamId?: string;
}

export const DebuggingWorkspace: React.FC<DebuggingWorkspaceProps> = ({ teamId }) => {
  const [sessions, setSessions] = useState<DebuggingSession[]>([]);
  const [activeSession, setActiveSession] = useState<DebuggingSession | null>(null);
  const [newSessionName, setNewSessionName] = useState('');
  const [activeTab, setActiveTab] = useState('sessions');

  useEffect(() => {
    loadSessions();
  }, [teamId]);

  const loadSessions = async () => {
    // Mock data
    const mockSessions: DebuggingSession[] = [
      {
        id: '1',
        sessionName: 'React Dashboard Debug',
        status: 'active',
        targetUrl: 'https://app.example.com/dashboard',
        collaborators: ['user1@example.com', 'user2@example.com'],
        breakpoints: [
          { id: '1', fileName: 'Dashboard.jsx', lineNumber: 45, condition: 'user.isAdmin', enabled: true },
          { id: '2', fileName: 'Analytics.jsx', lineNumber: 23, enabled: false }
        ],
        watches: [
          { id: '1', expression: 'userData', value: { name: 'John Doe', role: 'admin' } },
          { id: '2', expression: 'dashboardState', value: { loading: true, error: null } }
        ],
        consoleLogs: [
          { id: '1', timestamp: '2025-01-15T10:30:00Z', level: 'info', message: 'Dashboard mounted' },
          { id: '2', timestamp: '2025-01-15T10:30:15Z', level: 'log', message: 'User data loaded' },
          { id: '3', timestamp: '2025-01-15T10:30:30Z', level: 'warn', message: 'Slow API response detected' }
        ]
      },
      {
        id: '2',
        sessionName: 'Performance Analysis',
        status: 'paused',
        targetUrl: 'https://app.example.com/analytics',
        collaborators: ['performance-team@example.com'],
        breakpoints: [],
        watches: [],
        consoleLogs: []
      }
    ];
    
    setSessions(mockSessions);
    setActiveSession(mockSessions[0]);
  };

  const createSession = async () => {
    if (!newSessionName.trim()) return;
    
    const newSession: DebuggingSession = {
      id: Date.now().toString(),
      sessionName: newSessionName,
      status: 'active',
      targetUrl: '',
      collaborators: [],
      breakpoints: [],
      watches: [],
      consoleLogs: []
    };
    
    setSessions([...sessions, newSession]);
    setActiveSession(newSession);
    setNewSessionName('');
  };

  const deleteSession = async (sessionId: string) => {
    setSessions(sessions.filter(s => s.id !== sessionId));
    if (activeSession?.id === sessionId) {
      setActiveSession(sessions.find(s => s.id !== sessionId) || null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Terminal className="h-5 w-5" />
                Debugging Workspace
              </CardTitle>
              <CardDescription>
                Remote debugging, live inspection, and collaborative debugging sessions
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Session
              </Button>
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Import Session
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Enter new session name..."
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && createSession()}
              />
            </div>
            <Button onClick={createSession}>
              <Plus className="h-4 w-4 mr-2" />
              New Session
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Session List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      activeSession?.id === session.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setActiveSession(session)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{session.sessionName}</span>
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(session.status)}`} />
                    </div>
                    {session.targetUrl && (
                      <p className="text-xs text-muted-foreground truncate">{session.targetUrl}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{session.collaborators.length}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Code className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{session.breakpoints.length}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Workspace */}
        <div className="lg:col-span-3">
          {activeSession ? (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="sessions">Session</TabsTrigger>
                <TabsTrigger value="debugger">Debugger</TabsTrigger>
                <TabsTrigger value="console">Console</TabsTrigger>
                <TabsTrigger value="profiling">Profiling</TabsTrigger>
                <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
                <TabsTrigger value="collaboration">Team</TabsTrigger>
              </TabsList>

              <div className="mt-4">
                <TabsContent value="sessions" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Session Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="text-sm font-medium">Session Name</label>
                          <Input value={activeSession.sessionName} className="mt-1" />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Target URL</label>
                          <Input value={activeSession.targetUrl || ''} className="mt-1" />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Status</label>
                          <div className="flex items-center gap-2 mt-1">
                            <div className={`w-2 h-2 rounded-full ${getStatusColor(activeSession.status)}`} />
                            <span className="capitalize">{activeSession.status}</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Collaborators</label>
                          <div className="mt-1">
                            {activeSession.collaborators.map((email, index) => (
                              <Badge key={index} variant="outline" className="mr-1">
                                {email}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Play className="h-4 w-4" />
                          Session Controls
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2">
                          <Button size="sm" variant={activeSession.status === 'active' ? 'default' : 'outline'}>
                            <Play className="h-4 w-4 mr-2" />
                            Start
                          </Button>
                          <Button size="sm" variant={activeSession.status === 'paused' ? 'default' : 'outline'}>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause
                          </Button>
                          <Button size="sm" variant="outline">
                            <Square className="h-4 w-4 mr-2" />
                            Stop
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Connection Status</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-sm">Connected to target</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last activity: 2 minutes ago
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="debugger" className="space-y-4">
                  <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Breakpoints</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {activeSession.breakpoints.map((bp) => (
                            <div key={bp.id} className="flex items-center justify-between p-2 border rounded">
                              <div className="flex items-center gap-2">
                                <Badge variant={bp.enabled ? 'default' : 'secondary'}>
                                  {bp.enabled ? 'Active' : 'Disabled'}
                                </Badge>
                                <span className="font-mono text-sm">
                                  {bp.fileName}:{bp.lineNumber}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button size="sm" variant="ghost">
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button size="sm" variant="ghost">
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Watch Expressions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {activeSession.watches.map((watch) => (
                            <div key={watch.id} className="p-2 border rounded">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-sm">{watch.expression}</span>
                                <Button size="sm" variant="ghost">
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                              <div className="mt-1 text-xs text-muted-foreground">
                                {JSON.stringify(watch.value)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="console" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Console Output</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-96 w-full">
                        <div className="space-y-1 font-mono text-sm">
                          {activeSession.consoleLogs.map((log) => (
                            <div key={log.id} className="flex items-start gap-2">
                              <span className="text-muted-foreground text-xs">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                              <span className={`px-1 rounded text-xs ${
                                log.level === 'error' ? 'bg-red-100 text-red-800' :
                                log.level === 'warn' ? 'bg-yellow-100 text-yellow-800' :
                                log.level === 'info' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {log.level.toUpperCase()}
                              </span>
                              <span>{log.message}</span>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="profiling" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Cpu className="h-4 w-4" />
                          CPU Profiling
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <Button size="sm" className="w-full">
                            Start CPU Profile
                          </Button>
                          <div className="text-sm">
                            <div>Duration: 2.5s</div>
                            <div>Samples: 1,234</div>
                            <div>Hot functions: 5</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Memory className="h-4 w-4" />
                          Memory Profiling
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <Button size="sm" className="w-full">
                            Take Heap Snapshot
                          </Button>
                          <div className="text-sm">
                            <div>Heap Size: 45.2 MB</div>
                            <div>Used: 32.1 MB</div>
                            <div>Growth: +2.3 MB</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Timeline
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <Button size="sm" className="w-full">
                            Start Timeline
                          </Button>
                          <div className="text-sm">
                            <div>Duration: 30s</div>
                            <div>Events: 156</div>
                            <div>Long tasks: 3</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="monitoring" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Performance Metrics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm">Response Time</span>
                            <span className="font-mono text-sm">234ms</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Memory Usage</span>
                            <span className="font-mono text-sm">45.2 MB</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">CPU Usage</span>
                            <span className="font-mono text-sm">12.3%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Network Requests</span>
                            <span className="font-mono text-sm">45</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Error Tracking</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-sm">JavaScript Errors</span>
                            <Badge variant="destructive">3</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Network Errors</span>
                            <Badge variant="outline">1</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Warnings</span>
                            <Badge variant="secondary">7</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Console Logs</span>
                            <Badge variant="outline">156</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="collaboration" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Team Collaboration</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">Active Collaborators</h4>
                          <div className="space-y-2">
                            {activeSession.collaborators.map((email, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                                  {email.charAt(0).toUpperCase()}
                                </div>
                                <span>{email}</span>
                                <Badge variant="outline" className="ml-auto">Online</Badge>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">Share Session</h4>
                          <div className="flex gap-2">
                            <Input value="https://debug.example.com/session/abc123" readOnly />
                            <Button size="sm">Copy Link</Button>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2">Session Comments</h4>
                          <div className="space-y-2">
                            <div className="p-2 border rounded">
                              <div className="text-sm">
                                <span className="font-medium">User 1:</span> Found the issue in line 45
                              </div>
                              <span className="text-xs text-muted-foreground">2 minutes ago</span>
                            </div>
                            <div className="p-2 border rounded">
                              <div className="text-sm">
                                <span className="font-medium">User 2:</span> Can confirm, same behavior
                              </div>
                              <span className="text-xs text-muted-foreground">1 minute ago</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Terminal className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium">No Active Session</p>
                  <p className="text-sm text-muted-foreground">Select or create a debugging session to begin</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebuggingWorkspace;
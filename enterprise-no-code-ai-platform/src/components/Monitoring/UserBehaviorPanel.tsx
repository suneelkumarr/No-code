// User Behavior Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { Users, Eye, MousePointer, Keyboard, Scroll, Activity, Play, User, TrendingUp } from 'lucide-react';

interface UserEvent {
  id: string;
  userId: string;
  sessionId: string;
  pageUrl: string;
  eventType: string;
  eventData: any;
  deviceType: string;
  browser: string;
  timeOnPage: number;
  scrollDepth: number;
  clickCount: number;
  timestamp: string;
}

interface UserSession {
  id: string;
  userId: string;
  sessionId: string;
  duration: number;
  pageViews: number;
  clicks: number;
  scrollDepth: number;
  deviceScore: number;
  satisfactionScore: number;
  startTime: string;
  endTime?: string;
}

interface SessionRecording {
  id: string;
  sessionId: string;
  userId: string;
  duration: number;
  totalEvents: number;
  recordingUrl?: string;
  createdAt: string;
}

interface UserBehaviorPanelProps {
  timeRange: string;
  detailed?: boolean;
}

const UserBehaviorPanel: React.FC<UserBehaviorPanelProps> = ({ timeRange, detailed = false }) => {
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [recordings, setRecordings] = useState<SessionRecording[]>([]);
  const [behaviorMetrics, setBehaviorMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEventType, setSelectedEventType] = useState<string>('all');

  useEffect(() => {
    fetchUserBehaviorData();
    const interval = setInterval(fetchUserBehaviorData, 30000);
    return () => clearInterval(interval);
  }, [timeRange, selectedEventType]);

  const fetchUserBehaviorData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/user-behavior?timeRange=${timeRange}&eventType=${selectedEventType}`);
      const data = await response.json();
      
      setEvents(data.events || []);
      setSessions(data.sessions || []);
      setRecordings(data.recordings || []);
      setBehaviorMetrics(data.metrics || {});
    } catch (error) {
      console.error('Error fetching user behavior data:', error);
      // Mock data for demonstration
      setEvents(generateMockEvents());
      setSessions(generateMockSessions());
      setRecordings(generateMockRecordings());
      setBehaviorMetrics(generateMockBehaviorMetrics());
    } finally {
      setLoading(false);
    }
  };

  const generateMockEvents = (): UserEvent[] => {
    const events: UserEvent[] = [];
    const eventTypes = ['page_view', 'click', 'scroll', 'keypress', 'form_submit', 'hover'];
    const devices = ['desktop', 'mobile', 'tablet'];
    const browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];
    const pages = ['/dashboard', '/settings', '/profile', '/reports', '/analytics'];

    for (let i = 0; i < 100; i++) {
      events.push({
        id: `event-${i}`,
        userId: `user-${Math.floor(Math.random() * 50) + 1}`,
        sessionId: `session-${Math.floor(Math.random() * 20) + 1}`,
        pageUrl: pages[Math.floor(Math.random() * pages.length)],
        eventType: eventTypes[Math.floor(Math.random() * eventTypes.length)],
        eventData: { element: 'button', position: { x: 100, y: 200 } },
        deviceType: devices[Math.floor(Math.random() * devices.length)],
        browser: browsers[Math.floor(Math.random() * browsers.length)],
        timeOnPage: Math.floor(Math.random() * 300) + 30,
        scrollDepth: Math.random() * 100,
        clickCount: Math.floor(Math.random() * 5) + 1,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString()
      });
    }
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const generateMockSessions = (): UserSession[] => {
    const sessions: UserSession[] = [];
    
    for (let i = 0; i < 20; i++) {
      sessions.push({
        id: `session-${i}`,
        userId: `user-${Math.floor(Math.random() * 50) + 1}`,
        sessionId: `session-${i}`,
        duration: Math.floor(Math.random() * 1800) + 60, // 1-30 minutes
        pageViews: Math.floor(Math.random() * 10) + 1,
        clicks: Math.floor(Math.random() * 50) + 5,
        scrollDepth: Math.random() * 100,
        deviceScore: Math.random() * 100,
        satisfactionScore: Math.floor(Math.random() * 5) + 1,
        startTime: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        endTime: new Date().toISOString()
      });
    }
    return sessions;
  };

  const generateMockRecordings = (): SessionRecording[] => {
    return [
      {
        id: 'rec-1',
        sessionId: 'session-1',
        userId: 'user-1',
        duration: 125,
        totalEvents: 45,
        recordingUrl: '/recordings/session-1.mp4',
        createdAt: new Date(Date.now() - 1800000).toISOString()
      },
      {
        id: 'rec-2',
        sessionId: 'session-2',
        userId: 'user-2',
        duration: 89,
        totalEvents: 32,
        recordingUrl: '/recordings/session-2.mp4',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  };

  const generateMockBehaviorMetrics = () => ({
    totalEvents: 1250,
    uniqueUsers: 45,
    uniqueSessions: 62,
    avgSessionDuration: 245,
    avgPagesPerSession: 3.2,
    avgClicksPerSession: 18,
    avgScrollDepth: 67,
    bounceRate: 32.5,
    conversionRate: 12.8,
    topPages: [
      { page: '/dashboard', views: 156, bounceRate: 15.2 },
      { page: '/reports', views: 89, bounceRate: 22.1 },
      { page: '/settings', views: 67, bounceRate: 8.9 },
      { page: '/analytics', views: 45, bounceRate: 31.1 }
    ],
    deviceBreakdown: [
      { device: 'desktop', count: 45, percentage: 72.6 },
      { device: 'mobile', count: 15, percentage: 24.2 },
      { device: 'tablet', count: 2, percentage: 3.2 }
    ],
    browserBreakdown: [
      { browser: 'Chrome', count: 35, percentage: 56.5 },
      { browser: 'Firefox', count: 15, percentage: 24.2 },
      { browser: 'Safari', count: 8, percentage: 12.9 },
      { browser: 'Edge', count: 4, percentage: 6.4 }
    ],
    eventTypeDistribution: [
      { type: 'page_view', count: 156, percentage: 31.2 },
      { type: 'click', count: 189, percentage: 37.8 },
      { type: 'scroll', count: 98, percentage: 19.6 },
      { type: 'keypress', count: 34, percentage: 6.8 },
      { type: 'form_submit', count: 23, percentage: 4.6 }
    ]
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'page_view': return <Eye className="h-4 w-4" />;
      case 'click': return <MousePointer className="h-4 w-4" />;
      case 'scroll': return <Scroll className="h-4 w-4" />;
      case 'keypress': return <Keyboard className="h-4 w-4" />;
      case 'form_submit': return <Activity className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getDeviceColor = (device: string) => {
    switch (device) {
      case 'desktop': return 'bg-blue-500';
      case 'mobile': return 'bg-green-500';
      case 'tablet': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>User Behavior Analytics</CardTitle>
          <CardDescription>Loading user behavior data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Behavior Analytics
              </CardTitle>
              <CardDescription>
                User interaction patterns and session analysis
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-green-600">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
              Live
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Key Metrics */}
          {behaviorMetrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {behaviorMetrics.uniqueUsers}
                </div>
                <div className="text-sm text-gray-600">Unique Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {behaviorMetrics.uniqueSessions}
                </div>
                <div className="text-sm text-gray-600">Active Sessions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {formatDuration(behaviorMetrics.avgSessionDuration)}
                </div>
                <div className="text-sm text-gray-600">Avg Session Duration</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {behaviorMetrics.conversionRate.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {detailed && (
        <>
          {/* Device and Browser Breakdown */}
          {behaviorMetrics && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Device Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={behaviorMetrics.deviceBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="count"
                          label={({ device, percentage }) => `${device} ${percentage.toFixed(1)}%`}
                        >
                          {behaviorMetrics.deviceBreakdown.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Event Type Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={behaviorMetrics.eventTypeDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Page Performance */}
          {behaviorMetrics && (
            <Card>
              <CardHeader>
                <CardTitle>Page Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page</TableHead>
                      <TableHead>Views</TableHead>
                      <TableHead>Bounce Rate</TableHead>
                      <TableHead>Avg Time on Page</TableHead>
                      <TableHead>Conversion Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {behaviorMetrics.topPages.map((page: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="outline">{page.page}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{page.views}</TableCell>
                        <TableCell>
                          <span className={`${
                            page.bounceRate < 20 ? 'text-green-600' : 
                            page.bounceRate < 30 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {page.bounceRate.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell>2:34</TableCell>
                        <TableCell>{(Math.random() * 15 + 5).toFixed(1)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* User Sessions */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Active Sessions</CardTitle>
                <Button variant="outline" size="sm">
                  <Play className="h-4 w-4 mr-2" />
                  View Recordings
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Page Views</TableHead>
                    <TableHead>Clicks</TableHead>
                    <TableHead>Scroll Depth</TableHead>
                    <TableHead>Device Score</TableHead>
                    <TableHead>Satisfaction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.slice(0, 10).map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span className="font-medium">{session.userId}</span>
                        </div>
                      </TableCell>
                      <TableCell>{formatDuration(session.duration)}</TableCell>
                      <TableCell>{session.pageViews}</TableCell>
                      <TableCell>{session.clicks}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${session.scrollDepth}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">{session.scrollDepth.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          session.deviceScore > 80 ? 'text-green-600' :
                          session.deviceScore > 60 ? 'text-yellow-600' : 'text-red-600'
                        }>
                          {session.deviceScore.toFixed(0)}/100
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }, (_, i) => (
                            <div
                              key={i}
                              className={`h-2 w-2 rounded-full ${
                                i < session.satisfactionScore ? 'bg-yellow-400' : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Recent Events */}
          <Card>
            <CardHeader>
              <CardTitle>Recent User Events</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>Page</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Time on Page</TableHead>
                    <TableHead>Scroll Depth</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.slice(0, 20).map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getEventIcon(event.eventType)}
                          <Badge variant="outline">{event.eventType.replace('_', ' ')}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-sm">{event.pageUrl}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${getDeviceColor(event.deviceType)}`}></div>
                          <span className="text-sm">{event.deviceType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3" />
                          <span className="text-sm">{event.userId}</span>
                        </div>
                      </TableCell>
                      <TableCell>{formatDuration(event.timeOnPage)}</TableCell>
                      <TableCell>{event.scrollDepth.toFixed(0)}%</TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Session Recordings */}
          {recordings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Session Recordings</CardTitle>
                <CardDescription>Recorded user sessions for detailed analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recordings.map((recording) => (
                    <div key={recording.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{recording.sessionId}</h4>
                          <p className="text-sm text-gray-600">User: {recording.userId}</p>
                        </div>
                        <Badge variant="secondary">{formatDuration(recording.duration)}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Events:</span>
                          <span className="ml-2 font-medium">{recording.totalEvents}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Created:</span>
                          <span className="ml-2 font-medium">
                            {new Date(recording.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="w-full">
                        <Play className="h-4 w-4 mr-2" />
                        Play Recording
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default UserBehaviorPanel;
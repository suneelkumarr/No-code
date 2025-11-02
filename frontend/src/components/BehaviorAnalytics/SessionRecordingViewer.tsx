import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Volume2,
  Settings,
  Eye,
  EyeOff,
  Users,
  Clock,
  Monitor,
  Smartphone,
  Tablet,
  MapPin,
  User,
  Activity,
  Mouse,
  Keyboard,
  Scroll,
  Filter,
  Download,
  Share,
} from 'lucide-react';

interface SessionRecordingViewerProps {
  dateRange: { start: Date; end: Date };
  filters: {
    deviceType: string;
    browserType: string;
    sourceChannel: string;
  };
  onSessionSelect: (sessionId: string) => void;
}

interface SessionData {
  session_id: string;
  user_id?: string;
  start_time: Date;
  end_time?: Date;
  duration_seconds: number;
  page_views_count: number;
  events_count: number;
  is_bounce: boolean;
  device_info: {
    type: string;
    browser: string;
    os: string;
    screen_resolution: string;
  };
  location_info: {
    country: string;
    city: string;
    timezone: string;
  };
  referrer?: string;
  landing_page: string;
  browser_info: {
    name: string;
    version: string;
    user_agent: string;
  };
  metadata: any;
}

interface SessionEvent {
  event_id: string;
  event_type: string;
  event_name: string;
  timestamp: Date;
  page_url: string;
  element_selector?: string;
  element_text?: string;
  position_x?: number;
  position_y?: number;
  screen_width?: number;
  screen_height?: number;
  scroll_depth?: number;
  time_on_page_seconds?: number;
  properties: any;
}

interface RecordingData {
  sessionId: string;
  events: SessionEvent[];
  screenshots: Array<{
    timestamp: Date;
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  mouseMovements: Array<{
    timestamp: Date;
    x: number;
    y: number;
  }>;
  scrollEvents: Array<{
    timestamp: Date;
    scrollX: number;
    scrollY: number;
  }>;
}

const SessionRecordingViewer: React.FC<SessionRecordingViewerProps> = ({
  dateRange,
  filters,
  onSessionSelect,
}) => {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [selectedSession, setSelectedSession] = useState<SessionData | null>(null);
  const [recordingData, setRecordingData] = useState<RecordingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('start_time');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);

  // Player controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [showInteractions, setShowInteractions] = useState(true);
  const [showScrollDepth, setShowScrollDepth] = useState(true);

  // Load sessions
  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchSessions({
        dateRange,
        filters,
        searchTerm,
        deviceFilter,
        sortBy,
        sortOrder,
        page: currentPage,
        pageSize,
      });
      setSessions(response.sessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  }, [dateRange, filters, searchTerm, deviceFilter, sortBy, sortOrder, currentPage, pageSize]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Load recording data for selected session
  const loadRecordingData = useCallback(async (sessionId: string) => {
    setLoading(true);
    try {
      const response = await fetchRecordingData(sessionId);
      setRecordingData(response);
    } catch (error) {
      console.error('Failed to load recording data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle session selection
  const handleSessionSelect = (session: SessionData) => {
    setSelectedSession(session);
    loadRecordingData(session.session_id);
    onSessionSelect(session.session_id);
  };

  // Player controls
  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const seekTo = (time: number) => {
    setCurrentTime(time);
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  // Mock API functions - replace with actual service calls
  const fetchSessions = async (params: any) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock data
    const mockSessions: SessionData[] = Array.from({ length: 50 }, (_, i) => ({
      session_id: `sess_${String(i + 1).padStart(3, '0')}`,
      user_id: Math.random() > 0.3 ? `user_${Math.floor(Math.random() * 1000)}` : undefined,
      start_time: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      end_time: new Date(),
      duration_seconds: Math.floor(Math.random() * 1800) + 30,
      page_views_count: Math.floor(Math.random() * 10) + 1,
      events_count: Math.floor(Math.random() * 50) + 5,
      is_bounce: Math.random() < 0.3,
      device_info: {
        type: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)],
        browser: ['Chrome', 'Firefox', 'Safari', 'Edge'][Math.floor(Math.random() * 4)],
        os: ['Windows', 'macOS', 'iOS', 'Android'][Math.floor(Math.random() * 4)],
        screen_resolution: ['1920x1080', '1366x768', '1536x864', '1280x720'][Math.floor(Math.random() * 4)],
      },
      location_info: {
        country: ['US', 'UK', 'DE', 'FR', 'CA', 'AU'][Math.floor(Math.random() * 6)],
        city: ['New York', 'London', 'Berlin', 'Paris', 'Toronto', 'Sydney'][Math.floor(Math.random() * 6)],
        timezone: 'UTC',
      },
      referrer: Math.random() > 0.5 ? 'https://google.com' : undefined,
      landing_page: '/dashboard',
      browser_info: {
        name: 'Chrome',
        version: '91.0',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      metadata: {},
    }));

    // Apply filters
    let filteredSessions = mockSessions;

    if (searchTerm) {
      filteredSessions = filteredSessions.filter(session =>
        session.session_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (session.user_id && session.user_id.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (deviceFilter !== 'all') {
      filteredSessions = filteredSessions.filter(session =>
        session.device_info.type === deviceFilter
      );
    }

    // Sort
    filteredSessions.sort((a, b) => {
      const aValue = a[sortBy as keyof SessionData];
      const bValue = b[sortBy as keyof SessionData];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return {
      sessions: filteredSessions.slice((currentPage - 1) * pageSize, currentPage * pageSize),
      total: filteredSessions.length,
    };
  };

  const fetchRecordingData = async (sessionId: string): Promise<RecordingData> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Mock recording data
    const mockEvents: SessionEvent[] = Array.from({ length: 25 }, (_, i) => ({
      event_id: `event_${i + 1}`,
      event_type: ['page_view', 'click', 'scroll', 'input', 'mousemove'][Math.floor(Math.random() * 5)],
      event_name: 'User Interaction',
      timestamp: new Date(Date.now() - (25 - i) * 5000),
      page_url: `/page-${Math.floor(i / 5) + 1}`,
      element_selector: i % 3 === 0 ? '#button-id' : undefined,
      element_text: i % 3 === 0 ? 'Click Me' : undefined,
      position_x: Math.floor(Math.random() * 1200) + 100,
      position_y: Math.floor(Math.random() * 800) + 100,
      screen_width: 1920,
      screen_height: 1080,
      scroll_depth: Math.random() * 100,
      time_on_page_seconds: 30 + Math.floor(Math.random() * 120),
      properties: {},
    }));

    const mockScreenshots = Array.from({ length: 10 }, (_, i) => ({
      timestamp: new Date(Date.now() - (10 - i) * 15000),
      url: `screenshot_${i + 1}.jpg`,
      x: Math.floor(Math.random() * 200) + 100,
      y: Math.floor(Math.random() * 200) + 100,
      width: 300,
      height: 200,
    }));

    const mockMouseMovements = Array.from({ length: 100 }, (_, i) => ({
      timestamp: new Date(Date.now() - (100 - i) * 100),
      x: Math.floor(Math.random() * 1200) + 100,
      y: Math.floor(Math.random() * 800) + 100,
    }));

    const mockScrollEvents = Array.from({ length: 5 }, (_, i) => ({
      timestamp: new Date(Date.now() - (5 - i) * 20000),
      scrollX: Math.floor(Math.random() * 500),
      scrollY: Math.floor(Math.random() * 1000),
    }));

    return {
      sessionId,
      events: mockEvents,
      screenshots: mockScreenshots,
      mouseMovements: mockMouseMovements,
      scrollEvents: mockScrollEvents,
    };
  };

  // Get device icon
  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'desktop':
        return <Monitor className="h-4 w-4" />;
      case 'mobile':
        return <Smartphone className="h-4 w-4" />;
      case 'tablet':
        return <Tablet className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header and Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Session Recordings
              </CardTitle>
              <CardDescription>
                View and analyze user session recordings
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <Input
                placeholder="Search sessions by ID or user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Device Filter */}
            <Select value={deviceFilter} onValueChange={setDeviceFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by device" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Devices</SelectItem>
                <SelectItem value="desktop">Desktop</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="start_time">Start Time</SelectItem>
                <SelectItem value="duration_seconds">Duration</SelectItem>
                <SelectItem value="page_views_count">Page Views</SelectItem>
                <SelectItem value="events_count">Events</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sessions List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Sessions ({sessions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <div
                      key={session.session_id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedSession?.session_id === session.session_id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleSessionSelect(session)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline" className="text-xs">
                          {session.session_id.substring(0, 8)}...
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          {getDeviceIcon(session.device_info.type)}
                          {session.device_info.browser}
                        </div>
                      </div>
                      
                      <div className="text-sm mb-1">
                        <strong>Duration:</strong> {formatDuration(session.duration_seconds)}
                      </div>
                      
                      <div className="text-sm mb-1">
                        <strong>Pages:</strong> {session.page_views_count} | <strong>Events:</strong> {session.events_count}
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {session.location_info.city}, {session.location_info.country}
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          {session.start_time.toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <Badge variant={session.is_bounce ? "destructive" : "default"}>
                          {session.is_bounce ? "Bounce" : "Engaged"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Recording Player */}
        <div className="lg:col-span-2">
          {selectedSession && recordingData ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recording: {selectedSession.session_id}</CardTitle>
                    <CardDescription>
                      Duration: {formatDuration(selectedSession.duration_seconds)} | 
                      Device: {selectedSession.device_info.type} | 
                      Browser: {selectedSession.browser_info.name}
                    </CardDescription>
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Player Settings</DialogTitle>
                        <DialogDescription>
                          Configure playback options and recording display
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label>Show Interactions</label>
                          <Button
                            variant={showInteractions ? "default" : "outline"}
                            size="sm"
                            onClick={() => setShowInteractions(!showInteractions)}
                          >
                            {showInteractions ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <label>Show Scroll Depth</label>
                          <Button
                            variant={showScrollDepth ? "default" : "outline"}
                            size="sm"
                            onClick={() => setShowScrollDepth(!showScrollDepth)}
                          >
                            {showScrollDepth ? <Scroll className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {/* Player Controls */}
                <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => seekTo(Math.max(0, currentTime - 10))}
                    >
                      <SkipBack className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant={isPlaying ? "default" : "outline"}
                      size="sm"
                      onClick={togglePlayback}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => seekTo(currentTime + 10)}
                    >
                      <SkipForward className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm">Speed:</span>
                    <Select value={playbackSpeed.toString()} onValueChange={(v) => changeSpeed(Number(v))}>
                      <SelectTrigger className="w-[80px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0.5">0.5x</SelectItem>
                        <SelectItem value="1">1x</SelectItem>
                        <SelectItem value="1.5">1.5x</SelectItem>
                        <SelectItem value="2">2x</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="text-sm text-gray-600">
                    {formatDuration(Math.floor(currentTime))} / {formatDuration(selectedSession.duration_seconds)}
                  </div>
                </div>

                {/* Recording Timeline */}
                <div className="mb-4">
                  <input
                    type="range"
                    min="0"
                    max={selectedSession.duration_seconds}
                    value={currentTime}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Recording Viewport */}
                <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ aspectRatio: '16/10' }}>
                  {/* Mock webpage content */}
                  <div className="absolute inset-0 p-6 bg-white">
                    <div className="space-y-4">
                      <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                      <div className="space-y-2">
                        <div className="h-10 bg-blue-500 rounded w-32 text-white flex items-center justify-center">
                          Button
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  </div>

                  {/* Interaction overlays */}
                  {showInteractions && recordingData.events.map((event, index) => (
                    <div
                      key={index}
                      className="absolute w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse"
                      style={{
                        left: `${(event.position_x || 0) / 1920 * 100}%`,
                        top: `${(event.position_y || 0) / 1080 * 100}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      title={`${event.event_type} - ${event.timestamp.toLocaleTimeString()}`}
                    />
                  ))}
                </div>

                {/* Event Timeline */}
                <div className="mt-6">
                  <h4 className="font-semibold mb-2">Event Timeline</h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-1">
                      {recordingData.events.map((event, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 text-sm border rounded"
                        >
                          <div className="flex items-center gap-2">
                            {event.event_type === 'click' && <Mouse className="h-3 w-3" />}
                            {event.event_type === 'scroll' && <Scroll className="h-3 w-3" />}
                            {event.event_type === 'input' && <Keyboard className="h-3 w-3" />}
                            {event.event_type === 'mousemove' && <Activity className="h-3 w-3" />}
                            <span className="capitalize">{event.event_type}</span>
                            {event.element_text && (
                              <span className="text-gray-500">"{event.element_text}"</span>
                            )}
                          </div>
                          <span className="text-gray-500">{event.timestamp.toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select a session to view the recording</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionRecordingViewer;
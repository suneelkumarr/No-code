import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Map,
  Users,
  Clock,
  ArrowRight,
  Activity,
  TrendingUp,
  Filter,
  RefreshCw,
} from 'lucide-react';

interface UserJourneyMapperProps {
  dateRange: { start: Date; end: Date };
  filters: {
    deviceType: string;
    browserType: string;
    sourceChannel: string;
  };
}

interface UserJourneyPath {
  id: string;
  path_sequence: string[];
  path_names: string[];
  path_events: string[];
  session_count: number;
  unique_users: number;
  total_duration_seconds: number;
  average_duration_seconds: number;
  completion_rate: number;
  bounce_rate: number;
  conversion_count: number;
  device_type?: string;
  source_channel?: string;
  date_bucket: string;
  path_fingerprint: string;
}

const UserJourneyMapper: React.FC<UserJourneyMapperProps> = ({
  dateRange,
  filters,
}) => {
  const [journeyPaths, setJourneyPaths] = useState<UserJourneyPath[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('session_count');
  const [loading, setLoading] = useState(false);

  // Load user journey paths
  const loadJourneyPaths = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchJourneyPaths({
        dateRange,
        filters: { ...filters, deviceType: selectedDevice, sourceChannel: selectedSource },
        sortBy,
      });
      setJourneyPaths(response);
    } catch (error) {
      console.error('Failed to load journey paths:', error);
    } finally {
      setLoading(false);
    }
  }, [dateRange, filters, selectedDevice, selectedSource, sortBy]);

  useEffect(() => {
    loadJourneyPaths();
  }, [loadJourneyPaths]);

  // Mock API function
  const fetchJourneyPaths = async (params: any): Promise<UserJourneyPath[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const pages = ['/home', '/dashboard', '/analytics', '/settings', '/reports', '/help', '/contact'];
    const events = ['page_view', 'click', 'scroll', 'form_submit'];
    
    return Array.from({ length: 15 }, (_, i) => {
      const pathLength = Math.floor(Math.random() * 4) + 2;
      const sequence = Array.from({ length: pathLength }, () => 
        pages[Math.floor(Math.random() * pages.length)]
      );
      
      return {
        id: `journey_${i + 1}`,
        path_sequence: sequence,
        path_names: sequence.map(path => path.replace('/', '').toUpperCase()),
        path_events: sequence.map(() => events[Math.floor(Math.random() * events.length)]),
        session_count: Math.floor(Math.random() * 100) + 10,
        unique_users: Math.floor(Math.random() * 80) + 5,
        total_duration_seconds: Math.floor(Math.random() * 1800) + 60,
        average_duration_seconds: Math.floor(Math.random() * 600) + 30,
        completion_rate: Math.random() * 100,
        bounce_rate: Math.random() * 100,
        conversion_count: Math.floor(Math.random() * 20),
        device_type: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)],
        source_channel: ['direct', 'search', 'social', 'email'][Math.floor(Math.random() * 4)],
        date_bucket: new Date().toISOString().split('T')[0],
        path_fingerprint: `hash_${i + 1}`,
      };
    }).sort((a, b) => {
      switch (sortBy) {
        case 'session_count':
          return b.session_count - a.session_count;
        case 'conversion_count':
          return b.conversion_count - a.conversion_count;
        case 'completion_rate':
          return b.completion_rate - a.completion_rate;
        default:
          return b.session_count - a.session_count;
      }
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5" />
                User Journey Mapping
              </CardTitle>
              <CardDescription>
                Analyze user flow patterns and navigation paths
              </CardDescription>
            </div>
            
            <Button variant="outline" onClick={loadJourneyPaths} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Device Type</label>
              <Select value={selectedDevice} onValueChange={setSelectedDevice}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All devices" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Devices</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="tablet">Tablet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Source Channel</label>
              <Select value={selectedSource} onValueChange={setSelectedSource}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All sources" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="direct">Direct</SelectItem>
                  <SelectItem value="search">Search</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="session_count">Session Count</SelectItem>
                  <SelectItem value="conversion_count">Conversions</SelectItem>
                  <SelectItem value="completion_rate">Completion Rate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Journey Paths Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Journey Paths</CardTitle>
          <CardDescription>
            Most common navigation patterns through your application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Journey Path</TableHead>
                <TableHead>Sessions</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Avg. Duration</TableHead>
                <TableHead>Completion Rate</TableHead>
                <TableHead>Conversions</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {journeyPaths.map((journey) => (
                <TableRow key={journey.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {journey.path_sequence.map((page, index) => (
                          <React.Fragment key={index}>
                            <Badge variant="outline" className="text-xs">
                              {page}
                            </Badge>
                            {index < journey.path_sequence.length - 1 && (
                              <ArrowRight className="h-3 w-3 text-gray-400" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {journey.session_count.toLocaleString()}
                  </TableCell>
                  <TableCell>{journey.unique_users.toLocaleString()}</TableCell>
                  <TableCell>{formatDuration(journey.average_duration_seconds)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{journey.completion_rate.toFixed(1)}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${journey.completion_rate}%` }}
                        ></div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={journey.conversion_count > 0 ? "default" : "secondary"}>
                      {journey.conversion_count}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{journey.device_type}</TableCell>
                  <TableCell className="capitalize">{journey.source_channel}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paths</CardTitle>
            <Map className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{journeyPaths.length}</div>
            <p className="text-xs text-muted-foreground">
              Unique journey patterns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Path Length</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(journeyPaths.reduce((sum, path) => sum + path.path_sequence.length, 0) / journeyPaths.length || 0).toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              Pages per journey
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.max(...journeyPaths.map(path => path.completion_rate)).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Best performing path
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {journeyPaths.reduce((sum, path) => sum + path.conversion_count, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all paths
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserJourneyMapper;
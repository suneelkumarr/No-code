import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Users, 
  Clock, 
  MapPin, 
  Monitor, 
  Smartphone,
  Power,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  X
} from 'lucide-react';

interface UserSession {
  id: string;
  userId: string;
  username: string;
  email: string;
  ipAddress: string;
  location: {
    country: string;
    city: string;
    coordinates?: { lat: number; lng: number };
  };
  device: {
    type: 'desktop' | 'mobile' | 'tablet';
    os: string;
    browser: string;
    userAgent: string;
  };
  startedAt: Date;
  lastActivity: Date;
  expiresAt: Date;
  isActive: boolean;
  riskScore: number;
}

const SessionManagement: React.FC = () => {
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expired'>('all');

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockSessions: UserSession[] = [
        {
          id: '1',
          userId: 'user-1',
          username: 'john.doe',
          email: 'john.doe@company.com',
          ipAddress: '192.168.1.100',
          location: {
            country: 'United States',
            city: 'San Francisco',
            coordinates: { lat: 37.7749, lng: -122.4194 }
          },
          device: {
            type: 'desktop',
            os: 'Windows 11',
            browser: 'Chrome 120.0.6099',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          lastActivity: new Date(Date.now() - 5 * 60 * 1000),
          expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
          isActive: true,
          riskScore: 20
        },
        {
          id: '2',
          userId: 'user-2',
          username: 'jane.smith',
          email: 'jane.smith@company.com',
          ipAddress: '10.0.0.50',
          location: {
            country: 'United Kingdom',
            city: 'London'
          },
          device: {
            type: 'mobile',
            os: 'iOS 17.1',
            browser: 'Safari 17.1',
            userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X)'
          },
          startedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
          lastActivity: new Date(Date.now() - 30 * 60 * 1000),
          expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
          isActive: true,
          riskScore: 15
        },
        {
          id: '3',
          userId: 'user-3',
          username: 'admin.user',
          email: 'admin@company.com',
          ipAddress: '203.0.113.45',
          location: {
            country: 'Unknown',
            city: 'Unknown'
          },
          device: {
            type: 'desktop',
            os: 'macOS Sonoma',
            browser: 'Safari 17.1',
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'
          },
          startedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
          lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
          isActive: true,
          riskScore: 85
        }
      ];

      setSessions(mockSessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const terminateSession = (sessionId: string) => {
    if (window.confirm('Are you sure you want to terminate this session?')) {
      setSessions(prev => prev.map(session => 
        session.id === sessionId ? { ...session, isActive: false } : session
      ));
    }
  };

  const terminateAllSessions = (userId: string) => {
    if (window.confirm('Are you sure you want to terminate all sessions for this user?')) {
      setSessions(prev => prev.map(session => 
        session.userId === userId ? { ...session, isActive: false } : session
      ));
    }
  };

  const getDeviceIcon = (deviceType: UserSession['device']['type']) => {
    switch (deviceType) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'tablet': return <Monitor className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 75) return 'text-red-600 bg-red-100';
    if (riskScore >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const formatDuration = (start: Date, end: Date) => {
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.ipAddress.includes(searchTerm);
    
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && session.isActive) ||
                         (filterStatus === 'expired' && !session.isActive);
    
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeSessions = sessions.filter(s => s.isActive);
  const totalUsers = new Set(sessions.map(s => s.userId)).size;
  const highRiskSessions = sessions.filter(s => s.riskScore >= 75).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Session Management</h2>
          <p className="text-gray-600">
            Monitor and manage user sessions across all platforms
          </p>
        </div>
        <Button onClick={loadSessions}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              Across {totalUsers} users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Sessions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{highRiskSessions}</div>
            <p className="text-xs text-muted-foreground">
              Requiring attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Session Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(
                activeSessions.reduce((acc, session) => 
                  acc + (Date.now() - session.startedAt.getTime()), 0
                ) / activeSessions.length / (1000 * 60 * 60)
              )}h
            </div>
            <p className="text-xs text-muted-foreground">
              For active sessions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search sessions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as any)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sessions</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sessions List */}
      <div className="space-y-4">
        {filteredSessions.map(session => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getDeviceIcon(session.device.type)}
                    <div>
                      <h3 className="font-semibold">{session.username}</h3>
                      <p className="text-sm text-gray-600">{session.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">
                        {session.location.city}, {session.location.country}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">{session.ipAddress}</span>
                      <Badge variant="outline">{session.device.os}</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right space-y-1">
                    <div className="text-sm">
                      Duration: {formatDuration(session.startedAt, new Date())}
                    </div>
                    <div className="text-xs text-gray-500">
                      Last activity: {session.lastActivity.toLocaleTimeString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Expires: {session.expiresAt.toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge className={getRiskColor(session.riskScore)}>
                      Risk: {session.riskScore}
                    </Badge>
                    
                    <Badge variant={session.isActive ? 'default' : 'secondary'}>
                      {session.isActive ? 'Active' : 'Expired'}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => terminateSession(session.id)}
                      disabled={!session.isActive}
                    >
                      <Power className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => terminateAllSessions(session.userId)}
                      disabled={!session.isActive}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SessionManagement;
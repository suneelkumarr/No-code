import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  FileText, 
  Filter, 
  Download, 
  Search,
  AlertTriangle,
  CheckCircle,
  Users,
  Lock,
  Shield,
  Activity,
  Clock,
  ExternalLink
} from 'lucide-react';

interface AuditLog {
  id: string;
  timestamp: Date;
  userId?: string;
  username?: string;
  eventType: string;
  eventCategory: 'authentication' | 'authorization' | 'data_access' | 'system' | 'security_policy' | 'threat';
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  sourceIp?: string;
  userAgent?: string;
  resourceAccessed?: string;
  additionalData?: any;
  isThreat: boolean;
  resolved: boolean;
}

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('24h');

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockLogs: AuditLog[] = [
        {
          id: '1',
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          userId: 'user-1',
          username: 'john.doe@company.com',
          eventType: 'login_success',
          eventCategory: 'authentication',
          description: 'User successfully logged in',
          severity: 'low',
          sourceIp: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          isThreat: false,
          resolved: true
        },
        {
          id: '2',
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          eventType: 'login_failed',
          eventCategory: 'authentication',
          description: 'Multiple failed login attempts from suspicious IP',
          severity: 'high',
          sourceIp: '203.0.113.45',
          userAgent: 'curl/7.68.0',
          isThreat: true,
          resolved: false
        },
        {
          id: '3',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          userId: 'user-2',
          username: 'jane.smith@company.com',
          eventType: 'data_access',
          eventCategory: 'data_access',
          description: 'Accessed sensitive customer data',
          severity: 'medium',
          sourceIp: '10.0.0.50',
          resourceAccessed: '/api/customers/*',
          additionalData: { recordCount: 1250 },
          isThreat: false,
          resolved: true
        },
        {
          id: '4',
          timestamp: new Date(Date.now() - 45 * 60 * 1000),
          eventType: 'policy_violation',
          eventCategory: 'security_policy',
          description: 'Password complexity policy violated',
          severity: 'medium',
          sourceIp: '192.168.1.105',
          isThreat: false,
          resolved: true
        },
        {
          id: '5',
          timestamp: new Date(Date.now() - 60 * 60 * 1000),
          eventType: 'malware_detected',
          eventCategory: 'threat',
          description: 'Suspicious file upload detected and blocked',
          severity: 'critical',
          sourceIp: '203.0.113.78',
          userAgent: 'Mozilla/5.0 (compatible)',
          additionalData: { fileName: 'malware.exe', action: 'blocked' },
          isThreat: true,
          resolved: false
        }
      ];

      setLogs(mockLogs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: AuditLog['eventCategory']) => {
    switch (category) {
      case 'authentication': return <Users className="h-4 w-4" />;
      case 'authorization': return <Lock className="h-4 w-4" />;
      case 'data_access': return <FileText className="h-4 w-4" />;
      case 'security_policy': return <Shield className="h-4 w-4" />;
      case 'threat': return <AlertTriangle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: AuditLog['severity']) => {
    switch (severity) {
      case 'low': return 'bg-blue-100 text-blue-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'critical': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryColor = (category: AuditLog['eventCategory']) => {
    switch (category) {
      case 'authentication': return 'bg-green-100 text-green-700';
      case 'authorization': return 'bg-blue-100 text-blue-700';
      case 'data_access': return 'bg-purple-100 text-purple-700';
      case 'security_policy': return 'bg-yellow-100 text-yellow-700';
      case 'threat': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const markAsResolved = (logId: string) => {
    setLogs(prev => prev.map(log => 
      log.id === logId ? { ...log, resolved: true } : log
    ));
  };

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'User', 'Event Type', 'Category', 'Severity', 'Description', 'Source IP'].join(','),
      ...filteredLogs.map(log => [
        log.timestamp.toISOString(),
        log.username || 'System',
        log.eventType,
        log.eventCategory,
        log.severity,
        `"${log.description}"`,
        log.sourceIp || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (log.username && log.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (log.sourceIp && log.sourceIp.includes(searchTerm));
    
    const matchesCategory = filterCategory === 'all' || log.eventCategory === filterCategory;
    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const threatCount = logs.filter(log => log.isThreat).length;
  const unresolvedCount = logs.filter(log => !log.resolved).length;
  const criticalCount = logs.filter(log => log.severity === 'critical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Audit Logs</h2>
          <p className="text-gray-600">
            Comprehensive security event logging and monitoring
          </p>
        </div>
        <Button onClick={exportLogs}>
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threats Detected</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{threatCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{unresolvedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="authentication">Authentication</SelectItem>
                <SelectItem value="authorization">Authorization</SelectItem>
                <SelectItem value="data_access">Data Access</SelectItem>
                <SelectItem value="security_policy">Security Policy</SelectItem>
                <SelectItem value="threat">Threat</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="All Severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterDateRange} onValueChange={setFilterDateRange}>
              <SelectTrigger>
                <SelectValue placeholder="Last 24 hours" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="24h">Last 24 Hours</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Logs List */}
      <div className="space-y-4">
        {filteredLogs.map(log => (
          <Card key={log.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    {getCategoryIcon(log.eventCategory)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold">{log.eventType.replace('_', ' ')}</h3>
                      <Badge className={getCategoryColor(log.eventCategory)}>
                        {log.eventCategory}
                      </Badge>
                      <Badge className={getSeverityColor(log.severity)}>
                        {log.severity}
                      </Badge>
                      {log.isThreat && (
                        <Badge variant="destructive">Threat</Badge>
                      )}
                      {log.resolved && (
                        <Badge variant="outline" className="text-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Resolved
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-gray-700 mb-2">{log.description}</p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{log.timestamp.toLocaleString()}</span>
                      {log.username && <span>by {log.username}</span>}
                      {log.sourceIp && <span>from {log.sourceIp}</span>}
                      {log.resourceAccessed && <span>resource: {log.resourceAccessed}</span>}
                    </div>
                    
                    {log.additionalData && (
                      <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(log.additionalData, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {!log.resolved && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markAsResolved(log.id)}
                    >
                      Mark Resolved
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLogs.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700">No logs found</h3>
            <p className="text-gray-500">Try adjusting your search criteria</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AuditLogs;
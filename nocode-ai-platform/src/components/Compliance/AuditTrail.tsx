import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  FileText, 
  Shield, 
  Lock, 
  Eye, 
  Download,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Database,
  Settings
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  eventId: string;
  eventType: string;
  eventCategory: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  userId?: string;
  userEmail?: string;
  organizationId: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action: string;
  outcome: 'success' | 'failure' | 'warning';
  description: string;
  additionalData: any;
  chainHash: string;
  previousHash?: string;
}

export const AuditTrail: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterOutcome, setFilterOutcome] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('7d');
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [integrityVerified, setIntegrityVerified] = useState<boolean | null>(null);

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [auditLogs, searchTerm, filterCategory, filterSeverity, filterOutcome, dateRange]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/compliance/audit-logs');
      const data = await response.json();
      setAuditLogs(data.logs);
      setIntegrityVerified(data.integrityVerified);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = [...auditLogs];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.eventId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(log => log.eventCategory === filterCategory);
    }

    // Apply severity filter
    if (filterSeverity !== 'all') {
      filtered = filtered.filter(log => log.severity === filterSeverity);
    }

    // Apply outcome filter
    if (filterOutcome !== 'all') {
      filtered = filtered.filter(log => log.outcome === filterOutcome);
    }

    // Apply date range filter
    if (dateRange !== 'all') {
      const now = new Date();
      const days = parseInt(dateRange.replace('d', ''));
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(log => new Date(log.timestamp) >= cutoff);
    }

    setFilteredLogs(filtered);
  };

  const exportLogs = async () => {
    try {
      const response = await fetch('/api/compliance/audit-logs/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {
            category: filterCategory,
            severity: filterSeverity,
            outcome: filterOutcome,
            dateRange
          }
        })
      });

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } catch (error) {
      console.error('Error exporting audit logs:', error);
    }
  };

  const verifyIntegrity = async () => {
    try {
      const response = await fetch('/api/compliance/audit-logs/verify-integrity');
      const data = await response.json();
      setIntegrityVerified(data.isValid);
    } catch (error) {
      console.error('Error verifying integrity:', error);
    }
  };

  const getEventIcon = (category: string) => {
    switch (category) {
      case 'security':
        return <Shield className="h-4 w-4 text-red-500" />;
      case 'data_access':
        return <Database className="h-4 w-4 text-blue-500" />;
      case 'privacy':
        return <Lock className="h-4 w-4 text-purple-500" />;
      case 'compliance':
        return <FileText className="h-4 w-4 text-green-500" />;
      case 'user_action':
        return <Users className="h-4 w-4 text-orange-500" />;
      case 'system':
        return <Settings className="h-4 w-4 text-gray-500" />;
      default:
        return <Eye className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="destructive">Critical</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-red-600">High</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Success</Badge>;
      case 'failure':
        return <Badge variant="destructive">Failure</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>;
      default:
        return <Badge variant="outline">{outcome}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Audit Trail</h2>
          <p className="text-gray-600">Immutable audit log and compliance monitoring</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={verifyIntegrity} variant="outline" size="sm">
            <CheckCircle className="h-4 w-4 mr-2" />
            Verify Integrity
          </Button>
          <Button onClick={exportLogs} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Integrity Status */}
      {integrityVerified !== null && (
        <Card className={
          integrityVerified ? 
            'border-green-200 bg-green-50' : 
            'border-red-200 bg-red-50'
        }>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              {integrityVerified ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-red-600" />
              )}
              <span className={`font-medium ${
                integrityVerified ? 'text-green-800' : 'text-red-800'
              }`}>
                Audit Trail Integrity {integrityVerified ? 'Verified' : 'Compromised'}
              </span>
              {integrityVerified ? (
                <span className="text-sm text-green-700">
                  All audit log entries are cryptographically verified
                </span>
              ) : (
                <span className="text-sm text-red-700">
                  Integrity check failed - review audit logs immediately
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs">Audit Logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="data_access">Data Access</SelectItem>
                    <SelectItem value="privacy">Privacy</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                    <SelectItem value="user_action">User Action</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterOutcome} onValueChange={setFilterOutcome}>
                  <SelectTrigger>
                    <SelectValue placeholder="Outcome" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Outcomes</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failure">Failure</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1d">Last 24 Hours</SelectItem>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Showing {filteredLogs.length} of {auditLogs.length} log entries</span>
            <span>Filtered: {new Date().toLocaleTimeString()}</span>
          </div>

          {/* Audit Logs Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Chain Hash</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs">
                        {new Date(log.timestamp).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getEventIcon(log.eventCategory)}
                          <div>
                            <div className="font-medium">{log.eventType}</div>
                            <div className="text-xs text-gray-500">{log.eventCategory}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.userId || 'System'}</div>
                          {log.userEmail && (
                            <div className="text-xs text-gray-500">{log.userEmail}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-32 truncate" title={log.action}>
                          {log.action}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-24 truncate" title={log.resource || 'N/A'}>
                          {log.resource || 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getOutcomeBadge(log.outcome)}
                      </TableCell>
                      <TableCell>
                        {getSeverityBadge(log.severity)}
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-xs max-w-20 truncate" title={log.chainHash}>
                          {log.chainHash.substring(0, 8)}...
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedLog(log)}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Event Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['security', 'data_access', 'privacy', 'compliance', 'user_action', 'system'].map(category => {
                    const count = auditLogs.filter(log => log.eventCategory === category).length;
                    const percentage = (count / auditLogs.length) * 100;
                    return (
                      <div key={category} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium capitalize">{category.replace('_', ' ')}</span>
                          <span className="text-sm text-gray-600">{count} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Events Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Security events timeline chart would go here
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Audit Trail Configuration</CardTitle>
              <CardDescription>Configure audit log retention and monitoring settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Retention Period</label>
                  <Select defaultValue="7y">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1y">1 Year</SelectItem>
                      <SelectItem value="3y">3 Years</SelectItem>
                      <SelectItem value="5y">5 Years</SelectItem>
                      <SelectItem value="7y">7 Years</SelectItem>
                      <SelectItem value="10y">10 Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Alert Threshold</label>
                  <Select defaultValue="critical">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Severity</SelectItem>
                      <SelectItem value="medium">Medium Severity</SelectItem>
                      <SelectItem value="high">High Severity</SelectItem>
                      <SelectItem value="critical">Critical Severity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Monitored Categories</h4>
                <div className="grid grid-cols-2 gap-2">
                  {['security', 'data_access', 'privacy', 'compliance', 'user_action', 'system'].map(category => (
                    <label key={category} className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span className="text-sm capitalize">{category.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <Button>Save Configuration</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log Details Dialog */}
      {selectedLog && (
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Audit Log Entry Details</DialogTitle>
              <DialogDescription>
                Event ID: {selectedLog.eventId}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Timestamp</label>
                  <p className="text-sm">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Event Type</label>
                  <p className="text-sm">{selectedLog.eventType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <p className="text-sm capitalize">{selectedLog.eventCategory}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Severity</label>
                  <div className="mt-1">{getSeverityBadge(selectedLog.severity)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium">User</label>
                  <p className="text-sm">{selectedLog.userId || 'System'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Outcome</label>
                  <div className="mt-1">{getOutcomeBadge(selectedLog.outcome)}</div>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Action</label>
                <p className="text-sm">{selectedLog.action}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium">Description</label>
                <p className="text-sm">{selectedLog.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {selectedLog.ipAddress && (
                  <div>
                    <label className="text-sm font-medium">IP Address</label>
                    <p className="text-sm font-mono">{selectedLog.ipAddress}</p>
                  </div>
                )}
                {selectedLog.resource && (
                  <div>
                    <label className="text-sm font-medium">Resource</label>
                    <p className="text-sm">{selectedLog.resource}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="text-sm font-medium">Chain Hash</label>
                <p className="text-sm font-mono text-xs bg-gray-100 p-2 rounded">
                  {selectedLog.chainHash}
                </p>
              </div>
              
              {selectedLog.additionalData && (
                <div>
                  <label className="text-sm font-medium">Additional Data</label>
                  <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
                    {JSON.stringify(selectedLog.additionalData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  AlertTriangle, 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle,
  MessageSquare,
  ExternalLink,
  Phone,
  Mail,
  User,
  Calendar,
  Activity,
  Filter,
  Search
} from 'lucide-react';

interface Incident {
  id: string;
  incidentId: string;
  title: string;
  description: string;
  incidentType: string;
  severity: string;
  priority: string;
  status: 'open' | 'acknowledged' | 'investigating' | 'resolved' | 'closed';
  assignee?: string;
  onCallEngineer?: string;
  affectedServices: string[];
  userImpactCount: number;
  revenueImpact: number;
  detectedAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  rootCause?: string;
  preventionMeasures?: string;
  autoResolved: boolean;
}

interface IncidentManagementProps {
  teamId?: string;
}

export const IncidentManagement: React.FC<IncidentManagementProps> = ({ teamId }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIncidents();
  }, [teamId, activeTab]);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      
      // Mock incident data
      const mockIncidents: Incident[] = [
        {
          id: '1',
          incidentId: 'INC-2025-001',
          title: 'Database Connection Pool Exhaustion',
          description: 'Multiple services experiencing timeouts due to database connection pool exhaustion',
          incidentType: 'error',
          severity: 'critical',
          priority: 'urgent',
          status: 'investigating',
          assignee: 'john.doe@example.com',
          onCallEngineer: 'jane.smith@example.com',
          affectedServices: ['user-service', 'payment-service', 'analytics-service'],
          userImpactCount: 1247,
          revenueImpact: 2500.00,
          detectedAt: '2025-01-15T14:30:00Z',
          acknowledgedAt: '2025-01-15T14:35:00Z',
          rootCause: null,
          preventionMeasures: null,
          autoResolved: false
        },
        {
          id: '2',
          incidentId: 'INC-2025-002',
          title: 'Frontend Performance Degradation',
          description: 'Dashboard loading times increased by 300% affecting user experience',
          incidentType: 'performance',
          severity: 'high',
          priority: 'high',
          status: 'open',
          assignee: 'alex.johnson@example.com',
          affectedServices: ['dashboard-ui'],
          userImpactCount: 856,
          revenueImpact: 0,
          detectedAt: '2025-01-15T12:15:00Z',
          rootCause: null,
          preventionMeasures: null,
          autoResolved: false
        },
        {
          id: '3',
          incidentId: 'INC-2025-003',
          title: 'Authentication Service Outage',
          description: 'Users unable to log in due to authentication service failure',
          incidentType: 'availability',
          severity: 'critical',
          priority: 'urgent',
          status: 'resolved',
          assignee: 'mike.wilson@example.com',
          onCallEngineer: 'mike.wilson@example.com',
          affectedServices: ['auth-service'],
          userImpactCount: 2341,
          revenueImpact: 8900.00,
          detectedAt: '2025-01-15T08:45:00Z',
          acknowledgedAt: '2025-01-15T08:47:00Z',
          resolvedAt: '2025-01-15T09:23:00Z',
          rootCause: 'Expired SSL certificate causing certificate validation failures',
          preventionMeasures: 'Implement automated SSL certificate monitoring and renewal',
          autoResolved: false
        }
      ];
      
      setIncidents(mockIncidents);
    } catch (error) {
      console.error('Failed to load incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'acknowledged': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'investigating': return <AlertTriangle className="h-4 w-4 text-blue-500" />;
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'closed': return <CheckCircle className="h-4 w-4 text-gray-500" />;
      default: return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-black';
      case 'low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-600 text-white';
      case 'medium': return 'bg-yellow-600 text-black';
      case 'low': return 'bg-green-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : Date.now();
    const duration = end - start;
    
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.incidentId.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'active') {
      return matchesSearch && ['open', 'acknowledged', 'investigating'].includes(incident.status);
    }
    if (activeTab === 'resolved') {
      return matchesSearch && ['resolved', 'closed'].includes(incident.status);
    }
    return matchesSearch;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading incidents...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Incident Management
              </CardTitle>
              <CardDescription>
                Comprehensive incident tracking and response management
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button>
                Create Incident
              </Button>
              <Button variant="outline">
                Export Report
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search incidents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {filteredIncidents.length} incidents
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Incident Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <div className="text-sm text-muted-foreground">Active Incidents</div>
                <div className="text-xl font-bold text-red-600">2</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              <div>
                <div className="text-sm text-muted-foreground">Avg Resolution Time</div>
                <div className="text-xl font-bold">2.3h</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-sm text-muted-foreground">Users Affected (24h)</div>
                <div className="text-xl font-bold">4,444</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-sm text-muted-foreground">Resolution Rate</div>
                <div className="text-xl font-bold">94.2%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Incidents Table */}
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="active">Active ({incidents.filter(i => ['open', 'acknowledged', 'investigating'].includes(i.status)).length})</TabsTrigger>
              <TabsTrigger value="resolved">Resolved ({incidents.filter(i => ['resolved', 'closed'].includes(i.status)).length})</TabsTrigger>
              <TabsTrigger value="all">All Incidents</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Incident</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Impact</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIncidents.map((incident) => (
                <TableRow key={incident.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{incident.incidentId}</div>
                      <div className="text-sm text-muted-foreground max-w-md truncate">
                        {incident.title}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {incident.incidentType}
                        </Badge>
                        {incident.affectedServices.map((service, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <Badge className={getSeverityColor(incident.severity)}>
                        {incident.severity}
                      </Badge>
                      <Badge className={getPriorityColor(incident.priority)}>
                        {incident.priority}
                      </Badge>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(incident.status)}
                      <span className="capitalize">{incident.status}</span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      {incident.assignee && (
                        <div className="flex items-center gap-1 text-sm">
                          <User className="h-3 w-3" />
                          <span>{incident.assignee}</span>
                        </div>
                      )}
                      {incident.onCallEngineer && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{incident.onCallEngineer}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="h-3 w-3" />
                        <span>{incident.userImpactCount} users</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatCurrency(incident.revenueImpact)} impact
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">
                        {getDuration(incident.detectedAt, incident.resolvedAt)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDateTime(incident.detectedAt)}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="ghost">
                        <MessageSquare className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Mail className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Incident Details Modal would go here */}
      {selectedIncident && (
        <Card>
          <CardHeader>
            <CardTitle>Incident Details: {selectedIncident.incidentId}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-sm text-muted-foreground">{selectedIncident.description}</p>
                </div>
                
                {selectedIncident.rootCause && (
                  <div>
                    <h3 className="font-medium mb-2">Root Cause</h3>
                    <p className="text-sm text-muted-foreground">{selectedIncident.rootCause}</p>
                  </div>
                )}
                
                {selectedIncident.preventionMeasures && (
                  <div>
                    <h3 className="font-medium mb-2">Prevention Measures</h3>
                    <p className="text-sm text-muted-foreground">{selectedIncident.preventionMeasures}</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Timeline</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Detected:</span>
                      <span>{formatDateTime(selectedIncident.detectedAt)}</span>
                    </div>
                    {selectedIncident.acknowledgedAt && (
                      <div className="flex justify-between">
                        <span>Acknowledged:</span>
                        <span>{formatDateTime(selectedIncident.acknowledgedAt)}</span>
                      </div>
                    )}
                    {selectedIncident.resolvedAt && (
                      <div className="flex justify-between">
                        <span>Resolved:</span>
                        <span>{formatDateTime(selectedIncident.resolvedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Impact Summary</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Users Affected:</span>
                      <span>{selectedIncident.userImpactCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenue Impact:</span>
                      <span>{formatCurrency(selectedIncident.revenueImpact)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Services Affected:</span>
                      <span>{selectedIncident.affectedServices.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default IncidentManagement;
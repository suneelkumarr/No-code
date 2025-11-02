import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { 
  AlertTriangle, 
  Shield, 
  MapPin, 
  Clock, 
  User, 
  Search,
  Filter,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Activity,
  Globe,
  Lock,
  Unlock
} from 'lucide-react';

interface SecurityEvent {
  id: string;
  eventType: string;
  severityLevel: number;
  eventCategory: string;
  sourceIp?: string;
  targetIp?: string;
  userAgent?: string;
  country?: string;
  region?: string;
  city?: string;
  userId?: string;
  riskScore: number;
  investigationStatus: string;
  createdAt: string;
  resolvedAt?: string;
  requestDetails?: any;
  responseDetails?: any;
  threatIndicators: string[];
  mitigationActions: string[];
  regulatoryImpact: any[];
  assignedTo?: string;
  resolutionNotes?: string;
  user?: {
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
  };
  assignee?: {
    email: string;
    username: string;
  };
}

interface SecurityEventsMonitorProps {
  teamId: string;
  limit?: number;
  showHeader?: boolean;
  showInvestigation?: boolean;
}

export const SecurityEventsMonitor: React.FC<SecurityEventsMonitorProps> = ({ 
  teamId, 
  limit, 
  showHeader = true, 
  showInvestigation = false 
}) => {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    critical: 0,
    high: 0,
    open: 0,
    resolved: 0
  });

  useEffect(() => {
    loadSecurityEvents();
  }, [teamId, severityFilter, statusFilter, categoryFilter]);

  const loadSecurityEvents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        teamId,
        ...(severityFilter && { severity: severityFilter }),
        ...(statusFilter && { status: statusFilter }),
        ...(categoryFilter && { category: categoryFilter }),
        ...(limit && { limit: limit.toString() })
      });

      const response = await fetch(`/api/audit/security-events?${params}`);
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
        setStats(data.stats || {});
      }
    } catch (error) {
      console.error('Failed to load security events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignEvent = async (eventId: string, userId: string) => {
    try {
      const response = await fetch(`/api/audit/security-events/${eventId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo: userId })
      });

      if (response.ok) {
        await loadSecurityEvents();
      }
    } catch (error) {
      console.error('Failed to assign event:', error);
    }
  };

  const handleResolveEvent = async (eventId: string, resolutionNotes: string) => {
    try {
      const response = await fetch(`/api/audit/security-events/${eventId}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'resolved',
          resolutionNotes,
          resolvedAt: new Date().toISOString()
        })
      });

      if (response.ok) {
        await loadSecurityEvents();
      }
    } catch (error) {
      console.error('Failed to resolve event:', error);
    }
  };

  const getSeverityColor = (level: number) => {
    switch (level) {
      case 5: return 'bg-red-600 text-white';
      case 4: return 'bg-red-100 text-red-800';
      case 3: return 'bg-orange-100 text-orange-800';
      case 2: return 'bg-yellow-100 text-yellow-800';
      case 1: return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityLabel = (level: number) => {
    switch (level) {
      case 5: return 'Critical';
      case 4: return 'High';
      case 3: return 'Medium';
      case 2: return 'Low';
      case 1: return 'Minimal';
      default: return 'Unknown';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'investigating': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'false_positive': return <XCircle classNameName="h-4 w-4 text-gray-600" />;
      default: return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'investigating': return 'bg-yellow-100 text-yellow-800';
      case 'false_positive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const filteredEvents = events.filter(event => {
    if (searchQuery) {
      return event.eventType.toLowerCase().includes(searchQuery.toLowerCase()) ||
             event.eventCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
             (event.sourceIp && event.sourceIp.includes(searchQuery)) ||
             (event.user?.email && event.user.email.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return true;
  });

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card>
      {showHeader && (
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Events Monitor
              </CardTitle>
              <CardDescription>
                Real-time security event monitoring and threat detection
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={loadSecurityEvents} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      )}

      <CardContent className="space-y-4">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Events</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Severity</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.high}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.open}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search security events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Severities</SelectItem>
              <SelectItem value="5">Critical</SelectItem>
              <SelectItem value="4">High</SelectItem>
              <SelectItem value="3">Medium</SelectItem>
              <SelectItem value="2">Low</SelectItem>
              <SelectItem value="1">Minimal</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="false_positive">False Positive</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              <SelectItem value="authentication">Authentication</SelectItem>
              <SelectItem value="authorization">Authorization</SelectItem>
              <SelectItem value="data_access">Data Access</SelectItem>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="network">Network</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Events List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading security events...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No security events found
            </div>
          ) : (
            filteredEvents.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      {/* Event Header */}
                      <div className="flex items-center gap-3">
                        {getStatusIcon(event.investigationStatus)}
                        <div>
                          <h3 className="font-medium">{event.eventType}</h3>
                          <p className="text-sm text-gray-500">{event.eventCategory}</p>
                        </div>
                        
                        <div className="flex gap-2 ml-auto">
                          <Badge className={getSeverityColor(event.severityLevel)}>
                            {getSeverityLabel(event.severityLevel)}
                          </Badge>
                          <Badge className={getStatusColor(event.investigationStatus)}>
                            {event.investigationStatus.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>

                      {/* Event Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="space-y-1">
                          {event.user && (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-gray-400" />
                              <span>{event.user.firstName} {event.user.lastName}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{event.country || 'Unknown'}</span>
                          </div>
                          {event.sourceIp && (
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-gray-400" />
                              <span>{event.sourceIp}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>{formatDateTime(event.createdAt)}</span>
                          </div>
                          {event.assignedTo && event.assignee && (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-gray-400" />
                              <span>Assigned to {event.assignee.username}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Risk Score:</span>
                            <Badge variant={event.riskScore > 70 ? 'destructive' : 'secondary'}>
                              {event.riskScore}
                            </Badge>
                          </div>
                          {event.threatIndicators.length > 0 && (
                            <div>
                              <span className="text-xs text-gray-500">Threat Indicators:</span>
                              <div className="flex gap-1 mt-1">
                                {event.threatIndicators.slice(0, 2).map(indicator => (
                                  <Badge key={indicator} variant="outline" className="text-xs">
                                    {indicator}
                                  </Badge>
                                ))}
                                {event.threatIndicators.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{event.threatIndicators.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex justify-between items-center pt-2 border-t">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        
                        {event.investigationStatus === 'open' && (
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleAssignEvent(event.id, 'current_user_id')}
                            >
                              Assign to Me
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleResolveEvent(event.id, 'Manually resolved')}
                            >
                              Mark Resolved
                            </Button>
                          </div>
                        )}
                        
                        {event.investigationStatus === 'resolved' && event.resolvedAt && (
                          <span className="text-sm text-green-600">
                            Resolved on {formatDateTime(event.resolvedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>

      {/* Event Details Dialog */}
      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Event Details
              </DialogTitle>
              <DialogDescription>
                Complete information about this security event
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="technical">Technical</TabsTrigger>
                <TabsTrigger value="investigation">Investigation</TabsTrigger>
                <TabsTrigger value="mitigation">Mitigation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Event Type</label>
                    <p className="text-sm text-gray-600">{selectedEvent.eventType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <p className="text-sm text-gray-600">{selectedEvent.eventCategory}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Severity</label>
                    <Badge className={getSeverityColor(selectedEvent.severityLevel)}>
                      {getSeverityLabel(selectedEvent.severityLevel)}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Risk Score</label>
                    <Badge variant={selectedEvent.riskScore > 70 ? 'destructive' : 'secondary'}>
                      {selectedEvent.riskScore}/100
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Badge className={getStatusColor(selectedEvent.investigationStatus)}>
                      {selectedEvent.investigationStatus.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Created</label>
                    <p className="text-sm text-gray-600">{formatDateTime(selectedEvent.createdAt)}</p>
                  </div>
                </div>
                
                {selectedEvent.user && (
                  <div>
                    <label className="text-sm font-medium">Affected User</label>
                    <p className="text-sm text-gray-600">
                      {selectedEvent.user.firstName} {selectedEvent.user.lastName} ({selectedEvent.user.email})
                    </p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="technical" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Source IP</label>
                    <p className="text-sm text-gray-600">{selectedEvent.sourceIp || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Target IP</label>
                    <p className="text-sm text-gray-600">{selectedEvent.targetIp || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Country</label>
                    <p className="text-sm text-gray-600">{selectedEvent.country || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Region</label>
                    <p className="text-sm text-gray-600">{selectedEvent.region || 'N/A'}</p>
                  </div>
                </div>
                
                {selectedEvent.requestDetails && (
                  <div>
                    <label className="text-sm font-medium">Request Details</label>
                    <pre className="mt-2 p-4 bg-gray-50 rounded text-sm overflow-auto">
                      {JSON.stringify(selectedEvent.requestDetails, null, 2)}
                    </pre>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="investigation" className="space-y-4">
                {selectedEvent.threatIndicators.length > 0 && (
                  <div>
                    <label className="text-sm font-medium">Threat Indicators</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedEvent.threatIndicators.map(indicator => (
                        <Badge key={indicator} variant="outline" className="bg-red-50">
                          {indicator}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedEvent.regulatoryImpact.length > 0 && (
                  <div>
                    <label className="text-sm font-medium">Regulatory Impact</label>
                    <div className="mt-2 space-y-2">
                      {selectedEvent.regulatoryImpact.map((impact, index) => (
                        <div key={index} className="p-3 bg-yellow-50 rounded border">
                          <p className="text-sm">{impact.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {showInvestigation && selectedEvent.investigationStatus === 'open' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Investigation Notes</label>
                    <Textarea 
                      placeholder="Add investigation notes..."
                      className="min-h-[100px]"
                    />
                    <Button>Save Notes</Button>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="mitigation" className="space-y-4">
                {selectedEvent.mitigationActions.length > 0 ? (
                  <div>
                    <label className="text-sm font-medium">Mitigation Actions</label>
                    <div className="mt-2 space-y-2">
                      {selectedEvent.mitigationActions.map((action, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-blue-50 rounded border">
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">No mitigation actions defined</p>
                )}
                
                {selectedEvent.resolutionNotes && (
                  <div>
                    <label className="text-sm font-medium">Resolution Notes</label>
                    <div className="mt-2 p-4 bg-green-50 rounded border">
                      <p className="text-sm">{selectedEvent.resolutionNotes}</p>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};
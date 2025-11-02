import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Shield, 
  User, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  XCircle,
  Download,
  Eye,
  Search,
  Filter,
  Calendar,
  Mail,
  Phone
} from 'lucide-react';

interface DataSubjectRequest {
  id: string;
  requesterId: string;
  requestType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction' | 'objection' | 'consent_withdrawal';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected' | 'expired';
  requestDate: Date;
  dueDate: Date;
  completionDate?: Date;
  verificationStatus: 'pending' | 'verified' | 'failed';
  processingNotes: string[];
  dataController: string;
  legalBasis: string;
}

interface GDPRMetrics {
  totalRequests: number;
  pendingRequests: number;
  completedRequests: number;
  overdueRequests: number;
  averageResponseTime: number;
  complianceRate: number;
}

export const GDPRCompliance: React.FC = () => {
  const [requests, setRequests] = useState<DataSubjectRequest[]>([]);
  const [metrics, setMetrics] = useState<GDPRMetrics>({
    totalRequests: 0,
    pendingRequests: 0,
    completedRequests: 0,
    overdueRequests: 0,
    averageResponseTime: 0,
    complianceRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<DataSubjectRequest | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({
    requesterId: '',
    requestType: 'access' as DataSubjectRequest['requestType'],
    legalBasis: '',
    dataController: ''
  });

  useEffect(() => {
    fetchGDPRData();
  }, []);

  const fetchGDPRData = async () => {
    try {
      setLoading(true);
      
      // Fetch data subject requests
      const requestsResponse = await fetch('/api/gdpr/requests');
      const requestsData = await requestsResponse.json();
      setRequests(requestsData);

      // Fetch GDPR metrics
      const metricsResponse = await fetch('/api/gdpr/metrics');
      const metricsData = await metricsResponse.json();
      setMetrics(metricsData);

    } catch (error) {
      console.error('Error fetching GDPR data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRequest = async () => {
    try {
      const response = await fetch('/api/gdpr/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRequest)
      });

      if (response.ok) {
        await fetchGDPRData();
        setIsCreateDialogOpen(false);
        setNewRequest({
          requesterId: '',
          requestType: 'access',
          legalBasis: '',
          dataController: ''
        });
      }
    } catch (error) {
      console.error('Error creating request:', error);
    }
  };

  const processRequest = async (requestId: string, action: 'verify' | 'complete' | 'reject', notes?: string) => {
    try {
      const response = await fetch(`/api/gdpr/requests/${requestId}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, notes })
      });

      if (response.ok) {
        await fetchGDPRData();
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('Error processing request:', error);
    }
  };

  const exportRequests = () => {
    // Implement export functionality
    console.log('Exporting requests...');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="h-3 w-3 mr-1" />In Progress</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'expired':
        return <Badge className="bg-gray-100 text-gray-800"><AlertTriangle className="h-3 w-3 mr-1" />Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRequestTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      'access': 'Data Access',
      'rectification': 'Data Rectification',
      'erasure': 'Right to Erasure',
      'portability': 'Data Portability',
      'restriction': 'Processing Restriction',
      'objection': 'Objection',
      'consent_withdrawal': 'Consent Withdrawal'
    };
    return types[type] || type;
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.requesterId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const matchesType = filterType === 'all' || request.requestType === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const isOverdue = (request: DataSubjectRequest) => {
    return request.status !== 'completed' && new Date() > new Date(request.dueDate);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">GDPR Compliance</h2>
          <p className="text-gray-600 mt-1">Manage data subject rights and privacy requests</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={exportRequests} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <User className="h-4 w-4 mr-2" />
                New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Data Subject Request</DialogTitle>
                <DialogDescription>
                  Create a new GDPR data subject request for processing.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="requesterId">Requester ID</Label>
                  <Input
                    id="requesterId"
                    value={newRequest.requesterId}
                    onChange={(e) => setNewRequest({ ...newRequest, requesterId: e.target.value })}
                    placeholder="Enter requester identifier"
                  />
                </div>
                <div>
                  <Label htmlFor="requestType">Request Type</Label>
                  <Select value={newRequest.requestType} onValueChange={(value: any) => setNewRequest({ ...newRequest, requestType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="access">Data Access</SelectItem>
                      <SelectItem value="rectification">Data Rectification</SelectItem>
                      <SelectItem value="erasure">Right to Erasure</SelectItem>
                      <SelectItem value="portability">Data Portability</SelectItem>
                      <SelectItem value="restriction">Processing Restriction</SelectItem>
                      <SelectItem value="objection">Objection</SelectItem>
                      <SelectItem value="consent_withdrawal">Consent Withdrawal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="legalBasis">Legal Basis</Label>
                  <Input
                    id="legalBasis"
                    value={newRequest.legalBasis}
                    onChange={(e) => setNewRequest({ ...newRequest, legalBasis: e.target.value })}
                    placeholder="Enter legal basis"
                  />
                </div>
                <div>
                  <Label htmlFor="dataController">Data Controller</Label>
                  <Input
                    id="dataController"
                    value={newRequest.dataController}
                    onChange={(e) => setNewRequest({ ...newRequest, dataController: e.target.value })}
                    placeholder="Enter data controller"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={createRequest}>
                  Create Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRequests}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{metrics.pendingRequests}</div>
            <p className="text-xs text-muted-foreground">Require action</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metrics.completedRequests}</div>
            <p className="text-xs text-muted-foreground">Successfully processed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
            <Shield className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{metrics.complianceRate}%</div>
            <p className="text-xs text-muted-foreground">On-time responses</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="requests" className="space-y-4">
        <TabsList>
          <TabsTrigger value="requests">Requests</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          {/* Filters and Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search requests..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="access">Access</SelectItem>
                    <SelectItem value="rectification">Rectification</SelectItem>
                    <SelectItem value="erasure">Erasure</SelectItem>
                    <SelectItem value="portability">Portability</SelectItem>
                    <SelectItem value="restriction">Restriction</SelectItem>
                    <SelectItem value="objection">Objection</SelectItem>
                    <SelectItem value="consent_withdrawal">Consent Withdrawal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Requests Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Requester</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id} className={isOverdue(request) ? 'bg-red-50' : ''}>
                      <TableCell className="font-medium">{request.id.substring(0, 8)}...</TableCell>
                      <TableCell>{request.requesterId}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {getRequestTypeLabel(request.requestType)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(request.status)}
                        {isOverdue(request) && (
                          <Badge variant="destructive" className="ml-2">Overdue</Badge>
                        )}
                      </TableCell>
                      <TableCell>{request.requestDate.toLocaleDateString()}</TableCell>
                      <TableCell>{request.dueDate.toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={
                          request.verificationStatus === 'verified' ? 'default' :
                          request.verificationStatus === 'failed' ? 'destructive' :
                          'secondary'
                        }>
                          {request.verificationStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          {request.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => processRequest(request.id, 'verify')}
                            >
                              Process
                            </Button>
                          )}
                        </div>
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
                <CardTitle>Request Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Analytics charts would go here */}
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Request analytics chart
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Response Times</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Response time analytics
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="policies">
          <Card>
            <CardHeader>
              <CardTitle>Privacy Policies and Procedures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Data Processing Policy</h4>
                  <p className="text-sm text-gray-600 mb-2">Last updated: January 15, 2024</p>
                  <Button size="sm" variant="outline">View Policy</Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Data Subject Rights Procedure</h4>
                  <p className="text-sm text-gray-600 mb-2">Last updated: January 15, 2024</p>
                  <Button size="sm" variant="outline">View Procedure</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Request Details Dialog */}
      {selectedRequest && (
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Request Details</DialogTitle>
              <DialogDescription>
                Request ID: {selectedRequest.id}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Requester ID</Label>
                  <p className="text-sm">{selectedRequest.requesterId}</p>
                </div>
                <div>
                  <Label>Request Type</Label>
                  <p className="text-sm">{getRequestTypeLabel(selectedRequest.requestType)}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                </div>
                <div>
                  <Label>Verification Status</Label>
                  <Badge variant={
                    selectedRequest.verificationStatus === 'verified' ? 'default' :
                    selectedRequest.verificationStatus === 'failed' ? 'destructive' :
                    'secondary'
                  }>
                    {selectedRequest.verificationStatus}
                  </Badge>
                </div>
                <div>
                  <Label>Request Date</Label>
                  <p className="text-sm">{selectedRequest.requestDate.toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Due Date</Label>
                  <p className="text-sm">{selectedRequest.dueDate.toLocaleDateString()}</p>
                </div>
              </div>
              
              <div>
                <Label>Legal Basis</Label>
                <p className="text-sm">{selectedRequest.legalBasis}</p>
              </div>
              
              <div>
                <Label>Data Controller</Label>
                <p className="text-sm">{selectedRequest.dataController}</p>
              </div>
              
              <div>
                <Label>Processing Notes</Label>
                <div className="space-y-1">
                  {selectedRequest.processingNotes.length > 0 ? (
                    selectedRequest.processingNotes.map((note, index) => (
                      <p key={index} className="text-sm text-gray-600">• {note}</p>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No notes yet</p>
                  )}
                </div>
              </div>
              
              {selectedRequest.completionDate && (
                <div>
                  <Label>Completion Date</Label>
                  <p className="text-sm">{selectedRequest.completionDate.toLocaleDateString()}</p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                Close
              </Button>
              {selectedRequest.status === 'pending' && (
                <>
                  <Button variant="outline" onClick={() => processRequest(selectedRequest.id, 'reject')}>
                    Reject
                  </Button>
                  <Button onClick={() => processRequest(selectedRequest.id, 'verify')}>
                    Verify & Process
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
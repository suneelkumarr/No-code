import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  DollarSign,
  FileText,
  Calendar,
  User,
  MessageSquare
} from 'lucide-react';

interface RefundRequest {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason: 'duplicate' | 'fraudulent' | 'requested_by_customer' | 'subscription_canceled';
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  description: string;
  requestedAt: string;
  processedAt?: string;
  refundAmount?: number;
  customerName: string;
  customerEmail: string;
}

interface RefundStats {
  totalRefunds: number;
  totalAmount: number;
  pendingRefunds: number;
  avgProcessingTime: number; // in hours
}

const RefundManager: React.FC = () => {
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
  const [stats, setStats] = useState<RefundStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('');
  const [refundAmount, setRefundAmount] = useState<string>('');
  const [refundReason, setRefundReason] = useState<string>('');
  const [refundDescription, setRefundDescription] = useState<string>('');
  const [processingRefund, setProcessingRefund] = useState(false);

  useEffect(() => {
    fetchRefundData();
  }, []);

  const fetchRefundData = async () => {
    try {
      setLoading(true);
      
      // Mock API data
      const mockRefunds: RefundRequest[] = [
        {
          id: 're_1234567890',
          paymentId: 'pi_1234567890',
          amount: 99.00,
          currency: 'USD',
          reason: 'requested_by_customer',
          status: 'succeeded',
          description: 'Customer requested refund due to service not meeting expectations',
          requestedAt: '2025-10-15T10:30:00Z',
          processedAt: '2025-10-15T14:22:00Z',
          refundAmount: 99.00,
          customerName: 'John Doe',
          customerEmail: 'john@example.com'
        },
        {
          id: 're_0987654321',
          paymentId: 'pi_0987654321',
          amount: 25.00,
          currency: 'USD',
          reason: 'duplicate',
          status: 'pending',
          description: 'Duplicate charge detected',
          requestedAt: '2025-11-01T09:15:00Z',
          customerName: 'Jane Smith',
          customerEmail: 'jane@example.com'
        },
        {
          id: 're_1122334455',
          paymentId: 'pi_1122334455',
          amount: 199.00,
          currency: 'USD',
          reason: 'fraudulent',
          status: 'processing',
          description: 'Flagged as potentially fraudulent transaction',
          requestedAt: '2025-10-31T16:45:00Z',
          customerName: 'Bob Johnson',
          customerEmail: 'bob@example.com'
        }
      ];

      const mockStats: RefundStats = {
        totalRefunds: 156,
        totalAmount: 12450.00,
        pendingRefunds: 8,
        avgProcessingTime: 2.3
      };

      setRefundRequests(mockRefunds);
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to fetch refund data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'succeeded':
        return <Badge variant="secondary" className="text-green-700 bg-green-100"><CheckCircle className="mr-1 h-3 w-3" />Completed</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-700 bg-yellow-100"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case 'processing':
        return <Badge variant="outline" className="text-blue-700 bg-blue-100"><Clock className="mr-1 h-3 w-3" />Processing</Badge>;
      case 'failed':
        return <Badge variant="destructive"><AlertTriangle className="mr-1 h-3 w-3" />Failed</Badge>;
      case 'canceled':
        return <Badge variant="outline">Canceled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getReasonBadge = (reason: string) => {
    switch (reason) {
      case 'duplicate':
        return <Badge variant="outline">Duplicate Charge</Badge>;
      case 'fraudulent':
        return <Badge variant="destructive">Fraudulent</Badge>;
      case 'requested_by_customer':
        return <Badge variant="secondary">Customer Request</Badge>;
      case 'subscription_canceled':
        return <Badge variant="outline">Subscription Canceled</Badge>;
      default:
        return <Badge variant="outline">{reason}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleProcessRefund = async () => {
    if (!selectedPayment || !refundAmount || !refundReason) {
      return;
    }

    setProcessingRefund(true);

    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newRefund: RefundRequest = {
        id: `re_${Date.now()}`,
        paymentId: selectedPayment,
        amount: parseFloat(refundAmount),
        currency: 'USD',
        reason: refundReason as any,
        status: 'pending',
        description: refundDescription,
        requestedAt: new Date().toISOString(),
        customerName: 'Demo Customer',
        customerEmail: 'customer@example.com'
      };

      setRefundRequests(prev => [newRefund, ...prev]);
      setIsRefundDialogOpen(false);
      
      // Reset form
      setSelectedPayment('');
      setRefundAmount('');
      setRefundReason('');
      setRefundDescription('');
    } catch (error) {
      console.error('Failed to process refund:', error);
    } finally {
      setProcessingRefund(false);
    }
  };

  const handleUpdateRefundStatus = async (refundId: string, newStatus: string) => {
    try {
      setRefundRequests(prev => prev.map(refund => 
        refund.id === refundId 
          ? { 
              ...refund, 
              status: newStatus as any,
              processedAt: newStatus === 'succeeded' || newStatus === 'failed' 
                ? new Date().toISOString() 
                : refund.processedAt
            }
          : refund
      ));
    } catch (error) {
      console.error('Failed to update refund status:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Refund Management</h2>
          <p className="text-muted-foreground">Manage refunds and dispute resolutions</p>
        </div>
        <Dialog open={isRefundDialogOpen} onOpenChange={setIsRefundDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <RotateCcw className="mr-2 h-4 w-4" />
              Process Refund
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Process Refund</DialogTitle>
              <DialogDescription>
                Create a new refund request for a payment
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="paymentId">Payment ID</Label>
                <Input
                  id="paymentId"
                  placeholder="pi_1234567890"
                  value={selectedPayment}
                  onChange={(e) => setSelectedPayment(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="refundAmount">Refund Amount</Label>
                <Input
                  id="refundAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="refundReason">Reason</Label>
                <Select value={refundReason} onValueChange={setRefundReason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select refund reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="duplicate">Duplicate Charge</SelectItem>
                    <SelectItem value="fraudulent">Fraudulent</SelectItem>
                    <SelectItem value="requested_by_customer">Customer Request</SelectItem>
                    <SelectItem value="subscription_canceled">Subscription Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="refundDescription">Description (Optional)</Label>
                <Textarea
                  id="refundDescription"
                  placeholder="Additional details about the refund..."
                  value={refundDescription}
                  onChange={(e) => setRefundDescription(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsRefundDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleProcessRefund}
                  disabled={processingRefund || !selectedPayment || !refundAmount || !refundReason}
                >
                  {processingRefund ? 'Processing...' : 'Process Refund'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Refunds</CardTitle>
              <RotateCcw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRefunds}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalAmount.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingRefunds}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Processing Time</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgProcessingTime}h</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Refund Requests */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="requests">Refund Requests ({refundRequests.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          {refundRequests.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <RotateCcw className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No refund requests</h3>
                <p className="text-muted-foreground text-center">
                  No refund requests found
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {refundRequests.map((refund) => (
                <Card key={refund.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <RotateCcw className="h-5 w-5 text-red-600" />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium">Refund {refund.id}</h4>
                            {getStatusBadge(refund.status)}
                            {getReasonBadge(refund.reason)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-1">
                                <DollarSign className="h-3 w-3" />
                                <span>Amount: ${refund.amount.toFixed(2)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <FileText className="h-3 w-3" />
                                <span>Payment: {refund.paymentId}</span>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-3 w-3" />
                                <span>Requested: {formatDate(refund.requestedAt)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <User className="h-3 w-3" />
                                <span>{refund.customerName} ({refund.customerEmail})</span>
                              </div>
                            </div>
                          </div>
                          
                          {refund.description && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                              <div className="flex items-start space-x-1">
                                <MessageSquare className="h-3 w-3 mt-0.5 text-gray-500" />
                                <span className="text-gray-700">{refund.description}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-semibold">
                          ${refund.refundAmount?.toFixed(2) || refund.amount.toFixed(2)}
                        </div>
                        {refund.status === 'pending' && (
                          <div className="flex space-x-2 mt-2">
                            <Button
                              size="sm"
                              onClick={() => handleUpdateRefundStatus(refund.id, 'succeeded')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateRefundStatus(refund.id, 'failed')}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Refund Analytics</CardTitle>
              <CardDescription>
                Insights and trends for refund requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-4">Refund Reasons</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Customer Request</span>
                      <span className="text-sm font-medium">45%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Duplicate Charge</span>
                      <span className="text-sm font-medium">30%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Fraudulent</span>
                      <span className="text-sm font-medium">20%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Subscription Canceled</span>
                      <span className="text-sm font-medium">5%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-4">Processing Times</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Same Day</span>
                      <span className="text-sm font-medium">60%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">1-2 Days</span>
                      <span className="text-sm font-medium">25%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">3-5 Days</span>
                      <span className="text-sm font-medium">10%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">5+ Days</span>
                      <span className="text-sm font-medium">5%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RefundManager;
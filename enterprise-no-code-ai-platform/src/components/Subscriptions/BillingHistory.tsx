import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Download, 
  ExternalLink, 
  CreditCard,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

interface BillingCycle {
  id: string;
  period_start: string;
  period_end: string;
  amount_charged: number;
  currency: string;
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'canceled' | 'refunded';
  invoice_url?: string;
  invoice_id?: string;
  paid_at?: string;
  failed_at?: string;
  retry_count: number;
  proration_amount: number;
}

interface BillingHistoryProps {
  subscriptionId?: string;
}

const statusConfig = {
  pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Pending' },
  processing: { icon: RefreshCw, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Processing' },
  paid: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Paid' },
  failed: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Failed' },
  canceled: { icon: AlertCircle, color: 'text-gray-600', bg: 'bg-gray-50', label: 'Canceled' },
  refunded: { icon: RefreshCw, color: 'text-purple-600', bg: 'bg-purple-50', label: 'Refunded' }
};

export function BillingHistory({ subscriptionId }: BillingHistoryProps) {
  const [billingCycles, setBillingCycles] = useState<BillingCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'last_3_months' | 'last_6_months' | 'this_year'>('all');

  useEffect(() => {
    if (subscriptionId) {
      loadBillingHistory();
    }
  }, [subscriptionId, selectedPeriod]);

  const loadBillingHistory = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        subscription_id: subscriptionId || '',
        period: selectedPeriod
      });
      
      const response = await fetch(`/api/subscriptions/billing-history?${params}`);
      const data = await response.json();
      setBillingCycles(data);
    } catch (error) {
      console.error('Failed to load billing history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceUrl: string, invoiceId: string) => {
    try {
      const response = await fetch(`/api/subscriptions/invoices/${invoiceId}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  const handleRetryPayment = async (billingCycleId: string) => {
    try {
      const response = await fetch(`/api/subscriptions/billing-cycles/${billingCycleId}/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        await loadBillingHistory();
      }
    } catch (error) {
      console.error('Failed to retry payment:', error);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPeriodStats = () => {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    
    const filteredCycles = billingCycles.filter(cycle => {
      const cycleDate = new Date(cycle.period_start);
      
      switch (selectedPeriod) {
        case 'last_3_months':
          return cycleDate >= new Date(now.getFullYear(), now.getMonth() - 3, 1);
        case 'last_6_months':
          return cycleDate >= new Date(now.getFullYear(), now.getMonth() - 6, 1);
        case 'this_year':
          return cycleDate >= startOfYear;
        default:
          return true;
      }
    });

    const totalSpent = filteredCycles
      .filter(cycle => cycle.status === 'paid')
      .reduce((sum, cycle) => sum + cycle.amount_charged, 0);

    const failedPayments = filteredCycles.filter(cycle => cycle.status === 'failed').length;
    const successfulPayments = filteredCycles.filter(cycle => cycle.status === 'paid').length;
    
    const successRate = filteredCycles.length > 0 
      ? (successfulPayments / filteredCycles.length) * 100 
      : 0;

    return {
      totalSpent,
      totalCycles: filteredCycles.length,
      failedPayments,
      successRate
    };
  };

  const stats = getPeriodStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.totalSpent, 'USD')}
            </div>
            <p className="text-xs text-muted-foreground">This {selectedPeriod.replace('_', ' ')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Billing Cycles</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCycles}</div>
            <p className="text-xs text-muted-foreground">In selected period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Payment success rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Payments</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failedPayments}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Billing History Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Billing History</CardTitle>
              <CardDescription>View and manage your billing cycles</CardDescription>
            </div>
            
            <div className="flex items-center space-x-2">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as any)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="all">All Time</option>
                <option value="last_3_months">Last 3 Months</option>
                <option value="last_6_months">Last 6 Months</option>
                <option value="this_year">This Year</option>
              </select>
              
              <Button variant="outline" onClick={loadBillingHistory}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {billingCycles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No billing history found</p>
              <p className="text-sm">Billing cycles will appear here once you have an active subscription</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mobile Card View */}
              <div className="md:hidden space-y-4">
                {billingCycles.map((cycle) => {
                  const config = statusConfig[cycle.status];
                  const StatusIcon = config.icon;
                  
                  return (
                    <div key={cycle.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <StatusIcon className={`h-4 w-4 ${config.color}`} />
                          <span className="font-medium">
                            {formatDate(cycle.period_start)} - {formatDate(cycle.period_end)}
                          </span>
                        </div>
                        <Badge className={`${config.bg} ${config.color} border-0`}>
                          {config.label}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Amount:</span>
                          <span className="font-medium">
                            {formatCurrency(cycle.amount_charged, cycle.currency)}
                          </span>
                        </div>
                        
                        {cycle.proration_amount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span>Proration:</span>
                            <span className="font-medium text-blue-600">
                              {formatCurrency(cycle.proration_amount, cycle.currency)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                          {cycle.invoice_id ? `Invoice: ${cycle.invoice_id}` : 'No invoice'}
                        </span>
                        
                        <div className="flex items-center space-x-2">
                          {cycle.invoice_url && cycle.status === 'paid' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadInvoice(cycle.invoice_url!, cycle.invoice_id!)}
                            >
                              <Download className="h-3 w-3 mr-1" />
                              Download
                            </Button>
                          )}
                          
                          {cycle.status === 'failed' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRetryPayment(cycle.id)}
                            >
                              <RefreshCw className="h-3 w-3 mr-1" />
                              Retry
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Billing Period</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billingCycles.map((cycle) => {
                      const config = statusConfig[cycle.status];
                      const StatusIcon = config.icon;
                      
                      return (
                        <TableRow key={cycle.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {formatDate(cycle.period_start)} - {formatDate(cycle.period_end)}
                              </div>
                              {cycle.paid_at && (
                                <div className="text-sm text-muted-foreground">
                                  Paid on {formatDate(cycle.paid_at)}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {formatCurrency(cycle.amount_charged, cycle.currency)}
                              </div>
                              {cycle.proration_amount > 0 && (
                                <div className="text-sm text-blue-600">
                                  +{formatCurrency(cycle.proration_amount, cycle.currency)} proration
                                </div>
                              )}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <StatusIcon className={`h-4 w-4 ${config.color}`} />
                              <Badge className={`${config.bg} ${config.color} border-0`}>
                                {config.label}
                              </Badge>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div>
                              {cycle.invoice_id ? (
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm">#{cycle.invoice_id}</span>
                                  {cycle.invoice_url && (
                                    <Button variant="ghost" size="sm">
                                      <ExternalLink className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground">No invoice</span>
                              )}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {cycle.invoice_url && cycle.status === 'paid' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownloadInvoice(cycle.invoice_url!, cycle.invoice_id!)}
                                >
                                  <Download className="h-3 w-3 mr-1" />
                                  Download
                                </Button>
                              )}
                              
                              {cycle.status === 'failed' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRetryPayment(cycle.id)}
                                >
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  Retry
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>Manage your saved payment methods</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Example payment method */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <CreditCard className="h-6 w-6 text-muted-foreground" />
                <div>
                  <p className="font-medium">•••• •••• •••• 4242</p>
                  <p className="text-sm text-muted-foreground">Expires 12/25 • Primary</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="text-red-600">
                  Remove
                </Button>
              </div>
            </div>
            
            <Button variant="outline" className="w-full">
              <CreditCard className="h-4 w-4 mr-2" />
              Add Payment Method
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
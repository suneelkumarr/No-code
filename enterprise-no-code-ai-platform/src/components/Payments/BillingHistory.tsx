import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Receipt, 
  Download, 
  Search, 
  Filter, 
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  FileText,
  CreditCard
} from 'lucide-react';

interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'uncollectible' | 'void' | 'draft';
  dueDate: string;
  createdAt: string;
  paidAt?: string;
  description: string;
  items: Array<{
    description: string;
    amount: number;
    quantity: number;
  }>;
  pdfUrl?: string;
  subscriptionId?: string;
}

interface Payment {
  id: string;
  invoiceId?: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed' | 'canceled';
  method: string;
  createdAt: string;
  description: string;
  failureReason?: string;
}

interface BillingFilters {
  dateRange: 'all' | '30d' | '90d' | '1y';
  status: 'all' | 'paid' | 'unpaid' | 'failed';
  type: 'all' | 'subscription' | 'one_time';
  search: string;
}

const BillingHistory: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('invoices');
  const [filters, setFilters] = useState<BillingFilters>({
    dateRange: 'all',
    status: 'all',
    type: 'all',
    search: ''
  });
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    fetchBillingHistory();
  }, []);

  const fetchBillingHistory = async () => {
    try {
      setLoading(true);
      
      // Mock API data
      const mockInvoices: Invoice[] = [
        {
          id: 'in_1234567890',
          number: 'INV-2025-001',
          amount: 99.00,
          currency: 'USD',
          status: 'paid',
          dueDate: '2025-11-01',
          createdAt: '2025-10-01',
          paidAt: '2025-10-01',
          description: 'Professional Plan - Monthly',
          items: [
            { description: 'Professional Plan', amount: 99.00, quantity: 1 }
          ],
          pdfUrl: '/invoices/inv-1234567890.pdf',
          subscriptionId: 'sub_1234567890'
        },
        {
          id: 'in_0987654321',
          number: 'INV-2025-002',
          amount: 25.00,
          currency: 'USD',
          status: 'paid',
          dueDate: '2025-11-15',
          createdAt: '2025-10-15',
          paidAt: '2025-10-15',
          description: 'Additional API Credits',
          items: [
            { description: 'API Credits (50,000 calls)', amount: 25.00, quantity: 1 }
          ],
          pdfUrl: '/invoices/inv-0987654321.pdf'
        },
        {
          id: 'in_1122334455',
          number: 'INV-2025-003',
          amount: 99.00,
          currency: 'USD',
          status: 'open',
          dueDate: '2025-12-01',
          createdAt: '2025-11-01',
          description: 'Professional Plan - Monthly',
          items: [
            { description: 'Professional Plan', amount: 99.00, quantity: 1 }
          ],
          pdfUrl: '/invoices/inv-1122334455.pdf',
          subscriptionId: 'sub_1234567890'
        },
        {
          id: 'in_5566778899',
          number: 'INV-2024-156',
          amount: 199.00,
          currency: 'USD',
          status: 'uncollectible',
          dueDate: '2024-09-01',
          createdAt: '2024-08-01',
          description: 'Enterprise Plan - Annual',
          items: [
            { description: 'Enterprise Plan (Annual)', amount: 199.00, quantity: 1 }
          ],
          pdfUrl: '/invoices/inv-5566778899.pdf',
          subscriptionId: 'sub_9988776655'
        }
      ];

      const mockPayments: Payment[] = [
        {
          id: 'pi_1234567890',
          invoiceId: 'in_1234567890',
          amount: 99.00,
          currency: 'USD',
          status: 'succeeded',
          method: 'Visa •••• 4242',
          createdAt: '2025-10-01T10:30:00Z',
          description: 'Professional Plan - Monthly'
        },
        {
          id: 'pi_0987654321',
          invoiceId: 'in_0987654321',
          amount: 25.00,
          currency: 'USD',
          status: 'succeeded',
          method: 'Apple Pay',
          createdAt: '2025-10-15T14:22:00Z',
          description: 'Additional API Credits'
        },
        {
          id: 'pi_1122334455',
          amount: 99.00,
          currency: 'USD',
          status: 'failed',
          method: 'Visa •••• 1234',
          createdAt: '2025-11-01T09:15:00Z',
          description: 'Professional Plan - Monthly',
          failureReason: 'Card declined'
        }
      ];

      setInvoices(mockInvoices);
      setPayments(mockPayments);
    } catch (error) {
      console.error('Failed to fetch billing history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
      case 'succeeded':
        return <Badge variant="secondary" className="text-green-700 bg-green-100"><CheckCircle className="mr-1 h-3 w-3" />Paid</Badge>;
      case 'open':
      case 'pending':
        return <Badge variant="outline" className="text-yellow-700 bg-yellow-100"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case 'failed':
      case 'uncollectible':
        return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Failed</Badge>;
      case 'canceled':
        return <Badge variant="outline">Canceled</Badge>;
      case 'void':
        return <Badge variant="outline">Void</Badge>;
      case 'draft':
        return <Badge variant="outline">Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentIcon = (method: string) => {
    if (method.includes('Apple Pay') || method.includes('Google Pay')) {
      return <CreditCard className="h-4 w-4" />;
    }
    if (method.includes('Visa') || method.includes('Mastercard')) {
      return <CreditCard className="h-4 w-4" />;
    }
    return <CreditCard className="h-4 w-4" />;
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    // Mock download - in real implementation, download PDF
    console.log('Downloading invoice:', invoice.number);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceModal(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredInvoices = invoices.filter(invoice => {
    if (filters.search && !invoice.number.toLowerCase().includes(filters.search.toLowerCase()) &&
        !invoice.description.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.status !== 'all' && invoice.status !== filters.status) {
      return false;
    }
    return true;
  });

  const filteredPayments = payments.filter(payment => {
    if (filters.search && !payment.description.toLowerCase().includes(filters.search.toLowerCase()) &&
        !payment.method.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.status !== 'all') {
      if (filters.status === 'unpaid' && payment.status !== 'pending') return false;
      if (filters.status === 'failed' && payment.status !== 'failed') return false;
      if (filters.status === 'paid' && payment.status !== 'succeeded') return false;
    }
    return true;
  });

  const totalRevenue = filteredInvoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const pendingAmount = filteredInvoices
    .filter(inv => inv.status === 'open')
    .reduce((sum, inv) => sum + inv.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Billing History</h2>
        <p className="text-muted-foreground">View and manage your invoices and payment history</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${pendingAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
            <p className="text-xs text-muted-foreground">All invoices</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search invoices and payments..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-8"
              />
            </div>
            
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as any }))}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value as any }))}>
              <SelectTrigger>
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="invoices">Invoices ({filteredInvoices.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({filteredPayments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-4">
          {filteredInvoices.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Receipt className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No invoices found</h3>
                <p className="text-muted-foreground text-center">
                  No invoices match your current filters
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredInvoices.map((invoice) => (
                <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Receipt className="h-5 w-5 text-primary" />
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium">{invoice.number}</h4>
                            {getStatusBadge(invoice.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">{invoice.description}</p>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                            <span>Created: {formatDate(invoice.createdAt)}</span>
                            {invoice.paidAt && <span>Paid: {formatDate(invoice.paidAt)}</span>}
                            {invoice.status === 'open' && (
                              <span>Due: {formatDate(invoice.dueDate)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-semibold">${invoice.amount.toFixed(2)}</div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewInvoice(invoice)}
                          >
                            <FileText className="mr-1 h-3 w-3" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadInvoice(invoice)}
                          >
                            <Download className="mr-1 h-3 w-3" />
                            PDF
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          {filteredPayments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No payments found</h3>
                <p className="text-muted-foreground text-center">
                  No payments match your current filters
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredPayments.map((payment) => (
                <Card key={payment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          {getPaymentIcon(payment.method)}
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium">{payment.description}</h4>
                            {getStatusBadge(payment.status)}
                          </div>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                            <span>{payment.method}</span>
                            <span>•</span>
                            <span>{formatDateTime(payment.createdAt)}</span>
                          </div>
                          {payment.failureReason && (
                            <div className="flex items-center space-x-1 mt-1 text-xs text-red-600">
                              <AlertCircle className="h-3 w-3" />
                              <span>{payment.failureReason}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-semibold">${payment.amount.toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {payment.currency}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Invoice Detail Modal */}
      {showInvoiceModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold">{selectedInvoice.number}</h3>
                  <p className="text-muted-foreground">{selectedInvoice.description}</p>
                </div>
                {getStatusBadge(selectedInvoice.status)}
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Amount</p>
                    <p className="text-lg font-bold">${selectedInvoice.amount.toFixed(2)} {selectedInvoice.currency}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Due Date</p>
                    <p className="text-sm text-muted-foreground">{formatDate(selectedInvoice.dueDate)}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Invoice Items</h4>
                  <div className="space-y-2">
                    {selectedInvoice.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b">
                        <div>
                          <p className="text-sm font-medium">{item.description}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium">${item.amount.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline" onClick={() => setShowInvoiceModal(false)}>
                    Close
                  </Button>
                  <Button onClick={() => handleDownloadInvoice(selectedInvoice)}>
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingHistory;
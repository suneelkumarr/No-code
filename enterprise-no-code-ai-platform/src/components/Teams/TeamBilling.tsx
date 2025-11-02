import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { 
  CreditCard, 
  DollarSign, 
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Receipt,
  Settings,
  Crown,
  Zap
} from 'lucide-react';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface BillingInfo {
  plan: string;
  status: 'active' | 'past_due' | 'canceled' | 'unpaid';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  nextBillingDate: Date;
  amount: number;
  currency: string;
  usage: {
    projects: { used: number; limit: number | string };
    members: { used: number; limit: number | string };
    storage: { used: number; limit: number };
    apiRequests: { used: number; limit: number };
  };
  paymentMethod: {
    type: string;
    last4: string;
    expiryMonth: number;
    expiryYear: number;
    brand: string;
  };
}

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  dueDate: Date;
  paidDate?: Date;
  period: string;
  url?: string;
}

interface UsageData {
  date: string;
  amount: number;
  type: 'api_requests' | 'storage' | 'compute';
}

interface TeamBillingProps {
  team: Team;
}

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: [
      'Up to 3 team members',
      'Up to 3 projects',
      'Basic AI models',
      'Community support',
      '1GB storage',
      '1,000 API requests/month'
    ],
    limits: {
      members: 3,
      projects: 3,
      storage: 1,
      apiRequests: 1000
    }
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 29,
    features: [
      'Up to 25 team members',
      'Unlimited projects',
      'Advanced AI models',
      'Priority support',
      '25GB storage',
      '50,000 API requests/month',
      'Analytics & reporting',
      'Custom integrations'
    ],
    limits: {
      members: 25,
      projects: 'unlimited',
      storage: 25,
      apiRequests: 50000
    },
    popular: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    features: [
      'Unlimited team members',
      'Unlimited projects',
      'Premium AI models',
      '24/7 dedicated support',
      '500GB storage',
      '500,000 API requests/month',
      'Advanced analytics',
      'SSO & compliance',
      'Custom deployments'
    ],
    limits: {
      members: 'unlimited',
      projects: 'unlimited',
      storage: 500,
      apiRequests: 500000
    }
  }
];

const TeamBilling: React.FC<TeamBillingProps> = ({ team }) => {
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    loadBillingInfo();
    loadInvoices();
    loadUsageData();
  }, [team.id]);

  const loadBillingInfo = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockBillingInfo: BillingInfo = {
        plan: 'professional',
        status: 'active',
        currentPeriodStart: new Date('2024-01-01'),
        currentPeriodEnd: new Date('2024-01-31'),
        nextBillingDate: new Date('2024-02-01'),
        amount: 29,
        currency: 'USD',
        usage: {
          projects: { used: 8, limit: 'unlimited' },
          members: { used: 8, limit: 25 },
          storage: { used: 12.5, limit: 25 },
          apiRequests: { used: 32450, limit: 50000 }
        },
        paymentMethod: {
          type: 'credit_card',
          last4: '4242',
          expiryMonth: 12,
          expiryYear: 2025,
          brand: 'Visa'
        }
      };

      setTimeout(() => {
        setBillingInfo(mockBillingInfo);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load billing info:', error);
      setLoading(false);
    }
  };

  const loadInvoices = async () => {
    try {
      // Mock data - replace with actual API call
      const mockInvoices: Invoice[] = [
        {
          id: 'inv_001',
          amount: 29,
          currency: 'USD',
          status: 'paid',
          dueDate: new Date('2024-01-01'),
          paidDate: new Date('2024-01-01'),
          period: 'January 2024',
          url: 'https://example.com/invoice/inv_001'
        },
        {
          id: 'inv_002',
          amount: 29,
          currency: 'USD',
          status: 'paid',
          dueDate: new Date('2023-12-01'),
          paidDate: new Date('2023-12-01'),
          period: 'December 2023',
          url: 'https://example.com/invoice/inv_002'
        },
        {
          id: 'inv_003',
          amount: 29,
          currency: 'USD',
          status: 'paid',
          dueDate: new Date('2023-11-01'),
          paidDate: new Date('2023-11-01'),
          period: 'November 2023',
          url: 'https://example.com/invoice/inv_003'
        }
      ];

      setInvoices(mockInvoices);
    } catch (error) {
      console.error('Failed to load invoices:', error);
    }
  };

  const loadUsageData = async () => {
    try {
      // Mock data - replace with actual API call
      const mockUsageData: UsageData[] = [
        { date: '2024-01-01', amount: 450, type: 'api_requests' },
        { date: '2024-01-02', amount: 520, type: 'api_requests' },
        { date: '2024-01-03', amount: 380, type: 'api_requests' },
        { date: '2024-01-04', amount: 620, type: 'api_requests' },
        { date: '2024-01-05', amount: 490, type: 'api_requests' },
        { date: '2024-01-06', amount: 560, type: 'api_requests' },
        { date: '2024-01-07', amount: 430, type: 'api_requests' }
      ];

      setUsageData(mockUsageData);
    } catch (error) {
      console.error('Failed to load usage data:', error);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  const getUsagePercentage = (used: number, limit: number | string) => {
    if (typeof limit === 'string') return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-orange-600';
    return 'text-green-600';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'past_due':
      case 'open':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'canceled':
      case 'void':
      case 'uncollectible':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'destructive' | 'secondary'> = {
      active: 'default',
      paid: 'default',
      past_due: 'secondary',
      open: 'secondary',
      canceled: 'destructive',
      void: 'destructive',
      uncollectible: 'destructive'
    };
    
    return (
      <Badge variant={variants[status] || 'secondary'} className="capitalize">
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="h-16 bg-gray-200 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!billingInfo) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Billing & Subscription</h2>
          <p className="text-gray-600">
            Manage your subscription and billing for {team.name}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download Invoice
          </Button>
          <Button onClick={() => setShowPaymentModal(true)}>
            <CreditCard className="mr-2 h-4 w-4" />
            Payment Method
          </Button>
        </div>
      </div>

      {/* Current Plan Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-600" />
            Current Plan
            {billingInfo.status !== 'active' && (
              <Badge variant="destructive">{billingInfo.status}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold capitalize">{billingInfo.plan}</h3>
                  <p className="text-gray-600">
                    {formatCurrency(billingInfo.amount, billingInfo.currency)}/month
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current period</span>
                  <span>
                    {formatDate(billingInfo.currentPeriodStart)} - {formatDate(billingInfo.currentPeriodEnd)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Next billing date</span>
                  <span className="font-medium">
                    {formatDate(billingInfo.nextBillingDate)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {getStatusIcon(billingInfo.status)}
                <span className="font-medium">Payment Method</span>
              </div>
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-gray-600" />
                  <div>
                    <p className="font-medium">
                      {billingInfo.paymentMethod.brand} •••• {billingInfo.paymentMethod.last4}
                    </p>
                    <p className="text-sm text-gray-600">
                      Expires {billingInfo.paymentMethod.expiryMonth}/{billingInfo.paymentMethod.expiryYear}
                    </p>
                  </div>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowUpgradeModal(true)}
              >
                Change Plan
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Projects</span>
              <Badge variant="outline">Active</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">
                {billingInfo.usage.projects.used}
              </span>
              <span className="text-sm text-gray-500">
                / {billingInfo.usage.projects.limit}
              </span>
            </div>
            <Progress 
              value={getUsagePercentage(billingInfo.usage.projects.used, billingInfo.usage.projects.limit)} 
              className="mt-2"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Team Members</span>
              <Badge variant="outline">Active</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">
                {billingInfo.usage.members.used}
              </span>
              <span className="text-sm text-gray-500">
                / {billingInfo.usage.members.limit}
              </span>
            </div>
            <Progress 
              value={getUsagePercentage(billingInfo.usage.members.used, billingInfo.usage.members.limit as number)} 
              className="mt-2"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Storage</span>
              <Badge variant="outline">GB</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">
                {billingInfo.usage.storage.used}GB
              </span>
              <span className="text-sm text-gray-500">
                / {billingInfo.usage.storage.limit}GB
              </span>
            </div>
            <Progress 
              value={getUsagePercentage(billingInfo.usage.storage.used, billingInfo.usage.storage.limit)} 
              className="mt-2"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">API Requests</span>
              <Badge variant="outline">This Month</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">
                {billingInfo.usage.apiRequests.used.toLocaleString()}
              </span>
              <span className="text-sm text-gray-500">
                / {billingInfo.usage.apiRequests.limit.toLocaleString()}
              </span>
            </div>
            <Progress 
              value={getUsagePercentage(billingInfo.usage.apiRequests.used, billingInfo.usage.apiRequests.limit)} 
              className="mt-2"
            />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="invoices" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="usage">Usage Details</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Invoice History</CardTitle>
              <CardDescription>
                Download and manage your billing history
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(invoice.status)}
                      <div>
                        <h4 className="font-medium">{invoice.period}</h4>
                        <p className="text-sm text-gray-600">
                          Due: {formatDate(invoice.dueDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(invoice.amount, invoice.currency)}</p>
                        {getStatusBadge(invoice.status)}
                      </div>
                      <Button variant="outline" size="sm">
                        <Receipt className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Usage Breakdown</CardTitle>
              <CardDescription>
                Detailed breakdown of your team's usage this billing period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <TrendingUp className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <p className="text-gray-500">Usage charts would be displayed here</p>
                <p className="text-sm text-gray-400">Integration with charting libraries for detailed analytics</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Plans</CardTitle>
              <CardDescription>
                Compare plans and upgrade your subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {PLANS.map((plan) => (
                  <Card 
                    key={plan.id}
                    className={`relative ${
                      plan.id === billingInfo.plan ? 'ring-2 ring-blue-500' : ''
                    } ${plan.popular ? 'border-blue-500' : ''}`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-blue-600">Popular</Badge>
                      </div>
                    )}
                    <CardHeader className="text-center">
                      <CardTitle>{plan.name}</CardTitle>
                      <div className="flex items-baseline justify-center">
                        <span className="text-3xl font-bold">${plan.price}</span>
                        <span className="text-gray-500 ml-1">/month</span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Button 
                        className="w-full" 
                        variant={plan.id === billingInfo.plan ? 'outline' : 'default'}
                        disabled={plan.id === billingInfo.plan}
                      >
                        {plan.id === billingInfo.plan ? 'Current Plan' : 'Upgrade'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Upgrade Your Plan</DialogTitle>
              <DialogDescription>
                Choose a plan that better fits your team's needs
              </DialogDescription>
            </DialogHeader>
            <div className="text-center py-12">
              <Crown className="mx-auto h-16 w-16 text-yellow-600 mb-4" />
              <p>Plan upgrade interface would be displayed here</p>
              <p className="text-sm text-gray-500">Integration with payment processing</p>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Payment Method Modal */}
      {showPaymentModal && (
        <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Payment Method</DialogTitle>
              <DialogDescription>
                Manage your billing and payment information
              </DialogDescription>
            </DialogHeader>
            <div className="text-center py-12">
              <CreditCard className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <p>Payment method management interface would be displayed here</p>
              <p className="text-sm text-gray-500">Integration with Stripe or similar payment processor</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamBilling;
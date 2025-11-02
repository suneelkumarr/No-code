import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  CreditCard, 
  Receipt, 
  TrendingUp, 
  Users, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Activity,
  BarChart3
} from 'lucide-react';
import SubscriptionManager from './SubscriptionManager';
import PaymentMethods from './PaymentMethods';
import BillingHistory from './BillingHistory';
import UsageDashboard from './UsageDashboard';
import PaymentForm from './PaymentForm';

interface AnalyticsData {
  revenue: {
    daily: Array<{ date: string; amount: number }>;
    monthly: Array<{ month: string; amount: number }>;
    yearly: Array<{ year: string; amount: number }>;
    total: number;
  };
  subscriptions: {
    active: number;
    trial: number;
    cancelled: number;
    churnRate: number;
  };
  customers: {
    total: number;
    new: number;
    returning: number;
  };
  payments: {
    successful: number;
    failed: number;
    pending: number;
    disputeRate: number;
  };
}

interface UsageData {
  current: {
    apiCalls: number;
    storageGB: number;
    projects: number;
    users: number;
  };
  limits: {
    apiCalls: number;
    storageGB: number;
    projects: number;
    users: number;
  };
  nextBillingDate: string;
}

const PaymentDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentData();
  }, []);

  const fetchPaymentData = async () => {
    try {
      setLoading(true);
      // Mock data for demonstration
      const mockAnalytics: AnalyticsData = {
        revenue: {
          daily: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            amount: Math.random() * 1000 + 500
          })),
          monthly: [
            { month: 'Jan', amount: 12500 },
            { month: 'Feb', amount: 15200 },
            { month: 'Mar', amount: 13800 },
            { month: 'Apr', amount: 16900 },
            { month: 'May', amount: 18400 },
            { month: 'Jun', amount: 21200 }
          ],
          yearly: [
            { year: '2024', amount: 150000 },
            { year: '2023', amount: 125000 },
            { year: '2022', amount: 98000 }
          ],
          total: 124750
        },
        subscriptions: {
          active: 1247,
          trial: 89,
          cancelled: 23,
          churnRate: 3.2
        },
        customers: {
          total: 1336,
          new: 45,
          returning: 1291
        },
        payments: {
          successful: 3456,
          failed: 23,
          pending: 12,
          disputeRate: 1.8
        }
      };

      const mockUsage: UsageData = {
        current: {
          apiCalls: 145000,
          storageGB: 67,
          projects: 8,
          users: 15
        },
        limits: {
          apiCalls: 500000,
          storageGB: 500,
          projects: 10,
          users: 25
        },
        nextBillingDate: '2025-12-01'
      };

      setAnalytics(mockAnalytics);
      setUsage(mockUsage);
    } catch (error) {
      console.error('Failed to fetch payment data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUsagePercentage = (current: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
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
          <h1 className="text-3xl font-bold">Payment Dashboard</h1>
          <p className="text-muted-foreground">Manage your subscriptions, billing, and payment methods</p>
        </div>
        <Button>
          <CreditCard className="mr-2 h-4 w-4" />
          Add Payment Method
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analytics?.revenue.total.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+20.1% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.subscriptions.active}</div>
                <p className="text-xs text-muted-foreground">+{analytics?.subscriptions.new} this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payment Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics ? Math.round((analytics.payments.successful / (analytics.payments.successful + analytics.payments.failed)) * 100) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">+2.1% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.subscriptions.churnRate}%</div>
                <p className="text-xs text-muted-foreground">-0.3% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Usage Overview */}
          {usage && (
            <Card>
              <CardHeader>
                <CardTitle>Current Usage</CardTitle>
                <CardDescription>Your subscription usage and limits</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">API Calls</span>
                      <span className={`text-sm ${getUsageColor(getUsagePercentage(usage.current.apiCalls, usage.limits.apiCalls))}`}>
                        {usage.current.apiCalls.toLocaleString()} / {usage.limits.apiCalls === -1 ? 'Unlimited' : usage.limits.apiCalls.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={getUsagePercentage(usage.current.apiCalls, usage.limits.apiCalls)} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Storage</span>
                      <span className={`text-sm ${getUsageColor(getUsagePercentage(usage.current.storageGB, usage.limits.storageGB))}`}>
                        {usage.current.storageGB}GB / {usage.limits.storageGB === -1 ? 'Unlimited' : `${usage.limits.storageGB}GB`}
                      </span>
                    </div>
                    <Progress value={getUsagePercentage(usage.current.storageGB, usage.limits.storageGB)} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Projects</span>
                      <span className={`text-sm ${getUsageColor(getUsagePercentage(usage.current.projects, usage.limits.projects))}`}>
                        {usage.current.projects} / {usage.limits.projects === -1 ? 'Unlimited' : usage.limits.projects}
                      </span>
                    </div>
                    <Progress value={getUsagePercentage(usage.current.projects, usage.limits.projects)} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Users</span>
                      <span className={`text-sm ${getUsageColor(getUsagePercentage(usage.current.users, usage.limits.users))}`}>
                        {usage.current.users} / {usage.limits.users === -1 ? 'Unlimited' : usage.limits.users}
                      </span>
                    </div>
                    <Progress value={getUsagePercentage(usage.current.users, usage.limits.users)} className="h-2" />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <p className="text-sm font-medium">Next billing date</p>
                    <p className="text-sm text-muted-foreground">{usage.nextBillingDate}</p>
                  </div>
                  <Badge variant={getUsagePercentage(usage.current.apiCalls, usage.limits.apiCalls) > 80 ? 'destructive' : 'secondary'}>
                    {getUsagePercentage(usage.current.apiCalls, usage.limits.apiCalls) > 80 ? 'Upgrade Recommended' : 'Within Limits'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest payment activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { id: 1, date: '2025-11-01', amount: 99, status: 'paid', description: 'Professional Plan - Monthly' },
                  { id: 2, date: '2025-10-15', amount: 25, status: 'paid', description: 'Additional API Credits' },
                  { id: 3, date: '2025-10-01', amount: 99, status: 'paid', description: 'Professional Plan - Monthly' },
                ].map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Receipt className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{transaction.description}</p>
                        <p className="text-xs text-muted-foreground">{transaction.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${transaction.amount}</p>
                      <Badge variant={transaction.status === 'paid' ? 'secondary' : 'destructive'} className="text-xs">
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          <SubscriptionManager />
        </TabsContent>

        <TabsContent value="methods">
          <PaymentMethods />
        </TabsContent>

        <TabsContent value="billing">
          <BillingHistory />
        </TabsContent>

        <TabsContent value="usage">
          <UsageDashboard />
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsView analytics={analytics} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const AnalyticsView: React.FC<{ analytics: AnalyticsData | null }> = ({ analytics }) => {
  if (!analytics) {
    return <div>Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Revenue Analytics</CardTitle>
          <CardDescription>Payment and subscription metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium mb-4">Monthly Revenue Trend</h4>
              <div className="space-y-2">
                {analytics.revenue.monthly.map((item) => (
                  <div key={item.month} className="flex justify-between">
                    <span className="text-sm">{item.month}</span>
                    <span className="text-sm font-medium">${item.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-4">Payment Statistics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Successful Payments</span>
                  <span className="text-sm font-medium text-green-600">{analytics.payments.successful}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Failed Payments</span>
                  <span className="text-sm font-medium text-red-600">{analytics.payments.failed}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Pending Payments</span>
                  <span className="text-sm font-medium text-yellow-600">{analytics.payments.pending}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Dispute Rate</span>
                  <span className="text-sm font-medium">{analytics.payments.disputeRate}%</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentDashboard;
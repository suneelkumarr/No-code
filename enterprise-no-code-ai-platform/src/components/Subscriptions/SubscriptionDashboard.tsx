import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  CreditCard, 
  TrendingUp, 
  Users, 
  Zap,
  Crown,
  Star
} from 'lucide-react';
import { UsageTracker } from './UsageTracker';
import { BillingHistory } from './BillingHistory';
import { PlanUpgradeModal } from './PlanUpgradeModal';
import { SubscriptionAnalytics } from './SubscriptionAnalytics';

interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  limits: Record<string, number>;
  is_trial_plan: boolean;
  trial_duration_days?: number;
}

interface Subscription {
  id: string;
  plan_id: string;
  status: 'trial' | 'active' | 'past_due' | 'canceled' | 'in_grace_period';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  trial_start?: string;
  trial_end?: string;
  plan?: SubscriptionPlan;
}

interface UsageData {
  metric_name: string;
  current_usage: number;
  limit: number;
  percentage: number;
}

export function SubscriptionDashboard() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      
      // Load subscription
      const subscriptionResponse = await fetch('/api/subscriptions/current');
      const subscriptionData = await subscriptionResponse.json();
      setSubscription(subscriptionData);

      // Load usage data
      const usageResponse = await fetch('/api/subscriptions/usage');
      const usageData = await usageResponse.json();
      setUsageData(usageData);

      // Load analytics
      const analyticsResponse = await fetch('/api/subscriptions/analytics');
      const analyticsData = await analyticsResponse.json();
      setAnalytics(analyticsData);

    } catch (error) {
      console.error('Failed to load subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlanUpgrade = async (newPlanId: string) => {
    try {
      const response = await fetch('/api/subscriptions/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_plan_id: newPlanId, prorate: true })
      });

      if (response.ok) {
        await loadSubscriptionData();
        setShowUpgradeModal(false);
      }
    } catch (error) {
      console.error('Failed to upgrade plan:', error);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch('/api/subscriptions/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancel_at_period_end: true })
      });

      if (response.ok) {
        await loadSubscriptionData();
      }
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600';
      case 'trial': return 'text-blue-600';
      case 'past_due': return 'text-yellow-600';
      case 'canceled': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'trial': return <Clock className="h-4 w-4" />;
      case 'past_due': return <AlertCircle className="h-4 w-4" />;
      case 'canceled': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const isTrialExpiringSoon = () => {
    if (!subscription?.trial_end) return false;
    const trialEnd = new Date(subscription.trial_end);
    const now = new Date();
    const daysUntilExpiry = (trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return daysUntilExpiry <= 3;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          <p className="text-muted-foreground">Manage your subscription and usage</p>
        </div>
        <div className="flex items-center space-x-2">
          {subscription?.plan && (
            <Badge variant="outline" className="text-sm">
              {subscription.plan.display_name}
            </Badge>
          )}
          <Button onClick={() => setShowUpgradeModal(true)}>
            <TrendingUp className="h-4 w-4 mr-2" />
            Upgrade Plan
          </Button>
        </div>
      </div>

      {/* Status Alert */}
      {subscription && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={getStatusColor(subscription.status)}>
                  {getStatusIcon(subscription.status)}
                </div>
                <CardTitle className="capitalize">{subscription.status.replace('_', ' ')}</CardTitle>
              </div>
              {subscription.status === 'trial' && isTrialExpiringSoon() && (
                <Badge variant="destructive">Trial expiring soon!</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Current Plan</p>
                <p className="font-semibold">{subscription.plan?.display_name || 'No Plan'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {subscription.status === 'trial' ? 'Trial Ends' : 'Next Billing'}
                </p>
                <p className="font-semibold">
                  {subscription.status === 'trial' 
                    ? new Date(subscription.trial_end!).toLocaleDateString()
                    : new Date(subscription.current_period_end).toLocaleDateString()
                  }
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="font-semibold">
                  ${subscription.plan?.price_monthly.toFixed(2)}/month
                </p>
              </div>
            </div>
            
            {subscription.cancel_at_period_end && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  Your subscription will cancel at the end of the current billing period.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* MRR Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${analytics?.mrr?.toFixed(2) || '0.00'}
                </div>
                <p className="text-xs text-muted-foreground">Current billing period</p>
              </CardContent>
            </Card>

            {/* Subscribers Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics?.total_subscribers || 0}
                </div>
                <p className="text-xs text-muted-foreground">Active subscriptions</p>
              </CardContent>
            </Card>

            {/* Churn Rate Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics?.churn_rate?.toFixed(1) || '0.0'}%
                </div>
                <p className="text-xs text-muted-foreground">Last 30 days</p>
              </CardContent>
            </Card>

            {/* Plan Distribution Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Plan Distribution</CardTitle>
                <Crown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics?.plan_distribution && Object.entries(analytics.plan_distribution).map(([plan, count]) => (
                    <div key={plan} className="flex justify-between text-sm">
                      <span className="capitalize">{plan}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common subscription management tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" onClick={() => setShowUpgradeModal(true)}>
                  <Star className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Button>
                <Button variant="outline">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Update Payment
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleCancelSubscription}
                  className="text-red-600 hover:text-red-700"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Cancel Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage">
          <UsageTracker usageData={usageData} subscription={subscription} />
        </TabsContent>

        <TabsContent value="billing">
          <BillingHistory subscriptionId={subscription?.id} />
        </TabsContent>

        <TabsContent value="analytics">
          <SubscriptionAnalytics />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Settings</CardTitle>
              <CardDescription>Manage your subscription preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Billing Email</label>
                  <input 
                    type="email" 
                    className="w-full p-2 border rounded-md"
                    placeholder="billing@company.com"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Invoice Settings</label>
                  <div className="mt-2 space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Send monthly invoices via email</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Include detailed line items</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Notifications</label>
                  <div className="mt-2 space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Usage alerts</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Payment reminders</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" />
                      <span className="text-sm">Feature updates</span>
                    </label>
                  </div>
                </div>

                <Button>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <PlanUpgradeModal
          currentPlan={subscription?.plan}
          onUpgrade={handlePlanUpgrade}
          onClose={() => setShowUpgradeModal(false)}
        />
      )}
    </div>
  );
}
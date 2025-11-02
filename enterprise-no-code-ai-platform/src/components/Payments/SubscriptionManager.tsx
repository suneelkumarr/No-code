import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { Check, Star, Zap, Shield, Crown } from 'lucide-react';
import PaymentForm from './PaymentForm';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  maxUsers: number;
  maxProjects: number;
  storageGB: number;
  apiCalls: number;
  supportLevel: 'basic' | 'premium' | 'enterprise';
  popular?: boolean;
}

interface CurrentSubscription {
  id: string;
  planId: string;
  status: 'active' | 'trialing' | 'canceled' | 'past_due' | 'unpaid';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

const SubscriptionManager: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [isAnnual, setIsAnnual] = useState(false);

  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      // Mock API call
      const mockPlans: SubscriptionPlan[] = [
        {
          id: 'free',
          name: 'Free',
          description: 'Perfect for getting started',
          price: 0,
          interval: 'month',
          features: ['1 Project', '3 Users', '1GB Storage', '1,000 API calls/month', 'Basic Support'],
          maxUsers: 3,
          maxProjects: 1,
          storageGB: 1,
          apiCalls: 1000,
          supportLevel: 'basic'
        },
        {
          id: 'basic',
          name: 'Basic',
          description: 'For small teams',
          price: 29,
          interval: 'month',
          features: ['10 Projects', '25 Users', '50GB Storage', '50,000 API calls/month', 'Email Support', 'Basic Analytics'],
          maxUsers: 25,
          maxProjects: 10,
          storageGB: 50,
          apiCalls: 50000,
          supportLevel: 'basic'
        },
        {
          id: 'professional',
          name: 'Professional',
          description: 'For growing businesses',
          price: 99,
          interval: 'month',
          features: ['Unlimited Projects', '100 Users', '500GB Storage', '500,000 API calls/month', 'Priority Support', 'Advanced Analytics', 'API Access'],
          maxUsers: 100,
          maxProjects: -1,
          storageGB: 500,
          apiCalls: 500000,
          supportLevel: 'premium',
          popular: true
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          description: 'For large organizations',
          price: 299,
          interval: 'month',
          features: ['Unlimited Everything', 'Unlimited Users', 'Unlimited Storage', 'Unlimited API calls', 'Dedicated Support', 'Custom Integrations', 'SLA Guarantee'],
          maxUsers: -1,
          maxProjects: -1,
          storageGB: -1,
          apiCalls: -1,
          supportLevel: 'enterprise'
        }
      ];

      const mockCurrentSubscription: CurrentSubscription = {
        id: 'sub_1234567890',
        planId: 'professional',
        status: 'active',
        currentPeriodStart: '2025-11-01T00:00:00Z',
        currentPeriodEnd: '2025-12-01T00:00:00Z',
        cancelAtPeriodEnd: false
      };

      setPlans(mockPlans);
      setCurrentSubscription(mockCurrentSubscription);
    } catch (error) {
      console.error('Failed to fetch subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPlan = () => {
    return plans.find(plan => plan.id === currentSubscription?.planId);
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free': return <Zap className="h-5 w-5" />;
      case 'basic': return <Star className="h-5 w-5" />;
      case 'professional': return <Shield className="h-5 w-5" />;
      case 'enterprise': return <Crown className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
  };

  const handleUpgrade = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setIsUpgradeDialogOpen(true);
  };

  const handlePlanChange = async (planId: string, annual: boolean = false) => {
    try {
      // Mock API call to change subscription
      console.log(`Changing to plan: ${planId}, Annual: ${annual}`);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update current subscription
      setCurrentSubscription(prev => prev ? {
        ...prev,
        planId,
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      } : null);
      
      setIsUpgradeDialogOpen(false);
    } catch (error) {
      console.error('Failed to change subscription:', error);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      // Mock API call to cancel subscription
      console.log('Canceling subscription');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCurrentSubscription(prev => prev ? {
        ...prev,
        cancelAtPeriodEnd: true
      } : null);
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  const formatPrice = (plan: SubscriptionPlan, annual: boolean) => {
    const annualPrice = annual ? plan.price * 12 * 0.8 : plan.price * 12; // 20% discount for annual
    const monthlyPrice = annual ? annualPrice / 12 : plan.price;
    
    return {
      monthly: monthlyPrice,
      annual: annualPrice,
      savings: annual ? (plan.price * 12) - annualPrice : 0
    };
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
      <div>
        <h2 className="text-2xl font-bold">Subscription Management</h2>
        <p className="text-muted-foreground">Manage your subscription plan and billing preferences</p>
      </div>

      {/* Current Subscription Overview */}
      {currentSubscription && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {getPlanIcon(currentSubscription.planId)}
                  Current Plan: {getCurrentPlan()?.name}
                </CardTitle>
                <CardDescription>
                  {currentSubscription.status === 'active' && 'Your subscription is active'}
                  {currentSubscription.status === 'trialing' && 'You are currently on a trial'}
                  {currentSubscription.cancelAtPeriodEnd && 'Your subscription will cancel at the end of the billing period'}
                </CardDescription>
              </div>
              <Badge variant={currentSubscription.status === 'active' ? 'secondary' : 'destructive'}>
                {currentSubscription.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Current Period Start</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(currentSubscription.currentPeriodStart).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Current Period End</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Monthly Cost</p>
                <p className="text-sm text-muted-foreground">
                  ${getCurrentPlan()?.price || 0}/month
                </p>
              </div>
            </div>
            
            <div className="flex gap-2 mt-4">
              {!currentSubscription.cancelAtPeriodEnd ? (
                <Button variant="outline" onClick={() => handleCancelSubscription()}>
                  Cancel Subscription
                </Button>
              ) : (
                <Button onClick={() => setCurrentSubscription(prev => prev ? { ...prev, cancelAtPeriodEnd: false } : null)}>
                  Resume Subscription
                </Button>
              )}
              <Button variant="outline">
                Change Plan
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Plans */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Available Plans</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm">Monthly</span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
            />
            <span className="text-sm">Annual</span>
            <Badge variant="secondary">Save 20%</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => {
            const isCurrentPlan = currentSubscription?.planId === plan.id;
            const price = formatPrice(plan, isAnnual);
            const isPopular = plan.popular;

            return (
              <Card 
                key={plan.id} 
                className={`relative ${isPopular ? 'border-primary shadow-lg' : ''} ${isCurrentPlan ? 'bg-primary/5' : ''}`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary">Most Popular</Badge>
                  </div>
                )}
                {isCurrentPlan && (
                  <div className="absolute -top-3 right-4">
                    <Badge variant="secondary">Current Plan</Badge>
                  </div>
                )}
                
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-2">
                    {getPlanIcon(plan.id)}
                  </div>
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      ${price.monthly.toFixed(0)}
                      <span className="text-sm font-normal text-muted-foreground">
                        /{isAnnual ? 'year' : 'month'}
                      </span>
                    </div>
                    {isAnnual && plan.price > 0 && (
                      <div className="text-sm text-green-600">
                        Save ${price.savings.toFixed(0)} per year
                      </div>
                    )}
                    {plan.price === 0 && (
                      <div className="text-sm text-muted-foreground">Free forever</div>
                    )}
                  </div>

                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="pt-4">
                    {isCurrentPlan ? (
                      <Button variant="outline" className="w-full" disabled>
                        Current Plan
                      </Button>
                    ) : plan.id === 'free' ? (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handlePlanChange(plan.id)}
                      >
                        Downgrade to Free
                      </Button>
                    ) : (
                      <Button 
                        className="w-full"
                        onClick={() => handleUpgrade(plan)}
                        variant={isPopular ? 'default' : 'outline'}
                      >
                        {currentSubscription && getCurrentPlan()?.price < plan.price 
                          ? 'Upgrade' 
                          : 'Change to this Plan'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Usage Limits */}
      {getCurrentPlan() && (
        <Card>
          <CardHeader>
            <CardTitle>Usage Limits</CardTitle>
            <CardDescription>
              Your current plan's usage limits and quotas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {getCurrentPlan()!.maxProjects === -1 ? '∞' : getCurrentPlan()!.maxProjects}
                </div>
                <div className="text-sm text-muted-foreground">Projects</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {getCurrentPlan()!.maxUsers === -1 ? '∞' : getCurrentPlan()!.maxUsers}
                </div>
                <div className="text-sm text-muted-foreground">Users</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {getCurrentPlan()!.storageGB === -1 ? '∞' : `${getCurrentPlan()!.storageGB}GB`}
                </div>
                <div className="text-sm text-muted-foreground">Storage</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {getCurrentPlan()!.apiCalls === -1 ? '∞' : `${(getCurrentPlan()!.apiCalls / 1000).toFixed(0)}k`}
                </div>
                <div className="text-sm text-muted-foreground">API Calls/Month</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upgrade Dialog */}
      <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade Your Subscription</DialogTitle>
            <DialogDescription>
              You're upgrading to the {selectedPlan?.name} plan. Please confirm your payment details.
            </DialogDescription>
          </DialogHeader>
          {selectedPlan && (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium">{selectedPlan.name} Plan</h4>
                    <p className="text-sm text-muted-foreground">{selectedPlan.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">
                      ${formatPrice(selectedPlan, isAnnual).monthly.toFixed(0)}
                      <span className="text-sm font-normal">/{isAnnual ? 'year' : 'month'}</span>
                    </div>
                    {isAnnual && selectedPlan.price > 0 && (
                      <div className="text-sm text-green-600">
                        Save ${formatPrice(selectedPlan, isAnnual).savings.toFixed(0)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <PaymentForm 
                amount={formatPrice(selectedPlan, isAnnual).monthly}
                onSuccess={() => {
                  handlePlanChange(selectedPlan.id, isAnnual);
                }}
              />
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsUpgradeDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubscriptionManager;
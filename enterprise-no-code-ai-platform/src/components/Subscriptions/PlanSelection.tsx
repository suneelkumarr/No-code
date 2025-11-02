import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Zap,
  Users,
  Database,
  BarChart3,
  Shield,
  Crown,
  Star
} from 'lucide-react';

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

interface PlanSelectionProps {
  plans: SubscriptionPlan[];
  currentPlanId?: string;
  onPlanSelect: (planId: string) => void;
  showUpgrade?: boolean;
}

const featureIcons: Record<string, React.ComponentType<any>> = {
  'basic_analytics': BarChart3,
  'advanced_analytics': BarChart3,
  'unlimited_analytics': BarChart3,
  'priority_support': Users,
  'community_support': Users,
  'advanced_export': Database,
  'basic_export': Database,
  'team_collaboration': Users,
  'unlimited_collaboration': Users,
  'api_access': Zap,
  'full_api_access': Zap,
  'custom_integrations': Shield,
  'sso': Shield,
  'compliance_features': Shield
};

export function PlanSelection({ plans, currentPlanId, onPlanSelect, showUpgrade = false }: PlanSelectionProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const getCurrentPlanIndex = () => {
    return plans.findIndex(plan => plan.id === currentPlanId);
  };

  const isUpgrade = (planIndex: number) => {
    if (!currentPlanId) return false;
    return planIndex > getCurrentPlanIndex();
  };

  const formatLimit = (value: number, metric: string) => {
    if (value === -1) return 'Unlimited';
    
    switch (metric) {
      case 'projects':
        return `${value} projects`;
      case 'storage_gb':
        return `${value} GB`;
      case 'api_calls_per_month':
        return `${value.toLocaleString()} API calls`;
      case 'team_members':
        return `${value} team members`;
      default:
        return value.toString();
    }
  };

  const getPrice = (plan: SubscriptionPlan) => {
    return billingPeriod === 'monthly' ? plan.price_monthly : plan.price_yearly;
  };

  const getSavings = (plan: SubscriptionPlan) => {
    const monthlyPrice = plan.price_monthly * 12;
    const yearlyPrice = plan.price_yearly;
    const savings = monthlyPrice - yearlyPrice;
    const savingsPercent = Math.round((savings / monthlyPrice) * 100);
    return savings > 0 ? { amount: savings, percent: savingsPercent } : null;
  };

  return (
    <div className="space-y-6">
      {/* Billing Period Toggle */}
      <div className="flex items-center justify-center space-x-4">
        <span className={`text-sm ${billingPeriod === 'monthly' ? 'font-semibold' : 'text-muted-foreground'}`}>
          Monthly
        </span>
        <button
          onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            billingPeriod === 'yearly' ? 'bg-blue-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              billingPeriod === 'yearly' ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
        <span className={`text-sm ${billingPeriod === 'yearly' ? 'font-semibold' : 'text-muted-foreground'}`}>
          Yearly
        </span>
        {billingPeriod === 'yearly' && (
          <Badge variant="secondary" className="ml-2">
            Save up to 20%
          </Badge>
        )}
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => {
          const price = getPrice(plan);
          const savings = getSavings(plan);
          const isCurrentPlan = plan.id === currentPlanId;
          const isUpgradePlan = isUpgrade(index);
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${
                isUpgradePlan ? 'border-blue-500 shadow-lg' : ''
              } ${isCurrentPlan ? 'ring-2 ring-green-500' : ''}`}
            >
              {/* Popular Badge */}
              {plan.name === 'pro' && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-blue-600">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  {plan.name === 'free' && <Shield className="h-8 w-8 text-gray-400" />}
                  {plan.name === 'pro' && <Crown className="h-8 w-8 text-blue-600" />}
                  {plan.name === 'enterprise' && <Star className="h-8 w-8 text-purple-600" />}
                </div>
                <CardTitle className="text-2xl">{plan.display_name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                
                <div className="mt-4">
                  <div className="text-4xl font-bold">
                    ${price.toFixed(0)}
                    <span className="text-lg font-normal text-muted-foreground">
                      /{billingPeriod === 'monthly' ? 'mo' : 'yr'}
                    </span>
                  </div>
                  {savings && billingPeriod === 'yearly' && (
                    <div className="text-sm text-green-600 mt-1">
                      Save ${savings.amount.toFixed(0)} ({savings.percent}%)
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div className="space-y-2">
                  {plan.features.map((feature) => {
                    const Icon = featureIcons[feature] || CheckCircle;
                    return (
                      <div key={feature} className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm capitalize">
                          {feature.replace(/_/g, ' ').replace('api', 'API')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Limits */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-muted-foreground">Usage Limits</h4>
                  {Object.entries(plan.limits).map(([metric, limit]) => (
                    <div key={metric} className="flex justify-between text-sm">
                      <span className="capitalize text-muted-foreground">
                        {metric.replace(/_/g, ' ')}
                      </span>
                      <span className="font-medium">
                        {formatLimit(limit, metric)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <div className="pt-4">
                  {isCurrentPlan ? (
                    <Button disabled className="w-full">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Current Plan
                    </Button>
                  ) : showUpgrade && isUpgradePlan ? (
                    <Button 
                      className="w-full" 
                      onClick={() => {
                        setSelectedPlan(plan.id);
                        onPlanSelect(plan.id);
                      }}
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade to {plan.display_name}
                    </Button>
                  ) : !showUpgrade ? (
                    <Button 
                      className="w-full" 
                      variant={plan.name === 'free' ? 'outline' : 'default'}
                      onClick={() => {
                        setSelectedPlan(plan.id);
                        onPlanSelect(plan.id);
                      }}
                    >
                      {plan.name === 'free' ? 'Get Started' : 'Choose Plan'}
                    </Button>
                  ) : (
                    <Button disabled className="w-full">
                      <XCircle className="h-4 w-4 mr-2" />
                      Downgrade
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold">Can I change my plan anytime?</h4>
            <p className="text-sm text-muted-foreground">
              Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, 
              and we'll prorate any billing differences.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">What happens to my data when I downgrade?</h4>
            <p className="text-sm text-muted-foreground">
              Your data remains safe, but you may lose access to features and have reduced usage limits. 
              We'll notify you before any changes take effect.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Do you offer refunds?</h4>
            <p className="text-sm text-muted-foreground">
              We offer a 30-day money-back guarantee for all paid plans. Contact support for assistance 
              with refund requests.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
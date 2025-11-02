import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Crown,
  Shield,
  Star,
  CreditCard,
  Clock,
  Zap
} from 'lucide-react';
import { PlanSelection } from './PlanSelection';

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

interface PlanUpgradeModalProps {
  currentPlan?: SubscriptionPlan;
  onUpgrade: (planId: string) => void;
  onClose: () => void;
}

export function PlanUpgradeModal({ currentPlan, onUpgrade, onClose }: PlanUpgradeModalProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [step, setStep] = useState<'select' | 'confirm' | 'processing'>('select');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await fetch('/api/subscription-plans');
      const data = await response.json();
      setPlans(data);
    } catch (error) {
      console.error('Failed to load plans:', error);
    }
  };

  const handlePlanSelect = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (plan) {
      setSelectedPlan(plan);
    }
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPlan) return;

    setStep('processing');
    setLoading(true);

    try {
      await onUpgrade(selectedPlan.id);
      setStep('confirm');
    } catch (error) {
      console.error('Upgrade failed:', error);
      setStep('select');
    } finally {
      setLoading(false);
    }
  };

  const calculateUpgradeCost = () => {
    if (!selectedPlan || !currentPlan) return { immediate: 0, next_billing: 0 };

    const currentMonthlyPrice = currentPlan.price_monthly;
    const newMonthlyPrice = selectedPlan.price_monthly;
    const priceDifference = newMonthlyPrice - currentMonthlyPrice;

    // Calculate days remaining in current billing period
    const now = new Date();
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const daysInMonth = periodEnd.getDate();
    const daysRemaining = Math.max(1, periodEnd.getDate() - now.getDate());
    
    const proratedImmediate = (priceDifference / daysInMonth) * daysRemaining;
    const nextBilling = newMonthlyPrice;

    return {
      immediate: Math.max(0, proratedImmediate),
      next_billing: nextBilling
    };
  };

  const getSavings = (plan: SubscriptionPlan) => {
    const monthlyPrice = plan.price_monthly * 12;
    const yearlyPrice = plan.price_yearly;
    const savings = monthlyPrice - yearlyPrice;
    const savingsPercent = Math.round((savings / monthlyPrice) * 100);
    return savings > 0 ? { amount: savings, percent: savingsPercent } : null;
  };

  const cost = calculateUpgradeCost();
  const currentPlanIndex = currentPlan ? plans.findIndex(p => p.id === currentPlan.id) : -1;
  const selectedPlanIndex = selectedPlan ? plans.findIndex(p => p.id === selectedPlan.id) : -1;
  const isUpgrade = selectedPlanIndex > currentPlanIndex;

  if (step === 'processing') {
    return (
      <Dialog open={true} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <div className="text-center">
              <h3 className="font-semibold">Processing your upgrade...</h3>
              <p className="text-sm text-muted-foreground">This may take a moment</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (step === 'confirm') {
    return (
      <Dialog open={true} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">Upgrade Successful!</h3>
              <p className="text-sm text-muted-foreground">
                Your subscription has been upgraded to {selectedPlan?.display_name}
              </p>
            </div>
            <Button onClick={onClose} className="w-full">
              Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Crown className="h-5 w-5 text-blue-600" />
            <span>Upgrade Your Plan</span>
          </DialogTitle>
          <DialogDescription>
            Choose a plan that better fits your needs and unlock more features
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Plan Info */}
          {currentPlan && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-800 font-medium">Current Plan</p>
                  <p className="text-lg font-semibold text-blue-900">{currentPlan.display_name}</p>
                  <p className="text-sm text-blue-700">${currentPlan.price_monthly}/month</p>
                </div>
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          )}

          {/* Plan Selection */}
          <PlanSelection
            plans={plans}
            currentPlanId={currentPlan?.id}
            onPlanSelect={handlePlanSelect}
            showUpgrade={true}
          />

          {/* Upgrade Details */}
          {selectedPlan && (
            <div className="space-y-4">
              <h3 className="font-semibold">Upgrade Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cost Breakdown */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">Cost Breakdown</h4>
                  
                  {cost.immediate > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Immediate charge (prorated)</span>
                      <span className="font-medium">${cost.immediate.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-sm">
                    <span>Next billing ({billingPeriod === 'monthly' ? 'monthly' : 'yearly'})</span>
                    <span className="font-medium">
                      ${(billingPeriod === 'monthly' ? selectedPlan.price_monthly : selectedPlan.price_yearly).toFixed(2)}
                    </span>
                  </div>
                  
                  {billingPeriod === 'yearly' && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Monthly equivalent</span>
                        <span className="font-medium">
                          ${(selectedPlan.price_yearly / 12).toFixed(2)}/month
                        </span>
                      </div>
                      {getSavings(selectedPlan) && (
                        <div className="p-2 bg-green-50 border border-green-200 rounded text-sm">
                          <span className="text-green-800 font-medium">
                            Save ${getSavings(selectedPlan)!.amount.toFixed(2)} ({getSavings(selectedPlan)!.percent}% off)
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Feature Comparison */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">New Features</h4>
                  <div className="space-y-2">
                    {selectedPlan.features.map((feature) => (
                      <div key={feature} className="flex items-center space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="capitalize">
                          {feature.replace(/_/g, ' ').replace('api', 'API')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Warning for Downgrades */}
          {!isUpgrade && currentPlan && selectedPlan && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Downgrade Notice</h4>
                  <p className="text-sm text-yellow-700">
                    You may lose access to some features and have reduced usage limits. 
                    Your current data will be preserved, but you might need to adjust your usage.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            
            <div className="flex items-center space-x-2">
              <div className="text-right mr-4">
                {selectedPlan && (
                  <div>
                    <p className="text-sm text-muted-foreground">Total cost</p>
                    <p className="font-semibold">
                      ${(cost.immediate + (billingPeriod === 'monthly' ? selectedPlan.price_monthly : selectedPlan.price_yearly)).toFixed(2)}
                      <span className="text-sm font-normal text-muted-foreground">
                        /{billingPeriod === 'monthly' ? 'month' : 'year'}
                      </span>
                    </p>
                  </div>
                )}
              </div>
              
              <Button
                onClick={handleConfirmUpgrade}
                disabled={!selectedPlan || loading}
                className={isUpgrade ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}
              >
                {isUpgrade ? (
                  <>
                    <Crown className="h-4 w-4 mr-2" />
                    Upgrade to {selectedPlan?.display_name}
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Downgrade to {selectedPlan?.display_name}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
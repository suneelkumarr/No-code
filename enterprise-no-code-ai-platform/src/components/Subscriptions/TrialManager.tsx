import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Clock, 
  Crown, 
  Star,
  Gift,
  TrendingUp,
  Users,
  BarChart3,
  Zap,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface TrialData {
  isActive: boolean;
  daysLeft: number;
  totalDays: number;
  usagePercentage: Record<string, number>;
  features: string[];
  converted: boolean;
}

interface ConversionData {
  probability: number;
  factors: Record<string, number>;
  recommendations: string[];
  userEngagement: number;
}

export function TrialManager() {
  const [trialData, setTrialData] = useState<TrialData | null>(null);
  const [conversionData, setConversionData] = useState<ConversionData | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrialData();
  }, []);

  const loadTrialData = async () => {
    try {
      const [trialResponse, conversionResponse] = await Promise.all([
        fetch('/api/trial-status'),
        fetch('/api/trial-conversion')
      ]);

      const trial = await trialResponse.json();
      const conversion = await conversionResponse.json();

      setTrialData(trial);
      setConversionData(conversion);
    } catch (error) {
      console.error('Failed to load trial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrialStatus = () => {
    if (!trialData) return 'unknown';
    
    const { daysLeft, totalDays } = trialData;
    const percentage = ((totalDays - daysLeft) / totalDays) * 100;
    
    if (daysLeft === 0) return 'expired';
    if (daysLeft <= 1) return 'ending';
    if (daysLeft <= 3) return 'warning';
    if (percentage > 50) return 'halfway';
    return 'active';
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'expired':
        return { 
          color: 'text-red-600 bg-red-50 border-red-200', 
          icon: AlertTriangle,
          title: 'Trial Expired',
          description: 'Your trial has ended. Subscribe to continue using premium features.'
        };
      case 'ending':
        return { 
          color: 'text-red-600 bg-red-50 border-red-200', 
          icon: AlertTriangle,
          title: 'Trial Ending Soon',
          description: 'Only 1 day left in your trial. Don\'t lose access to premium features!'
        };
      case 'warning':
        return { 
          color: 'text-orange-600 bg-orange-50 border-orange-200', 
          icon: Clock,
          title: 'Trial Ending',
          description: `Your trial ends in ${trialData?.daysLeft} days. Subscribe now to continue.`
        };
      case 'halfway':
        return { 
          color: 'text-blue-600 bg-blue-50 border-blue-200', 
          icon: TrendingUp,
          title: 'Trial Progress',
          description: `You're halfway through your trial. Consider subscribing to lock in your benefits.`
        };
      default:
        return { 
          color: 'text-green-600 bg-green-50 border-green-200', 
          icon: CheckCircle,
          title: 'Trial Active',
          description: `Enjoy ${trialData?.daysLeft} days left in your trial period.`
        };
    }
  };

  const handleUpgrade = async () => {
    try {
      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'pro', source: 'trial_conversion' })
      });

      if (response.ok) {
        // Redirect to success page or show success message
        window.location.href = '/subscription/success';
      }
    } catch (error) {
      console.error('Failed to create subscription:', error);
    }
  };

  const getConversionProbability = () => {
    if (!conversionData) return 0;
    return Math.round(conversionData.probability * 100);
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'text-green-600';
    if (probability >= 60) return 'text-blue-600';
    if (probability >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!trialData?.isActive) {
    return (
      <div className="text-center py-12">
        <Gift className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Active Trial</h2>
        <p className="text-muted-foreground mb-6">Start your free trial to explore premium features</p>
        <Button>
          <Crown className="h-4 w-4 mr-2" />
          Start Free Trial
        </Button>
      </div>
    );
  }

  const status = getTrialStatus();
  const statusConfig = getStatusConfig(status);
  const StatusIcon = statusConfig.icon;
  const conversionProbability = getConversionProbability();

  return (
    <div className="space-y-6">
      {/* Trial Status Card */}
      <Card className={statusConfig.color}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <StatusIcon className="h-6 w-6" />
              <div>
                <CardTitle className="text-lg">{statusConfig.title}</CardTitle>
                <CardDescription>{statusConfig.description}</CardDescription>
              </div>
            </div>
            
            {status !== 'expired' && (
              <Button onClick={() => setShowUpgradeModal(true)} className="bg-white text-black hover:bg-gray-100">
                <Crown className="h-4 w-4 mr-2" />
                Subscribe Now
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Trial Progress</span>
                <span>{trialData.totalDays - trialData.daysLeft}/{trialData.totalDays} days</span>
              </div>
              <Progress 
                value={((trialData.totalDays - trialData.daysLeft) / trialData.totalDays) * 100} 
                className="h-2"
              />
            </div>

            {/* Time Left */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{trialData.daysLeft}</p>
                <p className="text-sm text-muted-foreground">Days Left</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{trialData.totalDays}</p>
                <p className="text-sm text-muted-foreground">Total Days</p>
              </div>
              <div>
                <p className={`text-2xl font-bold ${getProbabilityColor(conversionProbability)}`}>
                  {conversionProbability}%
                </p>
                <p className="text-sm text-muted-foreground">Likely to Convert</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage and Engagement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature Usage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="h-5 w-5" />
              <span>Premium Features Used</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(trialData.usagePercentage).map(([feature, percentage]) => (
                <div key={feature} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">{feature.replace(/_/g, ' ')}</span>
                    <span>{percentage}%</span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              ))}
              
              {trialData.usagePercentage && Object.keys(trialData.usagePercentage).length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No premium features used yet</p>
                  <p className="text-sm">Start exploring to see your usage</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Conversion Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Conversion Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {conversionData ? (
              <div className="space-y-4">
                {/* Probability Score */}
                <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Conversion Probability</p>
                  <p className={`text-3xl font-bold ${getProbabilityColor(conversionProbability)}`}>
                    {conversionProbability}%
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Based on your usage patterns
                  </p>
                </div>

                {/* Factors */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Conversion Factors</h4>
                  {Object.entries(conversionData.factors).map(([factor, score]) => (
                    <div key={factor} className="flex justify-between">
                      <span className="text-sm capitalize">{factor.replace(/_/g, ' ')}</span>
                      <Badge variant={score > 0.5 ? 'default' : 'secondary'}>
                        {Math.round(score * 100)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <Zap className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No conversion data available</p>
                <p className="text-sm">Use more features to get insights</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {conversionData?.recommendations && conversionData.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Personalized Recommendations</CardTitle>
            <CardDescription>Based on your usage patterns and trial behavior</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {conversionData.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trial Benefits */}
      <Card>
        <CardHeader>
          <CardTitle>What You're Getting</CardTitle>
          <CardDescription>All the benefits of our Pro plan during your trial</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {trialData.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm capitalize">{feature.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Crown className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <DialogTitle className="text-center">Continue Your Journey</DialogTitle>
            <DialogDescription className="text-center">
              Subscribe now to keep access to all the premium features you've been using
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Gift className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Special Trial Offer</span>
              </div>
              <p className="text-sm text-green-700">
                First month 50% off for trial users
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Pro Plan (first month)</span>
                <span className="line-through text-muted-foreground">$29.00</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Your Price</span>
                <span className="text-green-600">$14.50</span>
              </div>
            </div>

            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setShowUpgradeModal(false)} className="flex-1">
                Maybe Later
              </Button>
              <Button onClick={handleUpgrade} className="flex-1">
                <Crown className="h-4 w-4 mr-2" />
                Subscribe Now
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
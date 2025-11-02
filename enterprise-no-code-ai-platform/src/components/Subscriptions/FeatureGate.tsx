import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Lock, 
  Unlock, 
  Crown, 
  Star,
  Zap,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface FeatureGateProps {
  featureKey: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
  showUpgradePrompt?: boolean;
}

interface FeatureAccess {
  hasAccess: boolean;
  planName?: string;
  trialDaysLeft?: number;
  upgradeUrl?: string;
}

const featureDescriptions: Record<string, { title: string; description: string; icon: React.ComponentType<any> }> = {
  'advanced_analytics': {
    title: 'Advanced Analytics',
    description: 'Access to detailed analytics, custom dashboards, and data export capabilities',
    icon: Zap
  },
  'priority_support': {
    title: 'Priority Support',
    description: 'Get faster response times and dedicated support from our expert team',
    icon: Crown
  },
  'team_collaboration': {
    title: 'Team Collaboration',
    description: 'Invite team members, share projects, and collaborate in real-time',
    icon: Star
  },
  'api_access': {
    title: 'API Access',
    description: 'Integrate with our platform through our comprehensive API',
    icon: Zap
  },
  'custom_integrations': {
    title: 'Custom Integrations',
    description: 'Access to custom integrations and webhook support',
    icon: Zap
  },
  'sso': {
    title: 'Single Sign-On',
    description: 'Enterprise SSO with SAML and OAuth integration',
    icon: Lock
  },
  'compliance_features': {
    title: 'Compliance Features',
    description: 'Advanced compliance tools, audit logs, and security certifications',
    icon: Lock
  }
};

/**
 * Higher-order component that conditionally renders children based on feature access
 */
export function FeatureGate({ 
  featureKey, 
  fallback, 
  children, 
  showUpgradePrompt = true 
}: FeatureGateProps) {
  const [access, setAccess] = useState<FeatureAccess | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkFeatureAccess();
  }, [featureKey]);

  const checkFeatureAccess = async () => {
    try {
      const response = await fetch(`/api/feature-check/${featureKey}`);
      const data = await response.json();
      setAccess(data);
    } catch (error) {
      console.error('Failed to check feature access:', error);
      setAccess({ hasAccess: false });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  if (!access?.hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    if (showUpgradePrompt) {
      return (
        <>
          <LockedFeatureCard 
            featureKey={featureKey} 
            onUpgrade={() => setShowModal(true)}
          />
          
          <UpgradeModal 
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            featureKey={featureKey}
            currentPlan={access?.planName}
          />
        </>
      );
    }

    return null;
  }

  return <>{children}</>;
}

/**
 * Component that shows when a feature is locked
 */
function LockedFeatureCard({ featureKey, onUpgrade }: { featureKey: string; onUpgrade: () => void }) {
  const feature = featureDescriptions[featureKey] || {
    title: featureKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    description: 'This feature is available on higher plans',
    icon: Lock
  };

  const Icon = feature.icon;

  return (
    <Card className="border-dashed border-2 border-gray-300">
      <CardContent className="flex items-center justify-center py-8">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="p-3 bg-gray-100 rounded-full">
              <Icon className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{feature.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
          </div>
          <Button onClick={onUpgrade} variant="outline" className="mt-4">
            <Crown className="h-4 w-4 mr-2" />
            Upgrade to Unlock
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Modal for prompting upgrades
 */
function UpgradeModal({ 
  isOpen, 
  onClose, 
  featureKey, 
  currentPlan 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  featureKey: string; 
  currentPlan?: string;
}) {
  const feature = featureDescriptions[featureKey];

  const getRequiredPlan = () => {
    // This would typically be configured based on feature requirements
    const featurePlanMap: Record<string, string> = {
      'advanced_analytics': 'pro',
      'priority_support': 'pro',
      'team_collaboration': 'pro',
      'api_access': 'pro',
      'custom_integrations': 'enterprise',
      'sso': 'enterprise',
      'compliance_features': 'enterprise'
    };
    
    return featurePlanMap[featureKey] || 'pro';
  };

  const requiredPlan = getRequiredPlan();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Lock className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <DialogTitle className="text-center">Upgrade Required</DialogTitle>
          <DialogDescription className="text-center">
            {feature?.title} is available on the {requiredPlan.charAt(0).toUpperCase() + requiredPlan.slice(1)} plan
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">What you'll get:</h4>
                <ul className="text-sm text-blue-800 mt-2 space-y-1">
                  <li>• {feature?.title}</li>
                  <li>• Priority support</li>
                  <li>• Advanced features</li>
                  <li>• Higher usage limits</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Maybe Later
            </Button>
            <Button onClick={() => {
              // Navigate to upgrade page
              window.location.href = `/subscription?upgrade=${requiredPlan}&feature=${featureKey}`;
            }} className="flex-1">
              <Crown className="h-4 w-4 mr-2" />
              Upgrade Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Hook to check feature access programmatically
 */
export function useFeatureAccess(featureKey: string) {
  const [access, setAccess] = useState<FeatureAccess | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [featureKey]);

  const checkAccess = async () => {
    try {
      const response = await fetch(`/api/feature-check/${featureKey}`);
      const data = await response.json();
      setAccess(data);
    } catch (error) {
      console.error('Failed to check feature access:', error);
      setAccess({ hasAccess: false });
    } finally {
      setLoading(false);
    }
  };

  return { access, loading, checkAccess };
}

/**
 * Component for rendering a list of features with their access status
 */
export function FeatureList({ features }: { features: string[] }) {
  return (
    <div className="space-y-3">
      {features.map((featureKey) => {
        const feature = featureDescriptions[featureKey] || {
          title: featureKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          description: '',
          icon: CheckCircle
        };

        const Icon = feature.icon;

        return (
          <div key={featureKey} className="flex items-center space-x-3">
            <Icon className="h-5 w-5 text-green-500" />
            <div>
              <p className="font-medium">{feature.title}</p>
              {feature.description && (
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              )}
            </div>
            <Badge variant="secondary" className="ml-auto">
              Included
            </Badge>
          </div>
        );
      })}
    </div>
  );
}
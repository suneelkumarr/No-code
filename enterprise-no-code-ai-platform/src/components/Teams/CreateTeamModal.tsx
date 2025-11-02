import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Users, 
  Building, 
  Crown, 
  Zap,
  Shield,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

interface CreateTeamModalProps {
  userId: string;
  onClose: () => void;
  onSubmit: (teamData: any) => void;
}

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started with small teams',
    price: 0,
    features: [
      'Up to 3 team members',
      'Up to 3 projects',
      'Basic AI models',
      'Community support',
      '1GB storage'
    ],
    limits: {
      members: 3,
      projects: 3,
      storage: '1GB'
    }
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'For growing teams that need more power',
    price: 29,
    features: [
      'Up to 25 team members',
      'Unlimited projects',
      'Advanced AI models',
      'Priority support',
      '25GB storage',
      'Analytics & reporting',
      'Custom integrations'
    ],
    limits: {
      members: 25,
      projects: 'unlimited',
      storage: '25GB'
    }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations with advanced needs',
    price: 99,
    features: [
      'Unlimited team members',
      'Unlimited projects',
      'Premium AI models',
      '24/7 dedicated support',
      '500GB storage',
      'Advanced analytics',
      'SSO & compliance',
      'Custom deployments'
    ],
    limits: {
      members: 'unlimited',
      projects: 'unlimited',
      storage: '500GB'
    }
  }
];

const CreateTeamModal: React.FC<CreateTeamModalProps> = ({ userId, onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    plan: 'free',
    settings: {
      requireTwoFactor: false,
      allowPublicProjects: true,
      enableNotifications: true,
      autoArchiveCompleted: false,
      defaultProjectVisibility: 'private'
    }
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSettingChange = (setting: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [setting]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      onSubmit(formData);
    } catch (error) {
      console.error('Failed to create team:', error);
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        return formData.name.trim().length > 0;
      case 2:
        return formData.plan !== '';
      case 3:
        return true; // Settings step is optional
      default:
        return false;
    }
  };

  const selectedPlan = PLANS.find(plan => plan.id === formData.plan);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Create New Team
          </DialogTitle>
          <DialogDescription>
            Set up your team to start collaborating on AI projects
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3].map((stepNumber) => (
            <div key={stepNumber} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                step >= stepNumber 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : 'border-gray-300 text-gray-400'
              }`}>
                {step > stepNumber ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <span className="text-sm font-medium">{stepNumber}</span>
                )}
              </div>
              <span className={`ml-2 text-sm ${
                step >= stepNumber ? 'text-blue-600 font-medium' : 'text-gray-400'
              }`}>
                {stepNumber === 1 ? 'Basic Info' : stepNumber === 2 ? 'Plan' : 'Settings'}
              </span>
              {stepNumber < 3 && (
                <ArrowRight className="h-4 w-4 text-gray-300 mx-4" />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Team Information</CardTitle>
                  <CardDescription>
                    Provide basic information about your team
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Team Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., AI Development Team"
                      className="mt-1"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Choose a descriptive name for your team
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe what your team does..."
                      className="mt-1"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Optional: Help others understand your team's purpose
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Choose Your Plan</CardTitle>
                  <CardDescription>
                    Select the plan that best fits your team's needs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    {PLANS.map((plan) => (
                      <Card 
                        key={plan.id}
                        className={`cursor-pointer transition-all ${
                          formData.plan === plan.id
                            ? 'ring-2 ring-blue-500 border-blue-500'
                            : 'hover:border-gray-300'
                        }`}
                        onClick={() => handleInputChange('plan', plan.id)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">{plan.name}</CardTitle>
                            {plan.id === 'professional' && (
                              <Badge variant="default">Popular</Badge>
                            )}
                          </div>
                          <div className="flex items-baseline">
                            <span className="text-2xl font-bold">${plan.price}</span>
                            <span className="text-sm text-gray-500 ml-1">/month</span>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-sm text-gray-600">{plan.description}</p>
                          <ul className="space-y-2">
                            {plan.features.slice(0, 4).map((feature, index) => (
                              <li key={index} className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                                {feature}
                              </li>
                            ))}
                            {plan.features.length > 4 && (
                              <li className="text-xs text-gray-500">
                                +{plan.features.length - 4} more features
                              </li>
                            )}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {selectedPlan && (
                    <Card className="mt-6 bg-blue-50 border-blue-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                          <Crown className="h-5 w-5 text-blue-600" />
                          <div>
                            <h4 className="font-medium text-blue-900">{selectedPlan.name} Plan Selected</h4>
                            <p className="text-sm text-blue-700">
                              {selectedPlan.limits.members} members • {selectedPlan.limits.projects} projects • {selectedPlan.limits.storage} storage
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Team Settings</CardTitle>
                  <CardDescription>
                    Configure default settings for your team
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-gray-600" />
                        <div>
                          <h4 className="font-medium">Require Two-Factor Authentication</h4>
                          <p className="text-sm text-gray-600">
                            Force all team members to enable 2FA for enhanced security
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.settings.requireTwoFactor}
                        onCheckedChange={(checked) => handleSettingChange('requireTwoFactor', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Users className="h-5 w-5 text-gray-600" />
                        <div>
                          <h4 className="font-medium">Allow Public Projects</h4>
                          <p className="text-sm text-gray-600">
                            Enable team members to create publicly visible projects
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.settings.allowPublicProjects}
                        onCheckedChange={(checked) => handleSettingChange('allowPublicProjects', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Zap className="h-5 w-5 text-gray-600" />
                        <div>
                          <h4 className="font-medium">Enable Notifications</h4>
                          <p className="text-sm text-gray-600">
                            Send email notifications for team activities
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.settings.enableNotifications}
                        onCheckedChange={(checked) => handleSettingChange('enableNotifications', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Building className="h-5 w-5 text-gray-600" />
                        <div>
                          <h4 className="font-medium">Auto-archive Completed Projects</h4>
                          <p className="text-sm text-gray-600">
                            Automatically archive projects that haven't been updated in 30 days
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.settings.autoArchiveCompleted}
                        onCheckedChange={(checked) => handleSettingChange('autoArchiveCompleted', checked)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Default Project Visibility</label>
                    <Select 
                      value={formData.settings.defaultProjectVisibility} 
                      onValueChange={(value) => handleSettingChange('defaultProjectVisibility', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private - Only team members</SelectItem>
                        <SelectItem value="team">Team - All team members can see</SelectItem>
                        <SelectItem value="public">Public - Anyone can view</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter className="flex justify-between mt-8">
            <div>
              {step > 1 && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep(step - 1)}
                >
                  Previous
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              
              {step < 3 ? (
                <Button 
                  type="button" 
                  onClick={() => setStep(step + 1)}
                  disabled={!isStepValid(step)}
                >
                  Next
                </Button>
              ) : (
                <Button type="submit" disabled={loading || !isStepValid(step)}>
                  {loading ? 'Creating...' : 'Create Team'}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTeamModal;
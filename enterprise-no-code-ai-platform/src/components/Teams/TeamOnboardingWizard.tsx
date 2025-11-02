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
  Target, 
  Zap,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Crown,
  Shield,
  BarChart3,
  Globe
} from 'lucide-react';

interface TeamOnboardingWizardProps {
  userId: string;
  onComplete: () => void;
  onSkip: () => void;
}

const WELCOME_STEPS = [
  {
    id: 1,
    title: 'Welcome to Team Management!',
    icon: <Users className="h-12 w-12 text-blue-600" />,
    description: 'Let\'s set up your first team to start collaborating on AI projects'
  },
  {
    id: 2,
    title: 'What\'s your team\'s focus?',
    icon: <Target className="h-12 w-12 text-green-600" />,
    description: 'Help us customize the experience for your team'
  },
  {
    id: 3,
    title: 'Invite your team members',
    icon: <Users className="h-12 w-12 text-purple-600" />,
    description: 'Start collaborating right away by inviting colleagues'
  },
  {
    id: 4,
    title: 'You\'re all set!',
    icon: <CheckCircle className="h-12 w-12 text-green-600" />,
    description: 'Your team is ready to start building amazing AI projects'
  }
];

const TEAM_TYPES = [
  {
    id: 'development',
    name: 'AI Development',
    description: 'Building and deploying AI models and applications',
    icon: <Zap className="h-6 w-6" />,
    features: ['Model Training', 'Deployment Pipelines', 'Version Control', 'Testing']
  },
  {
    id: 'research',
    name: 'Research Lab',
    description: 'Conducting AI research and experimentation',
    icon: <BarChart3 className="h-6 w-6" />,
    features: ['Experiment Tracking', 'Paper Collaboration', 'Data Analysis', 'Reproducibility']
  },
  {
    id: 'business',
    name: 'Business Intelligence',
    description: 'Using AI for business insights and automation',
    icon: <Globe className="h-6 w-6" />,
    features: ['Data Analytics', 'Process Automation', 'Reporting', 'Dashboards']
  },
  {
    id: 'consulting',
    name: 'Consulting Services',
    description: 'Providing AI consulting and implementation services',
    icon: <Building className="h-6 w-6" />,
    features: ['Client Projects', 'Resource Sharing', 'Knowledge Base', 'Quality Assurance']
  }
];

const QUICK_ACTIONS = [
  {
    title: 'Create your first project',
    description: 'Start building an AI model or application',
    action: 'Create Project',
    enabled: true
  },
  {
    title: 'Explore AI models',
    description: 'Browse available pre-trained models',
    action: 'Explore Models',
    enabled: true
  },
  {
    title: 'Set up integrations',
    description: 'Connect with your existing tools and services',
    action: 'View Integrations',
    enabled: false
  },
  {
    title: 'Invite team members',
    description: 'Bring your colleagues into the team',
    action: 'Invite Members',
    enabled: true
  }
];

const TeamOnboardingWizard: React.FC<TeamOnboardingWizardProps> = ({ 
  userId, 
  onComplete, 
  onSkip 
}) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [teamData, setTeamData] = useState({
    name: '',
    description: '',
    teamType: '',
    inviteMembers: false,
    memberEmails: ''
  });

  const handleInputChange = (field: string, value: any) => {
    setTeamData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = async () => {
    if (step === 4) {
      await handleComplete();
      return;
    }
    setStep(step + 1);
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      
      // Mock API call to create team
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onComplete();
    } catch (error) {
      console.error('Failed to create team:', error);
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        return true; // Welcome step is always valid
      case 2:
        return teamData.teamType !== '';
      case 3:
        return true; // Team creation step
      case 4:
        return true; // Completion step
      default:
        return false;
    }
  };

  const selectedTeamType = TEAM_TYPES.find(type => type.id === teamData.teamType);

  return (
    <Dialog open={true} onOpenChange={onSkip}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            {WELCOME_STEPS[step - 1].icon}
          </div>
          <DialogTitle className="text-2xl">
            {WELCOME_STEPS[step - 1].title}
          </DialogTitle>
          <DialogDescription className="text-lg">
            {WELCOME_STEPS[step - 1].description}
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-2">
            {WELCOME_STEPS.map((stepItem, index) => (
              <div key={stepItem.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step > stepItem.id 
                    ? 'bg-green-500 text-white' 
                    : step === stepItem.id 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {step > stepItem.id ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-medium">{stepItem.id}</span>
                  )}
                </div>
                {index < WELCOME_STEPS.length - 1 && (
                  <div className={`w-8 h-0.5 mx-2 ${
                    step > stepItem.id ? 'bg-green-500' : 'bg-gray-200'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          {step === 1 && (
            <div className="text-center space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-6 border rounded-lg">
                  <Crown className="h-8 w-8 text-yellow-600 mx-auto mb-3" />
                  <h3 className="font-medium mb-2">Team Collaboration</h3>
                  <p className="text-sm text-gray-600">
                    Work together on AI projects with role-based permissions
                  </p>
                </div>
                <div className="p-6 border rounded-lg">
                  <Shield className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                  <h3 className="font-medium mb-2">Secure & Compliant</h3>
                  <p className="text-sm text-gray-600">
                    Enterprise-grade security with audit logging
                  </p>
                </div>
                <div className="p-6 border rounded-lg">
                  <BarChart3 className="h-8 w-8 text-green-600 mx-auto mb-3" />
                  <h3 className="font-medium mb-2">Analytics & Insights</h3>
                  <p className="text-sm text-gray-600">
                    Track usage, performance, and team productivity
                  </p>
                </div>
              </div>
              
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-medium mb-3">Quick Setup</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium">Team Name</label>
                      <Input
                        value={teamData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="My AI Team"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Short Description</label>
                      <Input
                        value={teamData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="What does your team do?"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">What's your team's primary focus?</h3>
                <p className="text-gray-600">This helps us tailor the experience and suggest relevant features</p>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                {TEAM_TYPES.map((type) => (
                  <Card 
                    key={type.id}
                    className={`cursor-pointer transition-all ${
                      teamData.teamType === type.id
                        ? 'ring-2 ring-blue-500 border-blue-500'
                        : 'hover:border-gray-300'
                    }`}
                    onClick={() => handleInputChange('teamType', type.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        {type.icon}
                        <h4 className="font-medium">{type.name}</h4>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{type.description}</p>
                      <div className="space-y-1">
                        {type.features.map((feature, index) => (
                          <div key={index} className="flex items-center gap-2 text-xs text-gray-500">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {feature}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Team Summary</CardTitle>
                  <CardDescription>Review your team configuration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Team Name</label>
                      <p className="font-medium">{teamData.name || 'My AI Team'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Team Type</label>
                      <div className="flex items-center gap-2">
                        {selectedTeamType?.icon}
                        <p className="font-medium">{selectedTeamType?.name || 'Not selected'}</p>
                      </div>
                    </div>
                  </div>
                  
                  {teamData.description && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Description</label>
                      <p className="text-sm">{teamData.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Invite Team Members</CardTitle>
                  <CardDescription>Start collaborating immediately</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Send invitations now</h4>
                      <p className="text-sm text-gray-600">
                        Add email addresses to send invitations
                      </p>
                    </div>
                    <Switch
                      checked={teamData.inviteMembers}
                      onCheckedChange={(checked) => handleInputChange('inviteMembers', checked)}
                    />
                  </div>
                  
                  {teamData.inviteMembers && (
                    <div>
                      <label className="text-sm font-medium">Email addresses</label>
                      <Textarea
                        value={teamData.memberEmails}
                        onChange={(e) => handleInputChange('memberEmails', e.target.value)}
                        placeholder="colleague1@company.com, colleague2@company.com"
                        className="mt-1"
                        rows={3}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Separate multiple emails with commas
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">Congratulations! Your team is ready</h3>
                <p className="text-gray-600">
                  {teamData.name || 'Your team'} has been created successfully
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {QUICK_ACTIONS.map((action, index) => (
                  <Card key={index} className={action.enabled ? 'cursor-pointer hover:shadow-md' : 'opacity-50'}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{action.title}</h4>
                          <p className="text-sm text-gray-600">{action.description}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          disabled={!action.enabled}
                        >
                          {action.action}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="text-center space-y-4">
                <p className="text-sm text-gray-600">
                  You can always access these features from your dashboard
                </p>
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="secondary">Free Plan</Badge>
                  <span className="text-sm text-gray-500">•</span>
                  <span className="text-sm text-gray-500">3 team members</span>
                  <span className="text-sm text-gray-500">•</span>
                  <span className="text-sm text-gray-500">3 projects</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <div>
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onSkip}>
              Skip Setup
            </Button>
            
            <Button 
              onClick={handleNext}
              disabled={!isStepValid(step) || loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </>
              ) : step === 4 ? (
                'Get Started'
              ) : (
                <>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TeamOnboardingWizard;
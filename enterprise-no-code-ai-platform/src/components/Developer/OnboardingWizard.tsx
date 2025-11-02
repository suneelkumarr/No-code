/**
 * Developer Onboarding Wizard Component
 * Guided onboarding process for new developers
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Key, 
  Code, 
  Book, 
  Zap,
  Rocket,
  Star,
  Award,
  ExternalLink
} from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  optional: boolean;
}

interface DeveloperProfile {
  name: string;
  email: string;
  company: string;
  website: string;
  useCase: string;
  experience: string;
  interests: string[];
}

interface OnboardingWizardProps {
  userId: string;
  onComplete: (profile: DeveloperProfile) => void;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to the Developer Portal',
    description: 'Get started with the marketplace API',
    completed: false,
    optional: false
  },
  {
    id: 'profile',
    title: 'Create Your Developer Profile',
    description: 'Tell us about yourself',
    completed: false,
    optional: false
  },
  {
    id: 'first-api-key',
    title: 'Generate Your First API Key',
    description: 'Create an API key to get started',
    completed: false,
    optional: false
  },
  {
    id: 'quickstart',
    title: 'Quick Start Guide',
    description: 'Learn the basics with our quick start guide',
    completed: false,
    optional: false
  },
  {
    id: 'first-call',
    title: 'Make Your First API Call',
    description: 'Test the API with a simple request',
    completed: false,
    optional: false
  },
  {
    id: 'resources',
    title: 'Explore Resources',
    description: 'Discover SDKs, documentation, and community',
    completed: false,
    optional: true
  },
  {
    id: 'complete',
    title: 'Welcome Aboard!',
    description: 'You\'re ready to start building',
    completed: false,
    optional: false
  }
];

const QUICKSTART_CODE = `import { MarketplaceSDK } from '@marketplace/sdk';

const sdk = new MarketplaceSDK({
  apiKey: 'your-api-key-here',
  baseUrl: 'https://api.marketplace.com'
});

// List all available models
const models = await sdk.models.list({
  limit: 10,
  category: 'text-generation'
});

console.log('Available models:', models);`;

const RESOURCE_CATEGORIES = [
  {
    title: 'SDKs & Libraries',
    items: [
      { name: 'JavaScript SDK', description: 'npm install @marketplace/sdk', icon: '🟨' },
      { name: 'Python SDK', description: 'pip install marketplace-sdk', icon: '🐍' },
      { name: 'Go SDK', description: 'go get github.com/marketplace/sdk-go', icon: '🔷' }
    ]
  },
  {
    title: 'Documentation',
    items: [
      { name: 'API Reference', description: 'Complete API documentation', icon: '📚' },
      { name: 'Integration Guide', description: 'Step-by-step integration guide', icon: '📖' },
      { name: 'Best Practices', description: 'Developer best practices', icon: '⭐' }
    ]
  },
  {
    title: 'Community',
    items: [
      { name: 'Discord Community', description: 'Join our developer Discord', icon: '💬' },
      { name: 'GitHub', description: 'Contribute and report issues', icon: '🐙' },
      { name: 'Blog', description: 'Latest updates and tutorials', icon: '📝' }
    ]
  }
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ 
  userId, 
  onComplete 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState(ONBOARDING_STEPS);
  const [profile, setProfile] = useState<DeveloperProfile>({
    name: '',
    email: '',
    company: '',
    website: '',
    useCase: '',
    experience: '',
    interests: []
  });
  const [apiKey, setApiKey] = useState('');
  const [quickstartCode] = useState(QUICKSTART_CODE);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    // Load existing profile if available
    loadUserProfile();
  }, [userId]);

  const loadUserProfile = async () => {
    // In a real implementation, load from API
    // For now, use mock data
    if (userId) {
      setProfile({
        name: 'John Developer',
        email: 'john@example.com',
        company: 'Acme Corp',
        website: 'https://acme.com',
        useCase: 'Building an AI-powered application',
        experience: 'intermediate',
        interests: ['Machine Learning', 'APIs', 'Integration']
      });
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      // Mark current step as completed
      setSteps(prev => prev.map((step, index) => 
        index === currentStep ? { ...step, completed: true } : step
      ));
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    onComplete(profile);
    // Mark final step as completed
    setSteps(prev => prev.map((step, index) => 
      index === currentStep ? { ...step, completed: true } : step
    ));
  };

  const generateApiKey = async () => {
    // Mock API key generation
    const mockKey = `mk_${Math.random().toString(36).substring(2, 10)}_${Math.random().toString(36).substring(2, 10)}`;
    setApiKey(mockKey);
    
    // Mark API key step as completed
    setSteps(prev => prev.map(step => 
      step.id === 'first-api-key' ? { ...step, completed: true } : step
    ));
  };

  const testApiCall = async () => {
    try {
      // Mock API test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setTestResult({
        success: true,
        message: 'API call successful! You received a list of 15 models.'
      });
      
      // Mark API call step as completed
      setSteps(prev => prev.map(step => 
        step.id === 'first-call' ? { ...step, completed: true } : step
      ));
    } catch (error) {
      setTestResult({
        success: false,
        message: 'API call failed. Please check your API key and try again.'
      });
    }
  };

  const toggleInterest = (interest: string) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  const renderStepContent = () => {
    switch (steps[currentStep].id) {
      case 'welcome':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <Rocket className="w-10 h-10 text-blue-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-4">Welcome to the Developer Portal!</h2>
              <p className="text-lg text-muted-foreground mb-6">
                You're about to embark on an exciting journey building with our AI marketplace API.
                This quick onboarding will get you up and running in just a few minutes.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                <div className="p-4 border rounded-lg">
                  <Key className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-medium">Get API Access</h3>
                  <p className="text-sm text-muted-foreground">Generate your first API key</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <Code className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-medium">Learn the Basics</h3>
                  <p className="text-sm text-muted-foreground">Follow our quick start guide</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <Zap className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-medium">Start Building</h3>
                  <p className="text-sm text-muted-foreground">Make your first API call</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Tell Us About Yourself</h2>
              <p className="text-muted-foreground">
                This helps us provide you with the most relevant resources and support.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="john@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={profile.company}
                  onChange={(e) => setProfile(prev => ({ ...prev, company: e.target.value }))}
                  placeholder="Acme Corp"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={profile.website}
                  onChange={(e) => setProfile(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://acme.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="useCase">What are you building?</Label>
              <Textarea
                id="useCase"
                value={profile.useCase}
                onChange={(e) => setProfile(prev => ({ ...prev, useCase: e.target.value }))}
                placeholder="Describe your project and how you plan to use our API..."
                rows={3}
              />
            </div>
            <div className="space-y-4">
              <Label>Development Experience</Label>
              <div className="grid grid-cols-3 gap-3">
                {['beginner', 'intermediate', 'advanced'].map((level) => (
                  <Button
                    key={level}
                    variant={profile.experience === level ? 'default' : 'outline'}
                    onClick={() => setProfile(prev => ({ ...prev, experience: level }))}
                    className="capitalize"
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <Label>Areas of Interest</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  'Machine Learning',
                  'APIs',
                  'Integration',
                  'Automation',
                  'Analytics',
                  'Deployment'
                ].map((interest) => (
                  <div key={interest} className="flex items-center space-x-2">
                    <Checkbox
                      id={interest}
                      checked={profile.interests.includes(interest)}
                      onCheckedChange={() => toggleInterest(interest)}
                    />
                    <label htmlFor={interest} className="text-sm font-medium">
                      {interest}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'first-api-key':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Generate Your API Key</h2>
              <p className="text-muted-foreground">
                Your API key authenticates your requests and tracks your usage.
              </p>
            </div>
            
            {apiKey ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-800">API Key Generated!</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Your API key has been created and is ready to use.
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <Label className="text-sm font-medium">Your API Key</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="flex-1 p-2 bg-white rounded border text-sm font-mono">
                      {apiKey}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigator.clipboard.writeText(apiKey)}
                    >
                      Copy
                    </Button>
                  </div>
                </div>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <Key className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Keep Your Key Secure</h4>
                      <p className="text-sm text-yellow-700">
                        Store your API key securely and never share it publicly. You can revoke and regenerate keys at any time.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <Key className="w-16 h-16 text-gray-400 mx-auto" />
                <div>
                  <h3 className="text-lg font-medium">Ready to Generate Your API Key?</h3>
                  <p className="text-muted-foreground">
                    Click the button below to generate your first API key
                  </p>
                </div>
                <Button onClick={generateApiKey} size="lg">
                  <Key className="w-4 h-4 mr-2" />
                  Generate API Key
                </Button>
              </div>
            )}
          </div>
        );

      case 'quickstart':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Quick Start Guide</h2>
              <p className="text-muted-foreground">
                Here's a simple example to get you started with the API.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">JavaScript Example</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(quickstartCode)}
                >
                  Copy Code
                </Button>
              </div>
              <div className="relative">
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-auto">
                  <code>{quickstartCode}</code>
                </pre>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">1. Install SDK</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="text-sm">npm install @marketplace/sdk</code>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">2. Import & Initialize</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="text-sm">Import the SDK with your API key</code>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">3. Make API Call</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="text-sm">Call SDK methods to interact with API</code>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">4. Handle Response</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="text-sm">Process the returned data</code>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'first-call':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Make Your First API Call</h2>
              <p className="text-muted-foreground">
                Let's test the API with a simple request to verify everything is working.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Test Request</h4>
                <div className="text-sm space-y-1">
                  <div><strong>Method:</strong> GET</div>
                  <div><strong>Endpoint:</strong> /api/v1/models</div>
                  <div><strong>Description:</strong> List all available models</div>
                </div>
              </div>

              {!testResult ? (
                <div className="text-center">
                  <Button onClick={testApiCall} size="lg" disabled={!apiKey}>
                    <Zap className="w-4 h-4 mr-2" />
                    Test API Call
                  </Button>
                  {!apiKey && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Please complete the API key step first
                    </p>
                  )}
                </div>
              ) : (
                <div className={`p-4 border rounded-lg ${
                  testResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start space-x-2">
                    {testResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    ) : (
                      <ExternalLink className="w-5 h-5 text-red-600 mt-0.5" />
                    )}
                    <div>
                      <h4 className={`font-medium ${
                        testResult.success ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {testResult.success ? 'Success!' : 'Failed'}
                      </h4>
                      <p className={`text-sm ${
                        testResult.success ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {testResult.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'resources':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Explore Resources</h2>
              <p className="text-muted-foreground">
                Here are some helpful resources to continue your journey.
              </p>
            </div>

            <div className="space-y-6">
              {RESOURCE_CATEGORIES.map((category, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle>{category.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {category.items.map((item, itemIndex) => (
                        <div key={itemIndex} className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                          <div className="flex items-start space-x-3">
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Award className="w-10 h-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-4">Congratulations! 🎉</h2>
              <p className="text-lg text-muted-foreground mb-6">
                You've completed the onboarding process and are ready to start building amazing things with our API!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                <div className="p-4 border rounded-lg">
                  <Star className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                  <h3 className="font-medium">API Key Ready</h3>
                  <p className="text-sm text-muted-foreground">You have a secure API key</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <Book className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <h3 className="font-medium">Knowledge</h3>
                  <p className="text-sm text-muted-foreground">You understand the basics</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <Zap className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <h3 className="font-medium">Ready to Build</h3>
                  <p className="text-sm text-muted-foreground">Start your first project</p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    const currentStepData = steps[currentStep];
    
    switch (currentStepData.id) {
      case 'profile':
        return profile.name && profile.email && profile.company && profile.useCase && profile.experience;
      case 'first-api-key':
        return !!apiKey;
      case 'quickstart':
        return true;
      case 'first-call':
        return !!testResult?.success;
      case 'resources':
      case 'welcome':
      case 'complete':
        return true;
      default:
        return false;
    }
  };

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Developer Onboarding</h1>
              <p className="text-muted-foreground">
                Step {currentStep + 1} of {steps.length}
              </p>
            </div>
            <Badge variant="outline">
              {completedSteps}/{steps.length} completed
            </Badge>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          
          {/* Step Indicators */}
          <div className="flex items-center justify-between mt-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step.completed
                    ? 'bg-green-100 text-green-600'
                    : index === currentStep
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {step.completed ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-2 ${
                    steps[index + 1].completed ? 'bg-green-200' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep].title}</CardTitle>
          <CardDescription>{steps[currentStep].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>

        <div className="text-sm text-muted-foreground">
          {steps[currentStep].optional && (
            <Badge variant="secondary">Optional</Badge>
          )}
        </div>

        <Button
          onClick={isLastStep ? handleComplete : handleNext}
          disabled={!canProceed()}
        >
          {isLastStep ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Complete
            </>
          ) : (
            <>
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default OnboardingWizard;

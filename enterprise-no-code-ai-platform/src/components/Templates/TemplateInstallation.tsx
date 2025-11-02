import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Download, 
  Settings, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Play,
  Pause,
  RefreshCw,
  ExternalLink,
  FileText,
  Code,
  Database,
  Server,
  Globe,
  ArrowLeft,
  ArrowRight,
  Zap,
  Shield,
  Monitor
} from 'lucide-react';

interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  preview_images: string[];
  tech_stack: string[];
  installation_type: string;
  requirements?: string;
  dependencies: string[];
  is_free: boolean;
  price: number;
  currency: string;
}

interface InstallationStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  progress?: number;
  error?: string;
}

interface TemplateInstallationProps {
  template: Template;
  onClose?: () => void;
  onComplete?: (installation: any) => void;
  onCancel?: () => void;
}

export const TemplateInstallation: React.FC<TemplateInstallationProps> = ({
  template,
  onClose,
  onComplete,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [installationConfig, setInstallationConfig] = useState({
    name: template.name,
    workspace_id: '',
    custom_name: '',
    description: '',
    environment: 'production',
    database_type: 'postgresql',
    features: [] as string[],
    advanced_settings: {
      auto_start: true,
      enable_ssl: true,
      backup_enabled: true,
      monitoring_enabled: true
    }
  });
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [installationSteps, setInstallationSteps] = useState<InstallationStep[]>([]);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installationId, setInstallationId] = useState<string | null>(null);
  const [deploymentUrl, setDeploymentUrl] = useState<string | null>(null);

  const steps = [
    { id: 'config', title: 'Configuration', description: 'Configure installation settings' },
    { id: 'features', title: 'Features', description: 'Select additional features' },
    { id: 'install', title: 'Installation', description: 'Install and deploy the template' },
    { id: 'complete', title: 'Complete', description: 'Installation finished' }
  ];

  const availableFeatures = [
    { id: 'analytics', name: 'Analytics Dashboard', description: 'Built-in analytics and reporting' },
    { id: 'auth', name: 'User Authentication', description: 'Complete user management system' },
    { id: 'payments', name: 'Payment Integration', description: 'Stripe and PayPal integration' },
    { id: 'notifications', name: 'Email Notifications', description: 'Automated email notifications' },
    { id: 'api', name: 'REST API', description: 'Complete API endpoints' },
    { id: 'export', name: 'Data Export', description: 'Export data in multiple formats' },
    { id: 'backup', name: 'Auto Backup', description: 'Automated daily backups' },
    { id: 'monitoring', name: 'System Monitoring', description: 'Real-time monitoring and alerts' }
  ];

  useEffect(() => {
    initializeInstallationSteps();
  }, []);

  const initializeInstallationSteps = () => {
    const steps: InstallationStep[] = [
      {
        id: 'validate',
        title: 'Validate Environment',
        description: 'Checking system requirements and dependencies',
        status: 'pending'
      },
      {
        id: 'download',
        title: 'Download Template',
        description: 'Downloading template files and assets',
        status: 'pending'
      },
      {
        id: 'configure',
        title: 'Configure Template',
        description: 'Setting up configuration files',
        status: 'pending'
      },
      {
        id: 'database',
        title: 'Setup Database',
        description: 'Creating database tables and initial data',
        status: 'pending'
      },
      {
        id: 'dependencies',
        title: 'Install Dependencies',
        description: 'Installing required packages and libraries',
        status: 'pending'
      },
      {
        id: 'build',
        title: 'Build Application',
        description: 'Compiling and building the application',
        status: 'pending'
      },
      {
        id: 'deploy',
        title: 'Deploy Application',
        description: 'Deploying to production environment',
        status: 'pending'
      },
      {
        id: 'verify',
        title: 'Verify Installation',
        description: 'Running health checks and tests',
        status: 'pending'
      }
    ];

    setInstallationSteps(steps);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFeatureToggle = (featureId: string) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId) 
        ? prev.filter(f => f !== featureId)
        : [...prev, featureId]
    );
  };

  const startInstallation = async () => {
    try {
      setIsInstalling(true);
      setCurrentStep(2); // Move to installation step

      // Mock installation process
      const mockInstallationId = 'inst_' + Date.now();
      setInstallationId(mockInstallationId);

      // Simulate installation steps
      for (let i = 0; i < installationSteps.length; i++) {
        const step = installationSteps[i];
        
        // Update step status to running
        setInstallationSteps(prev => prev.map((s, index) => 
          index === i ? { ...s, status: 'running' } : s
        ));

        // Simulate step execution time
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Randomly determine if step succeeds
        const success = Math.random() > 0.1; // 90% success rate

        // Update step status
        setInstallationSteps(prev => prev.map((s, index) => 
          index === i 
            ? { 
                ...s, 
                status: success ? 'completed' : 'error',
                progress: success ? 100 : 0,
                error: success ? undefined : 'Connection timeout - please retry'
              }
            : s
        ));

        // If step failed, stop installation
        if (!success && step.id !== 'verify') {
          setIsInstalling(false);
          return;
        }
      }

      // Generate mock deployment URL
      const mockUrl = `https://${template.slug}-${mockInstallationId.substring(0, 8)}.app.ourplatform.com`;
      setDeploymentUrl(mockUrl);

      // Mark installation as complete
      setIsInstalling(false);
      setCurrentStep(3); // Move to completion step

      // Call completion callback
      if (onComplete) {
        onComplete({
          id: mockInstallationId,
          template_id: template.id,
          status: 'installed',
          deployed_url: mockUrl,
          config: installationConfig,
          features: selectedFeatures
        });
      }

    } catch (error) {
      console.error('Installation failed:', error);
      setIsInstalling(false);
    }
  };

  const renderConfigStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Installation Configuration</CardTitle>
        <CardDescription>
          Configure the basic settings for your template installation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">Installation Name</Label>
            <Input
              id="name"
              value={installationConfig.custom_name}
              onChange={(e) => setInstallationConfig(prev => ({
                ...prev,
                custom_name: e.target.value,
                name: e.target.value || template.name
              }))}
              placeholder="My Awesome App"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workspace">Workspace</Label>
            <Input
              id="workspace"
              value={installationConfig.workspace_id}
              onChange={(e) => setInstallationConfig(prev => ({
                ...prev,
                workspace_id: e.target.value
              }))}
              placeholder="Select workspace"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={installationConfig.description}
            onChange={(e) => setInstallationConfig(prev => ({
              ...prev,
              description: e.target.value
            }))}
            placeholder="Brief description of your installation..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="environment">Environment</Label>
            <select
              id="environment"
              value={installationConfig.environment}
              onChange={(e) => setInstallationConfig(prev => ({
                ...prev,
                environment: e.target.value
              }))}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="database">Database Type</Label>
            <select
              id="database"
              value={installationConfig.database_type}
              onChange={(e) => setInstallationConfig(prev => ({
                ...prev,
                database_type: e.target.value
              }))}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="postgresql">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="mongodb">MongoDB</option>
              <option value="sqlite">SQLite</option>
            </select>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Security & Compliance</h4>
              <p className="text-sm text-blue-700 mt-1">
                All installations are automatically secured with SSL certificates, 
                environment isolation, and regular security updates.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderFeaturesStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Optional Features</CardTitle>
        <CardDescription>
          Select additional features to include in your installation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableFeatures.map((feature) => (
            <div
              key={feature.id}
              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedFeatures.includes(feature.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleFeatureToggle(feature.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-5 h-5 rounded border-2 mt-0.5 ${
                  selectedFeatures.includes(feature.id)
                    ? 'bg-blue-500 border-blue-500'
                    : 'border-gray-300'
                }`}>
                  {selectedFeatures.includes(feature.id) && (
                    <CheckCircle className="w-3 h-3 text-white m-0.5" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{feature.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Selected Features</h4>
          <div className="flex flex-wrap gap-2">
            {selectedFeatures.map((featureId) => {
              const feature = availableFeatures.find(f => f.id === featureId);
              return feature ? (
                <Badge key={featureId} variant="secondary">
                  {feature.name}
                </Badge>
              ) : null;
            })}
            {selectedFeatures.length === 0 && (
              <p className="text-sm text-gray-500">No additional features selected</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderInstallationStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Installation Progress</CardTitle>
        <CardDescription>
          Your template is being installed and configured
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {installationSteps.map((step, index) => (
            <div key={step.id} className="flex items-start gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step.status === 'completed' ? 'bg-green-500' :
                step.status === 'running' ? 'bg-blue-500' :
                step.status === 'error' ? 'bg-red-500' :
                'bg-gray-300'
              }`}>
                {step.status === 'completed' && (
                  <CheckCircle className="w-5 h-5 text-white" />
                )}
                {step.status === 'running' && (
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                )}
                {step.status === 'error' && (
                  <AlertCircle className="w-5 h-5 text-white" />
                )}
                {step.status === 'pending' && (
                  <span className="text-gray-600 text-sm">{index + 1}</span>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{step.title}</h4>
                  {step.status === 'running' && (
                    <Badge variant="secondary">In Progress</Badge>
                  )}
                  {step.status === 'completed' && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Complete
                    </Badge>
                  )}
                  {step.status === 'error' && (
                    <Badge variant="secondary" className="bg-red-100 text-red-800">
                      Failed
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-600">{step.description}</p>
                
                {step.status === 'running' && (
                  <Progress value={step.progress || 0} className="mt-2" />
                )}
                
                {step.error && (
                  <p className="text-sm text-red-600 mt-1">{step.error}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {installationId && !isInstalling && (
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Installation Complete!</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderCompletionStep = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-500" />
          Installation Successful
        </CardTitle>
        <CardDescription>
          Your template has been successfully installed and deployed
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {deploymentUrl && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-green-900">Your Application is Live</h4>
                <p className="text-sm text-green-700 mt-1">
                  Your template is now running and accessible at:
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(deploymentUrl, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open App
              </Button>
            </div>
            <div className="mt-3">
              <code className="text-sm bg-white px-2 py-1 rounded border">
                {deploymentUrl}
              </code>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button variant="outline" className="h-20 flex-col">
            <Settings className="w-6 h-6 mb-2" />
            <span>Manage Installation</span>
          </Button>
          
          <Button variant="outline" className="h-20 flex-col">
            <Monitor className="w-6 h-6 mb-2" />
            <span>View Analytics</span>
          </Button>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Next Steps:</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Review the documentation
            </li>
            <li className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Customize your application
            </li>
            <li className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Configure your database settings
            </li>
            <li className="flex items-center gap-2">
              <Server className="w-4 h-4" />
              Set up monitoring and alerts
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            {onClose && currentStep > 0 && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Install Template</h1>
              <p className="text-gray-600">Installing: {template.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-2 ${
                  index <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index < currentStep ? 'bg-blue-500 text-white' :
                    index === currentStep ? 'bg-blue-100 text-blue-600' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {index < currentStep ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span className="hidden sm:block text-sm font-medium">
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`hidden sm:block w-12 h-0.5 mx-4 ${
                    index < currentStep ? 'bg-blue-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Template Summary */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <img
                src={template.preview_images[0]}
                alt={template.name}
                className="w-24 h-24 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h2 className="text-xl font-bold">{template.name}</h2>
                <p className="text-gray-600 mt-1">{template.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {template.tech_stack.slice(0, 3).map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                  {template.tech_stack.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{template.tech_stack.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {template.is_free ? 'Free' : `$${template.price}`}
                </div>
                <p className="text-sm text-gray-500">One-time payment</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step Content */}
        {currentStep === 0 && renderConfigStep()}
        {currentStep === 1 && renderFeaturesStep()}
        {currentStep === 2 && renderInstallationStep()}
        {currentStep === 3 && renderCompletionStep()}

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <div>
            {currentStep > 0 && currentStep < 3 && !isInstalling && (
              <Button variant="outline" onClick={handlePrevious}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            )}
          </div>

          <div>
            {currentStep < 2 && (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
            
            {currentStep === 1 && (
              <Button onClick={startInstallation}>
                <Download className="w-4 h-4 mr-2" />
                Start Installation
              </Button>
            )}
            
            {currentStep === 3 && (
              <Button onClick={onClose}>
                Done
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
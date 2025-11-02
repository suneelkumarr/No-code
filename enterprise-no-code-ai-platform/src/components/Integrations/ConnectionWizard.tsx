import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Zap,
  Key,
  TestTube,
  Settings,
  Globe,
  Shield,
  CheckCircle,
  AlertTriangle,
  Clock,
  Play,
  Pause,
  RefreshCw,
  Info,
  ExternalLink
} from 'lucide-react';

interface ConnectionWizardProps {
  template?: any;
  onComplete: (config: any) => void;
  onCancel: () => void;
}

const ConnectionWizard: React.FC<ConnectionWizardProps> = ({
  template,
  onComplete,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [config, setConfig] = useState({
    name: '',
    description: '',
    environment: 'production',
    auth_type: 'api_key',
    api_key: '',
    webhook_url: '',
    sync_frequency: 15,
    enable_notifications: false
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const steps = [
    { id: 'basic', title: 'Basic Setup', icon: Settings },
    { id: 'authentication', title: 'Authentication', icon: Key },
    { id: 'configuration', title: 'Configuration', icon: Globe },
    { id: 'testing', title: 'Testing & Save', icon: TestTube }
  ];

  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    
    // Simulate API test
    setTimeout(() => {
      const success = Math.random() > 0.3;
      setTestResult({
        success,
        message: success 
          ? 'Connection test successful! All parameters are valid.' 
          : 'Connection test failed. Please check your API key and try again.',
        details: success 
          ? { responseTime: '250ms', status: '200 OK', data: { connected: true } }
          : { error: 'Authentication failed', status: '401 Unauthorized' }
      });
      setTesting(false);
    }, 2000);
  };

  const handleComplete = () => {
    onComplete(config);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return config.name.trim() !== '';
      case 1:
        return config.auth_type === 'none' || config.api_key.trim() !== '';
      case 2:
        return true;
      case 3:
        return testResult?.success === true;
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Connection Name</Label>
              <Input
                id="name"
                value={config.name}
                onChange={(e) => handleConfigChange('name', e.target.value)}
                placeholder="My Connection"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={config.description}
                onChange={(e) => handleConfigChange('description', e.target.value)}
                placeholder="Describe this connection (optional)"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="environment">Environment</Label>
              <Select value={config.environment} onValueChange={(val) => handleConfigChange('environment', val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Authentication Type</Label>
              <Select value={config.auth_type} onValueChange={(val) => handleConfigChange('auth_type', val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="api_key">API Key</SelectItem>
                  <SelectItem value="oauth2">OAuth 2.0</SelectItem>
                  <SelectItem value="basic_auth">Basic Auth</SelectItem>
                  <SelectItem value="bearer_token">Bearer Token</SelectItem>
                  <SelectItem value="none">No Authentication</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.auth_type !== 'none' && config.auth_type !== 'oauth2' && (
              <div className="space-y-2">
                <Label htmlFor="api_key">
                  {config.auth_type === 'basic_auth' ? 'Username' : 
                   config.auth_type === 'bearer_token' ? 'Bearer Token' : 'API Key'}
                </Label>
                <Input
                  id="api_key"
                  type={config.auth_type === 'basic_auth' ? 'text' : 'password'}
                  value={config.api_key}
                  onChange={(e) => handleConfigChange('api_key', e.target.value)}
                  placeholder={`Enter your ${config.auth_type === 'basic_auth' ? 'username' : 
                    config.auth_type === 'bearer_token' ? 'token' : 'API key'}`}
                />
              </div>
            )}

            {config.auth_type === 'basic_auth' && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={config.password || ''}
                  onChange={(e) => handleConfigChange('password', e.target.value)}
                  placeholder="Enter your password"
                />
              </div>
            )}

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <Info className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Security Notice</span>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                Your credentials are encrypted and stored securely. They will only be used for 
                authenticating with the specified service.
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sync_frequency">Sync Frequency</Label>
              <Select 
                value={config.sync_frequency.toString()} 
                onValueChange={(val) => handleConfigChange('sync_frequency', parseInt(val))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">Every 5 minutes</SelectItem>
                  <SelectItem value="15">Every 15 minutes</SelectItem>
                  <SelectItem value="30">Every 30 minutes</SelectItem>
                  <SelectItem value="60">Every hour</SelectItem>
                  <SelectItem value="360">Every 6 hours</SelectItem>
                  <SelectItem value="1440">Daily</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="webhook_url">Webhook URL (Optional)</Label>
              <Input
                id="webhook_url"
                value={config.webhook_url}
                onChange={(e) => handleConfigChange('webhook_url', e.target.value)}
                placeholder="https://your-webhook-url.com/notifications"
              />
              <p className="text-sm text-gray-600">
                Receive real-time notifications about integration events
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="enable_notifications">Enable Notifications</Label>
                <p className="text-sm text-gray-600">
                  Receive email notifications for important events
                </p>
              </div>
              <Switch
                checked={config.enable_notifications}
                onCheckedChange={(checked) => handleConfigChange('enable_notifications', checked)}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Configuration Summary</h3>
              
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Connection Name:</span>
                  <span>{config.name || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Environment:</span>
                  <Badge variant="outline">{config.environment}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Authentication:</span>
                  <span>{config.auth_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Sync Frequency:</span>
                  <span>Every {config.sync_frequency} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Notifications:</span>
                  <span>{config.enable_notifications ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Test Connection</h3>
              <p className="text-gray-600">
                Test your connection to ensure everything is configured correctly.
              </p>
              
              <Button 
                onClick={handleTest} 
                disabled={testing}
                className="flex items-center space-x-2"
              >
                {testing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span>{testing ? 'Testing...' : 'Test Connection'}</span>
              </Button>

              {testResult && (
                <div className={`p-4 rounded-lg border ${
                  testResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center space-x-2 mb-2">
                    {testResult.success ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      testResult.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {testResult.success ? 'Test Passed' : 'Test Failed'}
                    </span>
                  </div>
                  <p className={`text-sm ${
                    testResult.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {testResult.message}
                  </p>
                  {testResult.details && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm font-medium">
                        View Details
                      </summary>
                      <pre className="mt-2 p-2 bg-white rounded border text-xs overflow-auto">
                        {JSON.stringify(testResult.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={true} onOpenChange={() => onCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Integration Connection</DialogTitle>
          <DialogDescription>
            Set up a new integration connection using the {template?.name || 'selected'} template
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              const isActive = currentStep === index;
              const isCompleted = currentStep > index;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
                    isActive ? 'bg-blue-100 text-blue-600' : 
                    isCompleted ? 'bg-green-100 text-green-600' : 
                    'bg-gray-100 text-gray-600'
                  }`}>
                    <IconComponent className="h-4 w-4" />
                    <span className="text-sm font-medium">{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-8 h-0.5 mx-2 ${
                      isCompleted ? 'bg-green-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button 
              variant="outline" 
              onClick={() => onCancel()}
            >
              Cancel
            </Button>
            
            <div className="flex items-center space-x-2">
              {currentStep > 0 && (
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(currentStep - 1)}
                >
                  Previous
                </Button>
              )}
              
              {currentStep < steps.length - 1 ? (
                <Button 
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={!canProceed()}
                >
                  Next
                </Button>
              ) : (
                <Button 
                  onClick={handleComplete}
                  disabled={!canProceed()}
                >
                  Create Connection
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConnectionWizard;
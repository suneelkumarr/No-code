import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Building2, 
  Users, 
  Settings, 
  Shield, 
  CheckCircle,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import { TenantConfig } from '../../types/multiTenant';

interface TenantCreationForm {
  name: string;
  subdomain: string;
  adminEmail: string;
  adminName: string;
  description: string;
  timezone: string;
  language: string;
  currency: string;
  plan: 'basic' | 'professional' | 'enterprise';
  features: string[];
  integrations: string[];
  security: {
    twoFactorRequired: boolean;
    auditLogging: boolean;
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSymbols: boolean;
      preventReuse: number;
    };
  };
  customBranding: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
  };
  limits: {
    storageGB: number;
    users: number;
    apiCalls: number;
    workflows: number;
    models: number;
  };
}

interface TenantCreationProps {
  onSubmit: (tenant: Partial<TenantConfig>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const TenantCreation: React.FC<TenantCreationProps> = ({ onSubmit, onCancel, isLoading = false }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<TenantCreationForm>({
    name: '',
    subdomain: '',
    adminEmail: '',
    adminName: '',
    description: '',
    timezone: 'UTC',
    language: 'en',
    currency: 'USD',
    plan: 'professional',
    features: [],
    integrations: [],
    security: {
      twoFactorRequired: false,
      auditLogging: true,
      sessionTimeout: 3600,
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSymbols: false,
        preventReuse: 3
      }
    },
    customBranding: {
      logo: '',
      primaryColor: '#3b82f6',
      secondaryColor: '#10b981',
      fontFamily: 'Inter'
    },
    limits: {
      storageGB: 100,
      users: 100,
      apiCalls: 50000,
      workflows: 50,
      models: 10
    }
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const availableFeatures = [
    'analytics', 'workflows', 'ai-models', 'data-connectors', 
    'real-time-streaming', 'governance', 'model-marketplace'
  ];

  const availableIntegrations = [
    'salesforce', 'slack', 'github', 'jira', 'google-workspace',
    'microsoft-365', 'snowflake', 'databricks', 'Tableau', 'PowerBI'
  ];

  const planOptions = [
    {
      id: 'basic',
      name: 'Basic',
      price: '$99/month',
      limits: { storageGB: 50, users: 50, apiCalls: 25000, workflows: 25, models: 5 }
    },
    {
      id: 'professional',
      name: 'Professional',
      price: '$299/month',
      limits: { storageGB: 200, users: 200, apiCalls: 100000, workflows: 100, models: 20 }
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      limits: { storageGB: 1000, users: 1000, apiCalls: 500000, workflows: 500, models: 100 }
    }
  ];

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = 'Tenant name is required';
        if (!formData.subdomain.trim()) newErrors.subdomain = 'Subdomain is required';
        if (!formData.adminEmail.trim()) newErrors.adminEmail = 'Admin email is required';
        if (!formData.adminName.trim()) newErrors.adminName = 'Admin name is required';
        if (formData.subdomain && !/^[a-z0-9-]+$/.test(formData.subdomain)) {
          newErrors.subdomain = 'Subdomain can only contain lowercase letters, numbers, and hyphens';
        }
        break;
      case 2:
        // Add validation for plan selection
        break;
      case 3:
        // Add validation for features and integrations
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    try {
      const tenantConfig: Partial<TenantConfig> = {
        name: formData.name,
        subdomain: formData.subdomain,
        status: 'pending',
        settings: {
          databaseSchema: `tenant_${formData.subdomain.replace(/-/g, '_')}`,
          timezone: formData.timezone,
          language: formData.language,
          currency: formData.currency,
          branding: {
            logo: formData.customBranding.logo,
            primaryColor: formData.customBranding.primaryColor,
            secondaryColor: formData.customBranding.secondaryColor,
            fontFamily: formData.customBranding.fontFamily
          },
          features: formData.features,
          integrations: formData.integrations,
          security: formData.security,
          authenticationMethods: ['email'],
          dataRetention: 365,
          customDomains: formData.plan === 'enterprise' ? 10 : 3
        },
        limits: formData.limits,
        customizations: {
          customFields: {},
          workflows: {},
          reports: {},
          dashboards: {}
        }
      };

      await onSubmit(tenantConfig);
    } catch (error) {
      console.error('Failed to create tenant:', error);
    }
  };

  const updatePlan = (planId: string) => {
    const plan = planOptions.find(p => p.id === planId);
    if (plan) {
      setFormData({
        ...formData,
        plan: planId as any,
        limits: { ...plan.limits }
      });
    }
  };

  const toggleFeature = (feature: string) => {
    setFormData({
      ...formData,
      features: formData.features.includes(feature)
        ? formData.features.filter(f => f !== feature)
        : [...formData.features, feature]
    });
  };

  const toggleIntegration = (integration: string) => {
    setFormData({
      ...formData,
      integrations: formData.integrations.includes(integration)
        ? formData.integrations.filter(i => i !== integration)
        : [...formData.integrations, integration]
    });
  };

  const totalSteps = 4;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <Building2 className="h-12 w-12 text-blue-600 mx-auto" />
        <h1 className="text-3xl font-bold text-gray-900">Create New Tenant</h1>
        <p className="text-gray-600">Set up a new tenant with custom configuration</p>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Step {currentStep} of {totalSteps}</span>
          <span>{Math.round((currentStep / totalSteps) * 100)}% Complete</span>
        </div>
        <Progress value={(currentStep / totalSteps) * 100} className="w-full" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {currentStep === 1 && 'Basic Information'}
            {currentStep === 2 && 'Plan & Limits'}
            {currentStep === 3 && 'Features & Integrations'}
            {currentStep === 4 && 'Security & Branding'}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Enter the basic information for your new tenant'}
            {currentStep === 2 && 'Select a plan and configure resource limits'}
            {currentStep === 3 && 'Choose features and integrations to enable'}
            {currentStep === 4 && 'Configure security settings and branding'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Tenant Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Acme Corporation"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="subdomain">Subdomain *</Label>
                <div className="flex">
                  <Input
                    id="subdomain"
                    value={formData.subdomain}
                    onChange={(e) => setFormData({ ...formData, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    placeholder="acme"
                    className={`rounded-r-none ${errors.subdomain ? 'border-red-500' : ''}`}
                  />
                  <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                    .platform.com
                  </span>
                </div>
                {errors.subdomain && <p className="text-sm text-red-600">{errors.subdomain}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminName">Admin Name *</Label>
                <Input
                  id="adminName"
                  value={formData.adminName}
                  onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                  placeholder="John Doe"
                  className={errors.adminName ? 'border-red-500' : ''}
                />
                {errors.adminName && <p className="text-sm text-red-600">{errors.adminName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail">Admin Email *</Label>
                <Input
                  id="adminEmail"
                  type="email"
                  value={formData.adminEmail}
                  onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                  placeholder="admin@acme.com"
                  className={errors.adminEmail ? 'border-red-500' : ''}
                />
                {errors.adminEmail && <p className="text-sm text-red-600">{errors.adminEmail}</p>}
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the tenant's purpose"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={formData.timezone} onValueChange={(value) => setFormData({ ...formData, timezone: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                    <SelectItem value="Europe/London">London</SelectItem>
                    <SelectItem value="Europe/Berlin">Berlin</SelectItem>
                    <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={formData.language} onValueChange={(value) => setFormData({ ...formData, language: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="it">Italian</SelectItem>
                    <SelectItem value="pt">Portuguese</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Plan & Limits */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {planOptions.map((plan) => (
                  <Card 
                    key={plan.id} 
                    className={`cursor-pointer transition-all ${
                      formData.plan === plan.id ? 'ring-2 ring-blue-600 bg-blue-50' : 'hover:shadow-md'
                    }`}
                    onClick={() => updatePlan(plan.id)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {plan.name}
                        {formData.plan === plan.id && <CheckCircle className="h-5 w-5 text-blue-600" />}
                      </CardTitle>
                      <CardDescription className="text-2xl font-bold">{plan.price}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Storage:</span>
                          <span>{plan.limits.storageGB} GB</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Users:</span>
                          <span>{plan.limits.users}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>API Calls:</span>
                          <span>{plan.limits.apiCalls.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Workflows:</span>
                          <span>{plan.limits.workflows}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Models:</span>
                          <span>{plan.limits.models}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Custom Limits (Professional & Enterprise only)</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="storage">Storage (GB)</Label>
                    <Input
                      id="storage"
                      type="number"
                      value={formData.limits.storageGB}
                      onChange={(e) => setFormData({
                        ...formData,
                        limits: { ...formData.limits, storageGB: parseInt(e.target.value) }
                      })}
                      disabled={formData.plan === 'basic'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="users">Users</Label>
                    <Input
                      id="users"
                      type="number"
                      value={formData.limits.users}
                      onChange={(e) => setFormData({
                        ...formData,
                        limits: { ...formData.limits, users: parseInt(e.target.value) }
                      })}
                      disabled={formData.plan === 'basic'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apiCalls">API Calls</Label>
                    <Input
                      id="apiCalls"
                      type="number"
                      value={formData.limits.apiCalls}
                      onChange={(e) => setFormData({
                        ...formData,
                        limits: { ...formData.limits, apiCalls: parseInt(e.target.value) }
                      })}
                      disabled={formData.plan === 'basic'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workflows">Workflows</Label>
                    <Input
                      id="workflows"
                      type="number"
                      value={formData.limits.workflows}
                      onChange={(e) => setFormData({
                        ...formData,
                        limits: { ...formData.limits, workflows: parseInt(e.target.value) }
                      })}
                      disabled={formData.plan === 'basic'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="models">Models</Label>
                    <Input
                      id="models"
                      type="number"
                      value={formData.limits.models}
                      onChange={(e) => setFormData({
                        ...formData,
                        limits: { ...formData.limits, models: parseInt(e.target.value) }
                      })}
                      disabled={formData.plan === 'basic'}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Features & Integrations */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-4">Features</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {availableFeatures.map((feature) => (
                    <div
                      key={feature}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        formData.features.includes(feature)
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleFeature(feature)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium capitalize">{feature.replace(/-/g, ' ')}</span>
                        {formData.features.includes(feature) && (
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Integrations</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {availableIntegrations.map((integration) => (
                    <div
                      key={integration}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        formData.integrations.includes(integration)
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleIntegration(integration)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium capitalize">{integration.replace(/-/g, ' ')}</span>
                        {formData.integrations.includes(integration) && (
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Security & Branding */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Security Settings</h4>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Two-Factor Authentication</Label>
                      <p className="text-sm text-gray-600">Require 2FA for all users</p>
                    </div>
                    <Switch
                      checked={formData.security.twoFactorRequired}
                      onCheckedChange={(checked) => setFormData({
                        ...formData,
                        security: { ...formData.security, twoFactorRequired: checked }
                      })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Audit Logging</Label>
                      <p className="text-sm text-gray-600">Log all user activities</p>
                    </div>
                    <Switch
                      checked={formData.security.auditLogging}
                      onCheckedChange={(checked) => setFormData({
                        ...formData,
                        security: { ...formData.security, auditLogging: checked }
                      })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                    <Input
                      id="sessionTimeout"
                      type="number"
                      value={Math.round(formData.security.sessionTimeout / 60)}
                      onChange={(e) => setFormData({
                        ...formData,
                        security: { ...formData.security, sessionTimeout: parseInt(e.target.value) * 60 }
                      })}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Password Policy</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="minLength">Minimum Length</Label>
                      <Input
                        id="minLength"
                        type="number"
                        value={formData.security.passwordPolicy.minLength}
                        onChange={(e) => setFormData({
                          ...formData,
                          security: {
                            ...formData.security,
                            passwordPolicy: {
                              ...formData.security.passwordPolicy,
                              minLength: parseInt(e.target.value)
                            }
                          }
                        })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="preventReuse">Prevent Reuse (last N passwords)</Label>
                      <Input
                        id="preventReuse"
                        type="number"
                        value={formData.security.passwordPolicy.preventReuse}
                        onChange={(e) => setFormData({
                          ...formData,
                          security: {
                            ...formData.security,
                            passwordPolicy: {
                              ...formData.security.passwordPolicy,
                              preventReuse: parseInt(e.target.value)
                            }
                          }
                        })}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={formData.security.passwordPolicy.requireUppercase}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          security: {
                            ...formData.security,
                            passwordPolicy: {
                              ...formData.security.passwordPolicy,
                              requireUppercase: checked
                            }
                          }
                        })}
                      />
                      <Label>Require Uppercase</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={formData.security.passwordPolicy.requireNumbers}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          security: {
                            ...formData.security,
                            passwordPolicy: {
                              ...formData.security.passwordPolicy,
                              requireNumbers: checked
                            }
                          }
                        })}
                      />
                      <Label>Require Numbers</Label>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Custom Branding</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex items-center space-x-2">
                        <Input
                          id="primaryColor"
                          type="color"
                          value={formData.customBranding.primaryColor}
                          onChange={(e) => setFormData({
                            ...formData,
                            customBranding: { ...formData.customBranding, primaryColor: e.target.value }
                          })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={formData.customBranding.primaryColor}
                          onChange={(e) => setFormData({
                            ...formData,
                            customBranding: { ...formData.customBranding, primaryColor: e.target.value }
                          })}
                          placeholder="#3b82f6"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <div className="flex items-center space-x-2">
                        <Input
                          id="secondaryColor"
                          type="color"
                          value={formData.customBranding.secondaryColor}
                          onChange={(e) => setFormData({
                            ...formData,
                            customBranding: { ...formData.customBranding, secondaryColor: e.target.value }
                          })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={formData.customBranding.secondaryColor}
                          onChange={(e) => setFormData({
                            ...formData,
                            customBranding: { ...formData.customBranding, secondaryColor: e.target.value }
                          })}
                          placeholder="#10b981"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="fontFamily">Font Family</Label>
                    <Select value={formData.customBranding.fontFamily} onValueChange={(value) => setFormData({
                      ...formData,
                      customBranding: { ...formData.customBranding, fontFamily: value }
                    })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Open Sans">Open Sans</SelectItem>
                        <SelectItem value="Lato">Lato</SelectItem>
                        <SelectItem value="Poppins">Poppins</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-6 border-t">
            <div>
              {currentStep > 1 && (
                <Button variant="outline" onClick={handleBack}>
                  Back
                </Button>
              )}
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              {currentStep < totalSteps ? (
                <Button onClick={handleNext}>
                  Next
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={isLoading}>
                  {isLoading ? 'Creating...' : 'Create Tenant'}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TenantCreation;
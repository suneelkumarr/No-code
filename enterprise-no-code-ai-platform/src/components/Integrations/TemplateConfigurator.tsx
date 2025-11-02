import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Settings, 
  Zap, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Eye,
  Download,
  Play,
  Save
} from 'lucide-react';

interface TemplateConfig {
  name: string;
  description: string;
  category: string;
  trigger: {
    type: 'manual' | 'schedule' | 'webhook' | 'file_change' | 'email' | 'database';
    config: Record<string, any>;
  };
  actions: Array<{
    id: string;
    type: string;
    service: string;
    operation: string;
    parameters: Record<string, any>;
    conditions?: Array<{
      field: string;
      operator: string;
      value: any;
    }>;
  }>;
  mapping: Array<{
    source: string;
    target: string;
    transform?: string;
    required: boolean;
  }>;
  validation: {
    requiredFields: string[];
    dataTypes: Record<string, string>;
    customRules: string[];
  };
}

interface TemplateConfiguratorProps {
  serviceType?: string;
  templateType?: string;
  existingConfig?: TemplateConfig;
  onSave: (config: TemplateConfig) => void;
  onTest: (config: TemplateConfig) => Promise<{ success: boolean; errors?: string[] }>;
}

const templateCategories = [
  'Data Sync',
  'Notification',
  'Automation',
  'Integration',
  'Backup',
  'Analysis',
  'Custom'
];

const triggerTypes = [
  { value: 'manual', label: 'Manual Trigger', description: 'Execute when user initiates' },
  { value: 'schedule', label: 'Schedule', description: 'Execute at regular intervals' },
  { value: 'webhook', label: 'Webhook', description: 'Execute on external API call' },
  { value: 'file_change', label: 'File Change', description: 'Execute when file is modified' },
  { value: 'email', label: 'Email', description: 'Execute on email received' },
  { value: 'database', label: 'Database Change', description: 'Execute on database changes' }
];

export function TemplateConfigurator({ 
  serviceType, 
  templateType, 
  existingConfig, 
  onSave, 
  onTest 
}: TemplateConfiguratorProps) {
  const [config, setConfig] = useState<TemplateConfig>(existingConfig || {
    name: '',
    description: '',
    category: '',
    trigger: {
      type: 'manual',
      config: {}
    },
    actions: [],
    mapping: [],
    validation: {
      requiredFields: [],
      dataTypes: {},
      customRules: []
    }
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [testResult, setTestResult] = useState<{ success: boolean; errors?: string[] } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const steps = [
    { id: 1, name: 'Basic Info', description: 'Template name and category' },
    { id: 2, name: 'Trigger', description: 'When to execute the template' },
    { id: 3, name: 'Actions', description: 'What the template will do' },
    { id: 4, name: 'Mapping', description: 'Data field mappings' },
    { id: 5, name: 'Validation', description: 'Data validation rules' },
    { id: 6, name: 'Review', description: 'Review and test configuration' }
  ];

  const progress = (currentStep / steps.length) * 100;

  useEffect(() => {
    if (existingConfig) {
      setConfig(existingConfig);
    }
  }, [existingConfig]);

  const updateConfig = (updates: Partial<TemplateConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
    // Clear errors when updating
    setErrors({});
  };

  const addAction = () => {
    const newAction = {
      id: `action-${Date.now()}`,
      type: '',
      service: serviceType || '',
      operation: '',
      parameters: {},
      conditions: []
    };
    updateConfig({
      actions: [...config.actions, newAction]
    });
  };

  const updateAction = (index: number, updates: any) => {
    const newActions = [...config.actions];
    newActions[index] = { ...newActions[index], ...updates };
    updateConfig({ actions: newActions });
  };

  const removeAction = (index: number) => {
    updateConfig({
      actions: config.actions.filter((_, i) => i !== index)
    });
  };

  const addMapping = () => {
    const newMapping = {
      source: '',
      target: '',
      transform: '',
      required: false
    };
    updateConfig({
      mapping: [...config.mapping, newMapping]
    });
  };

  const updateMapping = (index: number, updates: any) => {
    const newMapping = [...config.mapping];
    newMapping[index] = { ...newMapping[index], ...updates };
    updateConfig({ mapping: newMapping });
  };

  const removeMapping = (index: number) => {
    updateConfig({
      mapping: config.mapping.filter((_, i) => i !== index)
    });
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!config.name.trim()) newErrors.name = 'Template name is required';
        if (!config.category) newErrors.category = 'Category is required';
        break;
      case 2:
        if (!config.trigger.type) newErrors.triggerType = 'Trigger type is required';
        break;
      case 3:
        if (config.actions.length === 0) newErrors.actions = 'At least one action is required';
        config.actions.forEach((action, index) => {
          if (!action.service) newErrors[`action-${index}-service`] = 'Service is required';
          if (!action.operation) newErrors[`action-${index}-operation`] = 'Operation is required';
        });
        break;
      case 4:
        // Mapping validation is optional
        break;
      case 5:
        // Validation rules are optional
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSave = async () => {
    if (!validateStep(currentStep)) return;

    setIsSaving(true);
    try {
      await onSave(config);
    } catch (error) {
      console.error('Failed to save template:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!validateStep(currentStep)) return;

    setIsTesting(true);
    try {
      const result = await onTest(config);
      setTestResult(result);
    } catch (error) {
      setTestResult({ success: false, errors: ['Test execution failed'] });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Template Configuration</h2>
          <p className="text-muted-foreground">
            Configure your integration template with triggers, actions, and validations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleTest}
            disabled={isTesting || currentStep < 3}
          >
            {isTesting ? (
              <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mr-2" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Test Template
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-gray-300 border-t-white rounded-full animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Template
          </Button>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Step {currentStep} of {steps.length}</span>
          <span className="text-sm text-muted-foreground">{steps[currentStep - 1].name}</span>
        </div>
        <Progress value={progress} className="w-full" />
      </div>

      {/* Test Results */}
      {testResult && (
        <Alert className={testResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          {testResult.success ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={testResult.success ? "text-green-800" : "text-red-800"}>
            {testResult.success 
              ? 'Template test passed successfully!' 
              : `Template test failed: ${testResult.errors?.join(', ')}`
            }
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Steps Navigation */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Configuration Steps</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {steps.map((step) => (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(step.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      currentStep === step.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : currentStep > step.id
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        currentStep === step.id
                          ? 'bg-blue-600 text-white'
                          : currentStep > step.id
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {step.id}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{step.name}</div>
                        <div className="text-xs text-muted-foreground">{step.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Step Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>{steps[currentStep - 1].name}</CardTitle>
              <CardDescription>{steps[currentStep - 1].description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Step 1: Basic Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Template Name *</Label>
                      <Input
                        id="name"
                        value={config.name}
                        onChange={(e) => updateConfig({ name: e.target.value })}
                        placeholder="Enter template name"
                        className={errors.name ? 'border-red-500' : ''}
                      />
                      {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={config.category}
                        onValueChange={(value) => updateConfig({ category: value })}
                      >
                        <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {templateCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.category && <p className="text-sm text-red-600">{errors.category}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={config.description}
                      onChange={(e) => updateConfig({ description: e.target.value })}
                      placeholder="Describe what this template does"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Trigger Configuration */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Trigger Type *</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {triggerTypes.map((trigger) => (
                        <div
                          key={trigger.value}
                          onClick={() => updateConfig({ 
                            trigger: { ...config.trigger, type: trigger.value as any } 
                          })}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            config.trigger.type === trigger.value
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium">{trigger.label}</div>
                          <div className="text-sm text-muted-foreground">{trigger.description}</div>
                        </div>
                      ))}
                    </div>
                    {errors.triggerType && <p className="text-sm text-red-600">{errors.triggerType}</p>}
                  </div>

                  {/* Trigger-specific configuration */}
                  {config.trigger.type === 'schedule' && (
                    <div className="space-y-2">
                      <Label>Schedule Configuration</Label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="frequency">Frequency</Label>
                          <Select
                            value={config.trigger.config.frequency || ''}
                            onValueChange={(value) => updateConfig({
                              trigger: {
                                ...config.trigger,
                                config: { ...config.trigger.config, frequency: value }
                              }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="time">Time</Label>
                          <Input
                            id="time"
                            type="time"
                            value={config.trigger.config.time || ''}
                            onChange={(e) => updateConfig({
                              trigger: {
                                ...config.trigger,
                                config: { ...config.trigger.config, time: e.target.value }
                              }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {config.trigger.type === 'webhook' && (
                    <div className="space-y-2">
                      <Label>Webhook Configuration</Label>
                      <Input
                        value={config.trigger.config.secret || ''}
                        onChange={(e) => updateConfig({
                          trigger: {
                            ...config.trigger,
                            config: { ...config.trigger.config, secret: e.target.value }
                          }
                        })}
                        placeholder="Webhook secret key"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Actions Configuration */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Template Actions</h3>
                    <Button onClick={addAction} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Action
                    </Button>
                  </div>
                  
                  {config.actions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No actions configured. Click "Add Action" to get started.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {config.actions.map((action, index) => (
                        <Card key={action.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm">Action {index + 1}</CardTitle>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeAction(index)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Service *</Label>
                                <Input
                                  value={action.service}
                                  onChange={(e) => updateAction(index, { service: e.target.value })}
                                  placeholder="Service name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Operation *</Label>
                                <Input
                                  value={action.operation}
                                  onChange={(e) => updateAction(index, { operation: e.target.value })}
                                  placeholder="Operation name"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Parameters (JSON)</Label>
                              <Textarea
                                value={JSON.stringify(action.parameters, null, 2)}
                                onChange={(e) => {
                                  try {
                                    const params = JSON.parse(e.target.value);
                                    updateAction(index, { parameters: params });
                                  } catch (error) {
                                    // Invalid JSON, don't update
                                  }
                                }}
                                placeholder="Enter parameters as JSON"
                                rows={3}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Data Mapping */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Data Field Mapping</h3>
                    <Button onClick={addMapping} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Mapping
                    </Button>
                  </div>
                  
                  {config.mapping.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No field mappings configured. Click "Add Mapping" to define data mappings.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {config.mapping.map((mapping, index) => (
                        <Card key={index}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm">Mapping {index + 1}</CardTitle>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeMapping(index)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Source Field</Label>
                                <Input
                                  value={mapping.source}
                                  onChange={(e) => updateMapping(index, { source: e.target.value })}
                                  placeholder="source.field.name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Target Field</Label>
                                <Input
                                  value={mapping.target}
                                  onChange={(e) => updateMapping(index, { target: e.target.value })}
                                  placeholder="target.field.name"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Transform Function (optional)</Label>
                              <Input
                                value={mapping.transform || ''}
                                onChange={(e) => updateMapping(index, { transform: e.target.value })}
                                placeholder="e.g., uppercase, date_format, custom_function"
                              />
                            </div>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id={`required-${index}`}
                                checked={mapping.required}
                                onChange={(e) => updateMapping(index, { required: e.target.checked })}
                                className="rounded border-gray-300"
                              />
                              <Label htmlFor={`required-${index}`} className="text-sm">
                                Required field
                              </Label>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 5: Validation Rules */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Data Validation Rules</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Required Fields</Label>
                        <Textarea
                          value={config.validation.requiredFields.join('\n')}
                          onChange={(e) => updateConfig({
                            validation: {
                              ...config.validation,
                              requiredFields: e.target.value.split('\n').filter(field => field.trim())
                            }
                          })}
                          placeholder="field1&#10;field2&#10;field3"
                          rows={4}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Custom Validation Rules</Label>
                        <Textarea
                          value={config.validation.customRules.join('\n')}
                          onChange={(e) => updateConfig({
                            validation: {
                              ...config.validation,
                              customRules: e.target.value.split('\n').filter(rule => rule.trim())
                            }
                          })}
                          placeholder="field > 0&#10;email contains @&#10;date > today"
                          rows={4}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Data Types (JSON format)</Label>
                        <Textarea
                          value={JSON.stringify(config.validation.dataTypes, null, 2)}
                          onChange={(e) => {
                            try {
                              const dataTypes = JSON.parse(e.target.value);
                              updateConfig({
                                validation: {
                                  ...config.validation,
                                  dataTypes
                                }
                              });
                            } catch (error) {
                              // Invalid JSON, don't update
                            }
                          }}
                          placeholder='{ "field1": "string", "field2": "number", "field3": "date" }'
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 6: Review */}
              {currentStep === 6 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium">Template Review</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Basic Information</h4>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                          <div><strong>Name:</strong> {config.name}</div>
                          <div><strong>Category:</strong> {config.category}</div>
                          <div><strong>Description:</strong> {config.description || 'No description'}</div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">Trigger</h4>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                          <div><strong>Type:</strong> {config.trigger.type}</div>
                          {Object.keys(config.trigger.config).length > 0 && (
                            <div><strong>Config:</strong> {JSON.stringify(config.trigger.config)}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Actions ({config.actions.length})</h4>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                          {config.actions.map((action, index) => (
                            <div key={action.id} className="border-l-2 border-blue-200 pl-2">
                              <div><strong>{action.service}.{action.operation}</strong></div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {config.mapping.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Data Mapping ({config.mapping.length})</h4>
                          <div className="bg-gray-50 p-4 rounded-lg space-y-1">
                            {config.mapping.map((mapping, index) => (
                              <div key={index} className="text-sm">
                                {mapping.source} → {mapping.target} {mapping.required && '(required)'}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                >
                  Back
                </Button>
                <Button onClick={handleNext} disabled={currentStep === steps.length}>
                  {currentStep === steps.length ? 'Complete' : 'Next'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
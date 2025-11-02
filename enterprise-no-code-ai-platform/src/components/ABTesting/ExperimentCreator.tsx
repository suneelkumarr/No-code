import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '../ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '../ui/dialog';
import { 
  Alert, 
  AlertDescription, 
  AlertTitle 
} from '../ui/alert';
import { 
  Badge 
} from '../ui/badge';
import { 
  Progress 
} from '../ui/progress';
import { 
  X, 
  Plus, 
  Trash2, 
  Users, 
  Brain, 
  Target, 
  BarChart3,
  Settings,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { ExperimentFormData, VariantFormData, Experiment } from '../../types/abTesting';

interface ExperimentCreatorProps {
  projectId?: string;
  onClose: () => void;
  onExperimentCreated: (experiment: Experiment) => void;
}

export const ExperimentCreator: React.FC<ExperimentCreatorProps> = ({
  projectId,
  onClose,
  onExperimentCreated,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<ExperimentFormData>({
    name: '',
    description: '',
    hypothesis: '',
    experimentType: 'ab_test',
    allocationStrategy: {
      type: 'equal',
      config: {},
    },
    significanceLevel: 0.05,
    minimumSampleSize: 100,
    statisticalPower: 0.8,
    maxDurationDays: 30,
    trafficDistribution: [],
    targetingRules: {},
    exclusionRules: [],
    variants: [
      {
        name: 'control',
        displayName: 'Control',
        description: 'The original version',
        variantType: 'control',
        modelConfig: {},
        trafficAllocation: 50,
        isControl: true,
      },
      {
        name: 'treatment',
        displayName: 'Treatment',
        description: 'The variant to test',
        variantType: 'treatment',
        modelConfig: {},
        trafficAllocation: 50,
        isControl: false,
      },
    ],
  });

  const totalSteps = 4;

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => 
        i === index ? { ...variant, [field]: value } : variant
      ),
    }));
  };

  const addVariant = () => {
    const newVariant: VariantFormData = {
      name: `variant_${formData.variants.length}`,
      displayName: `Variant ${formData.variants.length + 1}`,
      description: '',
      variantType: 'treatment',
      modelConfig: {},
      trafficAllocation: 0,
      isControl: false,
    };

    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, newVariant],
    }));

    // Redistribute traffic allocation
    redistributeTraffic();
  };

  const removeVariant = (index: number) => {
    if (formData.variants.length <= 2) {
      return; // Minimum 2 variants required
    }

    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));

    // Redistribute traffic allocation
    redistributeTraffic();
  };

  const redistributeTraffic = () => {
    const variantCount = formData.variants.length;
    const equalAllocation = 100 / variantCount;

    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map(variant => ({
        ...variant,
        trafficAllocation: equalAllocation,
      })),
    }));
  };

  const setAsControl = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => ({
        ...variant,
        isControl: i === index,
        variantType: i === index ? 'control' : 'treatment',
      })),
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = 'Experiment name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.hypothesis.trim()) newErrors.hypothesis = 'Hypothesis is required';
        break;
      
      case 2:
        if (formData.variants.length < 2) {
          newErrors.variants = 'At least 2 variants are required';
        }
        
        const controlVariants = formData.variants.filter(v => v.isControl);
        if (controlVariants.length !== 1) {
          newErrors.controlVariant = 'Exactly one control variant is required';
        }
        
        const invalidVariants = formData.variants.filter(v => !v.name.trim() || !v.displayName.trim());
        if (invalidVariants.length > 0) {
          newErrors.variantFields = 'All variants must have name and display name';
        }
        break;
      
      case 3:
        const totalTraffic = formData.trafficDistribution.reduce((sum, t) => sum + t.percentage, 0);
        if (Math.abs(totalTraffic - 100) > 0.01) {
          newErrors.trafficDistribution = 'Traffic distribution must total 100%';
        }
        
        if (formData.significanceLevel <= 0 || formData.significanceLevel >= 1) {
          newErrors.significanceLevel = 'Significance level must be between 0 and 1';
        }
        
        if (formData.minimumSampleSize < 100) {
          newErrors.minimumSampleSize = 'Minimum sample size should be at least 100';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare traffic distribution
      const trafficDistribution = formData.variants.map(variant => ({
        variantId: variant.name, // Will be updated with actual IDs after creation
        percentage: variant.trafficAllocation,
      }));

      const experimentData = {
        ...formData,
        trafficDistribution,
      };

      // Here you would make the API call
      // For now, we'll simulate a successful creation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockExperiment: Experiment = {
        id: `exp_${Date.now()}`,
        teamId: 'team_1',
        projectId: projectId || 'project_1',
        ...experimentData,
        createdBy: 'current_user',
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'draft',
      };

      onExperimentCreated(mockExperiment);
    } catch (error) {
      console.error('Failed to create experiment:', error);
      setErrors({ submit: 'Failed to create experiment. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getExperimentTypeIcon = (type: string) => {
    switch (type) {
      case 'ab_test':
        return <BarChart3 className="h-5 w-5" />;
      case 'multi_variant':
        return <Target className="h-5 w-5" />;
      case 'bandit':
        return <Brain className="h-5 w-5" />;
      default:
        return <BarChart3 className="h-5 w-5" />;
    }
  };

  const getAllocationStrategyIcon = (strategy: string) => {
    switch (strategy) {
      case 'adaptive':
      case 'thompson':
        return <Brain className="h-4 w-4 text-purple-600" />;
      case 'epsilon_greedy':
        return <Target className="h-4 w-4 text-yellow-600" />;
      default:
        return <Users className="h-4 w-4 text-blue-600" />;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Experiment</DialogTitle>
          <DialogDescription>
            Set up a new A/B test to optimize your AI model performance
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>Step {currentStep} of {totalSteps}</span>
            <span>{Math.round((currentStep / totalSteps) * 100)}% complete</span>
          </div>
          <Progress value={(currentStep / totalSteps) * 100} />
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Basic Information
                </CardTitle>
                <CardDescription>
                  Define the experiment name, description, and hypothesis
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Experiment Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter experiment name"
                      className={errors.name ? 'border-red-500' : ''}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-500">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe what you're testing"
                      className={errors.description ? 'border-red-500' : ''}
                    />
                    {errors.description && (
                      <p className="text-sm text-red-500">{errors.description}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hypothesis">Hypothesis</Label>
                    <Textarea
                      id="hypothesis"
                      value={formData.hypothesis}
                      onChange={(e) => handleInputChange('hypothesis', e.target.value)}
                      placeholder="What do you expect to happen?"
                      className={errors.hypothesis ? 'border-red-500' : ''}
                    />
                    {errors.hypothesis && (
                      <p className="text-sm text-red-500">{errors.hypothesis}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Experiment Type</Label>
                    <Select
                      value={formData.experimentType}
                      onValueChange={(value) => handleInputChange('experimentType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ab_test">
                          <div className="flex items-center gap-2">
                            <BarChart3 className="h-4 w-4" />
                            A/B Test
                          </div>
                        </SelectItem>
                        <SelectItem value="multi_variant">
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            Multi-variant Test
                          </div>
                        </SelectItem>
                        <SelectItem value="bandit">
                          <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4" />
                            Multi-armed Bandit
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Variants
                </CardTitle>
                <CardDescription>
                  Define the different versions to test against each other
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {errors.variants && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{errors.variants}</AlertDescription>
                  </Alert>
                )}

                {errors.controlVariant && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{errors.controlVariant}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  {formData.variants.map((variant, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {variant.isControl ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Target className="h-4 w-4" />
                          )}
                          <span className="font-medium">
                            {variant.displayName || `Variant ${index + 1}`}
                          </span>
                          {variant.isControl && (
                            <Badge variant="secondary">Control</Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {!variant.isControl && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setAsControl(index)}
                            >
                              Set as Control
                            </Button>
                          )}
                          {formData.variants.length > 2 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeVariant(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input
                            value={variant.name}
                            onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                            placeholder="variant-name"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Display Name</Label>
                          <Input
                            value={variant.displayName}
                            onChange={(e) => handleVariantChange(index, 'displayName', e.target.value)}
                            placeholder="Display Name"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label>Description</Label>
                          <Textarea
                            value={variant.description}
                            onChange={(e) => handleVariantChange(index, 'description', e.target.value)}
                            placeholder="Describe this variant"
                          />
                        </div>
                      </div>
                    </Card>
                  ))}

                  <Button
                    variant="outline"
                    onClick={addVariant}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variant
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Traffic Distribution
                  </CardTitle>
                  <CardDescription>
                    Configure how traffic is allocated between variants
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    {formData.variants.map((variant, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <div className="flex-1">
                          <Label>{variant.displayName}</Label>
                        </div>
                        <div className="w-32">
                          <Input
                            type="number"
                            value={variant.trafficAllocation}
                            onChange={(e) => handleVariantChange(index, 'trafficAllocation', parseFloat(e.target.value))}
                            min="0"
                            max="100"
                            step="0.1"
                          />
                        </div>
                        <div className="w-16 text-sm text-muted-foreground">%</div>
                      </div>
                    ))}
                  </div>

                  {errors.trafficDistribution && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{errors.trafficDistribution}</AlertDescription>
                    </Alert>
                  )}

                  <div className="text-sm text-muted-foreground">
                    Total: {formData.variants.reduce((sum, v) => sum + v.trafficAllocation, 0).toFixed(1)}%
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Statistical Settings
                  </CardTitle>
                  <CardDescription>
                    Configure statistical parameters for the experiment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Allocation Strategy</Label>
                      <Select
                        value={formData.allocationStrategy.type}
                        onValueChange={(value) => handleInputChange('allocationStrategy', {
                          ...formData.allocationStrategy,
                          type: value,
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="equal">
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              Equal Allocation
                            </div>
                          </SelectItem>
                          <SelectItem value="weighted">
                            <div className="flex items-center gap-2">
                              <BarChart3 className="h-4 w-4" />
                              Weighted Allocation
                            </div>
                          </SelectItem>
                          <SelectItem value="adaptive">
                            <div className="flex items-center gap-2">
                              <Brain className="h-4 w-4" />
                              Adaptive Allocation
                            </div>
                          </SelectItem>
                          <SelectItem value="thompson">
                            <div className="flex items-center gap-2">
                              <Brain className="h-4 w-4" />
                              Thompson Sampling
                            </div>
                          </SelectItem>
                          <SelectItem value="epsilon_greedy">
                            <div className="flex items-center gap-2">
                              <Target className="h-4 w-4" />
                              Epsilon-Greedy
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Significance Level</Label>
                      <Input
                        type="number"
                        value={formData.significanceLevel}
                        onChange={(e) => handleInputChange('significanceLevel', parseFloat(e.target.value))}
                        min="0.001"
                        max="0.5"
                        step="0.001"
                        className={errors.significanceLevel ? 'border-red-500' : ''}
                      />
                      {errors.significanceLevel && (
                        <p className="text-sm text-red-500">{errors.significanceLevel}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Minimum Sample Size</Label>
                      <Input
                        type="number"
                        value={formData.minimumSampleSize}
                        onChange={(e) => handleInputChange('minimumSampleSize', parseInt(e.target.value))}
                        min="50"
                        max="10000"
                        className={errors.minimumSampleSize ? 'border-red-500' : ''}
                      />
                      {errors.minimumSampleSize && (
                        <p className="text-sm text-red-500">{errors.minimumSampleSize}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Maximum Duration (days)</Label>
                      <Input
                        type="number"
                        value={formData.maxDurationDays}
                        onChange={(e) => handleInputChange('maxDurationDays', parseInt(e.target.value))}
                        min="1"
                        max="365"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Review & Create</CardTitle>
                <CardDescription>
                  Review your experiment configuration before creating
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <h3 className="font-semibold">Experiment Details</h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Name:</span> {formData.name}
                      </div>
                      <div>
                        <span className="font-medium">Type:</span> 
                        <span className="ml-2 capitalize">
                          {formData.experimentType.replace('_', '-')}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Strategy:</span> 
                        <span className="ml-2 capitalize">
                          {formData.allocationStrategy.type.replace('_', ' ')}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Significance:</span> 
                        <span className="ml-2">{formData.significanceLevel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold">Variants ({formData.variants.length})</h3>
                    <div className="space-y-2">
                      {formData.variants.map((variant, index) => (
                        <div key={index} className="flex items-center justify-between text-sm p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            {variant.isControl && (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                            <span>{variant.displayName}</span>
                          </div>
                          <Badge variant="outline">{variant.trafficAllocation}%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {errors.submit && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{errors.submit}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Navigation */}
        <DialogFooter className="flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <Button variant="outline" onClick={prevStep}>
                Previous
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            
            {currentStep < totalSteps ? (
              <Button onClick={nextStep}>
                Next
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Experiment'}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
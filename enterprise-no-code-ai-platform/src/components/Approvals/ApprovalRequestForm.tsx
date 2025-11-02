import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload,
  X,
  FileText,
  Image,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Users,
  Plus,
  Trash2,
  Save,
  Send
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Alert,
  AlertDescription,
} from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface WorkflowStep {
  id: string;
  name: string;
  step_type: string;
  config: {
    approvers: any[];
    timeout_settings?: any;
    escalation_rules?: any;
  };
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: WorkflowStep[];
  estimated_time_minutes?: number;
}

interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

interface ApprovalRequestFormProps {
  workflowId?: string;
  onSubmit: (request: any) => Promise<void>;
  onSaveDraft?: (draft: any) => Promise<void>;
  className?: string;
}

export function ApprovalRequestForm({ 
  workflowId, 
  onSubmit, 
  onSaveDraft, 
  className 
}: ApprovalRequestFormProps) {
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>(workflowId || '');
  const [workflows, setWorkflows] = useState<WorkflowTemplate[]>([]);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    dueDate: '',
    requestData: {}
  });
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Load workflows on component mount
  useEffect(() => {
    loadWorkflows();
  }, []);

  // Load workflow steps when workflow selection changes
  useEffect(() => {
    if (selectedWorkflow) {
      loadWorkflowSteps(selectedWorkflow);
    }
  }, [selectedWorkflow]);

  const loadWorkflows = async () => {
    setLoading(true);
    
    // Mock data - in real implementation, this would come from API
    const mockWorkflows: WorkflowTemplate[] = [
      {
        id: 'wf1',
        name: 'Purchase Approval',
        description: 'Standard approval process for purchase orders',
        category: 'Procurement',
        estimated_time_minutes: 120,
        steps: [
          {
            id: 'step1',
            name: 'Manager Approval',
            step_type: 'approval',
            config: {
              approvers: [{ role: 'manager', type: 'required' }],
              timeout_settings: { deadline_hours: 48 }
            }
          },
          {
            id: 'step2',
            name: 'Finance Approval',
            step_type: 'approval',
            config: {
              approvers: [{ role: 'finance', type: 'required' }],
              timeout_settings: { deadline_hours: 24 }
            }
          }
        ]
      },
      {
        id: 'wf2',
        name: 'Employee Onboarding',
        description: 'Approval for new employee onboarding process',
        category: 'HR',
        estimated_time_minutes: 240,
        steps: [
          {
            id: 'step1',
            name: 'Department Head Review',
            step_type: 'approval',
            config: {
              approvers: [{ role: 'department_head', type: 'required' }],
              timeout_settings: { deadline_hours: 72 }
            }
          },
          {
            id: 'step2',
            name: 'HR Review',
            step_type: 'approval',
            config: {
              approvers: [{ role: 'hr_manager', type: 'required' }],
              timeout_settings: { deadline_hours: 48 }
            }
          },
          {
            id: 'step3',
            name: 'IT Setup Notification',
            step_type: 'notification',
            config: {
              recipients: [{ role: 'it_support', type: 'notification' }]
            }
          }
        ]
      }
    ];

    setTimeout(() => {
      setWorkflows(mockWorkflows);
      setLoading(false);
    }, 500);
  };

  const loadWorkflowSteps = async (workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (workflow) {
      setWorkflowSteps(workflow.steps);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDataFieldChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      requestData: {
        ...prev.requestData,
        [key]: value
      }
    }));
  };

  const handleFileUpload = (files: FileList) => {
    const newAttachments: Attachment[] = Array.from(files).map(file => ({
      id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (attachmentId: string) => {
    setAttachments(prev => {
      const updated = prev.filter(att => att.id !== attachmentId);
      // Clean up object URL
      const removed = prev.find(att => att.id === attachmentId);
      if (removed?.url) {
        URL.revokeObjectURL(removed.url);
      }
      return updated;
    });
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      return 'Title is required';
    }
    if (!selectedWorkflow) {
      return 'Please select a workflow';
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      // Show validation error
      return;
    }

    setSubmitting(true);

    try {
      const requestData = {
        workflow_id: selectedWorkflow,
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        due_date: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        data: formData.requestData,
        attachments: attachments.map(att => ({
          id: att.id,
          name: att.name,
          size: att.size,
          type: att.type
        }))
      };

      await onSubmit(requestData);
    } catch (error) {
      console.error('Failed to submit request:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!formData.title.trim()) {
      return;
    }

    try {
      const draftData = {
        ...formData,
        workflow_id: selectedWorkflow,
        attachments: attachments.map(att => ({
          id: att.id,
          name: att.name,
          size: att.size,
          type: att.type
        })),
        saved_at: new Date().toISOString()
      };

      await onSaveDraft?.(draftData);
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepIcon = (stepType: string) => {
    switch (stepType) {
      case 'approval': return <Users className="h-4 w-4" />;
      case 'notification': return <CheckCircle className="h-4 w-4" />;
      case 'escalation': return <AlertCircle className="h-4 w-4" />;
      case 'condition': return <FileText className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStepColor = (stepType: string) => {
    switch (stepType) {
      case 'approval': return 'bg-blue-100 text-blue-800';
      case 'notification': return 'bg-green-100 text-green-800';
      case 'escalation': return 'bg-red-100 text-red-800';
      case 'condition': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={cn("max-w-4xl mx-auto space-y-6", className)}>
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">New Approval Request</h2>
          <p className="text-muted-foreground">Submit a new request for approval</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleSaveDraft}>
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Dialog open={showPreview} onOpenChange={setShowPreview}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Request Preview</DialogTitle>
                <DialogDescription>
                  Review your request before submitting
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">{formData.title}</h3>
                  <p className="text-sm text-muted-foreground">{formData.description}</p>
                </div>
                <div className="flex space-x-2">
                  <Badge className={getPriorityColor(formData.priority)}>
                    {formData.priority}
                  </Badge>
                  {selectedWorkflow && (
                    <Badge variant="outline">
                      {workflows.find(w => w.id === selectedWorkflow)?.name}
                    </Badge>
                  )}
                </div>
                {workflowSteps.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Approval Steps</h4>
                    <div className="space-y-2">
                      {workflowSteps.map((step, index) => (
                        <div key={step.id} className="flex items-center space-x-2">
                          <span className="text-sm">{index + 1}.</span>
                          {getStepIcon(step.step_type)}
                          <span className="text-sm">{step.name}</span>
                          <Badge className={getStepColor(step.step_type)} variant="secondary">
                            {step.step_type}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="workflow">Approval Workflow</Label>
                <Select value={selectedWorkflow} onValueChange={setSelectedWorkflow}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an approval workflow" />
                  </SelectTrigger>
                  <SelectContent>
                    {workflows.map((workflow) => (
                      <SelectItem key={workflow.id} value={workflow.id}>
                        <div>
                          <div className="font-medium">{workflow.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {workflow.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter request title"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Provide detailed description of your request"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={formData.priority} onValueChange={(value: any) => handleInputChange('priority', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => handleInputChange('dueDate', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dynamic form fields based on workflow */}
          {selectedWorkflow && (
            <Card>
              <CardHeader>
                <CardTitle>Request Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      onChange={(e) => handleDataFieldChange('amount', parseFloat(e.target.value))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select onValueChange={(value) => handleDataFieldChange('currency', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="vendor">Vendor/Supplier</Label>
                  <Input
                    id="vendor"
                    placeholder="Enter vendor or supplier name"
                    onChange={(e) => handleDataFieldChange('vendor', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={(value) => handleDataFieldChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="office_supplies">Office Supplies</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="software">Software</SelectItem>
                      <SelectItem value="services">Services</SelectItem>
                      <SelectItem value="travel">Travel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="justification">Business Justification</Label>
                  <Textarea
                    id="justification"
                    placeholder="Explain the business need for this request"
                    rows={3}
                    onChange={(e) => handleDataFieldChange('justification', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Attachments */}
          <Card>
            <CardHeader>
              <CardTitle>Attachments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">
                    Drag and drop files here, or{' '}
                    <label className="text-blue-600 hover:text-blue-800 cursor-pointer">
                      browse
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                      />
                    </label>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Supports PDF, DOC, XLS, images up to 10MB
                  </p>
                </div>

                {attachments.length > 0 && (
                  <div className="space-y-2">
                    <Label>Uploaded Files</Label>
                    {attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            {attachment.type.startsWith('image/') ? (
                              <Image className="h-8 w-8 text-gray-400" />
                            ) : (
                              <FileText className="h-8 w-8 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{attachment.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(attachment.size)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAttachment(attachment.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Workflow Preview */}
          {selectedWorkflow && workflowSteps.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Approval Process</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {workflowSteps.map((step, index) => (
                    <div key={step.id} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          {getStepIcon(step.step_type)}
                          <h4 className="text-sm font-medium">{step.name}</h4>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {step.step_type === 'approval' && 
                            `${step.config.approvers.length} approver${step.config.approvers.length !== 1 ? 's' : ''}`
                          }
                          {step.config.timeout_settings?.deadline_hours && 
                            ` • ${step.config.timeout_settings.deadline_hours}h timeout`
                          }
                        </p>
                        <Badge className={getStepColor(step.step_type)} variant="secondary" size="sm">
                          {step.step_type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full" 
                onClick={handleSubmit}
                disabled={submitting || !formData.title.trim() || !selectedWorkflow}
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Request
                  </>
                )}
              </Button>
              
              <Button variant="outline" className="w-full" onClick={handleSaveDraft}>
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </Button>
            </CardContent>
          </Card>

          {/* Help */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  Need assistance with your request? Contact your manager or the approval team.
                </p>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Make sure to include all necessary documentation and justification.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
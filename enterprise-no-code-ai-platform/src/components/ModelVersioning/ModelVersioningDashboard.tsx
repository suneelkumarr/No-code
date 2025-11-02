import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  ModelRegistry, 
  ModelVersions, 
  ModelValidation, 
  ModelDeployment, 
  ModelComparison,
  ModelMonitoring 
} from './components';

interface ModelVersioningDashboardProps {
  teamId: string;
  userId: string;
}

export const ModelVersioningDashboard: React.FC<ModelVersioningDashboardProps> = ({ 
  teamId, 
  userId 
}) => {
  const [activeTab, setActiveTab] = useState('registry');
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadModels();
  }, [teamId]);

  const loadModels = async () => {
    try {
      setLoading(true);
      // API call to get model registry
      const response = await fetch(`/api/models/registry?teamId=${teamId}`);
      const data = await response.json();
      setModels(data);
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModel = async (modelData: any) => {
    try {
      const response = await fetch('/api/models/registry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modelData)
      });
      
      if (response.ok) {
        await loadModels();
      }
    } catch (error) {
      console.error('Failed to create model:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Model Versioning</h1>
          <p className="text-gray-600">Manage model versions, deployments, and monitoring</p>
        </div>
        <CreateModelDialog onCreateModel={handleCreateModel} />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="registry">Registry</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="space-y-6">
          <ModelRegistry models={models} onRefresh={loadModels} />
        </TabsContent>

        <TabsContent value="versions" className="space-y-6">
          <ModelVersions teamId={teamId} userId={userId} onRefresh={loadModels} />
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          <ModelValidation />
        </TabsContent>

        <TabsContent value="deployment" className="space-y-6">
          <ModelDeployment teamId={teamId} userId={userId} />
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <ModelComparison teamId={teamId} userId={userId} />
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <ModelMonitoring />
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Create Model Dialog Component
const CreateModelDialog: React.FC<{ onCreateModel: (data: any) => void }> = ({ onCreateModel }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    modelType: '',
    framework: '',
    tags: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateModel(formData);
    setIsOpen(false);
    setFormData({
      name: '',
      description: '',
      modelType: '',
      framework: '',
      tags: []
    });
  };

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)}>
        Create New Model
      </Button>
    );
  }

  return (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Create New Model</CardTitle>
        <CardDescription>
          Create a new model registry entry
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Model Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Customer Churn Prediction"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the model"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="modelType">Model Type</Label>
            <Select value={formData.modelType} onValueChange={(value) => setFormData({ ...formData, modelType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select model type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="classification">Classification</SelectItem>
                <SelectItem value="regression">Regression</SelectItem>
                <SelectItem value="nlp">NLP</SelectItem>
                <SelectItem value="computer_vision">Computer Vision</SelectItem>
                <SelectItem value="recommendation">Recommendation</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="framework">Framework</Label>
            <Select value={formData.framework} onValueChange={(value) => setFormData({ ...formData, framework: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tensorflow">TensorFlow</SelectItem>
                <SelectItem value="pytorch">PyTorch</SelectItem>
                <SelectItem value="sklearn">Scikit-learn</SelectItem>
                <SelectItem value="xgboost">XGBoost</SelectItem>
                <SelectItem value="lightgbm">LightGBM</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Model</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ModelVersioningDashboard;
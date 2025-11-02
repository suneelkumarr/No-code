import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';

interface ModelVersion {
  id: string;
  model_id: string;
  version_number: string;
  version_alias?: string;
  description?: string;
  created_by: string;
  is_production_ready: boolean;
  status: string;
  artifact_uri: string;
  artifact_size_bytes?: number;
  training_config: any;
  hyperparams: any;
  environment_config: any;
  input_schema: any;
  output_schema: any;
  metrics: any;
  resource_usage: any;
  bias_metrics: any;
  validation_results: any;
  created_at: string;
  updated_at: string;
}

interface ModelVersionsProps {
  teamId: string;
  userId: string;
  onRefresh: () => void;
}

export const ModelVersions: React.FC<ModelVersionsProps> = ({ teamId, userId, onRefresh }) => {
  const [models, setModels] = useState([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [versions, setVersions] = useState<ModelVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<ModelVersion | null>(null);
  const [isCreatingVersion, setIsCreatingVersion] = useState(false);
  const [loading, setLoading] = useState(true);

  const [newVersion, setNewVersion] = useState({
    versionNumber: '',
    versionAlias: '',
    description: '',
    trainingConfig: '',
    hyperparams: '',
    inputSchema: '',
    outputSchema: '',
    artifacts: [] as File[]
  });

  useEffect(() => {
    loadModels();
  }, [teamId]);

  useEffect(() => {
    if (selectedModelId) {
      loadModelVersions(selectedModelId);
    }
  }, [selectedModelId]);

  const loadModels = async () => {
    try {
      const response = await fetch(`/api/models/registry?teamId=${teamId}`);
      const data = await response.json();
      setModels(data);
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadModelVersions = async (modelId: string) => {
    try {
      const response = await fetch(`/api/models/${modelId}/versions`);
      const data = await response.json();
      setVersions(data);
    } catch (error) {
      console.error('Failed to load model versions:', error);
    }
  };

  const handleCreateVersion = async () => {
    try {
      const formData = new FormData();
      formData.append('modelId', selectedModelId);
      formData.append('versionNumber', newVersion.versionNumber);
      formData.append('versionAlias', newVersion.versionAlias);
      formData.append('description', newVersion.description);
      formData.append('trainingConfig', newVersion.trainingConfig);
      formData.append('hyperparams', newVersion.hyperparams);
      formData.append('inputSchema', newVersion.inputSchema);
      formData.append('outputSchema', newVersion.outputSchema);

      newVersion.artifacts.forEach((file, index) => {
        formData.append(`artifact_${index}`, file);
      });

      const response = await fetch('/api/models/versions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (response.ok) {
        await loadModelVersions(selectedModelId);
        setIsCreatingVersion(false);
        resetForm();
        onRefresh();
      }
    } catch (error) {
      console.error('Failed to create version:', error);
    }
  };

  const resetForm = () => {
    setNewVersion({
      versionNumber: '',
      versionAlias: '',
      description: '',
      trainingConfig: '',
      hyperparams: '',
      inputSchema: '',
      outputSchema: '',
      artifacts: []
    });
  };

  const handleArtifactUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewVersion({
        ...newVersion,
        artifacts: Array.from(e.target.files)
      });
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'production':
        return 'bg-green-100 text-green-800';
      case 'staging':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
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
        <h2 className="text-2xl font-bold">Model Versions</h2>
        <Select value={selectedModelId} onValueChange={setSelectedModelId}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent>
            {models.map((model: any) => (
              <SelectItem key={model.id} value={model.id}>
                {model.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedModelId && (
        <>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Versions for {models.find((m: any) => m.id === selectedModelId)?.name}</h3>
            <Button onClick={() => setIsCreatingVersion(true)}>
              Create New Version
            </Button>
          </div>

          <Tabs defaultValue="versions" className="w-full">
            <TabsList>
              <TabsTrigger value="versions">Version List</TabsTrigger>
              <TabsTrigger value="details">Version Details</TabsTrigger>
            </TabsList>

            <TabsContent value="versions" className="space-y-4">
              <div className="grid gap-4">
                {versions.map((version) => (
                  <VersionCard
                    key={version.id}
                    version={version}
                    onSelect={() => setSelectedVersion(version)}
                    onDelete={async () => {
                      await fetch(`/api/models/versions/${version.id}`, {
                        method: 'DELETE',
                        headers: {
                          'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                      });
                      await loadModelVersions(selectedModelId);
                      onRefresh();
                    }}
                  />
                ))}
                {versions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No versions found for this model
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="details">
              {selectedVersion ? (
                <VersionDetails version={selectedVersion} />
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Select a version to view details
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Create Version Modal */}
          {isCreatingVersion && (
            <CreateVersionModal
              version={newVersion}
              onChange={setNewVersion}
              onSubmit={handleCreateVersion}
              onClose={() => {
                setIsCreatingVersion(false);
                resetForm();
              }}
              onArtifactUpload={handleArtifactUpload}
            />
          )}
        </>
      )}
    </div>
  );
};

interface VersionCardProps {
  version: ModelVersion;
  onSelect: () => void;
  onDelete: () => void;
}

const VersionCard: React.FC<VersionCardProps> = ({ version, onSelect, onDelete }) => {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold">v{version.version_number}</h4>
              {version.version_alias && (
                <Badge variant="outline">{version.version_alias}</Badge>
              )}
              <Badge className={getStatusBadgeColor(version.status)}>
                {version.status}
              </Badge>
            </div>
            <p className="text-sm text-gray-600">{version.description || 'No description'}</p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>Created: {new Date(version.created_at).toLocaleDateString()}</span>
              {version.artifact_size_bytes && (
                <span>Size: {formatFileSize(version.artifact_size_bytes)}</span>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

interface VersionDetailsProps {
  version: ModelVersion;
}

const VersionDetails: React.FC<VersionDetailsProps> = ({ version }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Version Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Version Number</Label>
              <p className="font-mono">{version.version_number}</p>
            </div>
            <div>
              <Label>Status</Label>
              <Badge className={getStatusBadgeColor(version.status)}>
                {version.status}
              </Badge>
            </div>
            <div>
              <Label>Production Ready</Label>
              <p>{version.is_production_ready ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <Label>Created At</Label>
              <p>{new Date(version.created_at).toLocaleString()}</p>
            </div>
          </div>
          
          {version.description && (
            <div>
              <Label>Description</Label>
              <p>{version.description}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Training Configuration */}
      {version.training_config && Object.keys(version.training_config).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Training Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
              {JSON.stringify(version.training_config, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Performance Metrics */}
      {version.metrics && Object.keys(version.metrics).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(version.metrics).map(([key, value]) => (
                <div key={key} className="text-center">
                  <div className="text-2xl font-bold">{Number(value).toFixed(3)}</div>
                  <div className="text-sm text-gray-500">{key}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Input/Output Schema */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {version.input_schema && Object.keys(version.input_schema).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Input Schema</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                {JSON.stringify(version.input_schema, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {version.output_schema && Object.keys(version.output_schema).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Output Schema</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                {JSON.stringify(version.output_schema, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

interface CreateVersionModalProps {
  version: any;
  onChange: (version: any) => void;
  onSubmit: () => void;
  onClose: () => void;
  onArtifactUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const CreateVersionModal: React.FC<CreateVersionModalProps> = ({
  version,
  onChange,
  onSubmit,
  onClose,
  onArtifactUpload
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-2/3 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Create New Version</CardTitle>
          <CardDescription>
            Upload model artifacts and configure the new version
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="versionNumber">Version Number *</Label>
              <Input
                id="versionNumber"
                value={version.versionNumber}
                onChange={(e) => onChange({ ...version, versionNumber: e.target.value })}
                placeholder="e.g., 1.0.0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="versionAlias">Version Alias</Label>
              <Input
                id="versionAlias"
                value={version.versionAlias}
                onChange={(e) => onChange({ ...version, versionAlias: e.target.value })}
                placeholder="e.g., stable, latest, beta"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={version.description}
              onChange={(e) => onChange({ ...version, description: e.target.value })}
              placeholder="Description of this version"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="artifacts">Model Artifacts *</Label>
            <Input
              id="artifacts"
              type="file"
              multiple
              onChange={onArtifactUpload}
              accept=".pkl,.joblib,.pt,.pth,.h5,.pb,.onnx,.mlmodel,.zip"
            />
            {version.artifacts.length > 0 && (
              <div className="text-sm text-gray-600">
                Selected files: {version.artifacts.map(f => f.name).join(', ')}
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="inputSchema">Input Schema (JSON)</Label>
            <Textarea
              id="inputSchema"
              value={version.inputSchema}
              onChange={(e) => onChange({ ...version, inputSchema: e.target.value })}
              placeholder='{"feature1": "float", "feature2": "string"}'
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="outputSchema">Output Schema (JSON)</Label>
            <Textarea
              id="outputSchema"
              value={version.outputSchema}
              onChange={(e) => onChange({ ...version, outputSchema: e.target.value })}
              placeholder='{"prediction": "float", "confidence": "float"}'
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onSubmit}>
              Create Version
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

function formatFileSize(bytes?: number): string {
  if (!bytes) return 'N/A';
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case 'production':
      return 'bg-green-100 text-green-800';
    case 'staging':
      return 'bg-yellow-100 text-yellow-800';
    case 'draft':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-blue-100 text-blue-800';
  }
}
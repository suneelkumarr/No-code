import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Separator } from '../ui/separator';

interface Model {
  id: string;
  name: string;
  description: string;
  team_id: string;
  model_type: string;
  framework: string;
  current_version_id: string;
  status: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  versions?: any[];
}

interface ModelRegistryProps {
  models: Model[];
  onRefresh: () => void;
}

export const ModelRegistry: React.FC<ModelRegistryProps> = ({ models, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);

  const filteredModels = models.filter(model =>
    model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    model.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    model.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'deprecated':
        return 'bg-yellow-100 text-yellow-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getModelTypeBadgeColor = (modelType: string) => {
    const colors: Record<string, string> = {
      classification: 'bg-purple-100 text-purple-800',
      regression: 'bg-blue-100 text-blue-800',
      nlp: 'bg-indigo-100 text-indigo-800',
      computer_vision: 'bg-pink-100 text-pink-800',
      recommendation: 'bg-orange-100 text-orange-800'
    };
    return colors[modelType] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <Input
          placeholder="Search models..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Button variant="outline" onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      {/* Models Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModels.map((model) => (
          <ModelCard
            key={model.id}
            model={model}
            onSelect={() => setSelectedModel(model)}
          />
        ))}
      </div>

      {/* Model Details Modal */}
      {selectedModel && (
        <ModelDetailsModal
          model={selectedModel}
          onClose={() => setSelectedModel(null)}
        />
      )}

      {filteredModels.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No models found</p>
        </div>
      )}
    </div>
  );
};

interface ModelCardProps {
  model: Model;
  onSelect: () => void;
}

const ModelCard: React.FC<ModelCardProps> = ({ model, onSelect }) => {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{model.name}</CardTitle>
            <CardDescription className="text-sm">
              {model.description || 'No description available'}
            </CardDescription>
          </div>
          <Badge className={getStatusBadgeColor(model.status)}>
            {model.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={getModelTypeBadgeColor(model.model_type)}>
              {model.model_type}
            </Badge>
            <Badge variant="outline">
              {model.framework}
            </Badge>
          </div>
          
          {model.tags && model.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {model.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {model.tags.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{model.tags.length - 3} more
                </Badge>
              )}
            </div>
          )}
          
          <div className="text-xs text-gray-500">
            <div>Version Count: {model.versions?.length || 0}</div>
            <div>Created: {new Date(model.created_at).toLocaleDateString()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface ModelDetailsModalProps {
  model: Model;
  onClose: () => void;
}

const ModelDetailsModal: React.FC<ModelDetailsModalProps> = ({ model, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-2/3 max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{model.name}</CardTitle>
              <CardDescription>
                {model.description || 'No description available'}
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Model Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Model Type</label>
                <p>{model.model_type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Framework</label>
                <p>{model.framework}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <Badge className={getStatusBadgeColor(model.status)}>
                  {model.status}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Current Version</label>
                <p>{model.current_version_id ? 'Available' : 'None'}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags */}
          {model.tags && model.tags.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {model.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Versions */}
          {model.versions && model.versions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Versions</h3>
              <div className="space-y-2">
                {model.versions.map((version: any) => (
                  <div key={version.id} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <div className="font-medium">{version.version_number}</div>
                      <div className="text-sm text-gray-500">{version.description}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={
                        version.status === 'production' ? 'bg-green-100 text-green-800' :
                        version.status === 'staging' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {version.status}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(version.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          {model.metadata && Object.keys(model.metadata).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Metadata</h3>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
                {JSON.stringify(model.metadata, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'deprecated':
      return 'bg-yellow-100 text-yellow-800';
    case 'archived':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-blue-100 text-blue-800';
  }
}

function getModelTypeBadgeColor(modelType: string): string {
  const colors: Record<string, string> = {
    classification: 'bg-purple-100 text-purple-800',
    regression: 'bg-blue-100 text-blue-800',
    nlp: 'bg-indigo-100 text-indigo-800',
    computer_vision: 'bg-pink-100 text-pink-800',
    recommendation: 'bg-orange-100 text-orange-800'
  };
  return colors[modelType] || 'bg-gray-100 text-gray-800';
}
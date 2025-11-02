import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';

interface ComparisonResult {
  versions: any[];
  metrics: Record<string, {
    values: Array<{
      versionId: string;
      versionName: string;
      value: number;
    }>;
    best: {
      versionId: string;
      versionName: string;
      value: number;
      score: number;
      improvement: number;
    } | null;
    improvement: number;
  }>;
  recommendations: string[];
}

interface ModelComparisonProps {
  teamId: string;
  userId: string;
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({ teamId, userId }) => {
  const [models, setModels] = useState([]);
  const [comparisons, setComparisons] = useState<any[]>([]);
  const [selectedComparison, setSelectedComparison] = useState<any>(null);
  const [isCreatingComparison, setIsCreatingComparison] = useState(false);
  const [comparisonConfig, setComparisonConfig] = useState({
    name: '',
    description: '',
    modelVersionIds: [] as string[],
    comparisonMetrics: [] as string[]
  });

  const availableMetrics = [
    { value: 'accuracy', label: 'Accuracy', description: 'Overall classification accuracy' },
    { value: 'precision', label: 'Precision', description: 'Positive prediction precision' },
    { value: 'recall', label: 'Recall', description: 'True positive recall' },
    { value: 'f1_score', label: 'F1 Score', description: 'Harmonic mean of precision and recall' },
    { value: 'auc_roc', label: 'AUC-ROC', description: 'Area under ROC curve' },
    { value: 'inference_time_ms', label: 'Inference Time', description: 'Average inference time in milliseconds' },
    { value: 'memory_usage_mb', label: 'Memory Usage', description: 'Memory usage in MB' },
    { value: 'throughput', label: 'Throughput', description: 'Requests per second' }
  ];

  useEffect(() => {
    loadModels();
    loadComparisons();
  }, [teamId]);

  const loadModels = async () => {
    try {
      const response = await fetch(`/api/models/registry?teamId=${teamId}`);
      const data = await response.json();
      setModels(data);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const loadComparisons = async () => {
    try {
      const response = await fetch(`/api/models/comparisons?teamId=${teamId}`);
      const data = await response.json();
      setComparisons(data);
    } catch (error) {
      console.error('Failed to load comparisons:', error);
    }
  };

  const handleCreateComparison = async () => {
    try {
      const response = await fetch('/api/models/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: comparisonConfig.name,
          description: comparisonConfig.description,
          modelVersionIds: comparisonConfig.modelVersionIds,
          comparisonMetrics: comparisonConfig.comparisonMetrics
        })
      });

      if (response.ok) {
        await loadComparisons();
        setIsCreatingComparison(false);
        resetComparisonConfig();
      }
    } catch (error) {
      console.error('Failed to create comparison:', error);
    }
  };

  const resetComparisonConfig = () => {
    setComparisonConfig({
      name: '',
      description: '',
      modelVersionIds: [],
      comparisonMetrics: []
    });
  };

  const getAllVersions = () => {
    const versions: Array<{ id: string; name: string; modelName: string; version: string; metrics: any }> = [];
    models.forEach((model: any) => {
      model.versions?.forEach((version: any) => {
        versions.push({
          id: version.id,
          name: `${model.name}:${version.version_number}`,
          modelName: model.name,
          version: version.version_number,
          metrics: version.metrics || {}
        });
      });
    });
    return versions;
  };

  const handleVersionToggle = (versionId: string) => {
    const newVersions = comparisonConfig.modelVersionIds.includes(versionId)
      ? comparisonConfig.modelVersionIds.filter(id => id !== versionId)
      : [...comparisonConfig.modelVersionIds, versionId];
    
    setComparisonConfig({ ...comparisonConfig, modelVersionIds: newVersions });
  };

  const handleMetricToggle = (metric: string) => {
    const newMetrics = comparisonConfig.comparisonMetrics.includes(metric)
      ? comparisonConfig.comparisonMetrics.filter(m => m !== metric)
      : [...comparisonConfig.comparisonMetrics, metric];
    
    setComparisonConfig({ ...comparisonConfig, comparisonMetrics: newMetrics });
  };

  const renderComparisonResults = (results: ComparisonResult) => {
    return (
      <div className="space-y-6">
        {/* Performance Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
            <CardDescription>
              Side-by-side comparison of model versions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.versions.map((version: any) => (
                <div key={version.id} className="p-4 border rounded-lg">
                  <h4 className="font-semibold">{version.name}:{version.version_number}</h4>
                  <div className="mt-2 space-y-1 text-sm">
                    <div>Accuracy: {version.metrics?.accuracy?.toFixed(3) || 'N/A'}</div>
                    <div>F1 Score: {version.metrics?.f1_score?.toFixed(3) || 'N/A'}</div>
                    <div>Inference Time: {version.metrics?.inference_time_ms || 'N/A'}ms</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detailed Metrics Comparison */}
        {Object.entries(results.metrics).map(([metricName, metricData]) => (
          <Card key={metricName}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {availableMetrics.find(m => m.value === metricName)?.label || metricName}
                {metricData.best && (
                  <Badge className="bg-green-100 text-green-800">
                    Best: {metricData.best.versionName}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {availableMetrics.find(m => m.value === metricName)?.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {metricData.values.map((value: any) => (
                  <div key={value.versionId} className="flex items-center justify-between">
                    <span className="font-medium">{value.versionName}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono">{value.value.toFixed(3)}</span>
                      {metricData.best && metricData.best.versionId === value.versionId && (
                        <Badge className="bg-green-100 text-green-800">
                          Best
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {metricData.best && metricData.improvement > 0 && (
                <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                  <strong>Improvement:</strong> {metricData.improvement > 0 
                    ? `+${(metricData.improvement * 100).toFixed(2)}%` 
                    : `${(metricData.improvement * 100).toFixed(2)}%`}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {/* Recommendations */}
        {results.recommendations && results.recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>
                AI-generated insights based on the comparison
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {results.recommendations.map((recommendation, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded border border-blue-200">
                    <p className="text-blue-800">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Model Comparison</h2>
          <p className="text-gray-600">Compare model versions for performance, resources, and bias</p>
        </div>
        <Button onClick={() => setIsCreatingComparison(true)}>
          Create New Comparison
        </Button>
      </div>

      {/* Comparisons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comparisons.map((comparison) => (
          <ComparisonCard
            key={comparison.id}
            comparison={comparison}
            onSelect={() => setSelectedComparison(comparison)}
          />
        ))}
      </div>

      {/* Comparison Results */}
      {selectedComparison && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Comparison Results: {selectedComparison.name}
            </h3>
            <Button
              variant="outline"
              onClick={() => setSelectedComparison(null)}
            >
              Close
            </Button>
          </div>
          {renderComparisonResults(selectedComparison.comparison_results)}
        </div>
      )}

      {comparisons.length === 0 && !selectedComparison && (
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <p className="text-gray-500">No comparisons found</p>
              <Button className="mt-4" onClick={() => setIsCreatingComparison(true)}>
                Create Your First Comparison
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Comparison Modal */}
      {isCreatingComparison && (
        <CreateComparisonModal
          config={comparisonConfig}
          onChange={setComparisonConfig}
          onSubmit={handleCreateComparison}
          onClose={() => {
            setIsCreatingComparison(false);
            resetComparisonConfig();
          }}
          availableVersions={getAllVersions()}
          availableMetrics={availableMetrics}
          onVersionToggle={handleVersionToggle}
          onMetricToggle={handleMetricToggle}
        />
      )}
    </div>
  );
};

interface ComparisonCardProps {
  comparison: any;
  onSelect: () => void;
}

const ComparisonCard: React.FC<ComparisonCardProps> = ({ comparison, onSelect }) => {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <CardHeader>
        <CardTitle className="text-lg">{comparison.name}</CardTitle>
        <CardDescription>
          {comparison.description || 'No description available'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {comparison.model_version_ids?.slice(0, 3).map((versionId: string, index: number) => (
              <Badge key={index} variant="outline" className="text-xs">
                Model {index + 1}
              </Badge>
            ))}
            {comparison.model_version_ids?.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{comparison.model_version_ids.length - 3} more
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap gap-1">
            {comparison.comparison_metrics?.slice(0, 2).map((metric: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {metric}
              </Badge>
            ))}
            {comparison.comparison_metrics?.length > 2 && (
              <Badge variant="secondary" className="text-xs">
                +{comparison.comparison_metrics.length - 2} more
              </Badge>
            )}
          </div>
          
          <div className="text-xs text-gray-500">
            Created: {new Date(comparison.created_at).toLocaleDateString()}
          </div>
          
          <Badge className={
            comparison.status === 'completed' ? 'bg-green-100 text-green-800' :
            comparison.status === 'draft' ? 'bg-gray-100 text-gray-800' :
            'bg-yellow-100 text-yellow-800'
          }>
            {comparison.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

interface CreateComparisonModalProps {
  config: any;
  onChange: (config: any) => void;
  onSubmit: () => void;
  onClose: () => void;
  availableVersions: any[];
  availableMetrics: any[];
  onVersionToggle: (versionId: string) => void;
  onMetricToggle: (metric: string) => void;
}

const CreateComparisonModal: React.FC<CreateComparisonModalProps> = ({
  config,
  onChange,
  onSubmit,
  onClose,
  availableVersions,
  availableMetrics,
  onVersionToggle,
  onMetricToggle
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-3/4 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Create Model Comparison</CardTitle>
          <CardDescription>
            Select model versions and metrics to compare
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="comparisonName">Comparison Name *</Label>
              <Input
                id="comparisonName"
                value={config.name}
                onChange={(e) => onChange({ ...config, name: e.target.value })}
                placeholder="e.g., Model Performance Analysis Q4"
                required
              />
            </div>
            <div>
              <Label htmlFor="comparisonDescription">Description</Label>
              <Textarea
                id="comparisonDescription"
                value={config.description}
                onChange={(e) => onChange({ ...config, description: e.target.value })}
                placeholder="Describe the purpose of this comparison"
              />
            </div>
          </div>

          <Separator />

          {/* Model Versions Selection */}
          <div>
            <Label className="text-base font-semibold">Select Model Versions *</Label>
            <p className="text-sm text-gray-600 mb-3">
              Select 2-5 model versions to compare
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
              {availableVersions.map((version) => (
                <div
                  key={version.id}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    config.modelVersionIds.includes(version.id)
                      ? 'bg-blue-50 border-blue-300'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => onVersionToggle(version.id)}
                >
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={config.modelVersionIds.includes(version.id)}
                      onChange={() => onVersionToggle(version.id)}
                      className="rounded"
                    />
                    <div>
                      <div className="font-medium">{version.name}</div>
                      <div className="text-sm text-gray-600">{version.modelName}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {config.modelVersionIds.length < 2 && (
              <p className="text-sm text-red-600 mt-2">
                Please select at least 2 model versions
              </p>
            )}
          </div>

          <Separator />

          {/* Metrics Selection */}
          <div>
            <Label className="text-base font-semibold">Select Metrics *</Label>
            <p className="text-sm text-gray-600 mb-3">
              Choose metrics to compare across versions
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {availableMetrics.map((metric) => (
                <div
                  key={metric.value}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    config.comparisonMetrics.includes(metric.value)
                      ? 'bg-blue-50 border-blue-300'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => onMetricToggle(metric.value)}
                >
                  <div className="flex items-start space-x-2">
                    <input
                      type="checkbox"
                      checked={config.comparisonMetrics.includes(metric.value)}
                      onChange={() => onMetricToggle(metric.value)}
                      className="mt-1 rounded"
                    />
                    <div>
                      <div className="font-medium">{metric.label}</div>
                      <div className="text-sm text-gray-600">{metric.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {config.comparisonMetrics.length === 0 && (
              <p className="text-sm text-red-600 mt-2">
                Please select at least 1 metric
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={onSubmit}
              disabled={
                !config.name ||
                config.modelVersionIds.length < 2 ||
                config.comparisonMetrics.length === 0
              }
            >
              Create Comparison
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
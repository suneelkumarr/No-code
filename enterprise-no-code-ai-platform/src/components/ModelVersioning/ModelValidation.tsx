import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';

interface ValidationRun {
  id: string;
  model_version_id: string;
  validation_type: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  test_dataset_uri?: string;
  test_dataset_size?: number;
  results: any;
  error_message?: string;
}

interface ValidationResult {
  validationType: string;
  status: 'passed' | 'failed' | 'warning';
  results: any;
  errorMessage?: string;
  duration?: number;
}

export const ModelValidation: React.FC = () => {
  const [models, setModels] = useState([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const [validationRuns, setValidationRuns] = useState<ValidationRun[]>([]);
  const [selectedValidationRun, setSelectedValidationRun] = useState<ValidationRun | null>(null);
  const [isRunningValidation, setIsRunningValidation] = useState(false);
  const [validationConfig, setValidationConfig] = useState({
    validationTypes: [] as string[],
    testDatasetUri: '',
    customThreshold: 0.8
  });

  const validationTypes = [
    { value: 'performance', label: 'Performance Validation', description: 'Test accuracy, precision, recall, F1-score' },
    { value: 'bias', label: 'Bias & Fairness', description: 'Test for demographic parity and fairness metrics' },
    { value: 'robustness', label: 'Robustness', description: 'Test model resilience to noise and adversarial inputs' },
    { value: 'security', label: 'Security', description: 'Test for data poisoning and model extraction resistance' }
  ];

  useEffect(() => {
    loadModels();
  }, []);

  useEffect(() => {
    if (selectedVersionId) {
      loadValidationRuns(selectedVersionId);
    }
  }, [selectedVersionId]);

  const loadModels = async () => {
    try {
      const response = await fetch('/api/models/registry');
      const data = await response.json();
      setModels(data);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const loadValidationRuns = async (modelVersionId: string) => {
    try {
      const response = await fetch(`/api/models/${modelVersionId}/validation-runs`);
      const data = await response.json();
      setValidationRuns(data);
    } catch (error) {
      console.error('Failed to load validation runs:', error);
    }
  };

  const handleRunValidation = async () => {
    if (!selectedVersionId || validationConfig.validationTypes.length === 0) return;

    setIsRunningValidation(true);
    
    try {
      const response = await fetch('/api/models/validation/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          modelVersionId: selectedVersionId,
          validationTypes: validationConfig.validationTypes,
          testDatasetUri: validationConfig.testDatasetUri,
          customThreshold: validationConfig.customThreshold
        })
      });

      if (response.ok) {
        await loadValidationRuns(selectedVersionId);
        setValidationConfig({
          validationTypes: [],
          testDatasetUri: '',
          customThreshold: 0.8
        });
      }
    } catch (error) {
      console.error('Failed to run validation:', error);
    } finally {
      setIsRunningValidation(false);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const selectedModel = models.find(m => m.id === selectedModelId);
  const selectedVersion = selectedModel?.versions?.find(v => v.id === selectedVersionId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Model Validation</h2>
        <p className="text-gray-600">Automated validation and testing for model versions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Model Version</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Model</Label>
                <Select value={selectedModelId} onValueChange={setSelectedModelId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model" />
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

              {selectedModel && (
                <div>
                  <Label>Version</Label>
                  <Select value={selectedVersionId} onValueChange={setSelectedVersionId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select version" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedModel.versions?.map((version: any) => (
                        <SelectItem key={version.id} value={version.id}>
                          v{version.version_number} ({version.status})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {selectedVersion && (
            <ValidationConfiguration
              config={validationConfig}
              onChange={setValidationConfig}
              validationTypes={validationTypes}
              onRunValidation={handleRunValidation}
              isRunning={isRunningValidation}
            />
          )}
        </div>

        <div className="md:col-span-2 space-y-4">
          {selectedVersion && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Validation History - {selectedVersion.version_number}
                </h3>
                <Button
                  variant="outline"
                  onClick={() => loadValidationRuns(selectedVersionId)}
                >
                  Refresh
                </Button>
              </div>

              <ValidationHistory
                runs={validationRuns}
                onSelectRun={setSelectedValidationRun}
                selectedRun={selectedValidationRun}
              />

              {selectedValidationRun && (
                <ValidationDetails run={selectedValidationRun} />
              )}
            </>
          )}

          {!selectedVersion && (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <p className="text-gray-500">Select a model version to view validation history</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

interface ValidationConfigurationProps {
  config: any;
  onChange: (config: any) => void;
  validationTypes: any[];
  onRunValidation: () => void;
  isRunning: boolean;
}

const ValidationConfiguration: React.FC<ValidationConfigurationProps> = ({
  config,
  onChange,
  validationTypes,
  onRunValidation,
  isRunning
}) => {
  const handleValidationTypeToggle = (type: string) => {
    const newTypes = config.validationTypes.includes(type)
      ? config.validationTypes.filter(t => t !== type)
      : [...config.validationTypes, type];
    
    onChange({ ...config, validationTypes: newTypes });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validation Configuration</CardTitle>
        <CardDescription>
          Configure validation tests for the selected model version
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <Label>Validation Types</Label>
          {validationTypes.map((type) => (
            <div key={type.value} className="flex items-center space-x-3">
              <input
                type="checkbox"
                id={type.value}
                checked={config.validationTypes.includes(type.value)}
                onChange={() => handleValidationTypeToggle(type.value)}
                className="rounded"
              />
              <div className="flex-1">
                <label htmlFor={type.value} className="font-medium">
                  {type.label}
                </label>
                <p className="text-sm text-gray-600">{type.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="testDataset">Test Dataset URI (Optional)</Label>
          <Input
            id="testDataset"
            value={config.testDatasetUri}
            onChange={(e) => onChange({ ...config, testDatasetUri: e.target.value })}
            placeholder="s3://bucket/dataset.csv or gs://bucket/dataset.csv"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="customThreshold">
            Custom Threshold: {config.customThreshold}
          </Label>
          <input
            type="range"
            id="customThreshold"
            min="0"
            max="1"
            step="0.05"
            value={config.customThreshold}
            onChange={(e) => onChange({ ...config, customThreshold: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>

        <Button
          onClick={onRunValidation}
          disabled={config.validationTypes.length === 0 || isRunning}
          className="w-full"
        >
          {isRunning ? 'Running Validation...' : 'Run Validation'}
        </Button>

        {isRunning && (
          <div className="space-y-2">
            <Label>Validation Progress</Label>
            <Progress value={66} className="w-full" />
            <p className="text-sm text-gray-600">Running validation tests...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface ValidationHistoryProps {
  runs: ValidationRun[];
  onSelectRun: (run: ValidationRun) => void;
  selectedRun: ValidationRun | null;
}

const ValidationHistory: React.FC<ValidationHistoryProps> = ({ runs, onSelectRun, selectedRun }) => {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="space-y-0">
          {runs.map((run) => (
            <div
              key={run.id}
              className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                selectedRun?.id === run.id ? 'bg-blue-50' : ''
              }`}
              onClick={() => onSelectRun(run)}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusBadgeColor(run.status)}>
                      {run.status}
                    </Badge>
                    <span className="font-medium">{run.validation_type}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(run.started_at).toLocaleString()}
                    {run.completed_at && (
                      <span>
                        {' '}- {run.duration_ms ? `${run.duration_ms}ms` : ''}
                      </span>
                    )}
                  </div>
                  {run.test_dataset_size && (
                    <div className="text-xs text-gray-500">
                      Dataset: {run.test_dataset_size} samples
                    </div>
                  )}
                </div>
                {run.status === 'running' && (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                )}
              </div>
            </div>
          ))}
          {runs.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No validation runs found
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

interface ValidationDetailsProps {
  run: ValidationRun;
}

const ValidationDetails: React.FC<ValidationDetailsProps> = ({ run }) => {
  const renderValidationResults = (results: any) => {
    if (!results) return <p>No results available</p>;

    return (
      <div className="space-y-4">
        {Object.entries(results).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded">
            <span className="font-medium">{key}</span>
            <span className="font-mono">{JSON.stringify(value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validation Details</CardTitle>
        <CardDescription>
          {run.validation_type} validation run
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Status</Label>
            <Badge className={getStatusBadgeColor(run.status)}>
              {run.status}
            </Badge>
          </div>
          <div>
            <Label>Duration</Label>
            <p>{run.duration_ms ? `${run.duration_ms}ms` : 'N/A'}</p>
          </div>
          <div>
            <Label>Started</Label>
            <p>{new Date(run.started_at).toLocaleString()}</p>
          </div>
          {run.completed_at && (
            <div>
              <Label>Completed</Label>
              <p>{new Date(run.completed_at).toLocaleString()}</p>
            </div>
          )}
        </div>

        {run.error_message && (
          <div className="p-3 bg-red-50 border border-red-200 rounded">
            <Label>Error</Label>
            <p className="text-red-800">{run.error_message}</p>
          </div>
        )}

        {run.test_dataset_uri && (
          <div>
            <Label>Test Dataset</Label>
            <p className="font-mono text-sm">{run.test_dataset_uri}</p>
            {run.test_dataset_size && (
              <p className="text-sm text-gray-600">
                Size: {run.test_dataset_size} samples
              </p>
            )}
          </div>
        )}

        <div>
          <Label>Results</Label>
          {run.results ? (
            renderValidationResults(run.results)
          ) : (
            <p>No results available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case 'passed':
      return 'bg-green-100 text-green-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    case 'running':
      return 'bg-blue-100 text-blue-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}
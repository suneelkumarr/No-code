import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';

interface Deployment {
  id: string;
  model_version_id: string;
  environment: string;
  deployment_strategy: 'blue_green' | 'rolling' | 'canary';
  status: 'pending' | 'deploying' | 'deployed' | 'failed' | 'rollback';
  endpoint_url?: string;
  traffic_split_percentage: number;
  scaling_config: any;
  health_check_config: any;
  monitoring_config: any;
  deployed_by: string;
  deployed_at: string;
  rollback_from_deployment_id?: string;
}

interface ModelDeploymentProps {
  teamId: string;
  userId: string;
}

export const ModelDeployment: React.FC<ModelDeploymentProps> = ({ teamId, userId }) => {
  const [models, setModels] = useState([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [deploymentConfig, setDeploymentConfig] = useState({
    environment: 'staging',
    deploymentStrategy: 'blue_green' as 'blue_green' | 'rolling' | 'canary',
    trafficSplitPercentage: 100,
    scalingConfig: {
      minReplicas: 1,
      maxReplicas: 5,
      targetCPUUtilizationPercentage: 70
    },
    healthCheckConfig: {
      path: '/health',
      port: 8080,
      initialDelaySeconds: 30,
      periodSeconds: 10
    },
    monitoringConfig: {
      enableMetrics: true,
      enableAlerts: true,
      alertThreshold: 0.8
    }
  });

  useEffect(() => {
    loadModels();
    loadDeployments();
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

  const loadDeployments = async () => {
    try {
      const response = await fetch(`/api/models/deployments?teamId=${teamId}`);
      const data = await response.json();
      setDeployments(data);
    } catch (error) {
      console.error('Failed to load deployments:', error);
    }
  };

  const handleDeploy = async () => {
    if (!selectedVersionId) return;

    setIsDeploying(true);
    try {
      const response = await fetch('/api/models/deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          modelVersionId: selectedVersionId,
          deploymentConfig
        })
      });

      if (response.ok) {
        await loadDeployments();
        setShowDeploymentModal(false);
        setSelectedVersionId('');
      }
    } catch (error) {
      console.error('Failed to deploy model:', error);
    } finally {
      setIsDeploying(false);
    }
  };

  const handleRollback = async (targetVersionId: string) => {
    if (!selectedDeployment) return;

    try {
      const response = await fetch('/api/models/rollback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          currentDeploymentId: selectedDeployment.id,
          targetVersionId
        })
      });

      if (response.ok) {
        await loadDeployments();
        setShowRollbackModal(false);
        setSelectedDeployment(null);
      }
    } catch (error) {
      console.error('Failed to rollback model:', error);
    }
  };

  const handleCanaryDeploy = async () => {
    const productionVersion = getProductionVersion();
    if (!productionVersion) return;

    try {
      const response = await fetch('/api/models/canary-deploy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          modelVersionId: selectedVersionId,
          productionVersionId: productionVersion.id,
          trafficSplitPercentage: deploymentConfig.trafficSplitPercentage
        })
      });

      if (response.ok) {
        await loadDeployments();
        setSelectedVersionId('');
      }
    } catch (error) {
      console.error('Failed to deploy canary:', error);
    }
  };

  const getProductionVersion = () => {
    const selectedModel = models.find(m => m.id === selectedModelId);
    return selectedModel?.versions?.find((v: any) => v.status === 'production');
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'bg-green-100 text-green-800';
      case 'deploying':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'rollback':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const selectedModel = models.find(m => m.id === selectedModelId);
  const canaryAvailable = selectedModel && getProductionVersion();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Model Deployment</h2>
          <p className="text-gray-600">Deploy, rollback, and manage model versions</p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => loadDeployments()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Model and Version Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Model for Deployment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <>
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

                <div className="flex items-end space-x-2">
                  <Button
                    onClick={() => setShowDeploymentModal(true)}
                    disabled={!selectedVersionId}
                  >
                    Deploy
                  </Button>
                  {canaryAvailable && (
                    <Button
                      variant="outline"
                      onClick={handleCanaryDeploy}
                      disabled={!selectedVersionId}
                    >
                      Canary Deploy
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Deployments List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Deployments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {deployments.map((deployment) => (
              <DeploymentCard
                key={deployment.id}
                deployment={deployment}
                onSelect={() => setSelectedDeployment(deployment)}
                onRollback={() => {
                  setSelectedDeployment(deployment);
                  setShowRollbackModal(true);
                }}
              />
            ))}
            {deployments.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No deployments found
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Deployment Details Modal */}
      {selectedDeployment && !showRollbackModal && (
        <DeploymentDetailsModal
          deployment={selectedDeployment}
          onClose={() => setSelectedDeployment(null)}
        />
      )}

      {/* Deployment Configuration Modal */}
      {showDeploymentModal && (
        <DeploymentConfigModal
          config={deploymentConfig}
          onChange={setDeploymentConfig}
          onSubmit={handleDeploy}
          onClose={() => setShowDeploymentModal(false)}
          isDeploying={isDeploying}
        />
      )}

      {/* Rollback Modal */}
      {showRollbackModal && selectedDeployment && (
        <RollbackModal
          deployment={selectedDeployment}
          model={selectedModel}
          onRollback={handleRollback}
          onClose={() => {
            setShowRollbackModal(false);
            setSelectedDeployment(null);
          }}
        />
      )}
    </div>
  );
};

interface DeploymentCardProps {
  deployment: Deployment;
  onSelect: () => void;
  onRollback: () => void;
}

const DeploymentCard: React.FC<DeploymentCardProps> = ({ deployment, onSelect, onRollback }) => {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onSelect}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold">Model Deployment</h4>
              <Badge className={getStatusBadgeColor(deployment.status)}>
                {deployment.status}
              </Badge>
              <Badge variant="outline">{deployment.environment}</Badge>
            </div>
            <p className="text-sm text-gray-600">
              Strategy: {deployment.deployment_strategy}
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>Deployed: {new Date(deployment.deployed_at).toLocaleDateString()}</span>
              {deployment.traffic_split_percentage !== 100 && (
                <span>Traffic: {deployment.traffic_split_percentage}%</span>
              )}
              {deployment.endpoint_url && (
                <span>Endpoint: {deployment.endpoint_url}</span>
              )}
            </div>
          </div>
          <div className="flex space-x-2">
            {deployment.status === 'deployed' && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onRollback();
                }}
              >
                Rollback
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface DeploymentDetailsModalProps {
  deployment: Deployment;
  onClose: () => void;
}

const DeploymentDetailsModal: React.FC<DeploymentDetailsModalProps> = ({ deployment, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-2/3 max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Deployment Details</CardTitle>
              <CardDescription>
                {deployment.deployment_strategy} deployment in {deployment.environment}
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Status</Label>
              <Badge className={getStatusBadgeColor(deployment.status)}>
                {deployment.status}
              </Badge>
            </div>
            <div>
              <Label>Environment</Label>
              <p>{deployment.environment}</p>
            </div>
            <div>
              <Label>Strategy</Label>
              <p>{deployment.deployment_strategy}</p>
            </div>
            <div>
              <Label>Traffic Split</Label>
              <p>{deployment.traffic_split_percentage}%</p>
            </div>
            <div>
              <Label>Deployed At</Label>
              <p>{new Date(deployment.deployed_at).toLocaleString()}</p>
            </div>
            <div>
              <Label>Endpoint URL</Label>
              {deployment.endpoint_url ? (
                <a
                  href={deployment.endpoint_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {deployment.endpoint_url}
                </a>
              ) : (
                <p>N/A</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Scaling Configuration */}
          {deployment.scaling_config && Object.keys(deployment.scaling_config).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Scaling Configuration</h3>
              <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                {JSON.stringify(deployment.scaling_config, null, 2)}
              </pre>
            </div>
          )}

          {/* Health Check Configuration */}
          {deployment.health_check_config && Object.keys(deployment.health_check_config).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Health Check Configuration</h3>
              <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                {JSON.stringify(deployment.health_check_config, null, 2)}
              </pre>
            </div>
          )}

          {/* Monitoring Configuration */}
          {deployment.monitoring_config && Object.keys(deployment.monitoring_config).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Monitoring Configuration</h3>
              <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                {JSON.stringify(deployment.monitoring_config, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface DeploymentConfigModalProps {
  config: any;
  onChange: (config: any) => void;
  onSubmit: () => void;
  onClose: () => void;
  isDeploying: boolean;
}

const DeploymentConfigModal: React.FC<DeploymentConfigModalProps> = ({
  config,
  onChange,
  onSubmit,
  onClose,
  isDeploying
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-2/3 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Configure Deployment</CardTitle>
          <CardDescription>
            Configure deployment settings and environment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Environment</Label>
              <Select value={config.environment} onValueChange={(value) => onChange({ ...config, environment: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Deployment Strategy</Label>
              <Select value={config.deploymentStrategy} onValueChange={(value) => onChange({ ...config, deploymentStrategy: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blue_green">Blue-Green</SelectItem>
                  <SelectItem value="rolling">Rolling</SelectItem>
                  <SelectItem value="canary">Canary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {config.deploymentStrategy === 'canary' && (
            <div className="space-y-2">
              <Label>Traffic Split Percentage: {config.trafficSplitPercentage}%</Label>
              <input
                type="range"
                min="1"
                max="99"
                value={config.trafficSplitPercentage}
                onChange={(e) => onChange({ ...config, trafficSplitPercentage: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
          )}

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-3">Scaling Configuration</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Min Replicas</Label>
                <Input
                  type="number"
                  value={config.scalingConfig.minReplicas}
                  onChange={(e) => onChange({
                    ...config,
                    scalingConfig: { ...config.scalingConfig, minReplicas: parseInt(e.target.value) }
                  })}
                />
              </div>
              <div>
                <Label>Max Replicas</Label>
                <Input
                  type="number"
                  value={config.scalingConfig.maxReplicas}
                  onChange={(e) => onChange({
                    ...config,
                    scalingConfig: { ...config.scalingConfig, maxReplicas: parseInt(e.target.value) }
                  })}
                />
              </div>
              <div>
                <Label>Target CPU %</Label>
                <Input
                  type="number"
                  value={config.scalingConfig.targetCPUUtilizationPercentage}
                  onChange={(e) => onChange({
                    ...config,
                    scalingConfig: { ...config.scalingConfig, targetCPUUtilizationPercentage: parseInt(e.target.value) }
                  })}
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Health Check Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Health Check Path</Label>
                <Input
                  value={config.healthCheckConfig.path}
                  onChange={(e) => onChange({
                    ...config,
                    healthCheckConfig: { ...config.healthCheckConfig, path: e.target.value }
                  })}
                />
              </div>
              <div>
                <Label>Port</Label>
                <Input
                  type="number"
                  value={config.healthCheckConfig.port}
                  onChange={(e) => onChange({
                    ...config,
                    healthCheckConfig: { ...config.healthCheckConfig, port: parseInt(e.target.value) }
                  })}
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Monitoring</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={config.monitoringConfig.enableMetrics}
                  onCheckedChange={(checked) => onChange({
                    ...config,
                    monitoringConfig: { ...config.monitoringConfig, enableMetrics: checked }
                  })}
                />
                <Label>Enable Metrics</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={config.monitoringConfig.enableAlerts}
                  onCheckedChange={(checked) => onChange({
                    ...config,
                    monitoringConfig: { ...config.monitoringConfig, enableAlerts: checked }
                  })}
                />
                <Label>Enable Alerts</Label>
              </div>
            </div>
          </div>

          {isDeploying && (
            <div className="space-y-2">
              <Label>Deployment Progress</Label>
              <Progress value={66} className="w-full" />
              <p className="text-sm text-gray-600">Deploying model...</p>
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose} disabled={isDeploying}>
              Cancel
            </Button>
            <Button onClick={onSubmit} disabled={isDeploying}>
              {isDeploying ? 'Deploying...' : 'Deploy Model'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface RollbackModalProps {
  deployment: Deployment;
  model: any;
  onRollback: (targetVersionId: string) => void;
  onClose: () => void;
}

const RollbackModal: React.FC<RollbackModalProps> = ({ deployment, model, onRollback, onClose }) => {
  const [selectedVersionId, setSelectedVersionId] = useState('');

  const availableVersions = model?.versions?.filter((v: any) => 
    v.id !== deployment.model_version_id && v.status !== 'deprecated'
  ) || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-96">
        <CardHeader>
          <CardTitle>Rollback Deployment</CardTitle>
          <CardDescription>
            Select a version to rollback to
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Current Version</Label>
            <p className="text-sm text-gray-600">
              {model?.versions?.find((v: any) => v.id === deployment.model_version_id)?.version_number}
            </p>
          </div>

          <div>
            <Label>Rollback to Version</Label>
            <Select value={selectedVersionId} onValueChange={setSelectedVersionId}>
              <SelectTrigger>
                <SelectValue placeholder="Select version to rollback to" />
              </SelectTrigger>
              <SelectContent>
                {availableVersions.map((version: any) => (
                  <SelectItem key={version.id} value={version.id}>
                    v{version.version_number} ({version.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
            <p className="text-sm text-yellow-800">
              ⚠️ Rolling back will replace the current deployment. Make sure the target version is stable and tested.
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={() => onRollback(selectedVersionId)}
              disabled={!selectedVersionId}
            >
              Rollback
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case 'deployed':
      return 'bg-green-100 text-green-800';
    case 'deploying':
      return 'bg-blue-100 text-blue-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    case 'rollback':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}
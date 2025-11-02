import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Save, 
  Download, 
  Upload, 
  Trash2, 
  Clock, 
  HardDrive,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Play,
  Settings,
  History
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Checkpoint {
  id: string;
  job_id: string;
  name: string;
  epoch: number;
  total_epochs: number;
  timestamp: string;
  file_size: number;
  metrics: {
    loss: number;
    accuracy: number;
    validation_loss?: number;
    validation_accuracy?: number;
  };
  metadata: {
    architecture: string;
    hyperparameters: Record<string, any>;
    dataset_info: Record<string, any>;
  };
  status: 'saving' | 'saved' | 'error' | 'corrupted';
}

interface CheckpointManagerProps {
  currentJobId?: string;
  currentEpoch?: number;
  onLoadCheckpoint: (checkpoint: Checkpoint) => void;
}

export const CheckpointManager: React.FC<CheckpointManagerProps> = ({
  currentJobId,
  currentEpoch = 0,
  onLoadCheckpoint
}) => {
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<Checkpoint | null>(null);
  const [autoSave, setAutoSave] = useState(true);
  const [saveInterval, setSaveInterval] = useState(10); // epochs
  const [maxCheckpoints, setMaxCheckpoints] = useState(10);
  const [selectedTab, setSelectedTab] = useState('list');

  // Load checkpoints on component mount
  useEffect(() => {
    loadCheckpoints();
  }, []);

  const loadCheckpoints = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/training/checkpoints');
      if (!response.ok) throw new Error('Failed to load checkpoints');
      
      const data = await response.json();
      setCheckpoints(data.checkpoints || []);
    } catch (error) {
      console.error('Load checkpoints error:', error);
      toast({
        title: "Failed to load checkpoints",
        description: "Could not retrieve checkpoint list",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveCheckpoint = async () => {
    if (!currentJobId) {
      toast({
        title: "No active training",
        description: "Start training to save checkpoints",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch(`/api/training/${currentJobId}/checkpoint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Checkpoint_Epoch_${currentEpoch}`,
          auto_save: autoSave
        })
      });

      if (!response.ok) throw new Error('Failed to save checkpoint');
      
      const result = await response.json();
      
      toast({
        title: "Checkpoint saved",
        description: `Checkpoint saved at epoch ${currentEpoch}`,
      });
      
      // Reload checkpoints
      loadCheckpoints();
    } catch (error) {
      console.error('Save checkpoint error:', error);
      toast({
        title: "Failed to save checkpoint",
        description: "Could not save current state",
        variant: "destructive"
      });
    }
  };

  const loadCheckpoint = async (checkpoint: Checkpoint) => {
    try {
      const response = await fetch(`/api/training/checkpoints/${checkpoint.id}/load`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: currentJobId
        })
      });

      if (!response.ok) throw new Error('Failed to load checkpoint');
      
      const result = await response.json();
      onLoadCheckpoint(checkpoint);
      
      toast({
        title: "Checkpoint loaded",
        description: `Resumed from epoch ${checkpoint.epoch}`,
      });
      
    } catch (error) {
      console.error('Load checkpoint error:', error);
      toast({
        title: "Failed to load checkpoint",
        description: "Could not restore from checkpoint",
        variant: "destructive"
      });
    }
  };

  const deleteCheckpoint = async (checkpointId: string) => {
    if (!confirm('Are you sure you want to delete this checkpoint? This cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/training/checkpoints/${checkpointId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete checkpoint');
      
      setCheckpoints(prev => prev.filter(cp => cp.id !== checkpointId));
      
      toast({
        title: "Checkpoint deleted",
        description: "Checkpoint has been removed",
      });
    } catch (error) {
      console.error('Delete checkpoint error:', error);
      toast({
        title: "Failed to delete checkpoint",
        description: "Could not delete checkpoint",
        variant: "destructive"
      });
    }
  };

  const exportCheckpoint = async (checkpoint: Checkpoint) => {
    try {
      const response = await fetch(`/api/training/checkpoints/${checkpoint.id}/export`);
      if (!response.ok) throw new Error('Failed to export checkpoint');
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${checkpoint.name}_${checkpoint.id}.pth`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast({
        title: "Checkpoint exported",
        description: "Download has started",
      });
    } catch (error) {
      console.error('Export checkpoint error:', error);
      toast({
        title: "Failed to export checkpoint",
        description: "Could not export checkpoint",
        variant: "destructive"
      });
    }
  };

  const updateAutoSaveSettings = async () => {
    try {
      const response = await fetch('/api/training/checkpoints/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auto_save: autoSave,
          save_interval: saveInterval,
          max_checkpoints: maxCheckpoints
        })
      });

      if (!response.ok) throw new Error('Failed to update settings');
      
      toast({
        title: "Settings updated",
        description: "Auto-save configuration saved",
      });
    } catch (error) {
      console.error('Update settings error:', error);
      toast({
        title: "Failed to update settings",
        description: "Could not save settings",
        variant: "destructive"
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'saved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'saving': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'corrupted': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default: return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'saved': return 'bg-green-100 text-green-800';
      case 'saving': return 'bg-blue-100 text-blue-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'corrupted': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Save className="w-5 h-5" />
            <span>Checkpoint Manager</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="list">Checkpoints</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="current">Current</TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-4">
              {/* Controls */}
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <Button 
                    onClick={saveCheckpoint}
                    disabled={!currentJobId || loading}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Current
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={loadCheckpoints}
                    disabled={loading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
                
                <Badge variant="outline">
                  {checkpoints.length} checkpoints
                </Badge>
              </div>

              {/* Checkpoints List */}
              <div className="space-y-3">
                {checkpoints.length > 0 ? (
                  checkpoints.map((checkpoint) => (
                    <Card key={checkpoint.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {getStatusIcon(checkpoint.status)}
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium">{checkpoint.name}</h4>
                              <Badge className={getStatusColor(checkpoint.status)}>
                                {checkpoint.status}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                              <div>
                                <span className="font-medium">Epoch:</span>
                                <br />
                                {checkpoint.epoch} / {checkpoint.total_epochs}
                              </div>
                              
                              <div>
                                <span className="font-medium">Loss:</span>
                                <br />
                                {checkpoint.metrics.loss.toFixed(4)}
                              </div>
                              
                              <div>
                                <span className="font-medium">Accuracy:</span>
                                <br />
                                {checkpoint.metrics.accuracy.toFixed(3)}
                              </div>
                              
                              <div>
                                <span className="font-medium">Size:</span>
                                <br />
                                {formatFileSize(checkpoint.file_size)}
                              </div>
                            </div>
                            
                            <div className="text-xs text-gray-500 mb-2">
                              <span>Created: {formatTimestamp(checkpoint.timestamp)}</span>
                              <br />
                              <span>Architecture: {checkpoint.metadata.architecture}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadCheckpoint(checkpoint)}
                            disabled={checkpoint.status !== 'saved'}
                          >
                            <Play className="w-3 h-3 mr-1" />
                            Load
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => exportCheckpoint(checkpoint)}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteCheckpoint(checkpoint.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Save className="w-12 h-12 mx-auto mb-2" />
                    <p>No checkpoints available</p>
                    <p className="text-sm">Start training to create checkpoints</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-4">
                  <h4 className="font-medium mb-3">Auto-Save Configuration</h4>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Enable Auto-Save</Label>
                      <input
                        type="checkbox"
                        checked={autoSave}
                        onChange={(e) => setAutoSave(e.target.checked)}
                        className="rounded"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Save Interval (epochs)</Label>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        value={saveInterval}
                        onChange={(e) => setSaveInterval(parseInt(e.target.value))}
                        disabled={!autoSave}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Max Checkpoints to Keep</Label>
                      <Input
                        type="number"
                        min="1"
                        max="50"
                        value={maxCheckpoints}
                        onChange={(e) => setMaxCheckpoints(parseInt(e.target.value))}
                      />
                      <p className="text-xs text-gray-500">
                        Older checkpoints will be automatically deleted
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-3">Storage Information</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Checkpoints:</span>
                      <span>{checkpoints.length}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Total Size:</span>
                      <span>
                        {formatFileSize(
                          checkpoints.reduce((total, cp) => total + cp.file_size, 0)
                        )}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Last Save:</span>
                      <span>
                        {checkpoints.length > 0 
                          ? formatTimestamp(checkpoints[0].timestamp)
                          : 'Never'
                        }
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
              
              <div className="flex justify-end">
                <Button onClick={updateAutoSaveSettings}>
                  Save Settings
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="current" className="space-y-4">
              <Card className="p-4">
                <h4 className="font-medium mb-3">Current Training State</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Job ID:</span>
                      <span className="font-mono text-sm">
                        {currentJobId || 'No active training'}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Current Epoch:</span>
                      <span>{currentEpoch}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Auto-Save:</span>
                      <Badge variant={autoSave ? 'default' : 'secondary'}>
                        {autoSave ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Next Auto-Save:</span>
                      <span>
                        {currentJobId && autoSave 
                          ? `Epoch ${Math.ceil(currentEpoch / saveInterval) * saveInterval}`
                          : 'Not scheduled'
                        }
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Checkpoints Available:</span>
                      <span>
                        {checkpoints.filter(cp => cp.job_id === currentJobId).length}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Storage Used:</span>
                      <span>
                        {formatFileSize(
                          checkpoints
                            .filter(cp => cp.job_id === currentJobId)
                            .reduce((total, cp) => total + cp.file_size, 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                
                {currentJobId && (
                  <div className="flex justify-center space-x-3 mt-6">
                    <Button onClick={saveCheckpoint}>
                      <Save className="w-4 h-4 mr-2" />
                      Save Checkpoint
                    </Button>
                  </div>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
import React, { useState, useCallback, useEffect } from 'react';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Play, 
  Pause, 
  Square, 
  Save, 
  Upload, 
  Download, 
  Settings, 
  GitBranch,
  BarChart3,
  Clock,
  Database,
  Filter,
  Monitor,
  Template,
  Plus
} from 'lucide-react';
import { ETLPipelineBuilderCanvas } from './ETLBuilderCanvas';
import { TransformationPalette } from './TransformationPalette';
import { DataSourcePanel } from './DataSourcePanel';
import { PipelineExecutionMonitor } from './PipelineExecutionMonitor';
import { PipelineTemplates } from './PipelineTemplates';
import { PipelinePropertiesPanel } from './PipelinePropertiesPanel';
import { PipelineAnalytics } from './PipelineAnalytics';
import { PipelineVersioning } from './PipelineVersioning';
import { PipelineScheduling } from './PipelineScheduling';
import { useToast } from '@/hooks/use-toast';
import { PipelineConfig, PipelineStep, DataSource, PipelineExecution } from './types';
import { etlPipelineService } from '@/services/etlPipelineService';

interface ETLPipelineBuilderProps {
  pipelineId?: string;
  teamId: string;
  userId: string;
  onSave?: (pipeline: any) => void;
  onExecute?: (pipelineId: string) => void;
}

export function ETLPipelineBuilder({
  pipelineId,
  teamId,
  userId,
  onSave,
  onExecute
}: ETLPipelineBuilderProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('canvas');
  const [pipelineConfig, setPipelineConfig] = useState<PipelineConfig>({
    steps: [],
    schedule: undefined,
    errorHandling: {
      maxRetries: 3,
      retryDelay: 1000,
      onError: 'stop',
      errorNotifications: true
    },
    optimization: {
      parallelProcessing: true,
      batchSize: 1000,
      memoryLimit: 512,
      enableCaching: true
    }
  });
  const [selectedStep, setSelectedStep] = useState<PipelineStep | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [execution, setExecution] = useState<PipelineExecution | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pipeline, setPipeline] = useState<any>(null);

  // Load pipeline if ID provided
  useEffect(() => {
    if (pipelineId) {
      loadPipeline();
    }
  }, [pipelineId]);

  const loadPipeline = async () => {
    if (!pipelineId) return;
    
    setIsLoading(true);
    try {
      const data = await etlPipelineService.getPipeline(pipelineId);
      setPipeline(data);
      setPipelineConfig(data.pipeline_config || pipelineConfig);
    } catch (error) {
      toast({
        title: "Error loading pipeline",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStepSelect = useCallback((step: PipelineStep) => {
    setSelectedStep(step);
  }, []);

  const handleConfigUpdate = useCallback((config: Partial<PipelineConfig>) => {
    setPipelineConfig(prev => ({ ...prev, ...config }));
  }, []);

  const handleSave = async () => {
    if (!pipeline) {
      // Create new pipeline
      try {
        const newPipeline = await etlPipelineService.createPipeline({
          name: 'New ETL Pipeline',
          description: 'Created with visual builder',
          teamId,
          pipelineConfig,
          createdBy: userId
        });
        setPipeline(newPipeline);
        onSave?.(newPipeline);
        toast({
          title: "Pipeline saved",
          description: "New pipeline created successfully"
        });
      } catch (error) {
        toast({
          title: "Error saving pipeline",
          description: error.message,
          variant: "destructive"
        });
      }
    } else {
      // Update existing pipeline
      try {
        const updatedPipeline = await etlPipelineService.updatePipeline(pipeline.id, {
          pipelineConfig
        }, userId);
        setPipeline(updatedPipeline);
        onSave?.(updatedPipeline);
        toast({
          title: "Pipeline updated",
          description: "Changes saved successfully"
        });
      } catch (error) {
        toast({
          title: "Error updating pipeline",
          description: error.message,
          variant: "destructive"
        });
      }
    }
  };

  const handleExecute = async () => {
    if (!pipeline) {
      toast({
        title: "Pipeline not saved",
        description: "Please save the pipeline before executing",
        variant: "destructive"
      });
      return;
    }

    setIsExecuting(true);
    try {
      const executionId = await etlPipelineService.executePipeline(pipeline.id, {
        executeAsync: true
      });
      
      // Set up real-time monitoring
      const interval = setInterval(async () => {
        const execStatus = await etlPipelineService.getExecution(executionId);
        setExecution(execStatus);
        
        if (execStatus.status === 'completed' || execStatus.status === 'failed' || execStatus.status === 'cancelled') {
          clearInterval(interval);
          setIsExecuting(false);
          
          if (execStatus.status === 'completed') {
            toast({
              title: "Pipeline executed successfully",
              description: `Processed ${execStatus.metrics.processedRecords} records`
            });
          } else {
            toast({
              title: "Pipeline execution failed",
              description: execStatus.error || "Unknown error occurred",
              variant: "destructive"
            });
          }
        }
      }, 1000);
      
    } catch (error) {
      setIsExecuting(false);
      toast({
        title: "Error executing pipeline",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleStop = async () => {
    if (execution) {
      try {
        await etlPipelineService.cancelExecution(execution.id);
        setIsExecuting(false);
        toast({
          title: "Pipeline stopped",
          description: "Execution cancelled by user"
        });
      } catch (error) {
        toast({
          title: "Error stopping pipeline",
          description: error.message,
          variant: "destructive"
        });
      }
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(pipelineConfig, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${pipeline?.name || 'pipeline'}_config.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target?.result as string);
        setPipelineConfig(config);
        toast({
          title: "Pipeline imported",
          description: "Configuration loaded successfully"
        });
      } catch (error) {
        toast({
          title: "Import failed",
          description: "Invalid configuration file",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading pipeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold">
              {pipeline?.name || 'New ETL Pipeline'}
            </h1>
            {pipeline && (
              <div className="flex items-center space-x-2">
                <Badge variant={pipeline.status === 'active' ? 'default' : 'secondary'}>
                  {pipeline.status}
                </Badge>
                {pipeline.is_active && (
                  <Badge variant="outline">Active</Badge>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('import-input')?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <input
              id="import-input"
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            
            <Separator orientation="vertical" className="h-6" />
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleSave}
              disabled={isExecuting}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            
            <Button
              onClick={handleExecute}
              disabled={isExecuting || pipelineConfig.steps.length === 0}
            >
              {isExecuting ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Execute
                </>
              )}
            </Button>
            
            {isExecuting && (
              <Button variant="destructive" size="sm" onClick={handleStop}>
                <Square className="h-4 w-4 mr-2" />
                Stop
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* Left Sidebar */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full border-r bg-gray-50">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                <TabsList className="grid w-full grid-cols-5 mx-2 mt-2">
                  <TabsTrigger value="canvas" className="text-xs">
                    <Plus className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="transformations" className="text-xs">
                    <Filter className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="data" className="text-xs">
                    <Database className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="templates" className="text-xs">
                    <Template className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="monitor" className="text-xs">
                    <Monitor className="h-3 w-3" />
                  </TabsTrigger>
                </TabsList>
                
                <div className="flex-1 overflow-auto">
                  <TabsContent value="canvas" className="p-2 mt-2 space-y-2">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Pipeline Steps</CardTitle>
                        <CardDescription className="text-xs">
                          {pipelineConfig.steps.length} steps configured
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-1">
                          {pipelineConfig.steps.map((step, index) => (
                            <div
                              key={step.id}
                              className={`p-2 rounded text-xs cursor-pointer border ${
                                selectedStep?.id === step.id 
                                  ? 'bg-blue-50 border-blue-200' 
                                  : 'bg-white border-gray-200 hover:bg-gray-50'
                              }`}
                              onClick={() => handleStepSelect(step)}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium">{step.name}</span>
                                <Badge variant="outline" className="text-xs">
                                  {step.type}
                                </Badge>
                              </div>
                              <p className="text-gray-500 mt-1">{step.transformations.length} transforms</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="transformations" className="p-2 mt-2">
                    <TransformationPalette onAddTransformation={(transformation) => {
                      if (selectedStep) {
                        const updatedSteps = pipelineConfig.steps.map(step =>
                          step.id === selectedStep.id
                            ? { ...step, transformations: [...step.transformations, transformation] }
                            : step
                        );
                        handleConfigUpdate({ steps: updatedSteps });
                      }
                    }} />
                  </TabsContent>
                  
                  <TabsContent value="data" className="p-2 mt-2">
                    <DataSourcePanel teamId={teamId} />
                  </TabsContent>
                  
                  <TabsContent value="templates" className="p-2 mt-2">
                    <PipelineTemplates
                      teamId={teamId}
                      onSelectTemplate={(template) => {
                        setPipelineConfig(template.pipeline_config);
                        toast({
                          title: "Template applied",
                          description: "Pipeline configuration loaded from template"
                        });
                      }}
                    />
                  </TabsContent>
                  
                  <TabsContent value="monitor" className="p-2 mt-2">
                    <PipelineExecutionMonitor
                      pipelineId={pipeline?.id}
                      execution={execution}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Main Canvas */}
          <ResizablePanel defaultSize={60} minSize={40}>
            <ETLPipelineBuilderCanvas
              config={pipelineConfig}
              onConfigUpdate={handleConfigUpdate}
              selectedStep={selectedStep}
              onStepSelect={handleStepSelect}
              isExecuting={isExecuting}
            />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Right Sidebar */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full border-l bg-gray-50">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                <TabsList className="grid w-full grid-cols-5 mx-2 mt-2">
                  <TabsTrigger value="properties" className="text-xs">
                    <Settings className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="text-xs">
                    <BarChart3 className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="versioning" className="text-xs">
                    <GitBranch className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="text-xs">
                    <Clock className="h-3 w-3" />
                  </TabsTrigger>
                  <TabsTrigger value="monitoring" className="text-xs">
                    <Monitor className="h-3 w-3" />
                  </TabsTrigger>
                </TabsList>
                
                <div className="flex-1 overflow-auto">
                  <TabsContent value="properties" className="p-2 mt-2">
                    <PipelinePropertiesPanel
                      config={pipelineConfig}
                      selectedStep={selectedStep}
                      onConfigUpdate={handleConfigUpdate}
                    />
                  </TabsContent>
                  
                  <TabsContent value="analytics" className="p-2 mt-2">
                    <PipelineAnalytics pipelineId={pipeline?.id} />
                  </TabsContent>
                  
                  <TabsContent value="versioning" className="p-2 mt-2">
                    <PipelineVersioning pipeline={pipeline} />
                  </TabsContent>
                  
                  <TabsContent value="schedule" className="p-2 mt-2">
                    <PipelineScheduling
                      schedule={pipelineConfig.schedule}
                      onScheduleUpdate={(schedule) => handleConfigUpdate({ schedule })}
                    />
                  </TabsContent>
                  
                  <TabsContent value="monitoring" className="p-2 mt-2">
                    <div className="space-y-2">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">Real-time Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {execution ? (
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-xs text-gray-600">Status</span>
                                <Badge variant={execution.status === 'completed' ? 'default' : 'secondary'}>
                                  {execution.status}
                                </Badge>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-xs text-gray-600">Progress</span>
                                <span className="text-xs font-medium">{execution.progress}%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-xs text-gray-600">Records</span>
                                <span className="text-xs font-medium">
                                  {execution.metrics.processedRecords?.toLocaleString() || 0}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-xs text-gray-600">Throughput</span>
                                <span className="text-xs font-medium">
                                  {execution.metrics.throughput?.toFixed(2) || 0} rec/s
                                </span>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-500">No active execution</p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
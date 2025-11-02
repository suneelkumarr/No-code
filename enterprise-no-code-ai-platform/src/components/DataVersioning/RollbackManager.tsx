import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  RotateCcw, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Database,
  Calendar,
  User,
  GitBranch,
  Shield,
  Download,
  Play,
  Pause,
  RefreshCw,
  Info,
  XCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface RollbackManagerProps {
  entityType: string;
  entityId?: string;
  onRollbackComplete?: (result: RollbackResult) => void;
}

interface RollbackResult {
  success: boolean;
  rollbackSnapshot?: DataSnapshot;
  conflicts?: string[];
  warnings?: string[];
  executionTime: number;
}

interface DataSnapshot {
  id: string;
  version: string;
  timestamp: string;
  branch: string;
  author: string;
  size: number;
  changes: number;
  isRollbackPoint: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description?: string;
  tags: string[];
}

interface RecoveryPoint {
  id: string;
  timestamp: string;
  description: string;
  backupJobId: string;
  version: string;
  size: number;
  type: 'MANUAL' | 'AUTOMATIC' | 'PRE_ROLLBACK' | 'SCHEMA_CHANGE';
}

interface RollbackPlan {
  id: string;
  targetVersion: string;
  estimatedImpact: {
    affectedRecords: number;
    affectedComponents: number;
    riskLevel: string;
    downtimeRisk: number;
  };
  prerequisites: string[];
  steps: RollbackStep[];
  rollbackTime: number;
  verificationSteps: string[];
}

interface RollbackStep {
  id: string;
  order: number;
  description: string;
  type: 'BACKUP' | 'VALIDATE' | 'ROLLBACK' | 'VERIFY' | 'CLEANUP';
  estimatedTime: number;
  critical: boolean;
  canSkip: boolean;
}

const RollbackManager: React.FC<RollbackManagerProps> = ({
  entityType,
  entityId,
  onRollbackComplete
}) => {
  const [availableSnapshots, setAvailableSnapshots] = useState<DataSnapshot[]>([]);
  const [recoveryPoints, setRecoveryPoints] = useState<RecoveryPoint[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<string>('');
  const [rollbackReason, setRollbackReason] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [rollbackProgress, setRollbackProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [rollbackPlan, setRollbackPlan] = useState<RollbackPlan | null>(null);
  const [createBackupFirst, setCreateBackupFirst] = useState<boolean>(true);
  const [forceRollback, setForceRollback] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<boolean>(true);
  const [executionLog, setExecutionLog] = useState<string[]>([]);

  useEffect(() => {
    loadAvailableSnapshots();
    loadRecoveryPoints();
  }, [entityType, entityId]);

  const loadAvailableSnapshots = async () => {
    try {
      // Mock data - in production, fetch from backend
      const mockSnapshots: DataSnapshot[] = [
        {
          id: '1',
          version: 'v2.1.0',
          timestamp: '2025-10-30T15:30:00Z',
          branch: 'main',
          author: 'john.doe',
          size: 2048576,
          changes: 15,
          isRollbackPoint: false,
          riskLevel: 'MEDIUM',
          description: 'Latest stable version',
          tags: ['stable', 'production']
        },
        {
          id: '2',
          version: 'v2.0.5',
          timestamp: '2025-10-29T10:15:00Z',
          branch: 'main',
          author: 'jane.smith',
          size: 1987648,
          changes: 8,
          isRollbackPoint: false,
          riskLevel: 'LOW',
          description: 'Bug fix release',
          tags: ['bugfix', 'stable']
        },
        {
          id: '3',
          version: 'v2.0.4',
          timestamp: '2025-10-28T14:22:00Z',
          branch: 'main',
          author: 'bob.wilson',
          size: 1876543,
          changes: 25,
          isRollbackPoint: true,
          riskLevel: 'HIGH',
          description: 'Emergency rollback point',
          tags: ['rollback', 'emergency']
        },
        {
          id: '4',
          version: 'v2.0.3',
          timestamp: '2025-10-27T09:45:00Z',
          branch: 'main',
          author: 'alice.brown',
          size: 1823456,
          changes: 12,
          isRollbackPoint: false,
          riskLevel: 'MEDIUM',
          description: 'Database schema update',
          tags: ['database', 'migration']
        },
        {
          id: '5',
          version: 'v2.0.2',
          timestamp: '2025-10-26T16:10:00Z',
          branch: 'main',
          author: 'system',
          size: 1654321,
          changes: 3,
          isRollbackPoint: true,
          riskLevel: 'CRITICAL',
          description: 'System backup before major changes',
          tags: ['backup', 'critical']
        }
      ];

      setAvailableSnapshots(mockSnapshots);
    } catch (error) {
      console.error('Failed to load snapshots:', error);
    }
  };

  const loadRecoveryPoints = async () => {
    try {
      // Mock recovery points
      const mockRecoveryPoints: RecoveryPoint[] = [
        {
          id: 'rp1',
          timestamp: '2025-10-30T15:30:00Z',
          description: 'Pre-deployment backup',
          backupJobId: 'backup1',
          version: 'v2.1.0',
          size: 2048576,
          type: 'AUTOMATIC'
        },
        {
          id: 'rp2',
          timestamp: '2025-10-29T10:00:00Z',
          description: 'Emergency recovery point',
          backupJobId: 'backup2',
          version: 'v2.0.4',
          size: 1876543,
          type: 'MANUAL'
        },
        {
          id: 'rp3',
          timestamp: '2025-10-28T14:00:00Z',
          description: 'Schema migration checkpoint',
          backupJobId: 'backup3',
          version: 'v2.0.3',
          size: 1823456,
          type: 'SCHEMA_CHANGE'
        }
      ];

      setRecoveryPoints(mockRecoveryPoints);
    } catch (error) {
      console.error('Failed to load recovery points:', error);
    }
  };

  const generateRollbackPlan = async (targetVersion: string): Promise<RollbackPlan> => {
    // Simulate plan generation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const selectedSnap = availableSnapshots.find(s => s.version === targetVersion);
    if (!selectedSnap) {
      throw new Error('Target version not found');
    }

    const plan: RollbackPlan = {
      id: `plan_${Date.now()}`,
      targetVersion,
      estimatedImpact: {
        affectedRecords: Math.floor(Math.random() * 10000) + 1000,
        affectedComponents: Math.floor(Math.random() * 20) + 5,
        riskLevel: selectedSnap.riskLevel,
        downtimeRisk: selectedSnap.riskLevel === 'CRITICAL' ? 0.8 : selectedSnap.riskLevel === 'HIGH' ? 0.5 : 0.2
      },
      prerequisites: [
        'Create backup of current state',
        'Verify target version integrity',
        'Notify stakeholders',
        'Prepare rollback window'
      ],
      steps: [
        {
          id: 'step1',
          order: 1,
          description: 'Create pre-rollback backup',
          type: 'BACKUP',
          estimatedTime: 5,
          critical: true,
          canSkip: false
        },
        {
          id: 'step2',
          order: 2,
          description: 'Validate target version compatibility',
          type: 'VALIDATE',
          estimatedTime: 2,
          critical: true,
          canSkip: false
        },
        {
          id: 'step3',
          order: 3,
          description: 'Execute rollback operation',
          type: 'ROLLBACK',
          estimatedTime: 10,
          critical: true,
          canSkip: false
        },
        {
          id: 'step4',
          order: 4,
          description: 'Verify data integrity',
          type: 'VERIFY',
          estimatedTime: 3,
          critical: true,
          canSkip: false
        },
        {
          id: 'step5',
          order: 5,
          description: 'Update dependent systems',
          type: 'CLEANUP',
          estimatedTime: 5,
          critical: false,
          canSkip: true
        }
      ],
      rollbackTime: 25,
      verificationSteps: [
        'Check database consistency',
        'Validate API endpoints',
        'Test critical user flows',
        'Monitor system metrics',
        'Verify backup integrity'
      ]
    };

    return plan;
  };

  const executeRollback = async () => {
    if (!selectedSnapshot) {
      alert('Please select a target version for rollback');
      return;
    }

    if (!rollbackReason.trim()) {
      alert('Please provide a reason for the rollback');
      return;
    }

    const targetSnap = availableSnapshots.find(s => s.id === selectedSnapshot);
    if (!targetSnap) {
      alert('Selected snapshot not found');
      return;
    }

    setIsExecuting(true);
    setRollbackProgress(0);
    setCurrentStep('Initializing rollback...');
    setExecutionLog([]);

    const startTime = Date.now();

    try {
      // Generate rollback plan if not exists
      if (!rollbackPlan) {
        const plan = await generateRollbackPlan(targetSnap.version);
        setRollbackPlan(plan);
      }

      // Execute rollback steps
      const steps = rollbackPlan!.steps;
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        setCurrentStep(step.description);
        setExecutionLog(prev => [...prev, `${format(new Date(), 'HH:mm:ss')} - Starting: ${step.description}`]);

        // Simulate step execution
        await new Promise(resolve => setTimeout(resolve, step.estimatedTime * 100));
        
        const progress = ((i + 1) / steps.length) * 100;
        setRollbackProgress(progress);
        setExecutionLog(prev => [...prev, `${format(new Date(), 'HH:mm:ss')} - Completed: ${step.description}`]);
      }

      // Simulate rollback completion
      const result: RollbackResult = {
        success: true,
        rollbackSnapshot: {
          id: `rollback_${Date.now()}`,
          version: `${targetSnap.version}_rollback`,
          timestamp: new Date().toISOString(),
          branch: targetSnap.branch,
          author: 'system',
          size: targetSnap.size,
          changes: 0,
          isRollbackPoint: true,
          riskLevel: 'LOW',
          description: `Rollback to ${targetSnap.version}`,
          tags: ['rollback', targetSnap.version]
        },
        executionTime: Date.now() - startTime
      };

      onRollbackComplete?.(result);
      setCurrentStep('Rollback completed successfully');
      setExecutionLog(prev => [...prev, `${format(new Date(), 'HH:mm:ss')} - Rollback completed successfully`]);

    } catch (error) {
      console.error('Rollback failed:', error);
      setExecutionLog(prev => [...prev, `${format(new Date(), 'HH:mm:ss')} - ERROR: ${error}`]);
      setCurrentStep('Rollback failed');
      
      const result: RollbackResult = {
        success: false,
        executionTime: Date.now() - startTime
      };
      
      onRollbackComplete?.(result);
    } finally {
      setIsExecuting(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'BACKUP': return <Download className="h-4 w-4" />;
      case 'VALIDATE': return <CheckCircle className="h-4 w-4" />;
      case 'ROLLBACK': return <RotateCcw className="h-4 w-4" />;
      case 'VERIFY': return <Shield className="h-4 w-4" />;
      case 'CLEANUP': return <RefreshCw className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <RotateCcw className="h-5 w-5" />
            <span>Rollback Manager</span>
            {rollbackPlan && (
              <Badge className={getRiskColor(rollbackPlan.estimatedImpact.riskLevel)}>
                {rollbackPlan.estimatedImpact.riskLevel} Risk
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Point-in-time recovery with advanced rollback planning and impact analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rollbackPlan && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Rollback Impact Analysis:</strong> This operation will affect approximately{' '}
                {rollbackPlan.estimatedImpact.affectedRecords.toLocaleString()} records across{' '}
                {rollbackPlan.estimatedImpact.affectedComponents} components. 
                Estimated downtime risk: {Math.round(rollbackPlan.estimatedImpact.downtimeRisk * 100)}%.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Version Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Select Target Version</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Available Snapshots</Label>
              <Select value={selectedSnapshot} onValueChange={setSelectedSnapshot}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose rollback target" />
                </SelectTrigger>
                <SelectContent>
                  {availableSnapshots.map((snapshot) => (
                    <SelectItem key={snapshot.id} value={snapshot.id}>
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <div className="font-mono">{snapshot.version}</div>
                          <div className="text-xs text-gray-500">
                            {format(new Date(snapshot.timestamp), 'MMM d, yyyy HH:mm')} by {snapshot.author}
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Badge className={getRiskColor(snapshot.riskLevel)}>
                            {snapshot.riskLevel}
                          </Badge>
                          {snapshot.isRollbackPoint && (
                            <Badge variant="destructive" className="text-xs">
                              <RotateCcw className="h-3 w-3 mr-1" />
                              Rollback Point
                            </Badge>
                          )}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="reason">Rollback Reason</Label>
              <Textarea
                id="reason"
                placeholder="Explain why this rollback is necessary..."
                value={rollbackReason}
                onChange={(e) => setRollbackReason(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={createBackupFirst}
                  onChange={(e) => setCreateBackupFirst(e.target.checked)}
                />
                <span>Create backup before rollback</span>
              </Label>
              <Label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={forceRollback}
                  onChange={(e) => setForceRollback(e.target.checked)}
                />
                <span>Force rollback (ignore warnings)</span>
              </Label>
            </div>

            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={async () => {
                  if (selectedSnapshot) {
                    const snap = availableSnapshots.find(s => s.id === selectedSnapshot);
                    if (snap) {
                      const plan = await generateRollbackPlan(snap.version);
                      setRollbackPlan(plan);
                    }
                  }
                }}
                disabled={!selectedSnapshot}
              >
                <Info className="h-4 w-4 mr-2" />
                Generate Plan
              </Button>
              
              <Button 
                onClick={executeRollback}
                disabled={!selectedSnapshot || !rollbackReason.trim() || isExecuting}
                className="flex-1"
              >
                {isExecuting ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Execute Rollback
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rollback Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-4 w-4" />
              <span>Rollback Plan</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rollbackPlan ? (
              <div className="space-y-4">
                {/* Progress */}
                {isExecuting && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{currentStep}</span>
                      <span>{Math.round(rollbackProgress)}%</span>
                    </div>
                    <Progress value={rollbackProgress} className="w-full" />
                  </div>
                )}

                {/* Plan Details */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Target Version:</span>
                    <div className="font-mono">{rollbackPlan.targetVersion}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Estimated Time:</span>
                    <div>{rollbackPlan.rollbackTime} minutes</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Affected Records:</span>
                    <div>{rollbackPlan.estimatedImpact.affectedRecords.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Components:</span>
                    <div>{rollbackPlan.estimatedImpact.affectedComponents}</div>
                  </div>
                </div>

                {/* Steps */}
                <div>
                  <Label>Rollback Steps</Label>
                  <ScrollArea className="h-48 mt-2">
                    <div className="space-y-2">
                      {rollbackPlan.steps.map((step, index) => (
                        <div key={step.id} className="flex items-center space-x-3 p-2 border rounded">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-medium">
                            {step.order}
                          </div>
                          {getStepIcon(step.type)}
                          <div className="flex-1">
                            <div className="text-sm font-medium">{step.description}</div>
                            <div className="text-xs text-gray-500">
                              {step.type} • {step.estimatedTime}min
                              {step.critical && ' • Critical'}
                            </div>
                          </div>
                          {step.canSkip && (
                            <Badge variant="outline" className="text-xs">Optional</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Verification */}
                <div>
                  <Label>Post-Rollback Verification</Label>
                  <ul className="text-sm space-y-1 mt-2">
                    {rollbackPlan.verificationSteps.map((step, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Select a target version and generate a rollback plan</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recovery Points */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Recovery Points</span>
          </CardTitle>
          <CardDescription>
            Available backup and recovery points for quick restoration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-2">
              {recoveryPoints.map((point) => (
                <div key={point.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      point.type === 'MANUAL' ? 'bg-blue-500' :
                      point.type === 'AUTOMATIC' ? 'bg-green-500' :
                      point.type === 'PRE_ROLLBACK' ? 'bg-orange-500' :
                      'bg-purple-500'
                    }`}></div>
                    <div>
                      <div className="font-medium">{point.description}</div>
                      <div className="text-sm text-gray-500">
                        {point.version} • {format(new Date(point.timestamp), 'MMM d, yyyy HH:mm')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{point.type}</Badge>
                    <Badge variant="secondary">{(point.size / 1024 / 1024).toFixed(1)} MB</Badge>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Execution Log */}
      {executionLog.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <RefreshCw className="h-4 w-4" />
              <span>Execution Log</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-32">
              <div className="space-y-1 font-mono text-sm">
                {executionLog.map((log, index) => (
                  <div key={index} className="text-gray-700">
                    {log}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RollbackManager;
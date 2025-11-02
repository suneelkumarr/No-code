import React, { useState, useEffect, useRef } from 'react';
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
import { 
  GitBranch, 
  GitMerge, 
  Plus, 
  Trash2, 
  Download,
  Upload,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  GitCommit,
  RotateCcw,
  ArrowRight,
  Settings,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';

interface BranchVisualizationProps {
  entityType: string;
  entityId?: string;
  onBranchMerge?: (mergeOperation: MergeOperation) => void;
}

interface Branch {
  id: string;
  name: string;
  createdFrom: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
  metadata: {
    description?: string;
    versions: string[];
    lastMerge?: string;
    status: 'active' | 'merged' | 'archived' | 'development';
    protection: 'none' | 'protected' | 'restricted';
  };
}

interface MergeOperation {
  id: string;
  sourceBranch: string;
  targetBranch: string;
  sourceVersion: string;
  targetVersion: string;
  status: 'pending' | 'resolving' | 'completed' | 'failed';
  createdAt: string;
  conflicts: MergeConflict[];
  changes: ChangeSummary[];
  estimatedImpact: {
    affectedRecords: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    conflicts: number;
  };
}

interface MergeConflict {
  entityId: string;
  field: string;
  sourceValue: any;
  targetValue: any;
  resolution: 'source' | 'target' | 'custom';
  customValue?: any;
}

interface ChangeSummary {
  field: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE';
  sourceCount: number;
  targetCount: number;
}

const BranchVisualization: React.FC<BranchVisualizationProps> = ({
  entityType,
  entityId,
  onBranchMerge
}) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [mergeOperations, setMergeOperations] = useState<MergeOperation[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'timeline'>('tree');
  const [isCreatingBranch, setIsCreatingBranch] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [newBranchData, setNewBranchData] = useState({
    name: '',
    description: '',
    createdFrom: 'main',
    protection: 'none' as 'none' | 'protected' | 'restricted'
  });
  const [mergeData, setMergeData] = useState({
    sourceBranch: '',
    targetBranch: '',
    autoResolve: true,
    conflictResolution: {} as Record<string, any>
  });
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    loadBranches();
    loadMergeOperations();
    drawBranchTree();
  }, [branches, viewMode]);

  const loadBranches = async () => {
    try {
      // Mock branch data
      const mockBranches: Branch[] = [
        {
          id: 'main',
          name: 'main',
          createdFrom: 'initial',
          createdAt: '2025-10-01T10:00:00Z',
          createdBy: 'system',
          isActive: true,
          metadata: {
            description: 'Production branch',
            versions: ['v1.0.0', 'v1.1.0', 'v2.0.0', 'v2.1.0'],
            status: 'active',
            protection: 'protected'
          }
        },
        {
          id: 'develop',
          name: 'develop',
          createdFrom: 'main',
          createdAt: '2025-10-05T14:30:00Z',
          createdBy: 'john.doe',
          isActive: false,
          metadata: {
            description: 'Development branch for upcoming features',
            versions: ['v2.2.0-dev', 'v2.3.0-dev'],
            status: 'active',
            protection: 'none'
          }
        },
        {
          id: 'feature-ui-overhaul',
          name: 'feature-ui-overhaul',
          createdFrom: 'develop',
          createdAt: '2025-10-15T09:15:00Z',
          createdBy: 'jane.smith',
          isActive: true,
          metadata: {
            description: 'UI overhaul implementation',
            versions: ['v2.4.0-ui-feature'],
            status: 'development',
            protection: 'none'
          }
        },
        {
          id: 'hotfix-critical-bug',
          name: 'hotfix-critical-bug',
          createdFrom: 'main',
          createdAt: '2025-10-20T16:45:00Z',
          createdBy: 'bob.wilson',
          isActive: false,
          metadata: {
            description: 'Critical bug fix for production',
            versions: ['v2.1.1-hotfix'],
            status: 'merged',
            protection: 'restricted'
          }
        },
        {
          id: 'experimental-ai-features',
          name: 'experimental-ai-features',
          createdFrom: 'develop',
          createdAt: '2025-10-25T11:20:00Z',
          createdBy: 'alice.brown',
          isActive: false,
          metadata: {
            description: 'Experimental AI-powered features',
            versions: ['v3.0.0-ai-experimental'],
            status: 'archived',
            protection: 'none'
          }
        }
      ];

      setBranches(mockBranches);
      if (mockBranches.length > 0) {
        setSelectedBranch(mockBranches[0].id);
      }
    } catch (error) {
      console.error('Failed to load branches:', error);
    }
  };

  const loadMergeOperations = async () => {
    try {
      // Mock merge operations
      const mockMerges: MergeOperation[] = [
        {
          id: 'merge1',
          sourceBranch: 'hotfix-critical-bug',
          targetBranch: 'main',
          sourceVersion: 'v2.1.1-hotfix',
          targetVersion: 'v2.1.0',
          status: 'completed',
          createdAt: '2025-10-20T18:00:00Z',
          conflicts: [],
          changes: [
            { field: 'userProfile.validation', changeType: 'UPDATE', sourceCount: 1, targetCount: 0 },
            { field: 'system.errorHandler', changeType: 'UPDATE', sourceCount: 1, targetCount: 0 }
          ],
          estimatedImpact: {
            affectedRecords: 150,
            riskLevel: 'LOW',
            conflicts: 0
          }
        },
        {
          id: 'merge2',
          sourceBranch: 'feature-ui-overhaul',
          targetBranch: 'develop',
          sourceVersion: 'v2.4.0-ui-feature',
          targetVersion: 'v2.3.0-dev',
          status: 'pending',
          createdAt: '2025-10-30T10:30:00Z',
          conflicts: [
            {
              entityId: 'user:123',
              field: 'theme.preferences',
              sourceValue: 'dark',
              targetValue: 'light',
              resolution: 'custom',
              customValue: 'auto'
            }
          ],
          changes: [
            { field: 'components.dashboard', changeType: 'CREATE', sourceCount: 15, targetCount: 0 },
            { field: 'styles.theme', changeType: 'UPDATE', sourceCount: 25, targetCount: 12 },
            { field: 'api.endpoints', changeType: 'UPDATE', sourceCount: 8, targetCount: 5 }
          ],
          estimatedImpact: {
            affectedRecords: 2500,
            riskLevel: 'MEDIUM',
            conflicts: 1
          }
        }
      ];

      setMergeOperations(mockMerges);
    } catch (error) {
      console.error('Failed to load merge operations:', error);
    }
  };

  const createBranch = async () => {
    if (!newBranchData.name.trim()) {
      alert('Branch name is required');
      return;
    }

    if (branches.some(b => b.name === newBranchData.name)) {
      alert('Branch name already exists');
      return;
    }

    try {
      const branch: Branch = {
        id: newBranchData.name.toLowerCase().replace(/\s+/g, '-'),
        name: newBranchData.name,
        createdFrom: newBranchData.createdFrom,
        createdAt: new Date().toISOString(),
        createdBy: 'current-user',
        isActive: false,
        metadata: {
          description: newBranchData.description,
          versions: [],
          status: 'development',
          protection: newBranchData.protection
        }
      };

      setBranches(prev => [...prev, branch]);
      setNewBranchData({
        name: '',
        description: '',
        createdFrom: 'main',
        protection: 'none'
      });
      setIsCreatingBranch(false);
    } catch (error) {
      console.error('Failed to create branch:', error);
      alert('Failed to create branch');
    }
  };

  const executeMerge = async () => {
    if (!mergeData.sourceBranch || !mergeData.targetBranch) {
      alert('Please select both source and target branches');
      return;
    }

    if (mergeData.sourceBranch === mergeData.targetBranch) {
      alert('Source and target branches must be different');
      return;
    }

    setIsMerging(true);
    
    try {
      // Simulate merge operation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const sourceBranch = branches.find(b => b.id === mergeData.sourceBranch);
      const targetBranch = branches.find(b => b.id === mergeData.targetBranch);

      const mergeOp: MergeOperation = {
        id: `merge_${Date.now()}`,
        sourceBranch: mergeData.sourceBranch,
        targetBranch: mergeData.targetBranch,
        sourceVersion: sourceBranch?.metadata.versions[sourceBranch.metadata.versions.length - 1] || 'latest',
        targetVersion: targetBranch?.metadata.versions[targetBranch.metadata.versions.length - 1] || 'latest',
        status: 'completed',
        createdAt: new Date().toISOString(),
        conflicts: [],
        changes: [
          { field: 'data.field1', changeType: 'UPDATE', sourceCount: 10, targetCount: 8 }
        ],
        estimatedImpact: {
          affectedRecords: 500,
          riskLevel: 'LOW',
          conflicts: 0
        }
      };

      setMergeOperations(prev => [...prev, mergeOp]);
      onBranchMerge?.(mergeOp);
      
      // Reset merge data
      setMergeData({
        sourceBranch: '',
        targetBranch: '',
        autoResolve: true,
        conflictResolution: {}
      });

    } catch (error) {
      console.error('Merge failed:', error);
      alert('Merge operation failed');
    } finally {
      setIsMerging(false);
    }
  };

  const drawBranchTree = () => {
    if (viewMode !== 'tree' || !svgRef.current) return;

    const svg = svgRef.current;
    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 400;

    // Clear existing content
    svg.innerHTML = '';

    // Simple tree layout algorithm
    const branchPositions = new Map<string, { x: number; y: number }>();
    const levelWidth = 200;
    const levelHeight = 80;

    // Position branches in tree structure
    branches.forEach((branch, index) => {
      const level = getBranchLevel(branch);
      const x = level * levelWidth + 50;
      const y = index * levelHeight + 50;
      branchPositions.set(branch.id, { x, y });
    });

    // Draw connections
    branches.forEach(branch => {
      if (branch.createdFrom !== 'initial') {
        const sourcePos = branchPositions.get(branch.createdFrom);
        const targetPos = branchPositions.get(branch.id);
        
        if (sourcePos && targetPos) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const midX = (sourcePos.x + targetPos.x) / 2;
          path.setAttribute('d', `M ${sourcePos.x + 80} ${sourcePos.y + 20} C ${midX} ${sourcePos.y + 20}, ${midX} ${targetPos.y + 20}, ${targetPos.x - 20} ${targetPos.y + 20}`);
          path.setAttribute('stroke', '#ccc');
          path.setAttribute('stroke-width', '2');
          path.setAttribute('fill', 'none');
          svg.appendChild(path);
        }
      }
    });

    // Draw branch nodes
    branches.forEach(branch => {
      const pos = branchPositions.get(branch.id);
      if (!pos) return;

      // Branch circle
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', pos.x.toString());
      circle.setAttribute('cy', pos.y.toString());
      circle.setAttribute('r', '20');
      circle.setAttribute('fill', branch.isActive ? '#3b82f6' : '#6b7280');
      circle.setAttribute('stroke', '#fff');
      circle.setAttribute('stroke-width', '2');
      circle.classList.add('cursor-pointer');
      svg.appendChild(circle);

      // Branch label
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', pos.x.toString());
      text.setAttribute('y', (pos.y + 35).toString());
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '12');
      text.setAttribute('fill', '#374151');
      text.textContent = branch.name;
      svg.appendChild(text);

      // Status indicator
      const statusRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      statusRect.setAttribute('x', (pos.x - 15).toString());
      statusRect.setAttribute('y', (pos.y - 35).toString());
      statusRect.setAttribute('width', '30');
      statusRect.setAttribute('height', '12');
      statusRect.setAttribute('rx', '6');
      statusRect.setAttribute('fill', getStatusColor(branch.metadata.status));
      svg.appendChild(statusRect);

      const statusText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      statusText.setAttribute('x', pos.x.toString());
      statusText.setAttribute('y', (pos.y - 26).toString());
      statusText.setAttribute('text-anchor', 'middle');
      statusText.setAttribute('font-size', '8');
      statusText.setAttribute('fill', 'white');
      statusText.textContent = branch.metadata.status;
      svg.appendChild(statusText);
    });
  };

  const getBranchLevel = (branch: Branch): number => {
    if (branch.createdFrom === 'initial') return 0;
    if (branch.createdFrom === 'main') return 1;
    return 2;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'merged': return '#6366f1';
      case 'archived': return '#6b7280';
      case 'development': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getProtectionBadgeColor = (protection: string) => {
    switch (protection) {
      case 'protected': return 'bg-green-100 text-green-800';
      case 'restricted': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <GitBranch className="h-5 w-5" />
              <span>Branch Visualization</span>
              <Badge variant="secondary">{branches.length} branches</Badge>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingBranch(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Branch
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMerging(true)}
              >
                <GitMerge className="h-4 w-4 mr-2" />
                Merge Branches
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Visualize and manage version branches with interactive diagrams and merge operations
          </CardDescription>
        </CardHeader>
      </Card>

      {/* View Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              <Button
                variant={viewMode === 'tree' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('tree')}
              >
                <GitBranch className="h-4 w-4 mr-2" />
                Tree View
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <Eye className="h-4 w-4 mr-2" />
                List View
              </Button>
              <Button
                variant={viewMode === 'timeline' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('timeline')}
              >
                <Clock className="h-4 w-4 mr-2" />
                Timeline
              </Button>
            </div>
            
            <div className="text-sm text-gray-500">
              {mergeOperations.filter(m => m.status === 'pending').length} pending merges
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Branch Visualization */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Branch Structure</CardTitle>
            </CardHeader>
            <CardContent>
              {viewMode === 'tree' && (
                <div className="h-96 border rounded">
                  <svg
                    ref={svgRef}
                    width="100%"
                    height="100%"
                    className="bg-gray-50"
                  ></svg>
                </div>
              )}

              {viewMode === 'list' && (
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {branches.map((branch) => (
                      <div
                        key={branch.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedBranch === branch.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedBranch(branch.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <GitBranch className="h-5 w-5 text-gray-500" />
                            <div>
                              <div className="font-medium">{branch.name}</div>
                              <div className="text-sm text-gray-500">{branch.metadata.description}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {branch.isActive && (
                              <Badge variant="default" className="text-xs">Active</Badge>
                            )}
                            <Badge className={getProtectionBadgeColor(branch.metadata.protection)}>
                              {branch.metadata.protection}
                            </Badge>
                            <Badge variant="outline">{branch.metadata.status}</Badge>
                          </div>
                        </div>
                        
                        <div className="mt-2 text-sm text-gray-500">
                          Created by {branch.createdBy} on {format(new Date(branch.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              {viewMode === 'timeline' && (
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {mergeOperations.map((merge) => (
                      <div key={merge.id} className="border-l-4 border-blue-500 pl-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <GitMerge className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">
                              {merge.sourceBranch} → {merge.targetBranch}
                            </span>
                          </div>
                          <Badge variant={merge.status === 'completed' ? 'default' : 'secondary'}>
                            {merge.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {format(new Date(merge.createdAt), 'MMM d, yyyy HH:mm')} • 
                          {merge.conflicts.length} conflicts • 
                          {merge.estimatedImpact.riskLevel} risk
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Branch Details & Merge Operations */}
        <div className="space-y-6">
          {/* Branch Details */}
          {selectedBranch && (
            <Card>
              <CardHeader>
                <CardTitle>Branch Details</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const branch = branches.find(b => b.id === selectedBranch);
                  if (!branch) return null;

                  return (
                    <div className="space-y-4">
                      <div>
                        <Label>Branch Name</Label>
                        <div className="font-mono text-lg">{branch.name}</div>
                      </div>
                      
                      <div>
                        <Label>Description</Label>
                        <div className="text-sm">{branch.metadata.description || 'No description'}</div>
                      </div>

                      <div>
                        <Label>Created From</Label>
                        <div className="font-mono text-sm">{branch.createdFrom}</div>
                      </div>

                      <div>
                        <Label>Versions</Label>
                        <div className="space-y-1">
                          {branch.metadata.versions.map((version) => (
                            <Badge key={version} variant="outline" className="mr-1 text-xs">
                              {version}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Status</Label>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{branch.metadata.status}</Badge>
                          <Badge className={getProtectionBadgeColor(branch.metadata.protection)}>
                            {branch.metadata.protection}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}

          {/* Recent Merges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GitMerge className="h-4 w-4" />
                <span>Merge Operations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {mergeOperations.map((merge) => (
                    <div key={merge.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <GitMerge className="h-4 w-4 text-blue-500" />
                          <span className="text-sm font-medium">
                            {merge.sourceBranch} → {merge.targetBranch}
                          </span>
                        </div>
                        <Badge 
                          variant={merge.status === 'completed' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {merge.status}
                        </Badge>
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Versions: {merge.sourceVersion} → {merge.targetVersion}</div>
                        <div>Conflicts: {merge.conflicts.length}</div>
                        <div>Impact: {merge.estimatedImpact.affectedRecords} records</div>
                      </div>

                      {merge.conflicts.length > 0 && (
                        <Alert className="mt-2">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            {merge.conflicts.length} conflicts detected
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Branch Modal */}
      {isCreatingBranch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Create New Branch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="branch-name">Branch Name</Label>
                <Input
                  id="branch-name"
                  value={newBranchData.name}
                  onChange={(e) => setNewBranchData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="feature/new-feature-name"
                />
              </div>

              <div>
                <Label htmlFor="branch-description">Description</Label>
                <Textarea
                  id="branch-description"
                  value={newBranchData.description}
                  onChange={(e) => setNewBranchData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description of the branch purpose..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Create From</Label>
                <Select
                  value={newBranchData.createdFrom}
                  onValueChange={(value) => setNewBranchData(prev => ({ ...prev, createdFrom: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Protection Level</Label>
                <Select
                  value={newBranchData.protection}
                  onValueChange={(value: any) => setNewBranchData(prev => ({ ...prev, protection: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="protected">Protected</SelectItem>
                    <SelectItem value="restricted">Restricted</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreatingBranch(false)}>
                  Cancel
                </Button>
                <Button onClick={createBranch}>
                  Create Branch
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Merge Branches Modal */}
      {isMerging && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Merge Branches</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Source Branch</Label>
                <Select
                  value={mergeData.sourceBranch}
                  onValueChange={(value) => setMergeData(prev => ({ ...prev, sourceBranch: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Target Branch</Label>
                <Select
                  value={mergeData.targetBranch}
                  onValueChange={(value) => setMergeData(prev => ({ ...prev, targetBranch: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select target branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="auto-resolve"
                  checked={mergeData.autoResolve}
                  onChange={(e) => setMergeData(prev => ({ ...prev, autoResolve: e.target.checked }))}
                />
                <Label htmlFor="auto-resolve">Auto-resolve non-conflicting changes</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsMerging(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={executeMerge}
                  disabled={isMerging || !mergeData.sourceBranch || !mergeData.targetBranch}
                >
                  {isMerging ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Merging...
                    </>
                  ) : (
                    <>
                      <GitMerge className="h-4 w-4 mr-2" />
                      Merge
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BranchVisualization;
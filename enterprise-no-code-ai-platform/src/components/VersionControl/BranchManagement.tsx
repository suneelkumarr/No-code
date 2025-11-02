import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { GitBranch, Plus, Shield, ShieldOff, Trash2, GitMerge, History } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface Branch {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  isProtected: boolean;
  headCommitId: string;
  lastMergedCommitId?: string;
  createdBy: string;
  createdAt: string;
  creatorName: string;
}

interface BranchManagementProps {
  projectId: string;
  userId: string;
  branches: Branch[];
  onBranchesChange: () => void;
}

export const BranchManagement: React.FC<BranchManagementProps> = ({
  projectId,
  userId,
  branches,
  onBranchesChange
}) => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [newBranch, setNewBranch] = useState({
    name: '',
    description: '',
    baseBranchId: '',
    isProtected: false
  });

  const [mergeConfig, setMergeConfig] = useState({
    sourceBranchId: '',
    targetBranchId: '',
    mergeStrategy: 'auto' as 'auto' | 'manual' | 'ours' | 'theirs'
  });

  const handleCreateBranch = async () => {
    if (!newBranch.name.trim()) {
      setError('Branch name is required');
      return;
    }

    // Validate branch name
    const branchNameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!branchNameRegex.test(newBranch.name)) {
      setError('Branch name can only contain letters, numbers, hyphens, and underscores');
      return;
    }

    // Check for duplicates
    const existingBranch = branches.find(b => b.name === newBranch.name);
    if (existingBranch) {
      setError('A branch with this name already exists');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In a real implementation, you would call:
      // const response = await fetch('/api/version-control/branches', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     projectId,
      //     name: newBranch.name,
      //     description: newBranch.description,
      //     baseBranchId: newBranch.baseBranchId,
      //     isProtected: newBranch.isProtected,
      //     createdBy: userId
      //   })
      // });

      // Reset form and close dialog
      setNewBranch({ name: '', description: '', baseBranchId: '', isProtected: false });
      setCreateDialogOpen(false);
      onBranchesChange();

    } catch (error) {
      setError('Failed to create branch');
      console.error('Create branch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBranch = async () => {
    if (!selectedBranch) return;

    if (selectedBranch.isProtected) {
      setError('Cannot delete protected branch');
      return;
    }

    if (selectedBranch.isDefault) {
      setError('Cannot delete default branch');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In a real implementation:
      // await fetch(`/api/version-control/branches/${selectedBranch.id}`, {
      //   method: 'DELETE'
      // });

      setDeleteDialogOpen(false);
      setSelectedBranch(null);
      onBranchesChange();

    } catch (error) {
      setError('Failed to delete branch');
      console.error('Delete branch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMergeBranch = async () => {
    if (!mergeConfig.sourceBranchId || !mergeConfig.targetBranchId) {
      setError('Please select both source and target branches');
      return;
    }

    if (mergeConfig.sourceBranchId === mergeConfig.targetBranchId) {
      setError('Source and target branches cannot be the same');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation:
      // const response = await fetch('/api/version-control/merge', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     sourceBranchId: mergeConfig.sourceBranchId,
      //     targetBranchId: mergeConfig.targetBranchId,
      //     mergeStrategy: mergeConfig.mergeStrategy,
      //     createdBy: userId
      //   })
      // });

      setMergeDialogOpen(false);
      setMergeConfig({ sourceBranchId: '', targetBranchId: '', mergeStrategy: 'auto' });
      onBranchesChange();

    } catch (error) {
      setError('Failed to merge branches');
      console.error('Merge branch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBranchProtection = async (branch: Branch) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // In a real implementation:
      // await fetch(`/api/version-control/branches/${branch.id}/protection`, {
      //   method: 'PATCH',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ isProtected: !branch.isProtected })
      // });

      onBranchesChange();

    } catch (error) {
      setError('Failed to update branch protection');
      console.error('Toggle protection error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBranchStatus = (branch: Branch) => {
    const status = [];
    if (branch.isDefault) status.push('default');
    if (branch.isProtected) status.push('protected');
    return status;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Branch Management</h2>
          <p className="text-gray-600">Create, manage, and merge project branches</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={mergeDialogOpen} onOpenChange={setMergeDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={loading}>
                <GitMerge className="w-4 h-4 mr-2" />
                Merge Branches
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Merge Branches</DialogTitle>
                <DialogDescription>
                  Select source and target branches to merge changes
                </DialogDescription>
              </DialogHeader>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Source Branch</label>
                  <Select value={mergeConfig.sourceBranchId} onValueChange={(value) => setMergeConfig({...mergeConfig, sourceBranchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name} {branch.isDefault && '(default)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Target Branch</label>
                  <Select value={mergeConfig.targetBranchId} onValueChange={(value) => setMergeConfig({...mergeConfig, targetBranchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select target branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name} {branch.isDefault && '(default)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Merge Strategy</label>
                  <Select value={mergeConfig.mergeStrategy} onValueChange={(value: any) => setMergeConfig({...mergeConfig, mergeStrategy: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto-merge</SelectItem>
                      <SelectItem value="ours">Prefer Our Changes</SelectItem>
                      <SelectItem value="theirs">Prefer Their Changes</SelectItem>
                      <SelectItem value="manual">Manual Resolution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setMergeDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleMergeBranch} disabled={loading}>
                    {loading ? 'Merging...' : 'Merge Branches'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                Create Branch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Branch</DialogTitle>
                <DialogDescription>
                  Create a new branch to work on features or fixes independently
                </DialogDescription>
              </DialogHeader>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Branch Name *</label>
                  <Input
                    value={newBranch.name}
                    onChange={(e) => setNewBranch({...newBranch, name: e.target.value})}
                    placeholder="feature/new-feature"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Use descriptive names like "feature/login" or "hotfix/security-issue"
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={newBranch.description}
                    onChange={(e) => setNewBranch({...newBranch, description: e.target.value})}
                    placeholder="Brief description of the branch purpose"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Base Branch</label>
                  <Select value={newBranch.baseBranchId} onValueChange={(value) => setNewBranch({...newBranch, baseBranchId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select base branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name} {branch.isDefault && '(default)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="protected"
                    checked={newBranch.isProtected}
                    onChange={(e) => setNewBranch({...newBranch, isProtected: e.target.checked})}
                  />
                  <label htmlFor="protected" className="text-sm">
                    Protect this branch (prevent accidental deletion)
                  </label>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateBranch} disabled={loading}>
                    {loading ? 'Creating...' : 'Create Branch'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Branches List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GitBranch className="w-5 h-5 mr-2" />
            Project Branches ({branches.length})
          </CardTitle>
          <CardDescription>
            Manage and organize your project branches
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {branches.map((branch) => (
              <div key={branch.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <GitBranch className="w-5 h-5 text-gray-600" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{branch.name}</h3>
                      {getBranchStatus(branch).map((status) => (
                        <Badge key={status} variant="secondary" className="text-xs">
                          {status}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">{branch.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                      <span>Created by {branch.creatorName}</span>
                      <span>•</span>
                      <span>{new Date(branch.createdAt).toLocaleDateString()}</span>
                      {branch.lastMergedCommitId && (
                        <>
                          <span>•</span>
                          <span>Merged</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleBranchProtection(branch)}
                    disabled={loading}
                  >
                    {branch.isProtected ? (
                      <>
                        <ShieldOff className="w-4 h-4 mr-1" />
                        Unprotect
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4 mr-1" />
                        Protect
                      </>
                    )}
                  </Button>
                  <Button variant="outline" size="sm">
                    <History className="w-4 h-4 mr-1" />
                    History
                  </Button>
                  {!branch.isDefault && !branch.isProtected && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBranch(branch);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Branch</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the branch "{selectedBranch?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedBranch && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <strong>Warning:</strong> Deleting this branch will permanently remove all commits and changes specific to this branch.
                Any unmerged changes will be lost.
              </p>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteBranch} disabled={loading}>
              {loading ? 'Deleting...' : 'Delete Branch'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
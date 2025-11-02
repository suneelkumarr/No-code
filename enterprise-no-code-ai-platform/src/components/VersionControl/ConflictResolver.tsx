import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { AlertTriangle, GitMerge, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';

interface Conflict {
  id: string;
  filePath: string;
  conflictType: 'content' | 'tree' | 'merge_base';
  sourceBranch: string;
  targetBranch: string;
  sourceContent: string;
  targetContent: string;
  mergedContent?: string;
  status: 'unresolved' | 'resolved' | 'automated';
  resolution?: {
    strategy: 'auto' | 'manual' | 'ours' | 'theirs' | 'merge';
    confidence?: number;
    resolvedBy?: string;
    resolvedAt?: string;
  };
  mergeOperationId: string;
}

interface ConflictResolverProps {
  projectId: string;
  userId: string;
}

export const ConflictResolver: React.FC<ConflictResolverProps> = ({
  projectId,
  userId
}) => {
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [activeConflict, setActiveConflict] = useState<Conflict | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<'auto' | 'manual' | 'ours' | 'theirs' | 'merge'>('auto');
  const [editedContent, setEditedContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConflicts();
  }, [projectId]);

  const loadConflicts = async () => {
    try {
      setLoading(true);
      
      // Simulate API call - replace with actual endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data - in real implementation, fetch from API
      setConflicts([
        {
          id: 'conflict-1',
          filePath: 'src/components/UserProfile.tsx',
          conflictType: 'content',
          sourceBranch: 'feature/user-profile',
          targetBranch: 'main',
          sourceContent: `import React, { useState } from 'react';
import { User } from 'lucide-react';

interface UserProfileProps {
  userId: string;
  onUpdate: (data: any) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userId, onUpdate }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleSave = async () => {
    setLoading(true);
    try {
      await onUpdate(user);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile">
      <h2>User Profile</h2>
      <div className="profile-content">
        {user && (
          <div className="user-info">
            <User className="w-16 h-16" />
            <p>Welcome, {user.name}!</p>
          </div>
        )}
      </div>
      <button onClick={handleSave} disabled={loading}>
        Save Profile
      </button>
    </div>
  );
};`,
          targetContent: `import React, { useState, useEffect } from 'react';
import { User, Settings, Edit } from 'lucide-react';

interface UserProfileProps {
  userId: string;
  onUpdate: (data: any) => void;
  editable?: boolean;
}

export const UserProfile: React.FC<UserProfileProps> = ({ 
  userId, 
  onUpdate, 
  editable = true 
}) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    setLoading(true);
    // Load user data
    setLoading(false);
  };

  const handleEdit = () => {
    setEditing(!editing);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await onUpdate(user);
      setEditing(false);
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="user-profile p-6 bg-white rounded-lg shadow-md">
      <div className="profile-header flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">User Profile</h2>
        {editable && (
          <button 
            onClick={handleEdit}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
          >
            <Edit className="w-5 h-5" />
          </button>
        )}
      </div>
      
      <div className="profile-content">
        {user ? (
          <div className="user-info space-y-4">
            <div className="flex items-center space-x-4">
              <User className="w-16 h-16 text-gray-400" />
              <div>
                <h3 className="text-lg font-semibold">{user.name}</h3>
                <p className="text-gray-600">{user.email}</p>
                <p className="text-sm text-gray-500">Member since {user.createdAt}</p>
              </div>
            </div>
            
            {editing && (
              <div className="edit-form space-y-3">
                <input 
                  type="text" 
                  value={user.name} 
                  onChange={(e) => setUser({...user, name: e.target.value})}
                  className="w-full p-2 border rounded"
                  placeholder="Name"
                />
                <input 
                  type="email" 
                  value={user.email} 
                  onChange={(e) => setUser({...user, email: e.target.value})}
                  className="w-full p-2 border rounded"
                  placeholder="Email"
                />
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500">No user data available</p>
        )}
      </div>
      
      {editable && (
        <div className="profile-actions mt-6">
          <button 
            onClick={handleSave} 
            disabled={loading}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : (editing ? 'Save Changes' : 'Edit Profile')}
          </button>
        </div>
      )}
    </div>
  );
};`,
          status: 'unresolved',
          mergeOperationId: 'merge-op-1'
        },
        {
          id: 'conflict-2',
          filePath: 'src/utils/auth.ts',
          conflictType: 'content',
          sourceBranch: 'feature/user-profile',
          targetBranch: 'main',
          sourceContent: `export const validateUser = (user: any) => {
  return user && 
         typeof user.name === 'string' && 
         typeof user.email === 'string' &&
         user.email.includes('@');
};

export const authenticate = async (credentials: any) => {
  // Simple authentication
  return { success: true, user: credentials };
};`,
          targetContent: `export const validateUser = (user: any) => {
  if (!user) return false;
  
  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  const nameRegex = /^[a-zA-Z\\s]{2,50}$/;
  
  return emailRegex.test(user.email) && 
         nameRegex.test(user.name) &&
         user.name.length >= 2;
};

export const authenticate = async (credentials: any) => {
  try {
    // Enhanced authentication with validation
    if (!validateUser(credentials)) {
      throw new Error('Invalid user data');
    }
    
    // Simulate API call
    const response = await fetch('/api/authenticate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    
    return await response.json();
  } catch (error) {
    console.error('Authentication failed:', error);
    throw error;
  }
};

export const hashPassword = (password: string): string => {
  // Simple password hashing (use bcrypt in production)
  return btoa(password + 'salt');
};`,
          status: 'unresolved',
          mergeOperationId: 'merge-op-1'
        }
      ]);
    } catch (error) {
      setError('Failed to load conflicts');
      console.error('Load conflicts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const resolveConflict = async (conflict: Conflict, strategy: string, customContent?: string) => {
    setResolving(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In a real implementation:
      // await fetch('/api/version-control/conflicts/resolve', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     conflictId: conflict.id,
      //     resolutionStrategy: strategy,
      //     resolvedContent: customContent,
      //     resolvedBy: userId,
      //     isAutomated: strategy === 'auto'
      //   })
      // });

      // Update local state
      const updatedConflicts = conflicts.map(c => {
        if (c.id === conflict.id) {
          return {
            ...c,
            status: 'resolved' as const,
            mergedContent: customContent || c.mergedContent,
            resolution: {
              strategy: strategy as any,
              resolvedBy: userId,
              resolvedAt: new Date().toISOString(),
              confidence: strategy === 'auto' ? 0.95 : undefined
            }
          };
        }
        return c;
      });

      setConflicts(updatedConflicts);
      
      // Move to next unresolved conflict
      const nextConflict = updatedConflicts.find(c => c.status === 'unresolved');
      setActiveConflict(nextConflict || null);

      if (!nextConflict) {
        setSelectedConflict(null);
      }

    } catch (error) {
      setError('Failed to resolve conflict');
      console.error('Resolve conflict error:', error);
    } finally {
      setResolving(false);
    }
  };

  const autoResolveConflict = (conflict: Conflict) => {
    // Simple auto-resolution logic
    // In production, this would use more sophisticated algorithms
    let mergedContent = '';
    
    // Check if it's a simple conflict (no overlapping changes)
    const sourceLines = conflict.sourceContent.split('\n');
    const targetLines = conflict.targetContent.split('\n');
    
    if (sourceLines.length > targetLines.length * 1.5 || targetLines.length > sourceLines.length * 1.5) {
      // Likely an addition conflict - take the longer version
      mergedContent = sourceLines.length > targetLines.length ? conflict.sourceContent : conflict.targetContent;
    } else {
      // Merge by sections
      const minLines = Math.min(sourceLines.length, targetLines.length);
      for (let i = 0; i < minLines; i++) {
        if (sourceLines[i] === targetLines[i]) {
          mergedContent += sourceLines[i] + '\n';
        } else {
          // Take target content for conflicts
          mergedContent += targetLines[i] + '\n';
        }
      }
      
      // Add remaining lines from the longer version
      const remainingLines = sourceLines.length > targetLines.length ? 
        sourceLines.slice(minLines) : 
        targetLines.slice(minLines);
      mergedContent += remainingLines.join('\n');
    }

    resolveConflict(conflict, 'auto', mergedContent);
  };

  const getConflictTypeColor = (type: string) => {
    const colors = {
      content: 'bg-yellow-100 text-yellow-800',
      tree: 'bg-red-100 text-red-800',
      merge_base: 'bg-blue-100 text-blue-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getConflictTypeIcon = (type: string) => {
    switch (type) {
      case 'content':
        return '📝';
      case 'tree':
        return '📁';
      case 'merge_base':
        return '🔗';
      default:
        return '⚠️';
    }
  };

  const getStrategyDescription = (strategy: string) => {
    const descriptions = {
      auto: 'Automatically resolve using intelligent merging algorithms',
      manual: 'Edit the merged content manually',
      ours: 'Keep our version (target branch)',
      theirs: 'Keep their version (source branch)',
      merge: 'Create a merged version combining both changes'
    };
    return descriptions[strategy as keyof typeof descriptions] || '';
  };

  const unresolvedConflicts = conflicts.filter(c => c.status === 'unresolved');
  const resolvedConflicts = conflicts.filter(c => c.status === 'resolved');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Conflict Resolution</h2>
          <p className="text-gray-600">Resolve merge conflicts and conflicts</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={loadConflicts}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unresolved Conflicts</p>
                <p className="text-2xl font-bold text-red-600">{unresolvedConflicts.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Resolved Conflicts</p>
                <p className="text-2xl font-bold text-green-600">{resolvedConflicts.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Resolution Progress</p>
                <p className="text-2xl font-bold">
                  {conflicts.length > 0 ? Math.round((resolvedConflicts.length / conflicts.length) * 100) : 0}%
                </p>
              </div>
              <GitMerge className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {conflicts.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-600" />
            <h3 className="text-lg font-semibold text-green-800 mb-2">No Conflicts Found</h3>
            <p className="text-gray-600">All merges are clean and ready to proceed.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conflict List */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Conflicts ({conflicts.length})</CardTitle>
                <CardDescription>
                  Select a conflict to resolve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {conflicts.map((conflict) => (
                      <div
                        key={conflict.id}
                        className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                          activeConflict?.id === conflict.id ? 'border-blue-500 bg-blue-50' : ''
                        }`}
                        onClick={() => setActiveConflict(conflict)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span>{getConflictTypeIcon(conflict.conflictType)}</span>
                            <div>
                              <p className="font-medium text-sm">{conflict.filePath}</p>
                              <p className="text-xs text-gray-500">
                                {conflict.sourceBranch} → {conflict.targetBranch}
                              </p>
                            </div>
                          </div>
                          <Badge className={getConflictTypeColor(conflict.conflictType)}>
                            {conflict.conflictType}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center space-x-2">
                          {conflict.status === 'resolved' ? (
                            <Badge variant="default" className="bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Resolved
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <XCircle className="w-3 h-3 mr-1" />
                              Unresolved
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Conflict Details and Resolution */}
          <div className="lg:col-span-2">
            {activeConflict ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-yellow-600" />
                    {activeConflict.filePath}
                  </CardTitle>
                  <CardDescription>
                    {activeConflict.sourceBranch} → {activeConflict.targetBranch}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Conflict Type and Description */}
                  <div className="flex items-center space-x-4">
                    <Badge className={getConflictTypeColor(activeConflict.conflictType)}>
                      {activeConflict.conflictType} conflict
                    </Badge>
                    {activeConflict.status === 'resolved' && (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Resolved by {activeConflict.resolution?.resolvedBy}
                      </Badge>
                    )}
                  </div>

                  {/* Resolution Strategies */}
                  {activeConflict.status === 'unresolved' && (
                    <div className="space-y-4">
                      <h3 className="font-semibold">Resolution Strategy</h3>
                      <Select value={selectedStrategy} onValueChange={(value: any) => setSelectedStrategy(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">
                            <div>
                              <div className="font-medium">Auto-Resolve</div>
                              <div className="text-xs text-gray-500">{getStrategyDescription('auto')}</div>
                            </div>
                          </SelectItem>
                          <SelectItem value="ours">
                            <div>
                              <div className="font-medium">Keep Our Changes</div>
                              <div className="text-xs text-gray-500">{getStrategyDescription('ours')}</div>
                            </div>
                          </SelectItem>
                          <SelectItem value="theirs">
                            <div>
                              <div className="font-medium">Keep Their Changes</div>
                              <div className="text-xs text-gray-500">{getStrategyDescription('theirs')}</div>
                            </div>
                          </SelectItem>
                          <SelectItem value="merge">
                            <div>
                              <div className="font-medium">Manual Merge</div>
                              <div className="text-xs text-gray-500">{getStrategyDescription('merge')}</div>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>

                      <div className="flex space-x-2">
                        <Button
                          onClick={() => resolveConflict(activeConflict, selectedStrategy)}
                          disabled={resolving || selectedStrategy === 'manual'}
                        >
                          {resolving ? 'Resolving...' : 'Resolve Conflict'}
                        </Button>
                        {selectedStrategy === 'auto' && (
                          <Button
                            variant="outline"
                            onClick={() => autoResolveConflict(activeConflict)}
                            disabled={resolving}
                          >
                            Quick Auto-Resolve
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Content Comparison */}
                  <div className="space-y-4">
                    <h3 className="font-semibold">Content Comparison</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Source Branch ({activeConflict.sourceBranch})</label>
                        <ScrollArea className="h-64 border rounded p-2">
                          <pre className="text-xs font-mono whitespace-pre-wrap">
                            {activeConflict.sourceContent}
                          </pre>
                        </ScrollArea>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Target Branch ({activeConflict.targetBranch})</label>
                        <ScrollArea className="h-64 border rounded p-2">
                          <pre className="text-xs font-mono whitespace-pre-wrap">
                            {activeConflict.targetContent}
                          </pre>
                        </ScrollArea>
                      </div>
                    </div>
                  </div>

                  {/* Manual Edit Area */}
                  {selectedStrategy === 'manual' && (
                    <div>
                      <label className="text-sm font-medium">Resolved Content</label>
                      <Textarea
                        value={editedContent || activeConflict.mergedContent || activeConflict.targetContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                        placeholder="Enter the resolved content..."
                        className="h-64 font-mono text-sm"
                      />
                    </div>
                  )}

                  {/* Resolved Content Display */}
                  {activeConflict.status === 'resolved' && activeConflict.mergedContent && (
                    <div>
                      <label className="text-sm font-medium">Resolved Content</label>
                      <ScrollArea className="h-64 border rounded p-2">
                        <pre className="text-xs font-mono whitespace-pre-wrap text-green-800">
                          {activeConflict.mergedContent}
                        </pre>
                      </ScrollArea>
                      {activeConflict.resolution?.confidence && (
                        <p className="text-xs text-gray-500 mt-2">
                          Confidence: {(activeConflict.resolution.confidence * 100).toFixed(1)}%
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Select a conflict to view details and resolve it</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Resolved Conflicts Summary */}
      {resolvedConflicts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recently Resolved Conflicts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {resolvedConflicts.slice(0, 5).map((conflict) => (
                <div key={conflict.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium">{conflict.filePath}</p>
                      <p className="text-sm text-gray-600">
                        Resolved by {conflict.resolution?.resolvedBy} using {conflict.resolution?.strategy}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(conflict.resolution?.resolvedAt || '').toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
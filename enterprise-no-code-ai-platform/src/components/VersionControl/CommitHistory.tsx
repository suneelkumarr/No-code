import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { GitCommit, Search, Filter, Calendar, User, FileText, GitMerge, History, Download } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';

interface Commit {
  id: string;
  message: string;
  authorName: string;
  authorId: string;
  timestamp: string;
  hash: string;
  branchId: string;
  branchName: string;
  isMergeCommit: boolean;
  fileChanges: FileChange[];
  parentCommits?: string[];
  mergeType?: 'merge' | 'squash' | 'rebase' | 'cherry-pick';
  rollbackPoint?: boolean;
  metadata?: any;
}

interface FileChange {
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  filePath: string;
  additions: number;
  deletions: number;
  sizeChange?: number;
}

interface CommitHistoryProps {
  projectId: string;
  commits: Commit[];
  onCommitsChange: () => void;
}

export const CommitHistory: React.FC<CommitHistoryProps> = ({
  projectId,
  commits,
  onCommitsChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [authorFilter, setAuthorFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [rollbackDialogOpen, setRollbackDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Get unique values for filters
  const uniqueBranches = useMemo(() => {
    const branches = [...new Set(commits.map(c => c.branchName))];
    return branches.sort();
  }, [commits]);

  const uniqueAuthors = useMemo(() => {
    const authors = [...new Set(commits.map(c => c.authorName))];
    return authors.sort();
  }, [commits]);

  // Filter commits
  const filteredCommits = useMemo(() => {
    let filtered = commits;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(commit =>
        commit.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        commit.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        commit.authorName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Branch filter
    if (branchFilter !== 'all') {
      filtered = filtered.filter(commit => commit.branchName === branchFilter);
    }

    // Author filter
    if (authorFilter !== 'all') {
      filtered = filtered.filter(commit => commit.authorName === authorFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      if (typeFilter === 'merge') {
        filtered = filtered.filter(commit => commit.isMergeCommit);
      } else if (typeFilter === 'rollback') {
        filtered = filtered.filter(commit => commit.rollbackPoint);
      } else {
        filtered = filtered.filter(commit => !commit.isMergeCommit && !commit.rollbackPoint);
      }
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case '1d':
          filterDate.setDate(now.getDate() - 1);
          break;
        case '7d':
          filterDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          filterDate.setDate(now.getDate() - 30);
          break;
        default:
          filterDate.setFullYear(1970); // No date filtering
      }

      if (dateFilter !== 'all') {
        filtered = filtered.filter(commit => new Date(commit.timestamp) >= filterDate);
      }
    }

    return filtered;
  }, [commits, searchTerm, branchFilter, authorFilter, typeFilter, dateFilter]);

  const handleRollbackToCommit = async () => {
    if (!selectedCommit) return;

    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation:
      // await fetch('/api/version-control/rollback', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     commitId: selectedCommit.id,
      //     authorId: userId
      //   })
      // });

      setRollbackDialogOpen(false);
      setSelectedCommit(null);
      onCommitsChange();

    } catch (error) {
      console.error('Rollback error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChangeTypeColor = (type: string) => {
    const colors = {
      added: 'text-green-600',
      modified: 'text-blue-600',
      deleted: 'text-red-600',
      renamed: 'text-purple-600'
    };
    return colors[type as keyof typeof colors] || 'text-gray-600';
  };

  const getFileChangeIcon = (type: string) => {
    switch (type) {
      case 'added':
        return '➕';
      case 'modified':
        return '✏️';
      case 'deleted':
        return '🗑️';
      case 'renamed':
        return '📁';
      default:
        return '📄';
    }
  };

  const formatFileChange = (change: FileChange) => {
    const additions = change.additions > 0 ? `+${change.additions}` : '';
    const deletions = change.deletions > 0 ? `-${change.deletions}` : '';
    const changes = [additions, deletions].filter(Boolean).join(' ');

    return (
      <div key={change.filePath} className="flex items-center justify-between py-1">
        <div className="flex items-center space-x-2">
          <span className="text-sm">{getFileChangeIcon(change.type)}</span>
          <span className="text-sm font-mono">{change.filePath}</span>
        </div>
        {changes && (
          <Badge variant="outline" className="text-xs">
            {changes}
          </Badge>
        )}
      </div>
    );
  };

  const getCommitTypeIcon = (commit: Commit) => {
    if (commit.rollbackPoint) {
      return '↩️';
    } else if (commit.isMergeCommit) {
      return '🔀';
    } else {
      return '📝';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Commit History</h2>
          <p className="text-gray-600">Track changes and timeline of your project</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export History
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div>
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search commits..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Branch Filter */}
            <div>
              <label className="text-sm font-medium">Branch</label>
              <Select value={branchFilter} onValueChange={setBranchFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {uniqueBranches.map((branch) => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Author Filter */}
            <div>
              <label className="text-sm font-medium">Author</label>
              <Select value={authorFilter} onValueChange={setAuthorFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Authors</SelectItem>
                  {uniqueAuthors.map((author) => (
                    <SelectItem key={author} value={author}>
                      {author}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Type Filter */}
            <div>
              <label className="text-sm font-medium">Type</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="regular">Regular Commits</SelectItem>
                  <SelectItem value="merge">Merge Commits</SelectItem>
                  <SelectItem value="rollback">Rollback Points</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="text-sm font-medium">Date Range</label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="1d">Last 24 Hours</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Commits</p>
                <p className="text-2xl font-bold">{filteredCommits.length}</p>
              </div>
              <GitCommit className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Week</p>
                <p className="text-2xl font-bold">
                  {filteredCommits.filter(c => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(c.timestamp) >= weekAgo;
                  }).length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Authors</p>
                <p className="text-2xl font-bold">
                  {[...new Set(filteredCommits.map(c => c.authorName))].length}
                </p>
              </div>
              <User className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Merge Commits</p>
                <p className="text-2xl font-bold">
                  {filteredCommits.filter(c => c.isMergeCommit).length}
                </p>
              </div>
              <GitMerge className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commit List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <History className="w-5 h-5 mr-2" />
            Commit Timeline ({filteredCommits.length} commits)
          </CardTitle>
          <CardDescription>
            Detailed view of all project changes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {filteredCommits.map((commit, index) => (
                <div key={commit.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm">
                        {getCommitTypeIcon(commit)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{commit.message}</h3>
                          {commit.rollbackPoint && (
                            <Badge variant="destructive" className="text-xs">rollback</Badge>
                          )}
                          {commit.isMergeCommit && (
                            <Badge variant="secondary" className="text-xs">merge</Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          <span className="flex items-center">
                            <User className="w-4 h-4 mr-1" />
                            {commit.authorName}
                          </span>
                          <span className="flex items-center">
                            <GitCommit className="w-4 h-4 mr-1" />
                            {commit.hash.slice(0, 8)}
                          </span>
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(commit.timestamp).toLocaleString()}
                          </span>
                          <Badge variant="outline">{commit.branchName}</Badge>
                        </div>
                        
                        {/* File Changes Summary */}
                        <div className="mt-2">
                          <p className="text-sm text-gray-600 mb-2">
                            {commit.fileChanges.length} file{commit.fileChanges.length !== 1 ? 's' : ''} changed:
                          </p>
                          <div className="space-y-1 max-h-24 overflow-y-auto">
                            {commit.fileChanges.slice(0, 3).map(formatFileChange)}
                            {commit.fileChanges.length > 3 && (
                              <p className="text-xs text-gray-500">
                                +{commit.fileChanges.length - 3} more files...
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedCommit(commit);
                          setShowDetails(true);
                        }}
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                      {!commit.isMergeCommit && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedCommit(commit);
                            setRollbackDialogOpen(true);
                          }}
                        >
                          ↩️ Rollback
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredCommits.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <GitCommit className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No commits found matching your filters</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Commit Details Modal */}
      {showDetails && selectedCommit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Commit Details</h2>
              <Button variant="outline" onClick={() => setShowDetails(false)}>×</Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedCommit.message}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                  <span>Author: {selectedCommit.authorName}</span>
                  <span>•</span>
                  <span>Hash: {selectedCommit.hash}</span>
                  <span>•</span>
                  <span>{new Date(selectedCommit.timestamp).toLocaleString()}</span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">File Changes ({selectedCommit.fileChanges.length})</h4>
                <div className="border rounded-lg p-4 space-y-2">
                  {selectedCommit.fileChanges.map((change, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`text-sm ${getChangeTypeColor(change.type)}`}>
                          {getFileChangeIcon(change.type)}
                        </span>
                        <span className="text-sm font-mono">{change.filePath}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {change.additions > 0 && (
                          <Badge variant="default" className="bg-green-100 text-green-800 text-xs">
                            +{change.additions}
                          </Badge>
                        )}
                        {change.deletions > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            -{change.deletions}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedCommit.parentCommits && selectedCommit.parentCommits.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Parent Commits</h4>
                  <div className="space-y-1">
                    {selectedCommit.parentCommits.map((parentId, index) => (
                      <p key={index} className="text-sm font-mono text-gray-600">
                        {parentId.slice(0, 8)}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rollback Confirmation Dialog */}
      {rollbackDialogOpen && selectedCommit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Confirm Rollback</h2>
            <Alert className="mb-4">
              <AlertDescription>
                Are you sure you want to rollback to this commit? This will create a new commit that reverts the project to this state.
              </AlertDescription>
            </Alert>
            <div className="p-4 bg-gray-50 rounded-lg mb-4">
              <p className="font-medium">{selectedCommit.message}</p>
              <p className="text-sm text-gray-600 mt-1">
                {selectedCommit.authorName} • {new Date(selectedCommit.timestamp).toLocaleString()}
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setRollbackDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleRollbackToCommit} disabled={loading}>
                {loading ? 'Rolling back...' : 'Confirm Rollback'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
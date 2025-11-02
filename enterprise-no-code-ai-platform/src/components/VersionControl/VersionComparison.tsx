import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ScrollArea } from '../ui/scroll-area';
import { GitBranch, GitCommit, Compare, Download, Upload, FileText, Plus, Minus, Edit } from 'lucide-react';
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
}

interface FileChange {
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  filePath: string;
  additions: number;
  deletions: number;
  sizeChange?: number;
}

interface VersionComparisonProps {
  projectId: string;
  branches: Branch[];
  commits: Commit[];
}

interface ComparisonResult {
  filesAdded: string[];
  filesModified: string[];
  filesDeleted: string[];
  filesRenamed: string[];
  totalChanges: {
    additions: number;
    deletions: number;
    files: number;
  };
  fileDiffs: FileDiff[];
}

interface FileDiff {
  filePath: string;
  oldContent?: string;
  newContent?: string;
  changes: LineChange[];
  type: 'added' | 'modified' | 'deleted' | 'renamed';
}

interface LineChange {
  type: 'added' | 'deleted' | 'unchanged';
  oldLineNumber?: number;
  newLineNumber?: number;
  content: string;
}

export const VersionComparison: React.FC<VersionComparisonProps> = ({
  projectId,
  branches,
  commits
}) => {
  const [compareMode, setCompareMode] = useState<'branch' | 'commit'>('branch');
  const [sourceBranchId, setSourceBranchId] = useState('');
  const [targetBranchId, setTargetBranchId] = useState('');
  const [sourceCommitId, setSourceCommitId] = useState('');
  const [targetCommitId, setTargetCommitId] = useState('');
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileDiff | null>(null);
  const [showLineNumbers, setShowLineNumbers] = useState(true);

  const handleCompare = async () => {
    if (compareMode === 'branch') {
      if (!sourceBranchId || !targetBranchId) {
        setError('Please select both source and target branches');
        return;
      }
    } else {
      if (!sourceCommitId || !targetCommitId) {
        setError('Please select both source and target commits');
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock comparison result - in real implementation, this would come from the backend
      const mockComparison: ComparisonResult = {
        filesAdded: [
          'src/components/NewWidget.tsx',
          'src/hooks/useNewFeature.ts',
          'src/styles/new-theme.css'
        ],
        filesModified: [
          'src/components/Dashboard.tsx',
          'src/utils/helpers.ts',
          'package.json',
          'README.md'
        ],
        filesDeleted: [
          'src/components/OldComponent.tsx',
          'src/utils/oldUtils.js'
        ],
        filesRenamed: [
          { from: 'src/components/User.tsx', to: 'src/components/Profile.tsx' }
        ],
        totalChanges: {
          additions: 156,
          deletions: 78,
          files: 8
        },
        fileDiffs: [
          {
            filePath: 'src/components/Dashboard.tsx',
            type: 'modified',
            oldContent: `import React from 'react';
import { BarChart, LineChart } from 'recharts';

export const Dashboard = () => {
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="charts">
        <BarChart data={chartData} />
        <LineChart data={chartData} />
      </div>
    </div>
  );
};`,
            newContent: `import React, { useState, useEffect } from 'react';
import { BarChart, LineChart, PieChart } from 'recharts';

interface DashboardProps {
  refreshInterval?: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ refreshInterval = 30000 }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard-data');
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="dashboard p-6 bg-white rounded-lg shadow-lg">
      <div className="dashboard-header mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
        <p className="text-gray-600">Real-time insights and metrics</p>
      </div>
      
      <div className="charts grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-3">Revenue Trend</h3>
          <BarChart data={data.revenue} width={300} height={200} />
        </div>
        
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-3">User Growth</h3>
          <LineChart data={data.users} width={300} height={200} />
        </div>
        
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-3">Distribution</h3>
          <PieChart data={data.distribution} width={300} height={200} />
        </div>
      </div>
      
      <div className="dashboard-footer mt-8 pt-4 border-t">
        <p className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};`,
            changes: [
              { type: 'unchanged', oldLineNumber: 1, newLineNumber: 1, content: 'import React from \'react\';' },
              { type: 'unchanged', oldLineNumber: 2, newLineNumber: 2, content: 'import { BarChart, LineChart } from \'recharts\';' },
              { type: 'modified', oldLineNumber: 3, newLineNumber: 3, content: 'import { BarChart, LineChart, PieChart } from \'recharts\';' },
              { type: 'unchanged', oldLineNumber: 4, newLineNumber: 4, content: '' },
              { type: 'modified', oldLineNumber: 5, newLineNumber: 5, content: 'interface DashboardProps {' },
              { type: 'added', newLineNumber: 6, content: '  refreshInterval?: number;' },
              { type: 'added', newLineNumber: 7, content: '}' },
              { type: 'modified', oldLineNumber: 6, newLineNumber: 9, content: 'export const Dashboard: React.FC<DashboardProps> = () => {' },
              { type: 'added', newLineNumber: 10, content: '  const [data, setData] = useState([]);' },
              { type: 'added', newLineNumber: 11, content: '  const [loading, setLoading] = useState(true);' },
              { type: 'added', newLineNumber: 12, content: '' },
              { type: 'added', newLineNumber: 13, content: '  useEffect(() => {' },
              { type: 'added', newLineNumber: 14, content: '    loadDashboardData();' },
              { type: 'added', newLineNumber: 15, content: '    const interval = setInterval(loadDashboardData, refreshInterval);' },
              { type: 'added', newLineNumber: 16, content: '    return () => clearInterval(interval);' },
              { type: 'added', newLineNumber: 17, content: '  }, [refreshInterval]);' },
              { type: 'added', newLineNumber: 18, content: '' },
              { type: 'added', newLineNumber: 19, content: '  const loadDashboardData = async () => {' },
              { type: 'added', newLineNumber: 20, content: '    try {' },
              { type: 'added', newLineNumber: 21, content: '      const response = await fetch(\'/api/dashboard-data\');' },
              { type: 'added', newLineNumber: 22, content: '      const result = await response.json();' },
              { type: 'added', newLineNumber: 23, content: '      setData(result);' },
              { type: 'added', newLineNumber: 24, content: '    } catch (error) {' },
              { type: 'added', newLineNumber: 25, content: '      console.error(\'Failed to load dashboard data:\', error);' },
              { type: 'added', newLineNumber: 26, content: '    } finally {' },
              { type: 'added', newLineNumber: 27, content: '      setLoading(false);' },
              { type: 'added', newLineNumber: 28, content: '    }' },
              { type: 'added', newLineNumber: 29, content: '  };' },
              { type: 'added', newLineNumber: 30, content: '' },
              { type: 'added', newLineNumber: 31, content: '  if (loading) return <div>Loading dashboard...</div>;' },
              { type: 'deleted', oldLineNumber: 7, content: '  return (' },
              { type: 'modified', oldLineNumber: 8, newLineNumber: 33, content: '  return (' },
              { type: 'modified', oldLineNumber: 9, newLineNumber: 34, content: '    <div className="dashboard p-6 bg-white rounded-lg shadow-lg">' },
              { type: 'added', newLineNumber: 35, content: '      <div className="dashboard-header mb-6">' },
              { type: 'added', newLineNumber: 36, content: '        <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>' },
              { type: 'added', newLineNumber: 37, content: '        <p className="text-gray-600">Real-time insights and metrics</p>' },
              { type: 'added', newLineNumber: 38, content: '      </div>' },
              { type: 'added', newLineNumber: 39, content: '      ' },
              { type: 'modified', oldLineNumber: 10, newLineNumber: 40, content: '      <div className="charts grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">' },
              { type: 'modified', oldLineNumber: 11, newLineNumber: 41, content: '        <div className="chart-container">' },
              { type: 'added', newLineNumber: 42, content: '          <h3 className="text-lg font-semibold mb-3">Revenue Trend</h3>' },
              { type: 'modified', oldLineNumber: 12, newLineNumber: 43, content: '          <BarChart data={data.revenue} width={300} height={200} />' },
              { type: 'modified', oldLineNumber: 13, newLineNumber: 44, content: '        </div>' },
              { type: 'added', newLineNumber: 45, content: '        ' },
              { type: 'modified', oldLineNumber: 14, newLineNumber: 46, content: '        <div className="chart-container">' },
              { type: 'added', newLineNumber: 47, content: '          <h3 className="text-lg font-semibold mb-3">User Growth</h3>' },
              { type: 'modified', oldLineNumber: 15, newLineNumber: 48, content: '          <LineChart data={data.users} width={300} height={200} />' },
              { type: 'modified', oldLineNumber: 16, newLineNumber: 49, content: '        </div>' },
              { type: 'added', newLineNumber: 50, content: '        ' },
              { type: 'added', newLineNumber: 51, content: '        <div className="chart-container">' },
              { type: 'added', newLineNumber: 52, content: '          <h3 className="text-lg font-semibold mb-3">Distribution</h3>' },
              { type: 'added', newLineNumber: 53, content: '          <PieChart data={data.distribution} width={300} height={200} />' },
              { type: 'added', newLineNumber: 54, content: '        </div>' },
              { type: 'modified', oldLineNumber: 17, newLineNumber: 55, content: '      </div>' },
              { type: 'added', newLineNumber: 56, content: '      ' },
              { type: 'added', newLineNumber: 57, content: '      <div className="dashboard-footer mt-8 pt-4 border-t">' },
              { type: 'added', newLineNumber: 58, content: '        <p className="text-sm text-gray-500">' },
              { type: 'added', newLineNumber: 59, content: '          Last updated: {new Date().toLocaleString()}' },
              { type: 'added', newLineNumber: 60, content: '        </p>' },
              { type: 'added', newLineNumber: 61, content: '      </div>' },
              { type: 'modified', oldLineNumber: 18, newLineNumber: 62, content: '    </div>' },
              { type: 'modified', oldLineNumber: 19, newLineNumber: 63, content: '  );' },
              { type: 'modified', oldLineNumber: 20, newLineNumber: 64, content: '};' }
            ]
          }
        ]
      };

      setComparison(mockComparison);

    } catch (error) {
      setError('Failed to compare versions');
      console.error('Comparison error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case 'added':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'modified':
        return <Edit className="w-4 h-4 text-blue-600" />;
      case 'deleted':
        return <Minus className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getLineChangeColor = (type: string) => {
    switch (type) {
      case 'added':
        return 'bg-green-50 text-green-800';
      case 'deleted':
        return 'bg-red-50 text-red-800';
      case 'modified':
        return 'bg-yellow-50 text-yellow-800';
      default:
        return 'bg-gray-50 text-gray-800';
    }
  };

  const exportComparison = () => {
    if (!comparison) return;

    const exportData = {
      timestamp: new Date().toISOString(),
      comparisonMode,
      source: compareMode === 'branch' ? branches.find(b => b.id === sourceBranchId) : commits.find(c => c.id === sourceCommitId),
      target: compareMode === 'branch' ? branches.find(b => b.id === targetBranchId) : commits.find(c => c.id === targetCommitId),
      changes: comparison
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comparison-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderLineDiff = (changes: LineChange[]) => {
    return (
      <div className="flex">
        {showLineNumbers && (
          <div className="flex-none w-16 text-right pr-2 text-gray-400 text-sm font-mono">
            {changes.map((change, index) => (
              <div key={index} className="h-6 leading-6">
                {change.oldLineNumber || ''}
              </div>
            ))}
          </div>
        )}
        <div className="flex-1">
          {changes.map((change, index) => (
            <div
              key={index}
              className={`h-6 leading-6 px-2 text-sm font-mono whitespace-pre ${
                change.type === 'added' ? 'bg-green-50 text-green-800' :
                change.type === 'deleted' ? 'bg-red-50 text-red-800' :
                change.type === 'modified' ? 'bg-yellow-50 text-yellow-800' :
                'text-gray-800'
              }`}
            >
              {change.content}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Version Comparison</h2>
          <p className="text-gray-600">Compare changes between branches and commits</p>
        </div>
        {comparison && (
          <Button variant="outline" onClick={exportComparison}>
            <Download className="w-4 h-4 mr-2" />
            Export Comparison
          </Button>
        )}
      </div>

      {/* Mode Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Comparison Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button
              variant={compareMode === 'branch' ? 'default' : 'outline'}
              onClick={() => setCompareMode('branch')}
            >
              <GitBranch className="w-4 h-4 mr-2" />
              Branch Comparison
            </Button>
            <Button
              variant={compareMode === 'commit' ? 'default' : 'outline'}
              onClick={() => setCompareMode('commit')}
            >
              <GitCommit className="w-4 h-4 mr-2" />
              Commit Comparison
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Versions to Compare</CardTitle>
          <CardDescription>
            {compareMode === 'branch' 
              ? 'Choose two branches to compare their differences'
              : 'Choose two commits to compare their differences'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {compareMode === 'branch' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Source Branch</label>
                <Select value={sourceBranchId} onValueChange={setSourceBranchId}>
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
                <Select value={targetBranchId} onValueChange={setTargetBranchId}>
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
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Source Commit</label>
                <Select value={sourceCommitId} onValueChange={setSourceCommitId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source commit" />
                  </SelectTrigger>
                  <SelectContent>
                    {commits.map((commit) => (
                      <SelectItem key={commit.id} value={commit.id}>
                        <div className="flex items-center space-x-2">
                          <span>{commit.hash.slice(0, 8)}</span>
                          <span>•</span>
                          <span>{commit.message}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Target Commit</label>
                <Select value={targetCommitId} onValueChange={setTargetCommitId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target commit" />
                  </SelectTrigger>
                  <SelectContent>
                    {commits.map((commit) => (
                      <SelectItem key={commit.id} value={commit.id}>
                        <div className="flex items-center space-x-2">
                          <span>{commit.hash.slice(0, 8)}</span>
                          <span>•</span>
                          <span>{commit.message}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4">
            <Button onClick={handleCompare} disabled={loading}>
              <Compare className="w-4 h-4 mr-2" />
              {loading ? 'Comparing...' : 'Compare'}
            </Button>
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={showLineNumbers}
                onChange={(e) => setShowLineNumbers(e.target.checked)}
              />
              <span>Show line numbers</span>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {comparison && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Changes Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">+{comparison.totalChanges.additions}</p>
                  <p className="text-sm text-gray-600">Additions</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">-{comparison.totalChanges.deletions}</p>
                  <p className="text-sm text-gray-600">Deletions</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center">
                    <Plus className="w-4 h-4 mr-2 text-green-600" />
                    Files Added
                  </span>
                  <Badge variant="outline">{comparison.filesAdded.length}</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center">
                    <Edit className="w-4 h-4 mr-2 text-blue-600" />
                    Files Modified
                  </span>
                  <Badge variant="outline">{comparison.filesModified.length}</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center">
                    <Minus className="w-4 h-4 mr-2 text-red-600" />
                    Files Deleted
                  </span>
                  <Badge variant="outline">{comparison.filesDeleted.length}</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-purple-600" />
                    Total Files
                  </span>
                  <Badge variant="outline">{comparison.totalChanges.files}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Changed Files</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {/* Added Files */}
                  {comparison.filesAdded.map((filePath, index) => (
                    <div
                      key={`added-${index}`}
                      className="flex items-center justify-between p-2 border rounded-lg hover:bg-green-50 cursor-pointer"
                      onClick={() => setSelectedFile(comparison.fileDiffs.find(f => f.filePath === filePath) || null)}
                    >
                      <div className="flex items-center space-x-2">
                        <Plus className="w-4 h-4 text-green-600" />
                        <span className="font-mono text-sm">{filePath}</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Added</Badge>
                    </div>
                  ))}

                  {/* Modified Files */}
                  {comparison.filesModified.map((filePath, index) => (
                    <div
                      key={`modified-${index}`}
                      className="flex items-center justify-between p-2 border rounded-lg hover:bg-blue-50 cursor-pointer"
                      onClick={() => setSelectedFile(comparison.fileDiffs.find(f => f.filePath === filePath) || null)}
                    >
                      <div className="flex items-center space-x-2">
                        <Edit className="w-4 h-4 text-blue-600" />
                        <span className="font-mono text-sm">{filePath}</span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">Modified</Badge>
                    </div>
                  ))}

                  {/* Deleted Files */}
                  {comparison.filesDeleted.map((filePath, index) => (
                    <div
                      key={`deleted-${index}`}
                      className="flex items-center justify-between p-2 border rounded-lg hover:bg-red-50 cursor-pointer"
                      onClick={() => setSelectedFile(comparison.fileDiffs.find(f => f.filePath === filePath) || null)}
                    >
                      <div className="flex items-center space-x-2">
                        <Minus className="w-4 h-4 text-red-600" />
                        <span className="font-mono text-sm">{filePath}</span>
                      </div>
                      <Badge className="bg-red-100 text-red-800">Deleted</Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed File Diff */}
      {selectedFile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              {selectedFile.filePath}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge className={
                selectedFile.type === 'added' ? 'bg-green-100 text-green-800' :
                selectedFile.type === 'modified' ? 'bg-blue-100 text-blue-800' :
                'bg-red-100 text-red-800'
              }>
                {selectedFile.type}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedFile(null)}
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96 border rounded">
              {selectedFile.changes.length > 0 ? (
                <div className="p-4">
                  {renderLineDiff(selectedFile.changes)}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>No detailed diff available for this file</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
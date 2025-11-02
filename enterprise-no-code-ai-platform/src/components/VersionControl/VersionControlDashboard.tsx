import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { GitBranch, GitCommit, GitMerge, History, Settings, Download, Upload } from 'lucide-react';
import { BranchManagement } from './BranchManagement';
import { CommitHistory } from './CommitHistory';
import { ConflictResolver } from './ConflictResolver';
import { VersionComparison } from './VersionComparison';
import { BackupManager } from './BackupManager';
import { TemplateLibrary } from './TemplateLibrary';

interface VersionControlDashboardProps {
  projectId: string;
  userId: string;
  teamId: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  teamId: string;
  repositoryPath: string;
  defaultBranchId: string;
  status: 'active' | 'archived' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export const VersionControlDashboard: React.FC<VersionControlDashboardProps> = ({
  projectId,
  userId,
  teamId
}) => {
  const [project, setProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [branches, setBranches] = useState<any[]>([]);
  const [recentCommits, setRecentCommits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const loadProjectData = async () => {
    try {
      setLoading(true);
      
      // Simulate API calls - replace with actual API endpoints
      await Promise.all([
        loadProject(),
        loadBranches(),
        loadRecentCommits()
      ]);
    } catch (error) {
      console.error('Failed to load project data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProject = async () => {
    // Mock data - replace with actual API call
    setProject({
      id: projectId,
      name: 'Sample Project',
      description: 'A comprehensive project for version control testing',
      ownerId: userId,
      teamId: teamId,
      repositoryPath: '/projects/sample-project',
      defaultBranchId: 'branch-main',
      status: 'active',
      createdAt: '2025-10-01T10:00:00Z',
      updatedAt: '2025-11-01T15:30:00Z'
    });
  };

  const loadBranches = async () => {
    // Mock data - replace with actual API call
    setBranches([
      {
        id: 'branch-main',
        name: 'main',
        description: 'Default main branch',
        isDefault: true,
        isProtected: true,
        headCommitId: 'commit-latest',
        lastMergedCommitId: null,
        createdBy: userId,
        createdAt: '2025-10-01T10:00:00Z',
        creatorName: 'John Doe'
      },
      {
        id: 'branch-feature',
        name: 'feature/new-ui',
        description: 'Feature branch for new UI components',
        isDefault: false,
        isProtected: false,
        headCommitId: 'commit-feature',
        lastMergedCommitId: null,
        createdBy: userId,
        createdAt: '2025-10-15T14:20:00Z',
        creatorName: 'John Doe'
      },
      {
        id: 'branch-hotfix',
        name: 'hotfix/critical-bug',
        description: 'Hotfix for critical bug in production',
        isDefault: false,
        isProtected: false,
        headCommitId: 'commit-hotfix',
        lastMergedCommitId: null,
        createdBy: userId,
        createdAt: '2025-10-20T09:15:00Z',
        creatorName: 'Jane Smith'
      }
    ]);
  };

  const loadRecentCommits = async () => {
    // Mock data - replace with actual API call
    setRecentCommits([
      {
        id: 'commit-latest',
        message: 'Fix critical authentication bug',
        authorName: 'Jane Smith',
        authorId: userId,
        timestamp: '2025-11-01T15:30:00Z',
        hash: 'a1b2c3d4e5f6',
        branchId: 'branch-main',
        branchName: 'main',
        isMergeCommit: false,
        fileChanges: [
          { type: 'modified', filePath: 'src/auth/login.ts', additions: 5, deletions: 2 },
          { type: 'modified', filePath: 'src/utils/validation.ts', additions: 3, deletions: 1 }
        ]
      },
      {
        id: 'commit-feature',
        message: 'Add new dashboard components',
        authorName: 'John Doe',
        authorId: userId,
        timestamp: '2025-10-31T16:45:00Z',
        hash: 'b2c3d4e5f6a7',
        branchId: 'branch-feature',
        branchName: 'feature/new-ui',
        isMergeCommit: false,
        fileChanges: [
          { type: 'added', filePath: 'src/components/Dashboard/NewWidget.tsx', additions: 45, deletions: 0 },
          { type: 'added', filePath: 'src/components/Dashboard/ChartCard.tsx', additions: 78, deletions: 0 }
        ]
      },
      {
        id: 'commit-previous',
        message: 'Update project configuration',
        authorName: 'John Doe',
        authorId: userId,
        timestamp: '2025-10-30T11:20:00Z',
        hash: 'c3d4e5f6a7b8',
        branchId: 'branch-main',
        branchName: 'main',
        isMergeCommit: false,
        fileChanges: [
          { type: 'modified', filePath: 'package.json', additions: 2, deletions: 1 },
          { type: 'modified', filePath: 'README.md', additions: 8, deletions: 3 }
        ]
      }
    ]);
  };

  const getCommitStats = () => {
    const totalCommits = recentCommits.length;
    const branchesCount = branches.length;
    const contributors = [...new Set(recentCommits.map(c => c.authorName))].length;
    
    return { totalCommits, branchesCount, contributors };
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'active': 'default',
      'archived': 'secondary',
      'deleted': 'destructive'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'default'}>
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found</p>
      </div>
    );
  }

  const stats = getCommitStats();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-gray-600 mt-1">{project.description}</p>
          <div className="flex items-center space-x-4 mt-2">
            {getStatusBadge(project.status)}
            <span className="text-sm text-gray-500">
              Repository: {project.repositoryPath}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Clone
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Commits</p>
                <p className="text-3xl font-bold">{stats.totalCommits}</p>
              </div>
              <GitCommit className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Branches</p>
                <p className="text-3xl font-bold">{stats.branchesCount}</p>
              </div>
              <GitBranch className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Contributors</p>
                <p className="text-3xl font-bold">{stats.contributors}</p>
              </div>
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                👥
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-sm font-medium">
                  {new Date(project.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <History className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="commits">Commits</TabsTrigger>
          <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Commits */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <History className="w-5 h-5 mr-2" />
                  Recent Commits
                </CardTitle>
                <CardDescription>
                  Latest changes to the project
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentCommits.slice(0, 5).map((commit) => (
                    <div key={commit.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{commit.message}</p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                          <span>{commit.authorName}</span>
                          <span>•</span>
                          <span>{new Date(commit.timestamp).toLocaleDateString()}</span>
                          <span>•</span>
                          <Badge variant="outline" className="text-xs">{commit.branchName}</Badge>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {commit.fileChanges.length} file{commit.fileChanges.length !== 1 ? 's' : ''} changed
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Branch Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <GitBranch className="w-5 h-5 mr-2" />
                  Active Branches
                </CardTitle>
                <CardDescription>
                  Current project branches
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {branches.map((branch) => (
                    <div key={branch.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <GitBranch className="w-4 h-4 text-gray-600" />
                        <div>
                          <p className="font-medium">
                            {branch.name}
                            {branch.isDefault && (
                              <Badge variant="secondary" className="ml-2 text-xs">default</Badge>
                            )}
                          </p>
                          <p className="text-sm text-gray-500">{branch.description}</p>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        <p>{branch.creatorName}</p>
                        <p>{new Date(branch.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branches">
          <BranchManagement 
            projectId={projectId} 
            userId={userId}
            branches={branches}
            onBranchesChange={loadBranches}
          />
        </TabsContent>

        <TabsContent value="commits">
          <CommitHistory 
            projectId={projectId}
            commits={recentCommits}
            onCommitsChange={loadRecentCommits}
          />
        </TabsContent>

        <TabsContent value="conflicts">
          <ConflictResolver projectId={projectId} userId={userId} />
        </TabsContent>

        <TabsContent value="comparison">
          <VersionComparison projectId={projectId} branches={branches} commits={recentCommits} />
        </TabsContent>

        <TabsContent value="backups">
          <BackupManager projectId={projectId} userId={userId} />
        </TabsContent>
      </Tabs>

      {/* Template Library */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GitMerge className="w-5 h-5 mr-2" />
            Project Templates
          </CardTitle>
          <CardDescription>
            Start new projects from proven templates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateLibrary 
            teamId={teamId} 
            userId={userId}
            onTemplateUsed={() => {
              // Refresh project data after template usage
              loadProjectData();
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
};
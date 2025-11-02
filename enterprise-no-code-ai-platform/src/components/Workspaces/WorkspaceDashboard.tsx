import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Building2,
  Users,
  FolderOpen,
  Settings,
  Plus,
  TrendingUp,
  Clock,
  Activity,
  Globe,
  Lock,
  Share2,
  Zap
} from 'lucide-react';
import { WorkspaceList } from './WorkspaceList';
import { WorkspaceCreation } from './WorkspaceCreation';
import { WorkspaceAnalytics } from './WorkspaceAnalytics';
import { SharedLibrary } from './SharedLibrary';
import { ResourceSharing } from './ResourceSharing';
import { CollaborationHub } from './CollaborationHub';
import { WorkspaceSecurity } from './WorkspaceSecurity';
import { BackupMigration } from './BackupMigration';

interface Workspace {
  id: string;
  name: string;
  description: string;
  slug: string;
  status: 'active' | 'archived' | 'suspended';
  visibility: 'private' | 'team' | 'organization' | 'public';
  workspace_type: 'standard' | 'enterprise' | 'sandbox';
  settings: Record<string, any>;
  tags: string[];
  max_members: number;
  max_projects: number;
  max_storage_gb: number;
  created_at: string;
  updated_at: string;
  members?: WorkspaceMember[];
}

interface WorkspaceMember {
  id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  joined_at: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  avatar_url?: string;
}

interface WorkspaceStats {
  totalMembers: number;
  activeProjects: number;
  storageUsed: number;
  storageLimit: number;
  collaborationScore: number;
  recentActivity: number;
}

export const WorkspaceDashboard: React.FC = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [stats, setStats] = useState<WorkspaceStats>({
    totalMembers: 0,
    activeProjects: 0,
    storageUsed: 0,
    storageLimit: 10,
    collaborationScore: 0,
    recentActivity: 0
  });
  const [showCreation, setShowCreation] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  const loadWorkspaces = async () => {
    try {
      // Mock data - replace with actual API call
      const mockWorkspaces: Workspace[] = [
        {
          id: '1',
          name: 'Data Science Team',
          description: 'Advanced analytics and ML workspace',
          slug: 'data-science-team',
          status: 'active',
          visibility: 'team',
          workspace_type: 'enterprise',
          settings: {},
          tags: ['analytics', 'ml', 'research'],
          max_members: 15,
          max_projects: 10,
          max_storage_gb: 100,
          created_at: '2024-01-15T10:00:00Z',
          updated_at: '2024-11-01T19:36:38Z',
          members: [
            {
              id: '1',
              user_id: 'user1',
              role: 'owner',
              status: 'active',
              joined_at: '2024-01-15T10:00:00Z',
              first_name: 'John',
              last_name: 'Doe',
              email: 'john@example.com'
            },
            {
              id: '2',
              user_id: 'user2',
              role: 'editor',
              status: 'active',
              joined_at: '2024-02-01T10:00:00Z',
              first_name: 'Jane',
              last_name: 'Smith',
              email: 'jane@example.com'
            }
          ]
        },
        {
          id: '2',
          name: 'AI Research Lab',
          description: 'Collaborative AI research and development',
          slug: 'ai-research-lab',
          status: 'active',
          visibility: 'organization',
          workspace_type: 'standard',
          settings: {},
          tags: ['ai', 'research', 'collaboration'],
          max_members: 25,
          max_projects: 20,
          max_storage_gb: 250,
          created_at: '2024-03-20T10:00:00Z',
          updated_at: '2024-11-01T15:30:00Z',
          members: []
        }
      ];

      setWorkspaces(mockWorkspaces);
      setSelectedWorkspace(mockWorkspaces[0]);
      
      // Calculate stats for selected workspace
      if (mockWorkspaces[0]) {
        calculateStats(mockWorkspaces[0]);
      }
    } catch (error) {
      console.error('Error loading workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (workspace: Workspace) => {
    const mockStats: WorkspaceStats = {
      totalMembers: workspace.members?.length || 0,
      activeProjects: 8,
      storageUsed: 15.7,
      storageLimit: workspace.max_storage_gb,
      collaborationScore: 85,
      recentActivity: 12
    };
    setStats(mockStats);
  };

  const getWorkspaceTypeColor = (type: string) => {
    switch (type) {
      case 'enterprise': return 'bg-purple-100 text-purple-800';
      case 'standard': return 'bg-blue-100 text-blue-800';
      case 'sandbox': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVisibilityIcon = (visibility: string) => {
    switch (visibility) {
      case 'public': return <Globe className="h-4 w-4" />;
      case 'organization': return <Users className="h-4 w-4" />;
      case 'team': return <Building2 className="h-4 w-4" />;
      default: return <Lock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workspace Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your team workspaces and collaborations</p>
        </div>
        <Button onClick={() => setShowCreation(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Create Workspace
        </Button>
      </div>

      {/* Quick Stats */}
      {selectedWorkspace && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMembers}</div>
              <p className="text-xs text-muted-foreground">
                Active collaborators
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeProjects}</div>
              <p className="text-xs text-muted-foreground">
                Ongoing initiatives
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.storageUsed}GB</div>
              <Progress 
                value={(stats.storageUsed / stats.storageLimit) * 100} 
                className="mt-2" 
              />
              <p className="text-xs text-muted-foreground mt-1">
                of {stats.storageLimit}GB limit
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collaboration Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.collaborationScore}%</div>
              <p className="text-xs text-muted-foreground">
                Team effectiveness
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="sharing">Sharing</TabsTrigger>
          <TabsTrigger value="collaboration">Collaboration</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {selectedWorkspace && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Workspace Info */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {selectedWorkspace.name}
                    </CardTitle>
                    <CardDescription>{selectedWorkspace.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge variant={selectedWorkspace.status === 'active' ? 'default' : 'secondary'}>
                        {selectedWorkspace.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Visibility:</span>
                      <div className="flex items-center gap-2">
                        {getVisibilityIcon(selectedWorkspace.visibility)}
                        <span className="text-sm capitalize">{selectedWorkspace.visibility}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Type:</span>
                      <Badge className={getWorkspaceTypeColor(selectedWorkspace.workspace_type)}>
                        {selectedWorkspace.workspace_type}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {selectedWorkspace.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Recent Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { action: 'New project created', user: 'Jane Smith', time: '2 hours ago' },
                        { action: 'Member invited', user: 'John Doe', time: '4 hours ago' },
                        { action: 'Resource shared', user: 'Alex Johnson', time: '6 hours ago' },
                        { action: 'Template applied', user: 'Sarah Wilson', time: '1 day ago' }
                      ].map((activity, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="text-sm font-medium">{activity.action}</p>
                            <p className="text-xs text-gray-500">by {activity.user}</p>
                          </div>
                          <span className="text-xs text-gray-400">{activity.time}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => setShowCreation(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Workspace
                    </Button>
                    
                    <Button variant="outline" className="w-full justify-start">
                      <Share2 className="h-4 w-4 mr-2" />
                      Share Resources
                    </Button>
                    
                    <Button variant="outline" className="w-full justify-start">
                      <Zap className="h-4 w-4 mr-2" />
                      Apply Template
                    </Button>
                    
                    <Button variant="outline" className="w-full justify-start">
                      <Settings className="h-4 w-4 mr-2" />
                      Manage Settings
                    </Button>
                  </CardContent>
                </Card>

                {/* Storage Usage */}
                <Card>
                  <CardHeader>
                    <CardTitle>Storage Usage</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>Used</span>
                      <span>{stats.storageUsed}GB / {stats.storageLimit}GB</span>
                    </div>
                    <Progress value={(stats.storageUsed / stats.storageLimit) * 100} />
                    <p className="text-xs text-gray-500">
                      {((stats.storageLimit - stats.storageUsed) / stats.storageLimit * 100).toFixed(1)}% available
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="workspaces">
          <WorkspaceList 
            workspaces={workspaces}
            onWorkspaceSelect={setSelectedWorkspace}
            onWorkspacesChange={loadWorkspaces}
          />
        </TabsContent>

        <TabsContent value="analytics">
          <WorkspaceAnalytics workspaceId={selectedWorkspace?.id || ''} />
        </TabsContent>

        <TabsContent value="sharing">
          <ResourceSharing workspaceId={selectedWorkspace?.id || ''} />
        </TabsContent>

        <TabsContent value="collaboration">
          <CollaborationHub workspaceId={selectedWorkspace?.id || ''} />
        </TabsContent>

        <TabsContent value="security">
          <WorkspaceSecurity workspaceId={selectedWorkspace?.id || ''} />
        </TabsContent>
      </Tabs>

      {/* Workspace Creation Modal */}
      {showCreation && (
        <WorkspaceCreation
          onClose={() => setShowCreation(false)}
          onWorkspaceCreated={(workspace) => {
            setWorkspaces([...workspaces, workspace]);
            setSelectedWorkspace(workspace);
            setShowCreation(false);
          }}
        />
      )}
    </div>
  );
};
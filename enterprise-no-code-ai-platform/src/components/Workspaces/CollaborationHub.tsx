import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Network,
  Users,
  Share2,
  GitBranch,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Settings,
  Eye,
  Edit,
  MoreVertical,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Link,
  Building2,
  Activity,
  MessageSquare,
  Zap,
  Calendar,
  UserPlus
} from 'lucide-react';

interface CollaborationHubProps {
  workspaceId: string;
}

interface Collaboration {
  id: string;
  source_workspace_id: string;
  target_workspace_id: string;
  source_workspace_name: string;
  target_workspace_name: string;
  collaboration_type: 'resource_share' | 'member_access' | 'project_fork';
  resource_name?: string;
  initiated_by: string;
  status: 'pending' | 'active' | 'suspended' | 'terminated';
  permissions: {
    read: boolean;
    write: boolean;
    share: boolean;
    admin: boolean;
  };
  settings: {
    sync_enabled: boolean;
    auto_sync: boolean;
    sync_frequency: string;
  };
  created_at: string;
  updated_at: string;
  last_sync_at?: string;
}

interface PendingInvitation {
  id: string;
  collaboration_type: string;
  from_workspace: string;
  from_user: string;
  message: string;
  permissions: any;
  created_at: string;
  expires_at: string;
}

export const CollaborationHub: React.FC<CollaborationHubProps> = ({ workspaceId }) => {
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Create collaboration form state
  const [createForm, setCreateForm] = useState({
    target_workspace_id: '',
    collaboration_type: 'resource_share' as 'resource_share' | 'member_access' | 'project_fork',
    resource_id: '',
    message: '',
    permissions: {
      read: true,
      write: false,
      share: false,
      admin: false
    },
    sync_enabled: false,
    auto_sync: false,
    sync_frequency: 'daily'
  });

  useEffect(() => {
    loadCollaborations();
    loadPendingInvitations();
  }, [workspaceId]);

  const loadCollaborations = async () => {
    try {
      // Mock data - replace with actual API call
      const mockCollaborations: Collaboration[] = [
        {
          id: '1',
          source_workspace_id: workspaceId,
          target_workspace_id: 'workspace-2',
          source_workspace_name: 'Data Science Team',
          target_workspace_name: 'AI Research Lab',
          collaboration_type: 'resource_share',
          resource_name: 'Customer Analytics Dashboard',
          initiated_by: 'John Doe',
          status: 'active',
          permissions: {
            read: true,
            write: true,
            share: false,
            admin: false
          },
          settings: {
            sync_enabled: true,
            auto_sync: true,
            sync_frequency: 'hourly'
          },
          created_at: '2024-10-15T10:00:00Z',
          updated_at: '2024-10-20T14:30:00Z',
          last_sync_at: '2024-11-01T18:45:00Z'
        },
        {
          id: '2',
          source_workspace_id: 'workspace-3',
          target_workspace_id: workspaceId,
          source_workspace_name: 'Marketing Team',
          target_workspace_name: 'Data Science Team',
          collaboration_type: 'member_access',
          initiated_by: 'Sarah Wilson',
          status: 'active',
          permissions: {
            read: true,
            write: false,
            share: false,
            admin: false
          },
          settings: {
            sync_enabled: false,
            auto_sync: false,
            sync_frequency: 'manual'
          },
          created_at: '2024-10-10T09:15:00Z',
          updated_at: '2024-10-25T16:20:00Z'
        },
        {
          id: '3',
          source_workspace_id: workspaceId,
          target_workspace_id: 'workspace-4',
          source_workspace_name: 'Data Science Team',
          target_workspace_name: 'Product Development',
          collaboration_type: 'project_fork',
          resource_name: 'ML Model for Fraud Detection',
          initiated_by: 'Mike Chen',
          status: 'pending',
          permissions: {
            read: true,
            write: true,
            share: true,
            admin: false
          },
          settings: {
            sync_enabled: true,
            auto_sync: false,
            sync_frequency: 'weekly'
          },
          created_at: '2024-10-30T11:30:00Z',
          updated_at: '2024-10-30T11:30:00Z'
        }
      ];

      setCollaborations(mockCollaborations);
    } catch (error) {
      console.error('Error loading collaborations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingInvitations = async () => {
    try {
      // Mock data - replace with actual API call
      const mockInvitations: PendingInvitation[] = [
        {
          id: '1',
          collaboration_type: 'resource_share',
          from_workspace: 'Engineering Team',
          from_user: 'Alex Johnson',
          message: 'Would like to share our new data pipeline component with your team.',
          permissions: { read: true, write: true, share: false, admin: false },
          created_at: '2024-10-31T14:00:00Z',
          expires_at: '2024-11-07T23:59:59Z'
        },
        {
          id: '2',
          collaboration_type: 'member_access',
          from_workspace: 'Research Department',
          from_user: 'Emma Davis',
          message: 'Requesting read access to review our research methodology.',
          permissions: { read: true, write: false, share: false, admin: false },
          created_at: '2024-10-29T10:30:00Z',
          expires_at: '2024-11-05T23:59:59Z'
        }
      ];

      setPendingInvitations(mockInvitations);
    } catch (error) {
      console.error('Error loading pending invitations:', error);
    }
  };

  const getCollaborationTypeIcon = (type: string) => {
    switch (type) {
      case 'resource_share': return <Share2 className="h-4 w-4" />;
      case 'member_access': return <Users className="h-4 w-4" />;
      case 'project_fork': return <GitBranch className="h-4 w-4" />;
      default: return <Link className="h-4 w-4" />;
    }
  };

  const getCollaborationTypeColor = (type: string) => {
    switch (type) {
      case 'resource_share': return 'bg-blue-100 text-blue-800';
      case 'member_access': return 'bg-green-100 text-green-800';
      case 'project_fork': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'suspended': return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'terminated': return <XCircle className="h-4 w-4 text-gray-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      case 'terminated': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredCollaborations = collaborations.filter(collaboration => {
    const matchesSearch = collaboration.target_workspace_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         collaboration.collaboration_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || collaboration.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateCollaboration = async () => {
    try {
      // Create collaboration API call
      const collaboration = {
        target_workspace_id: createForm.target_workspace_id,
        collaboration_type: createForm.collaboration_type,
        resource_id: createForm.resource_id,
        permissions: createForm.permissions,
        settings: {
          sync_enabled: createForm.sync_enabled,
          auto_sync: createForm.auto_sync,
          sync_frequency: createForm.sync_frequency
        }
      };

      console.log('Creating collaboration:', collaboration);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Add to local state
      const newCollaboration: Collaboration = {
        id: Math.random().toString(36).substr(2, 9),
        source_workspace_id: workspaceId,
        target_workspace_id: createForm.target_workspace_id,
        source_workspace_name: 'Data Science Team', // Current workspace name
        target_workspace_name: 'Target Workspace', // Would come from API
        collaboration_type: createForm.collaboration_type,
        initiated_by: 'Current User',
        status: 'pending',
        permissions: createForm.permissions,
        settings: {
          sync_enabled: createForm.sync_enabled,
          auto_sync: createForm.auto_sync,
          sync_frequency: createForm.sync_frequency
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setCollaborations([...collaborations, newCollaboration]);
      setShowCreateDialog(false);
      resetCreateForm();
    } catch (error) {
      console.error('Error creating collaboration:', error);
    }
  };

  const handleAcceptInvitation = async (invitationId: string) => {
    try {
      // Accept invitation API call
      console.log('Accepting invitation:', invitationId);
      
      // Remove from pending invitations
      setPendingInvitations(prev => prev.filter(inv => inv.id !== invitationId));
    } catch (error) {
      console.error('Error accepting invitation:', error);
    }
  };

  const handleRejectInvitation = async (invitationId: string) => {
    try {
      // Reject invitation API call
      console.log('Rejecting invitation:', invitationId);
      
      // Remove from pending invitations
      setPendingInvitations(prev => prev.filter(inv => inv.id !== invitationId));
    } catch (error) {
      console.error('Error rejecting invitation:', error);
    }
  };

  const resetCreateForm = () => {
    setCreateForm({
      target_workspace_id: '',
      collaboration_type: 'resource_share',
      resource_id: '',
      message: '',
      permissions: {
        read: true,
        write: false,
        share: false,
        admin: false
      },
      sync_enabled: false,
      auto_sync: false,
      sync_frequency: 'daily'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Collaboration Hub</h2>
          <p className="text-gray-600 mt-1">Manage cross-workspace collaborations and connections</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          New Collaboration
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active Collaborations</TabsTrigger>
          <TabsTrigger value="pending">Pending Invitations</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Pending Invitations ({pendingInvitations.length})
              </CardTitle>
              <CardDescription className="text-yellow-700">
                Review and respond to collaboration requests from other workspaces
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingInvitations.map((invitation) => (
                  <div key={invitation.id} className="flex items-center justify-between p-4 border border-yellow-200 rounded-lg bg-white">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getCollaborationTypeColor(invitation.collaboration_type)}>
                          {invitation.collaboration_type.replace('_', ' ')}
                        </Badge>
                        <span className="font-medium">{invitation.from_workspace}</span>
                        <span className="text-sm text-gray-500">by {invitation.from_user}</span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{invitation.message}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Sent {new Date(invitation.created_at).toLocaleDateString()}</span>
                        <span>Expires {new Date(invitation.expires_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleAcceptInvitation(invitation.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Accept
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleRejectInvitation(invitation.id)}
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <TabsContent value="active" className="space-y-6">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search collaborations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2 items-center">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Collaborations List */}
          <div className="space-y-4">
            {filteredCollaborations.map((collaboration) => (
              <Card key={collaboration.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {getCollaborationTypeIcon(collaboration.collaboration_type)}
                        <h3 className="text-lg font-semibold">
                          {collaboration.source_workspace_name} ↔ {collaboration.target_workspace_name}
                        </h3>
                        <Badge className={getCollaborationTypeColor(collaboration.collaboration_type)}>
                          {collaboration.collaboration_type.replace('_', ' ')}
                        </Badge>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(collaboration.status)}
                          <Badge className={getStatusColor(collaboration.status)}>
                            {collaboration.status}
                          </Badge>
                        </div>
                      </div>

                      {collaboration.resource_name && (
                        <p className="text-sm text-gray-600 mb-3">
                          Resource: <span className="font-medium">{collaboration.resource_name}</span>
                        </p>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <span className="text-xs text-gray-500">Initiated by</span>
                          <p className="text-sm font-medium">{collaboration.initiated_by}</p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">Created</span>
                          <p className="text-sm font-medium">{new Date(collaboration.created_at).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">Last Sync</span>
                          <p className="text-sm font-medium">
                            {collaboration.last_sync_at 
                              ? new Date(collaboration.last_sync_at).toLocaleDateString()
                              : 'Never'
                            }
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">Permissions</span>
                          <div className="flex gap-1">
                            {collaboration.permissions.read && (
                              <Badge variant="outline" className="text-xs">Read</Badge>
                            )}
                            {collaboration.permissions.write && (
                              <Badge variant="outline" className="text-xs">Write</Badge>
                            )}
                            {collaboration.permissions.share && (
                              <Badge variant="outline" className="text-xs">Share</Badge>
                            )}
                            {collaboration.permissions.admin && (
                              <Badge variant="outline" className="text-xs">Admin</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {collaboration.settings.sync_enabled && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                          <RefreshCw className="h-4 w-4" />
                          <span>
                            Auto-sync {collaboration.settings.sync_frequency}
                          </span>
                        </div>
                      )}
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Permissions
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Sync Now
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Settings className="h-4 w-4 mr-2" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <XCircle className="h-4 w-4 mr-2" />
                          Terminate
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredCollaborations.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Network className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No collaborations found</h3>
                  <p className="text-gray-500 text-center mb-4">
                    {searchTerm || filterStatus !== 'all'
                      ? 'Try adjusting your search criteria or filters.'
                      : 'Start collaborating with other workspaces to see them here.'}
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Collaboration
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="pending" className="space-y-6">
          {pendingInvitations.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending invitations</h3>
                <p className="text-gray-500 text-center">
                  All collaboration requests have been processed.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingInvitations.map((invitation) => (
                <Card key={invitation.id} className="border-yellow-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getCollaborationTypeColor(invitation.collaboration_type)}>
                            {invitation.collaboration_type.replace('_', ' ')}
                          </Badge>
                          <span className="font-medium">from {invitation.from_workspace}</span>
                          <span className="text-sm text-gray-500">by {invitation.from_user}</span>
                        </div>
                        <p className="text-gray-700 mb-3">{invitation.message}</p>
                        <div className="text-xs text-gray-500">
                          Sent {new Date(invitation.created_at).toLocaleDateString()} • 
                          Expires {new Date(invitation.expires_at).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleAcceptInvitation(invitation.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Accept
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleRejectInvitation(invitation.id)}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Collaboration History</CardTitle>
              <CardDescription>
                Past collaborations and their outcomes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No history available</h3>
                <p className="text-gray-500">
                  Collaboration history will appear here as activities are completed.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Collaboration Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Collaboration</DialogTitle>
            <DialogDescription>
              Establish a collaboration with another workspace
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic Settings</TabsTrigger>
              <TabsTrigger value="advanced">Advanced Options</TabsTrigger>
            </TabsList>

            <div className="mt-6 space-y-4">
              <TabsContent value="basic" className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Target Workspace</label>
                  <Select 
                    value={createForm.target_workspace_id} 
                    onValueChange={(value) => setCreateForm(prev => ({ ...prev, target_workspace_id: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select a workspace to collaborate with" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="workspace-2">AI Research Lab</SelectItem>
                      <SelectItem value="workspace-3">Marketing Team</SelectItem>
                      <SelectItem value="workspace-4">Product Development</SelectItem>
                      <SelectItem value="workspace-5">Engineering Team</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Collaboration Type</label>
                  <Select 
                    value={createForm.collaboration_type} 
                    onValueChange={(value: any) => setCreateForm(prev => ({ ...prev, collaboration_type: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="resource_share">
                        <div className="flex items-center gap-2">
                          <Share2 className="h-4 w-4" />
                          <div>
                            <div className="font-medium">Resource Sharing</div>
                            <div className="text-xs text-gray-500">Share specific resources</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="member_access">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <div>
                            <div className="font-medium">Member Access</div>
                            <div className="text-xs text-gray-500">Grant member access to workspace</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="project_fork">
                        <div className="flex items-center gap-2">
                          <GitBranch className="h-4 w-4" />
                          <div>
                            <div className="font-medium">Project Fork</div>
                            <div className="text-xs text-gray-500">Fork a project to another workspace</div>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Message</label>
                  <Textarea
                    placeholder="Explain the purpose of this collaboration"
                    value={createForm.message}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, message: e.target.value }))}
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Permissions</label>
                  <div className="mt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium">Read Access</span>
                        <p className="text-xs text-gray-500">Allow viewing of shared resources</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={createForm.permissions.read}
                        onChange={(e) => setCreateForm(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, read: e.target.checked }
                        }))}
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium">Write Access</span>
                        <p className="text-xs text-gray-500">Allow editing of shared resources</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={createForm.permissions.write}
                        onChange={(e) => setCreateForm(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, write: e.target.checked }
                        }))}
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium">Share Access</span>
                        <p className="text-xs text-gray-500">Allow re-sharing with others</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={createForm.permissions.share}
                        onChange={(e) => setCreateForm(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, share: e.target.checked }
                        }))}
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium">Admin Access</span>
                        <p className="text-xs text-gray-500">Full administrative privileges</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={createForm.permissions.admin}
                        onChange={(e) => setCreateForm(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, admin: e.target.checked }
                        }))}
                        className="rounded"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Sync Settings</label>
                  <div className="mt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium">Enable Synchronization</span>
                        <p className="text-xs text-gray-500">Keep resources synchronized</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={createForm.sync_enabled}
                        onChange={(e) => setCreateForm(prev => ({ ...prev, sync_enabled: e.target.checked }))}
                        className="rounded"
                      />
                    </div>

                    {createForm.sync_enabled && (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm font-medium">Automatic Sync</span>
                            <p className="text-xs text-gray-500">Sync changes automatically</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={createForm.auto_sync}
                            onChange={(e) => setCreateForm(prev => ({ ...prev, auto_sync: e.target.checked }))}
                            className="rounded"
                          />
                        </div>

                        <div>
                          <label className="text-sm font-medium">Sync Frequency</label>
                          <Select 
                            value={createForm.sync_frequency} 
                            onValueChange={(value) => setCreateForm(prev => ({ ...prev, sync_frequency: value }))}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="real-time">Real-time</SelectItem>
                              <SelectItem value="hourly">Hourly</SelectItem>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="manual">Manual</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCollaboration} className="bg-blue-600 hover:bg-blue-700">
              <Network className="h-4 w-4 mr-2" />
              Create Collaboration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
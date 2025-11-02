import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Building2,
  Users,
  FolderOpen,
  Settings,
  MoreVertical,
  Search,
  Filter,
  Plus,
  Globe,
  Lock,
  Eye,
  Edit,
  Trash2,
  Archive,
  Copy,
  ExternalLink
} from 'lucide-react';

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

interface WorkspaceListProps {
  workspaces: Workspace[];
  onWorkspaceSelect: (workspace: Workspace) => void;
  onWorkspacesChange: () => void;
}

export const WorkspaceList: React.FC<WorkspaceListProps> = ({
  workspaces,
  onWorkspaceSelect,
  onWorkspacesChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterVisibility, setFilterVisibility] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('updated_at');
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);

  const filteredWorkspaces = workspaces
    .filter(workspace => {
      const matchesSearch = workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           workspace.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || workspace.status === filterStatus;
      const matchesVisibility = filterVisibility === 'all' || workspace.visibility === filterVisibility;
      const matchesType = filterType === 'all' || workspace.workspace_type === filterType;
      
      return matchesSearch && matchesStatus && matchesVisibility && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created_at':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'updated_at':
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'editor': return 'bg-green-100 text-green-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleWorkspaceAction = (action: string, workspace: Workspace) => {
    switch (action) {
      case 'view':
        onWorkspaceSelect(workspace);
        break;
      case 'edit':
        // Open edit modal
        break;
      case 'duplicate':
        // Duplicate workspace
        break;
      case 'archive':
        setSelectedWorkspace(workspace);
        setShowArchiveDialog(true);
        break;
      case 'delete':
        setSelectedWorkspace(workspace);
        setShowDeleteDialog(true);
        break;
    }
  };

  const confirmArchive = async () => {
    if (!selectedWorkspace) return;
    
    try {
      // Archive workspace API call
      console.log('Archiving workspace:', selectedWorkspace.id);
      onWorkspacesChange();
      setShowArchiveDialog(false);
      setSelectedWorkspace(null);
    } catch (error) {
      console.error('Error archiving workspace:', error);
    }
  };

  const confirmDelete = async () => {
    if (!selectedWorkspace) return;
    
    try {
      // Delete workspace API call
      console.log('Deleting workspace:', selectedWorkspace.id);
      onWorkspacesChange();
      setShowDeleteDialog(false);
      setSelectedWorkspace(null);
    } catch (error) {
      console.error('Error deleting workspace:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search workspaces..."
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
              <SelectItem value="archived">Archived</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterVisibility} onValueChange={setFilterVisibility}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Visibility</SelectItem>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="team">Team</SelectItem>
              <SelectItem value="organization">Organization</SelectItem>
              <SelectItem value="public">Public</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
              <SelectItem value="sandbox">Sandbox</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updated_at">Recently Updated</SelectItem>
              <SelectItem value="created_at">Recently Created</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkspaces.map((workspace) => (
          <Card key={workspace.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {workspace.name}
                  </CardTitle>
                  <CardDescription className="mt-1 line-clamp-2">
                    {workspace.description || 'No description provided'}
                  </CardDescription>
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
                    <DropdownMenuItem onClick={() => handleWorkspaceAction('view', workspace)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleWorkspaceAction('edit', workspace)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Workspace
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleWorkspaceAction('duplicate', workspace)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleWorkspaceAction('archive', workspace)}>
                      <Archive className="h-4 w-4 mr-2" />
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleWorkspaceAction('delete', workspace)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Status and Type */}
              <div className="flex gap-2 flex-wrap">
                <Badge className={getStatusColor(workspace.status)}>
                  {workspace.status}
                </Badge>
                <Badge className={getWorkspaceTypeColor(workspace.workspace_type)}>
                  {workspace.workspace_type}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  {getVisibilityIcon(workspace.visibility)}
                  {workspace.visibility}
                </Badge>
              </div>

              {/* Members */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Members:</span>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span>{workspace.members?.length || 0} / {workspace.max_members}</span>
                </div>
              </div>

              {/* Projects */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Projects:</span>
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-gray-400" />
                  <span>8 / {workspace.max_projects}</span>
                </div>
              </div>

              {/* Storage */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Storage:</span>
                <div className="flex items-center gap-2">
                  <span>15.7GB / {workspace.max_storage_gb}GB</span>
                </div>
              </div>

              {/* User Role */}
              {workspace.members && workspace.members.length > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Your Role:</span>
                  <Badge className={getRoleColor(workspace.members[0].role)} variant="secondary">
                    {workspace.members[0].role}
                  </Badge>
                </div>
              )}

              {/* Tags */}
              {workspace.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {workspace.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {workspace.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{workspace.tags.length - 3} more
                    </Badge>
                  )}
                </div>
              )}

              {/* Last Updated */}
              <div className="text-xs text-gray-500">
                Updated {new Date(workspace.updated_at).toLocaleDateString()}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => handleWorkspaceAction('view', workspace)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Open
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleWorkspaceAction('edit', workspace)}
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWorkspaces.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No workspaces found</h3>
            <p className="text-gray-500 text-center mb-4">
              {searchTerm || filterStatus !== 'all' || filterVisibility !== 'all' || filterType !== 'all'
                ? 'Try adjusting your search criteria or filters.'
                : 'Create your first workspace to get started.'}
            </p>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Create Workspace
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Archive Confirmation Dialog */}
      <Dialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archive Workspace</DialogTitle>
            <DialogDescription>
              Are you sure you want to archive "{selectedWorkspace?.name}"? 
              The workspace will be hidden but can be restored later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowArchiveDialog(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={confirmArchive}>
              Archive Workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Workspace</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete "{selectedWorkspace?.name}"? 
              This action cannot be undone and all data will be lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
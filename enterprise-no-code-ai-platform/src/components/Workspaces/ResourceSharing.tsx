import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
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
  DialogTrigger,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  Share2,
  Users,
  Link,
  Lock,
  Unlock,
  Clock,
  Eye,
  Edit,
  Download,
  Copy,
  Trash2,
  MoreVertical,
  UserPlus,
  Building2,
  Globe,
  Mail,
  Search,
  Filter,
  Send,
  Calendar,
  Shield,
  Key,
  Settings
} from 'lucide-react';

interface Resource {
  id: string;
  name: string;
  resource_type: 'project' | 'dataset' | 'model' | 'notebook' | 'file' | 'url';
  file_size?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  shares?: ResourceShare[];
}

interface ResourceShare {
  id: string;
  permission_level: 'view' | 'comment' | 'edit' | 'admin';
  can_share: boolean;
  can_download: boolean;
  expires_at?: string;
  password_protected: boolean;
  access_count: number;
  max_access_count?: number;
  created_at: string;
  shared_with: {
    type: 'user' | 'team' | 'workspace' | 'public';
    id?: string;
    name?: string;
    email?: string;
  };
}

interface ResourceSharingProps {
  workspaceId: string;
}

export const ResourceSharing: React.FC<ResourceSharingProps> = ({ workspaceId }) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showCreateLinkDialog, setShowCreateLinkDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Share form state
  const [shareForm, setShareForm] = useState({
    shared_with_type: 'user' as 'user' | 'team' | 'workspace' | 'public',
    shared_with_id: '',
    permission_level: 'view' as 'view' | 'comment' | 'edit' | 'admin',
    can_share: false,
    can_download: true,
    expires_at: '',
    password_protected: false,
    share_password: '',
    allowed_ips: [] as string[],
    max_access_count: '',
    message: ''
  });

  useEffect(() => {
    loadResources();
  }, [workspaceId]);

  const loadResources = async () => {
    try {
      // Mock data - replace with actual API call
      const mockResources: Resource[] = [
        {
          id: '1',
          name: 'Customer Analytics Dashboard',
          resource_type: 'project',
          file_size: 15428672,
          created_by: 'John Doe',
          created_at: '2024-10-15T10:00:00Z',
          updated_at: '2024-11-01T15:30:00Z',
          shares: [
            {
              id: '1',
              permission_level: 'edit',
              can_share: true,
              can_download: true,
              created_at: '2024-10-20T14:00:00Z',
              shared_with: {
                type: 'user',
                id: 'user2',
                name: 'Jane Smith',
                email: 'jane@example.com'
              },
              access_count: 15,
              password_protected: false
            },
            {
              id: '2',
              permission_level: 'view',
              can_share: false,
              can_download: true,
              expires_at: '2024-12-31T23:59:59Z',
              created_at: '2024-10-25T09:00:00Z',
              shared_with: {
                type: 'team',
                id: 'team1',
                name: 'Marketing Team'
              },
              access_count: 8,
              password_protected: true
            }
          ]
        },
        {
          id: '2',
          name: 'Sales Data Q3 2024',
          resource_type: 'dataset',
          file_size: 25784320,
          created_by: 'Alex Johnson',
          created_at: '2024-10-20T08:00:00Z',
          updated_at: '2024-10-30T16:45:00Z',
          shares: [
            {
              id: '3',
              permission_level: 'comment',
              can_share: false,
              can_download: true,
              created_at: '2024-10-22T11:00:00Z',
              shared_with: {
                type: 'workspace',
                id: 'workspace2',
                name: 'Data Science Lab'
              },
              access_count: 3,
              password_protected: false
            }
          ]
        },
        {
          id: '3',
          name: 'ML Model for Fraud Detection',
          resource_type: 'model',
          created_by: 'Sarah Wilson',
          created_at: '2024-09-15T12:00:00Z',
          updated_at: '2024-10-28T14:20:00Z',
          shares: []
        },
        {
          id: '4',
          name: 'Research Notes on AI Ethics',
          resource_type: 'notebook',
          created_by: 'Mike Chen',
          created_at: '2024-10-01T09:30:00Z',
          updated_at: '2024-10-25T17:15:00Z',
          shares: [
            {
              id: '4',
              permission_level: 'view',
              can_share: false,
              can_download: false,
              created_at: '2024-10-15T13:00:00Z',
              shared_with: {
                type: 'user',
                id: 'user3',
                name: 'Emma Davis',
                email: 'emma@example.com'
              },
              access_count: 5,
              password_protected: false
            }
          ]
        }
      ];

      setResources(mockResources);
    } catch (error) {
      console.error('Error loading resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || resource.resource_type === filterType;
    return matchesSearch && matchesType;
  });

  const getResourceTypeIcon = (type: string) => {
    switch (type) {
      case 'project': return <Building2 className="h-4 w-4" />;
      case 'dataset': return <Database className="h-4 w-4" />;
      case 'model': return <Zap className="h-4 w-4" />;
      case 'notebook': return <FileText className="h-4 w-4" />;
      case 'file': return <File className="h-4 w-4" />;
      case 'url': return <Link className="h-4 w-4" />;
      default: return <File className="h-4 w-4" />;
    }
  };

  const getPermissionColor = (level: string) => {
    switch (level) {
      case 'view': return 'bg-gray-100 text-gray-800';
      case 'comment': return 'bg-blue-100 text-blue-800';
      case 'edit': return 'bg-green-100 text-green-800';
      case 'admin': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleShareResource = async () => {
    if (!selectedResource) return;

    try {
      // Create share API call
      const share = {
        resource_id: selectedResource.id,
        ...shareForm
      };

      console.log('Creating share:', share);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update local state
      const newShare: ResourceShare = {
        id: Math.random().toString(36).substr(2, 9),
        permission_level: shareForm.permission_level,
        can_share: shareForm.can_share,
        can_download: shareForm.can_download,
        expires_at: shareForm.expires_at || undefined,
        password_protected: shareForm.password_protected,
        access_count: 0,
        max_access_count: shareForm.max_access_count ? parseInt(shareForm.max_access_count) : undefined,
        created_at: new Date().toISOString(),
        shared_with: {
          type: shareForm.shared_with_type,
          id: shareForm.shared_with_id || undefined,
          name: 'Mock User', // This would come from API
          email: 'user@example.com'
        }
      };

      if (selectedResource.shares) {
        selectedResource.shares.push(newShare);
      } else {
        selectedResource.shares = [newShare];
      }

      setShowShareDialog(false);
      setSelectedResource(null);
      resetShareForm();
    } catch (error) {
      console.error('Error sharing resource:', error);
    }
  };

  const handleRevokeShare = async (shareId: string) => {
    try {
      // Revoke share API call
      console.log('Revoking share:', shareId);
      
      // Update local state
      if (selectedResource?.shares) {
        const shareIndex = selectedResource.shares.findIndex(s => s.id === shareId);
        if (shareIndex !== -1) {
          selectedResource.shares.splice(shareIndex, 1);
        }
      }
    } catch (error) {
      console.error('Error revoking share:', error);
    }
  };

  const resetShareForm = () => {
    setShareForm({
      shared_with_type: 'user',
      shared_with_id: '',
      permission_level: 'view',
      can_share: false,
      can_download: true,
      expires_at: '',
      password_protected: false,
      share_password: '',
      allowed_ips: [],
      max_access_count: '',
      message: ''
    });
  };

  const copyShareLink = (shareId: string) => {
    const link = `${window.location.origin}/share/${shareId}`;
    navigator.clipboard.writeText(link);
    // Show toast notification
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
          <h2 className="text-2xl font-bold text-gray-900">Resource Sharing</h2>
          <p className="text-gray-600 mt-1">Manage access and permissions for workspace resources</p>
        </div>
        <Button onClick={() => setShowCreateLinkDialog(true)} className="bg-blue-600 hover:bg-blue-700">
          <Link className="h-4 w-4 mr-2" />
          Create Share Link
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Resource Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="project">Projects</SelectItem>
              <SelectItem value="dataset">Datasets</SelectItem>
              <SelectItem value="model">Models</SelectItem>
              <SelectItem value="notebook">Notebooks</SelectItem>
              <SelectItem value="file">Files</SelectItem>
              <SelectItem value="url">URLs</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Resources Table */}
      <Card>
        <CardHeader>
          <CardTitle>Shared Resources</CardTitle>
          <CardDescription>
            Resources that have been shared with others
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Resource</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Shares</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResources.map((resource) => (
                <TableRow key={resource.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getResourceTypeIcon(resource.resource_type)}
                      <span className="font-medium">{resource.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {resource.resource_type}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatFileSize(resource.file_size)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span>{resource.shares?.length || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell>{resource.created_by}</TableCell>
                  <TableCell>
                    {new Date(resource.updated_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => {
                          setSelectedResource(resource);
                          setShowShareDialog(true);
                        }}>
                          <UserPlus className="h-4 w-4 mr-2" />
                          Share Resource
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setSelectedResource(resource);
                          setShowCreateLinkDialog(true);
                        }}>
                          <Link className="h-4 w-4 mr-2" />
                          Create Link
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Settings className="h-4 w-4 mr-2" />
                          Manage Shares
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredResources.length === 0 && (
            <div className="text-center py-12">
              <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
              <p className="text-gray-500">
                {searchTerm || filterType !== 'all'
                  ? 'Try adjusting your search criteria.'
                  : 'Start sharing your workspace resources to see them here.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resource Share Details */}
      {selectedResource && selectedResource.shares && selectedResource.shares.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Share Details: {selectedResource.name}</CardTitle>
            <CardDescription>
              Manage existing shares and permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedResource.shares.map((share) => (
                <div key={share.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center gap-1">
                        {share.shared_with.type === 'user' && <Users className="h-4 w-4" />}
                        {share.shared_with.type === 'team' && <Building2 className="h-4 w-4" />}
                        {share.shared_with.type === 'workspace' && <Globe className="h-4 w-4" />}
                        {share.shared_with.type === 'public' && <Unlock className="h-4 w-4" />}
                      </div>
                      <span className="font-medium">
                        {share.shared_with.name || share.shared_with.email || 'Public Link'}
                      </span>
                      <Badge className={getPermissionColor(share.permission_level)}>
                        {share.permission_level}
                      </Badge>
                      {share.password_protected && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Password Protected
                        </Badge>
                      )}
                      {share.expires_at && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Expires {new Date(share.expires_at).toLocaleDateString()}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Shared {new Date(share.created_at).toLocaleDateString()}</span>
                      <span>{share.access_count} accesses</span>
                      {share.max_access_count && (
                        <span>Max: {share.max_access_count} accesses</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyShareLink(share.id)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Permissions
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => copyShareLink(share.id)}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Link
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleRevokeShare(share.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Revoke Access
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Share Resource Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Share Resource</DialogTitle>
            <DialogDescription>
              Share "{selectedResource?.name}" with others and set permissions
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
                  <Label>Share With</Label>
                  <Select 
                    value={shareForm.shared_with_type} 
                    onValueChange={(value: any) => setShareForm(prev => ({ ...prev, shared_with_type: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>Specific User</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="team">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          <span>Team</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="workspace">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span>Another Workspace</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="public">
                        <div className="flex items-center gap-2">
                          <Unlock className="h-4 w-4" />
                          <span>Anyone with Link</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(shareForm.shared_with_type === 'user' || shareForm.shared_with_type === 'team' || shareForm.shared_with_type === 'workspace') && (
                  <div>
                    <Label>
                      {shareForm.shared_with_type === 'user' && 'User Email'}
                      {shareForm.shared_with_type === 'team' && 'Team Name'}
                      {shareForm.shared_with_type === 'workspace' && 'Workspace Name'}
                    </Label>
                    <Input
                      placeholder={
                        shareForm.shared_with_type === 'user' 
                          ? 'Enter email address'
                          : `Enter ${shareForm.shared_with_type} name`
                      }
                      value={shareForm.shared_with_id}
                      onChange={(e) => setShareForm(prev => ({ ...prev, shared_with_id: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                )}

                <div>
                  <Label>Permission Level</Label>
                  <Select 
                    value={shareForm.permission_level} 
                    onValueChange={(value: any) => setShareForm(prev => ({ ...prev, permission_level: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">View Only</SelectItem>
                      <SelectItem value="comment">View & Comment</SelectItem>
                      <SelectItem value="edit">View & Edit</SelectItem>
                      <SelectItem value="admin">Full Access</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Message (Optional)</Label>
                  <Textarea
                    placeholder="Add a message to the recipient..."
                    value={shareForm.message}
                    onChange={(e) => setShareForm(prev => ({ ...prev, message: e.target.value }))}
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Expiration Date</Label>
                    <Input
                      type="datetime-local"
                      value={shareForm.expires_at}
                      onChange={(e) => setShareForm(prev => ({ ...prev, expires_at: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Max Access Count</Label>
                    <Input
                      type="number"
                      placeholder="Leave empty for unlimited"
                      value={shareForm.max_access_count}
                      onChange={(e) => setShareForm(prev => ({ ...prev, max_access_count: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Password Protection</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <Switch
                      checked={shareForm.password_protected}
                      onCheckedChange={(checked) => setShareForm(prev => ({ ...prev, password_protected: checked }))}
                    />
                    <span className="text-sm text-gray-600">Require password to access</span>
                  </div>
                  
                  {shareForm.password_protected && (
                    <Input
                      placeholder="Enter password"
                      value={shareForm.share_password}
                      onChange={(e) => setShareForm(prev => ({ ...prev, share_password: e.target.value }))}
                      className="mt-2"
                      type="password"
                    />
                  )}
                </div>

                <div className="space-y-3">
                  <Label>Access Controls</Label>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">Allow Resharing</span>
                      <p className="text-xs text-gray-500">Allow recipients to share with others</p>
                    </div>
                    <Switch
                      checked={shareForm.can_share}
                      onCheckedChange={(checked) => setShareForm(prev => ({ ...prev, can_share: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">Allow Downloads</span>
                      <p className="text-xs text-gray-500">Allow recipients to download files</p>
                    </div>
                    <Switch
                      checked={shareForm.can_download}
                      onCheckedChange={(checked) => setShareForm(prev => ({ ...prev, can_download: checked }))}
                    />
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowShareDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleShareResource} className="bg-blue-600 hover:bg-blue-700">
              <Send className="h-4 w-4 mr-2" />
              Share Resource
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Share Link Dialog */}
      <Dialog open={showCreateLinkDialog} onOpenChange={setShowCreateLinkDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Share Link</DialogTitle>
            <DialogDescription>
              Generate a public link for sharing this resource
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Resource</Label>
              <Select defaultValue={selectedResource?.id}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {resources.map((resource) => (
                    <SelectItem key={resource.id} value={resource.id}>
                      {resource.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Permission Level</Label>
              <Select defaultValue="view">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">View Only</SelectItem>
                  <SelectItem value="comment">View & Comment</SelectItem>
                  <SelectItem value="edit">View & Edit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Expiration</Label>
              <Select defaultValue="never">
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">Never</SelectItem>
                  <SelectItem value="1day">1 Day</SelectItem>
                  <SelectItem value="1week">1 Week</SelectItem>
                  <SelectItem value="1month">1 Month</SelectItem>
                  <SelectItem value="custom">Custom Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Switch />
              <span className="text-sm text-gray-600">Password protect this link</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateLinkDialog(false)}>
              Cancel
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Link className="h-4 w-4 mr-2" />
              Create Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Missing component definitions
const Database = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <ellipse cx="12" cy="5" rx="9" ry="3" strokeWidth={2} />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" strokeWidth={2} />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" strokeWidth={2} />
  </svg>
);

const FileText = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const File = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const Zap = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);
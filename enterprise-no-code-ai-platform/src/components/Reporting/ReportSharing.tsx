/**
 * Report Sharing Component
 * Manages report sharing permissions and collaborative access
 */

import React, { useState, useEffect } from 'react';
import {
  Share2,
  Users,
  UserPlus,
  Link,
  Copy,
  Mail,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Edit,
  Download,
  Trash2,
  Settings,
  Clock,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Switch } from '../../../ui/switch';
import { Separator } from '../../../ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '../../../ui/avatar';
import { Textarea } from '../../../ui/textarea';

interface SharePermission {
  id: string;
  type: 'user' | 'team' | 'public';
  targetId: string;
  targetName: string;
  targetEmail?: string;
  targetAvatar?: string;
  role: 'viewer' | 'editor' | 'admin';
  grantedBy: string;
  grantedAt: string;
  expiresAt?: string;
  isActive: boolean;
  lastAccessed?: string;
}

interface ShareSettings {
  isPublic: boolean;
  publicAccess: 'none' | 'view' | 'view_download';
  allowAnonymousAccess: boolean;
  requireApproval: boolean;
  expirationDays?: number;
  watermarkEnabled: boolean;
  downloadLimit?: number;
  accessCountLimit?: number;
  allowedDomains?: string[];
  ipRestrictions?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface ShareLink {
  id: string;
  name: string;
  url: string;
  token: string;
  permissions: {
    view: boolean;
    download: boolean;
    edit: boolean;
  };
  expiresAt?: string;
  accessCount: number;
  accessCountLimit?: number;
  isActive: boolean;
  createdAt: string;
  password?: string;
}

interface ReportSharingProps {
  reportId: string;
  reportName: string;
  reportOwner: string;
  onUpdatePermissions?: (permissions: SharePermission[]) => void;
}

export const ReportSharing: React.FC<ReportSharingProps> = ({
  reportId,
  reportName,
  reportOwner,
  onUpdatePermissions
}) => {
  const [permissions, setPermissions] = useState<SharePermission[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [shareSettings, setShareSettings] = useState<ShareSettings | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    loadSharingData();
    loadUsersAndTeams();
  }, [reportId]);

  const loadSharingData = async () => {
    try {
      setIsLoading(true);
      
      const [permissionsResponse, linksResponse, settingsResponse] = await Promise.all([
        fetch(`/api/reports/${reportId}/permissions`),
        fetch(`/api/reports/${reportId}/share-links`),
        fetch(`/api/reports/${reportId}/share-settings`)
      ]);

      if (permissionsResponse.ok) {
        const permissionsData = await permissionsResponse.json();
        setPermissions(permissionsData.permissions || []);
      }

      if (linksResponse.ok) {
        const linksData = await linksResponse.json();
        setShareLinks(linksData.links || []);
      }

      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json();
        setShareSettings(settingsData.settings);
      }
    } catch (error) {
      console.error('Failed to load sharing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsersAndTeams = async () => {
    try {
      const [usersResponse, teamsResponse] = await Promise.all([
        fetch('/api/users?limit=100'),
        fetch('/api/teams?limit=50')
      ]);

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData.users || []);
      }

      if (teamsResponse.ok) {
        const teamsData = await teamsResponse.json();
        setTeams(teamsData.teams || []);
      }
    } catch (error) {
      console.error('Failed to load users and teams:', error);
    }
  };

  const handleAddPermission = async (permission: {
    type: 'user' | 'team';
    targetId: string;
    role: 'viewer' | 'editor' | 'admin';
    expiresAt?: string;
  }) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...permission,
          reportId
        })
      });

      if (response.ok) {
        await loadSharingData();
        onUpdatePermissions?.(permissions);
      }
    } catch (error) {
      console.error('Failed to add permission:', error);
    }
  };

  const handleUpdatePermission = async (permissionId: string, updates: Partial<SharePermission>) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/permissions/${permissionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        setPermissions(prev => prev.map(p => 
          p.id === permissionId ? { ...p, ...updates } : p
        ));
        onUpdatePermissions?.(permissions);
      }
    } catch (error) {
      console.error('Failed to update permission:', error);
    }
  };

  const handleRemovePermission = async (permissionId: string) => {
    if (!confirm('Are you sure you want to remove this permission?')) return;

    try {
      const response = await fetch(`/api/reports/${reportId}/permissions/${permissionId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setPermissions(prev => prev.filter(p => p.id !== permissionId));
        onUpdatePermissions?.(permissions);
      }
    } catch (error) {
      console.error('Failed to remove permission:', error);
    }
  };

  const handleCreateShareLink = async (linkData: {
    name: string;
    permissions: { view: boolean; download: boolean; edit: boolean };
    expiresAt?: string;
    accessCountLimit?: number;
    password?: string;
  }) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/share-links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...linkData,
          reportId
        })
      });

      if (response.ok) {
        const newLink = await response.json();
        setShareLinks(prev => [newLink, ...prev]);
        setShowLinkDialog(false);
      }
    } catch (error) {
      console.error('Failed to create share link:', error);
    }
  };

  const handleTogglePublicAccess = async (enabled: boolean) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/share-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPublic: enabled,
          ...shareSettings
        })
      });

      if (response.ok) {
        setShareSettings(prev => prev ? { ...prev, isPublic: enabled } : null);
      }
    } catch (error) {
      console.error('Failed to toggle public access:', error);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could show a toast notification here
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const generateShareUrl = (token: string) => {
    return `${window.location.origin}/shared/report/${token}`;
  };

  const getPermissionIcon = (role: SharePermission['role']) => {
    switch (role) {
      case 'admin': return <Settings className="h-4 w-4" />;
      case 'editor': return <Edit className="h-4 w-4" />;
      case 'viewer': return <Eye className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  const getPermissionColor = (role: SharePermission['role']) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'editor': return 'bg-blue-100 text-blue-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const activePermissions = permissions.filter(p => p.isActive);
  const viewerPermissions = activePermissions.filter(p => p.role === 'viewer');
  const editorPermissions = activePermissions.filter(p => p.role === 'editor');
  const adminPermissions = activePermissions.filter(p => p.role === 'admin');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="report-sharing space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Share Report</h1>
          <p className="text-gray-600 mt-1">
            Manage access and permissions for "{reportName}"
          </p>
        </div>
        
        <div className="flex gap-3">
          <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                Create Link
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <ShareLinkForm
                onSave={handleCreateShareLink}
                onClose={() => setShowLinkDialog(false)}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Share
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <ShareDialog
                onAddPermission={handleAddPermission}
                users={users}
                teams={teams}
                onClose={() => setShowShareDialog(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Access</p>
              <p className="text-3xl font-bold text-gray-900">{activePermissions.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Viewers</p>
              <p className="text-3xl font-bold text-gray-900">{viewerPermissions.length}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Eye className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Editors</p>
              <p className="text-3xl font-bold text-gray-900">{editorPermissions.length}</p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Edit className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Share Links</p>
              <p className="text-3xl font-bold text-gray-900">{shareLinks.length}</p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Link className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">People</TabsTrigger>
          <TabsTrigger value="links">Share Links</TabsTrigger>
          <TabsTrigger value="public">Public Access</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-6">
          {/* Access Management */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">People with Access</h3>
              <Button variant="outline" onClick={() => setShowShareDialog(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add People
              </Button>
            </div>

            <div className="space-y-3">
              {activePermissions.map((permission) => (
                <div key={permission.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={permission.targetAvatar} />
                      <AvatarFallback>
                        {permission.targetName.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-gray-900">{permission.targetName}</p>
                      <p className="text-sm text-gray-600">
                        {permission.type === 'user' ? permission.targetEmail : permission.targetName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Badge className={getPermissionColor(permission.role)}>
                      {getPermissionIcon(permission.role)}
                      <span className="ml-1 capitalize">{permission.role}</span>
                    </Badge>

                    <div className="text-right text-sm text-gray-500">
                      <p>Granted {new Date(permission.grantedAt).toLocaleDateString()}</p>
                      {permission.lastAccessed && (
                        <p>Last accessed {new Date(permission.lastAccessed).toLocaleDateString()}</p>
                      )}
                    </div>

                    <div className="flex gap-1">
                      <Select
                        value={permission.role}
                        onValueChange={(value) => 
                          handleUpdatePermission(permission.id, { role: value as any })
                        }
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="viewer">Viewer</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemovePermission(permission.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {activePermissions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-8 w-8 mx-auto mb-2" />
                  <p>No one has access to this report yet</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowShareDialog(true)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Share with people
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="links" className="space-y-6">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Share Links</h3>
              <Button variant="outline" onClick={() => setShowLinkDialog(true)}>
                <Link className="h-4 w-4 mr-2" />
                Create Link
              </Button>
            </div>

            <div className="space-y-3">
              {shareLinks.map((link) => (
                <div key={link.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Link className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{link.name}</p>
                      <p className="text-sm text-gray-600">
                        {link.accessCount} uses
                        {link.accessCountLimit && ` / ${link.accessCountLimit}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right text-sm">
                      <div className="flex gap-1 mb-1">
                        {link.permissions.view && <Badge variant="secondary" className="text-xs">View</Badge>}
                        {link.permissions.download && <Badge variant="secondary" className="text-xs">Download</Badge>}
                        {link.permissions.edit && <Badge variant="secondary" className="text-xs">Edit</Badge>}
                      </div>
                      {link.expiresAt && (
                        <p className="text-gray-500">
                          Expires {new Date(link.expiresAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(generateShareUrl(link.token))}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              {shareLinks.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Link className="h-8 w-8 mx-auto mb-2" />
                  <p>No share links created yet</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowLinkDialog(true)}>
                    <Link className="h-4 w-4 mr-2" />
                    Create share link
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="public" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Public Access</h3>
                <p className="text-gray-600">Control who can access this report</p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={shareSettings?.isPublic || false}
                  onCheckedChange={handleTogglePublicAccess}
                />
                <Label>{shareSettings?.isPublic ? 'Public' : 'Private'}</Label>
                {shareSettings?.isPublic ? (
                  <Unlock className="h-5 w-5 text-green-600" />
                ) : (
                  <Lock className="h-5 w-5 text-gray-600" />
                )}
              </div>
            </div>

            {shareSettings?.isPublic && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="publicAccess">Public access level</Label>
                  <Select defaultValue={shareSettings.publicAccess}>
                    <SelectTrigger className="w-64">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No public access</SelectItem>
                      <SelectItem value="view">View only</SelectItem>
                      <SelectItem value="view_download">View and download</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Access Restrictions</Label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="allowAnonymous" className="text-sm">
                          Allow anonymous access
                        </Label>
                        <Switch id="allowAnonymous" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="requireApproval" className="text-sm">
                          Require approval for access
                        </Label>
                        <Switch id="requireApproval" />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="watermark" className="text-sm">
                          Add watermark to exports
                        </Label>
                        <Switch id="watermark" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Usage Limits</Label>
                    <div className="space-y-2">
                      <div>
                        <Label htmlFor="accessCount" className="text-sm">
                          Maximum access count
                        </Label>
                        <Input
                          id="accessCount"
                          type="number"
                          placeholder="No limit"
                          className="w-full"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="downloadLimit" className="text-sm">
                          Downloads per user
                        </Label>
                        <Input
                          id="downloadLimit"
                          type="number"
                          placeholder="No limit"
                          className="w-full"
                        />
                      </div>

                      <div>
                        <Label htmlFor="expiration" className="text-sm">
                          Expiration (days)
                        </Label>
                        <Input
                          id="expiration"
                          type="number"
                          placeholder="Never expires"
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="allowedDomains" className="text-sm font-medium">
                    Allowed email domains
                  </Label>
                  <Textarea
                    id="allowedDomains"
                    placeholder="Enter domains separated by commas (e.g., company.com, partner.com)"
                    className="mt-2"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave empty to allow all domains
                  </p>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Settings</h3>
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Default Permissions</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Set default permissions for new shared users
                </p>
                <Select defaultValue="viewer">
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div>
                <Label className="text-base font-medium">Notifications</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Choose when to be notified about report access
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notifyView" className="text-sm">
                      When someone views the report
                    </Label>
                    <Switch id="notifyView" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notifyDownload" className="text-sm">
                      When someone downloads the report
                    </Label>
                    <Switch id="notifyDownload" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notifyShare" className="text-sm">
                      When someone shares the report
                    </Label>
                    <Switch id="notifyShare" />
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-base font-medium">Audit Trail</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Track all access and changes to this report
                </p>
                <Button variant="outline">
                  <Clock className="h-4 w-4 mr-2" />
                  View Access History
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Share Dialog Component
interface ShareDialogProps {
  onAddPermission: (permission: any) => void;
  users: any[];
  teams: any[];
  onClose: () => void;
}

const ShareDialog: React.FC<ShareDialogProps> = ({ onAddPermission, users, teams, onClose }) => {
  const [formData, setFormData] = useState({
    type: 'user' as 'user' | 'team',
    targetId: '',
    role: 'viewer' as 'viewer' | 'editor' | 'admin',
    expiresAt: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.targetId) {
      onAddPermission(formData);
      onClose();
    }
  };

  const selectedUsers = users.filter(u => u.id === formData.targetId);
  const selectedTeams = teams.filter(t => t.id === formData.targetId);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DialogHeader>
        <DialogTitle>Share Report</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div>
          <Label htmlFor="type">Share with</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any, targetId: '' }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">Specific people</SelectItem>
              <SelectItem value="team">Teams</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="target">
            {formData.type === 'user' ? 'People' : 'Teams'}
          </Label>
          <Select
            value={formData.targetId}
            onValueChange={(value) => setFormData(prev => ({ ...prev, targetId: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Select ${formData.type}`} />
            </SelectTrigger>
            <SelectContent>
              {formData.type === 'user' ? (
                users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex items-center space-x-2">
                      <span>{user.firstName} {user.lastName}</span>
                      <span className="text-gray-500">({user.email})</span>
                    </div>
                  </SelectItem>
                ))
              ) : (
                teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name} ({team.memberCount} members)
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="role">Permission level</Label>
          <Select
            value={formData.role}
            onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as any }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="viewer">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Viewer - Can view and comment</span>
                </div>
              </SelectItem>
              <SelectItem value="editor">
                <div className="flex items-center space-x-2">
                  <Edit className="h-4 w-4" />
                  <span>Editor - Can view, comment, and edit</span>
                </div>
              </SelectItem>
              <SelectItem value="admin">
                <div className="flex items-center space-x-2">
                  <Settings className="h-4 w-4" />
                  <span>Admin - Full access including sharing</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="expiresAt">Expires (optional)</Label>
          <Input
            id="expiresAt"
            type="date"
            value={formData.expiresAt}
            onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!formData.targetId}>
          Share
        </Button>
      </div>
    </form>
  );
};

// Share Link Form Component
interface ShareLinkFormProps {
  onSave: (linkData: any) => void;
  onClose: () => void;
}

const ShareLinkForm: React.FC<ShareLinkFormProps> = ({ onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    permissions: {
      view: true,
      download: false,
      edit: false
    },
    expiresAt: '',
    accessCountLimit: '',
    password: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      accessCountLimit: formData.accessCountLimit ? parseInt(formData.accessCountLimit) : undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Create Share Link</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Link name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter a name for this link"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-medium">Permissions</Label>
          <div className="space-y-2 mt-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="view" className="text-sm">View report</Label>
              <Switch
                id="view"
                checked={formData.permissions.view}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  permissions: { ...prev.permissions, view: checked }
                }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="download" className="text-sm">Download report</Label>
              <Switch
                id="download"
                checked={formData.permissions.download}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  permissions: { ...prev.permissions, download: checked }
                }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="edit" className="text-sm">Edit report</Label>
              <Switch
                id="edit"
                checked={formData.permissions.edit}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  permissions: { ...prev.permissions, edit: checked }
                }))}
              />
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="expiresAt">Expires (optional)</Label>
          <Input
            id="expiresAt"
            type="date"
            value={formData.expiresAt}
            onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
          />
        </div>

        <div>
          <Label htmlFor="accessCountLimit">Access count limit (optional)</Label>
          <Input
            id="accessCountLimit"
            type="number"
            placeholder="No limit"
            value={formData.accessCountLimit}
            onChange={(e) => setFormData(prev => ({ ...prev, accessCountLimit: e.target.value }))}
          />
        </div>

        <div>
          <Label htmlFor="password">Password protection (optional)</Label>
          <Input
            id="password"
            type="password"
            placeholder="Set a password"
            value={formData.password}
            onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          Create Link
        </Button>
      </div>
    </form>
  );
};
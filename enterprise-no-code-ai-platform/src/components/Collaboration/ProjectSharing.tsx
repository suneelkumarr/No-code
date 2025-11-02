import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Share2, 
  Mail, 
  Link, 
  Copy, 
  Trash2, 
  Edit,
  Eye,
  Crown,
  UserPlus
} from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

interface ProjectPermission {
  id: string;
  userId: string;
  user: User;
  role: 'owner' | 'editor' | 'viewer';
  grantedBy: string;
  grantedAt: Date;
  invitedEmail?: string;
  isPending?: boolean;
}

interface ProjectSharingProps {
  projectId: string;
  currentUser: User;
  participants: User[];
  onShare: (userId: string, role: string) => void;
  onRevokeAccess?: (userId: string) => void;
  onUpdateRole?: (userId: string, role: string) => void;
  onClose: () => void;
}

export const ProjectSharing: React.FC<ProjectSharingProps> = ({
  projectId,
  currentUser,
  participants,
  onShare,
  onRevokeAccess,
  onUpdateRole,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'people' | 'links'>('people');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer'>('viewer');
  const [permissions, setPermissions] = useState<ProjectPermission[]>([]);
  const [isInviting, setIsInviting] = useState(false);

  // Mock permissions data - in real app, this would come from props or API
  React.useEffect(() => {
    const mockPermissions: ProjectPermission[] = [
      {
        id: '1',
        userId: currentUser.id,
        user: currentUser,
        role: 'owner',
        grantedBy: currentUser.id,
        grantedAt: new Date()
      },
      ...participants
        .filter(p => p.id !== currentUser.id)
        .slice(0, 3)
        .map((participant, index) => ({
          id: `${index + 2}`,
          userId: participant.id,
          user: participant,
          role: index === 0 ? 'editor' : 'viewer' as 'editor' | 'viewer',
          grantedBy: currentUser.id,
          grantedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
        }))
    ];
    setPermissions(mockPermissions);
  }, [participants, currentUser]);

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Find user by email or create invitation
      const invitedUser = participants.find(p => p.email === inviteEmail);
      
      if (invitedUser) {
        onShare(invitedUser.id, inviteRole);
        toast.success(`${invitedUser.name} has been added to the project`);
      } else {
        // In a real app, this would send an invitation email
        toast.success(`Invitation sent to ${inviteEmail}`);
      }
      
      setInviteEmail('');
      setInviteRole('viewer');
    } catch (error) {
      toast.error('Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyLink = () => {
    const shareLink = `${window.location.origin}/project/${projectId}?invite=${Math.random().toString(36).substring(2)}`;
    navigator.clipboard.writeText(shareLink);
    toast.success('Share link copied to clipboard');
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'editor': return <Edit className="h-4 w-4 text-blue-500" />;
      case 'viewer': return <Eye className="h-4 w-4 text-gray-500" />;
      default: return null;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-yellow-100 text-yellow-800';
      case 'editor': return 'bg-blue-100 text-blue-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canManageUser = (userId: string) => {
    const userPermission = permissions.find(p => p.userId === currentUser.id);
    return userPermission?.role === 'owner' && userId !== currentUser.id;
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    onUpdateRole?.(userId, newRole);
    
    setPermissions(prev => 
      prev.map(p => 
        p.userId === userId ? { ...p, role: newRole as 'owner' | 'editor' | 'viewer' } : p
      )
    );
    
    const user = participants.find(p => p.id === userId);
    toast.success(`Updated ${user?.name}'s role to ${newRole}`);
  };

  const handleRemoveUser = (userId: string) => {
    onRevokeAccess?.(userId);
    
    setPermissions(prev => prev.filter(p => p.userId !== userId));
    
    const user = participants.find(p => p.id === userId);
    toast.success(`Removed ${user?.name} from the project`);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Share2 className="h-5 w-5" />
            <span>Share Project</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex space-x-1 bg-muted rounded-lg p-1">
            <Button
              variant={activeTab === 'people' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('people')}
              className="flex-1"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              People
            </Button>
            <Button
              variant={activeTab === 'links' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('links')}
              className="flex-1"
            >
              <Link className="h-4 w-4 mr-2" />
              Links
            </Button>
          </div>

          {/* People Tab */}
          {activeTab === 'people' && (
            <div className="space-y-6">
              {/* Invite Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Invite people</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex space-x-2">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="email">Email address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter email address"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                    </div>
                    <div className="w-32 space-y-2">
                      <Label>Role</Label>
                      <Select value={inviteRole} onValueChange={(value: 'editor' | 'viewer') => setInviteRole(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="viewer">
                            <div className="flex items-center space-x-2">
                              <Eye className="h-4 w-4" />
                              <span>Viewer</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="editor">
                            <div className="flex items-center space-x-2">
                              <Edit className="h-4 w-4" />
                              <span>Editor</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      onClick={handleInvite} 
                      disabled={!inviteEmail.trim() || isInviting}
                      className="mt-6"
                    >
                      {isInviting ? 'Inviting...' : 'Invite'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Current Users */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">People with access</h3>
                <div className="space-y-2">
                  {permissions.map((permission) => (
                    <div key={permission.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback style={{ backgroundColor: permission.user.color }}>
                            {permission.user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{permission.user.name}</p>
                          <p className="text-xs text-muted-foreground">{permission.user.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          {getRoleIcon(permission.role)}
                          <Badge variant="secondary" className={getRoleColor(permission.role)}>
                            {permission.role}
                          </Badge>
                        </div>
                        
                        {canManageUser(permission.userId) && (
                          <div className="flex items-center space-x-1">
                            <Select 
                              value={permission.role} 
                              onValueChange={(value) => handleRoleChange(permission.userId, value)}
                            >
                              <SelectTrigger className="w-20 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="viewer">Viewer</SelectItem>
                                <SelectItem value="editor">Editor</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveUser(permission.userId)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Links Tab */}
          {activeTab === 'links' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Share link</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Project link</Label>
                    <div className="flex space-x-2">
                      <Input
                        value={`${window.location.origin}/project/${projectId}`}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button variant="outline" onClick={handleCopyLink}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Anyone with this link can view the project
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Link Settings */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Link settings</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Anyone with the link</p>
                      <p className="text-xs text-muted-foreground">Can view as viewer</p>
                    </div>
                    <Badge variant="secondary">Viewer</Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { 
  Users, 
  UserPlus, 
  Settings, 
  MoreVertical,
  Shield,
  Mail,
  Calendar,
  Activity,
  Crown,
  Eye,
  Edit
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamMember {
  id: string;
  userId: string;
  role: string;
  permissions: any;
  joinedAt: Date;
  invitedBy?: string;
  user: {
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
    isOnline: boolean;
    lastActive: Date;
  };
}

interface TeamMembersProps {
  team: Team;
}

const TeamMembers: React.FC<TeamMembersProps> = ({ team }) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    loadTeamMembers();
  }, [team.id]);

  const loadTeamMembers = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockMembers: TeamMember[] = [
        {
          id: '1',
          userId: '1',
          role: 'admin',
          permissions: { admin: true, manage_team: true, manage_members: true },
          joinedAt: new Date('2024-01-15'),
          invitedBy: 'system',
          user: {
            username: 'johndoe',
            email: 'john.doe@company.com',
            firstName: 'John',
            lastName: 'Doe',
            avatarUrl: '',
            isOnline: true,
            lastActive: new Date()
          }
        },
        {
          id: '2',
          userId: '2',
          role: 'member',
          permissions: { create_projects: true, manage_projects: false },
          joinedAt: new Date('2024-01-20'),
          invitedBy: '1',
          user: {
            username: 'alicej',
            email: 'alice.johnson@company.com',
            firstName: 'Alice',
            lastName: 'Johnson',
            avatarUrl: '',
            isOnline: false,
            lastActive: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
          }
        },
        {
          id: '3',
          userId: '3',
          role: 'manager',
          permissions: { manage_team: false, manage_members: true, create_projects: true },
          joinedAt: new Date('2024-01-25'),
          invitedBy: '1',
          user: {
            username: 'bobsmith',
            email: 'bob.smith@company.com',
            firstName: 'Bob',
            lastName: 'Smith',
            avatarUrl: '',
            isOnline: true,
            lastActive: new Date(Date.now() - 1000 * 60 * 5) // 5 minutes ago
          }
        }
      ];

      setTimeout(() => {
        setMembers(mockMembers);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load team members:', error);
      setLoading(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      setMembers(prev => prev.map(member => 
        member.id === memberId 
          ? { ...member, role: newRole }
          : member
      ));
    } catch (error) {
      console.error('Failed to update member role:', error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      setMembers(prev => prev.filter(member => member.id !== memberId));
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'manager':
        return <Shield className="h-4 w-4 text-blue-500" />;
      case 'member':
        return <Users className="h-4 w-4 text-green-500" />;
      case 'viewer':
        return <Eye className="h-4 w-4 text-gray-500" />;
      default:
        return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'destructive';
      case 'manager':
        return 'default';
      case 'member':
        return 'secondary';
      case 'viewer':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const formatLastActive = (lastActive: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Active now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const canManageMember = (memberRole: string) => {
    // Check if current user has permission to manage this member
    // This would come from the actual user permissions
    return true; // Simplified for demo
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-48 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Members</h2>
          <p className="text-gray-600">
            Manage team members, roles, and permissions for {team.name}
          </p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Members
        </Button>
      </div>

      {/* Team Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Total Members</p>
                <p className="text-2xl font-bold">{members.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Online Now</p>
                <p className="text-2xl font-bold">
                  {members.filter(m => m.user.isOnline).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Crown className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Admins</p>
                <p className="text-2xl font-bold">
                  {members.filter(m => m.role === 'admin').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">New This Month</p>
                <p className="text-2xl font-bold">
                  {members.filter(m => {
                    const joinedThisMonth = new Date();
                    joinedThisMonth.setMonth(joinedThisMonth.getMonth() - 1);
                    return m.joinedAt > joinedThisMonth;
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            All members of {team.name} and their roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={member.user.avatarUrl} />
                      <AvatarFallback>
                        {member.user.firstName[0]}{member.user.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    {member.user.isOnline && (
                      <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">
                        {member.user.firstName} {member.user.lastName}
                      </h3>
                      <span className="text-sm text-gray-500">
                        @{member.user.username}
                      </span>
                      {member.user.isOnline && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          Online
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{member.user.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        Joined {member.joinedAt.toLocaleDateString()}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">
                        {formatLastActive(member.user.lastActive)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon(member.role)}
                    <Badge variant={getRoleBadgeVariant(member.role)} className="capitalize">
                      {member.role}
                    </Badge>
                  </div>

                  {canManageMember(member.role) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => {
                          setSelectedMember(member);
                          setShowMemberModal(true);
                        }}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Role
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Mail className="mr-2 h-4 w-4" />
                          Send Message
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleRemoveMember(member.id)}
                        >
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Role Permission Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions Overview</CardTitle>
          <CardDescription>
            Summary of permissions for different team roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {['admin', 'manager', 'member', 'viewer'].map(role => (
              <div key={role} className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  {getRoleIcon(role)}
                  <h4 className="font-medium capitalize">{role}</h4>
                  <Badge variant={getRoleBadgeVariant(role)} className="ml-auto">
                    {members.filter(m => m.role === role).length}
                  </Badge>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  {role === 'admin' && (
                    <>
                      <p>• Full team management</p>
                      <p>• Billing and security settings</p>
                      <p>• All project permissions</p>
                    </>
                  )}
                  {role === 'manager' && (
                    <>
                      <p>• Manage team members</p>
                      <p>• Create and manage projects</p>
                      <p>• View analytics</p>
                    </>
                  )}
                  {role === 'member' && (
                    <>
                      <p>• Create projects</p>
                      <p>• Basic collaboration</p>
                      <p>• View team activities</p>
                    </>
                  )}
                  {role === 'viewer' && (
                    <>
                      <p>• View projects</p>
                      <p>• Read-only access</p>
                      <p>• No editing permissions</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Member Details Modal */}
      {showMemberModal && selectedMember && (
        <Dialog open={showMemberModal} onOpenChange={setShowMemberModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Member Role</DialogTitle>
              <DialogDescription>
                Change the role and permissions for {selectedMember.user.firstName} {selectedMember.user.lastName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedMember.user.avatarUrl} />
                  <AvatarFallback>
                    {selectedMember.user.firstName[0]}{selectedMember.user.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">
                    {selectedMember.user.firstName} {selectedMember.user.lastName}
                  </h3>
                  <p className="text-sm text-gray-600">{selectedMember.user.email}</p>
                  <p className="text-sm text-gray-500">@{selectedMember.user.username}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select 
                  value={selectedMember.role} 
                  onValueChange={(value) => handleRoleChange(selectedMember.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-yellow-500" />
                        Admin
                      </div>
                    </SelectItem>
                    <SelectItem value="manager">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-blue-500" />
                        Manager
                      </div>
                    </SelectItem>
                    <SelectItem value="member">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-green-500" />
                        Member
                      </div>
                    </SelectItem>
                    <SelectItem value="viewer">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-gray-500" />
                        Viewer
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowMemberModal(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowMemberModal(false)}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamMembers;
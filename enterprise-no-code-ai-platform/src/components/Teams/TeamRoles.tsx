import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Shield, 
  Plus, 
  Edit, 
  Trash2, 
  Users,
  Lock,
  Unlock,
  Settings,
  Eye,
  UserPlus,
  BarChart3,
  CreditCard,
  Activity,
  Crown
} from 'lucide-react';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: {
    admin?: boolean;
    manage_team?: boolean;
    manage_members?: boolean;
    manage_billing?: boolean;
    manage_security?: boolean;
    create_projects?: boolean;
    manage_projects?: boolean;
    invite_members?: boolean;
    view_analytics?: boolean;
    edit_settings?: boolean;
  };
  memberCount: number;
  isDefault: boolean;
}

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamRolesProps {
  team: Team;
}

const PERMISSIONS = [
  {
    key: 'admin',
    label: 'Administrator',
    description: 'Full access to all team features',
    icon: <Crown className="h-4 w-4" />,
    category: 'Administration'
  },
  {
    key: 'manage_team',
    label: 'Manage Team',
    description: 'Edit team information and settings',
    icon: <Settings className="h-4 w-4" />,
    category: 'Team Management'
  },
  {
    key: 'manage_members',
    label: 'Manage Members',
    description: 'Add, remove, and modify team members',
    icon: <Users className="h-4 w-4" />,
    category: 'Team Management'
  },
  {
    key: 'manage_billing',
    label: 'Manage Billing',
    description: 'Access billing and subscription management',
    icon: <CreditCard className="h-4 w-4" />,
    category: 'Administration'
  },
  {
    key: 'manage_security',
    label: 'Manage Security',
    description: 'Configure security settings and policies',
    icon: <Lock className="h-4 w-4" />,
    category: 'Security'
  },
  {
    key: 'create_projects',
    label: 'Create Projects',
    description: 'Create new AI projects and workflows',
    icon: <Plus className="h-4 w-4" />,
    category: 'Projects'
  },
  {
    key: 'manage_projects',
    label: 'Manage Projects',
    description: 'Edit and delete existing projects',
    icon: <Edit className="h-4 w-4" />,
    category: 'Projects'
  },
  {
    key: 'invite_members',
    label: 'Invite Members',
    description: 'Send invitations to new team members',
    icon: <UserPlus className="h-4 w-4" />,
    category: 'Team Management'
  },
  {
    key: 'view_analytics',
    label: 'View Analytics',
    description: 'Access team analytics and reports',
    icon: <BarChart3 className="h-4 w-4" />,
    category: 'Analytics'
  },
  {
    key: 'edit_settings',
    label: 'Edit Settings',
    description: 'Modify team configuration settings',
    icon: <Settings className="h-4 w-4" />,
    category: 'Team Management'
  }
];

const TeamRoles: React.FC<TeamRolesProps> = ({ team }) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadRoles();
  }, [team.id]);

  const loadRoles = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockRoles: Role[] = [
        {
          id: '1',
          name: 'Team Owner',
          description: 'Full administrator access with complete control over the team',
          permissions: {
            admin: true,
            manage_team: true,
            manage_members: true,
            manage_billing: true,
            manage_security: true,
            create_projects: true,
            manage_projects: true,
            invite_members: true,
            view_analytics: true,
            edit_settings: true
          },
          memberCount: 1,
          isDefault: true
        },
        {
          id: '2',
          name: 'Team Admin',
          description: 'Administrative role with management permissions but limited billing access',
          permissions: {
            admin: false,
            manage_team: true,
            manage_members: true,
            manage_billing: false,
            manage_security: false,
            create_projects: true,
            manage_projects: true,
            invite_members: true,
            view_analytics: true,
            edit_settings: true
          },
          memberCount: 2,
          isDefault: true
        },
        {
          id: '3',
          name: 'Project Manager',
          description: 'Manages projects and team members, with analytics access',
          permissions: {
            admin: false,
            manage_team: false,
            manage_members: true,
            manage_billing: false,
            manage_security: false,
            create_projects: true,
            manage_projects: true,
            invite_members: false,
            view_analytics: true,
            edit_settings: false
          },
          memberCount: 3,
          isDefault: true
        },
        {
          id: '4',
          name: 'Developer',
          description: 'Create and manage AI projects with basic team features',
          permissions: {
            admin: false,
            manage_team: false,
            manage_members: false,
            manage_billing: false,
            manage_security: false,
            create_projects: true,
            manage_projects: true,
            invite_members: false,
            view_analytics: false,
            edit_settings: false
          },
          memberCount: 4,
          isDefault: true
        },
        {
          id: '5',
          name: 'Viewer',
          description: 'Read-only access to team projects and basic information',
          permissions: {
            admin: false,
            manage_team: false,
            manage_members: false,
            manage_billing: false,
            manage_security: false,
            create_projects: false,
            manage_projects: false,
            invite_members: false,
            view_analytics: true,
            edit_settings: false
          },
          memberCount: 2,
          isDefault: true
        }
      ];

      setTimeout(() => {
        setRoles(mockRoles);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load roles:', error);
      setLoading(false);
    }
  };

  const handlePermissionChange = (roleId: string, permission: string, enabled: boolean) => {
    setRoles(prev => prev.map(role => {
      if (role.id === roleId) {
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [permission]: enabled
          }
        };
      }
      return role;
    }));
  };

  const handleCreateRole = (roleData: any) => {
    const newRole: Role = {
      id: Date.now().toString(),
      ...roleData,
      memberCount: 0,
      isDefault: false
    };
    
    setRoles(prev => [...prev, newRole]);
    setShowCreateModal(false);
  };

  const handleUpdateRole = (roleId: string, roleData: any) => {
    setRoles(prev => prev.map(role => 
      role.id === roleId 
        ? { ...role, ...roleData }
        : role
    ));
    setEditingRole(null);
  };

  const handleDeleteRole = (roleId: string) => {
    setRoles(prev => prev.filter(role => role.id !== roleId));
  };

  const getPermissionCategory = (permission: string) => {
    const perm = PERMISSIONS.find(p => p.key === permission);
    return perm?.category || 'Other';
  };

  const groupedPermissions = PERMISSIONS.reduce((acc, permission) => {
    const category = permission.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(permission);
    return acc;
  }, {} as Record<string, typeof PERMISSIONS>);

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                {[...Array(5)].map((_, j) => (
                  <div key={j} className="h-8 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Roles & Permissions</h2>
          <p className="text-gray-600">
            Define and manage roles with specific permissions for {team.name}
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Role
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Input
          placeholder="Search roles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Roles List */}
      <div className="grid gap-6">
        {roles
          .filter(role => 
            role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            role.description.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((role) => (
            <Card key={role.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <Shield className="h-6 w-6 text-blue-600" />
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{role.name}</CardTitle>
                        {role.isDefault && (
                          <Badge variant="outline">Default</Badge>
                        )}
                        <Badge variant="secondary" className="ml-2">
                          <Users className="mr-1 h-3 w-3" />
                          {role.memberCount} members
                        </Badge>
                      </div>
                      <CardDescription className="mt-1">
                        {role.description}
                      </CardDescription>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!role.isDefault && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setEditingRole(role)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(groupedPermissions).map(([category, permissions]) => (
                    <div key={category}>
                      <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        {category}
                      </h4>
                      <div className="grid gap-3 md:grid-cols-2">
                        {permissions.map((permission) => (
                          <div key={permission.key} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              {permission.icon}
                              <div>
                                <p className="font-medium text-sm">{permission.label}</p>
                                <p className="text-xs text-gray-500">{permission.description}</p>
                              </div>
                            </div>
                            <Switch
                              checked={role.permissions[permission.key as keyof typeof role.permissions] || false}
                              onCheckedChange={(enabled) => 
                                handlePermissionChange(role.id, permission.key, enabled)
                              }
                              disabled={role.isDefault}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* Create Role Modal */}
      {showCreateModal && (
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
              <DialogDescription>
                Define a new role with specific permissions for team members
              </DialogDescription>
            </DialogHeader>
            <RoleForm
              onSubmit={handleCreateRole}
              onCancel={() => setShowCreateModal(false)}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Role Modal */}
      {editingRole && (
        <Dialog open={!!editingRole} onOpenChange={() => setEditingRole(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Role</DialogTitle>
              <DialogDescription>
                Modify the {editingRole.name} role and its permissions
              </DialogDescription>
            </DialogHeader>
            <RoleForm
              initialRole={editingRole}
              onSubmit={(data) => handleUpdateRole(editingRole.id, data)}
              onCancel={() => setEditingRole(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Role Form Component
interface RoleFormProps {
  initialRole?: Role;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const RoleForm: React.FC<RoleFormProps> = ({ initialRole, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: initialRole?.name || '',
    description: initialRole?.description || '',
    permissions: initialRole?.permissions || {}
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handlePermissionChange = (permission: string, enabled: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: enabled
      }
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4">
        <div>
          <label className="text-sm font-medium">Role Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Senior Developer"
            required
          />
        </div>
        
        <div>
          <label className="text-sm font-medium">Description</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe what this role can do..."
            required
          />
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(
          PERMISSIONS.reduce((acc, permission) => {
            const category = permission.category;
            if (!acc[category]) acc[category] = [];
            acc[category].push(permission);
            return acc;
          }, {} as Record<string, typeof PERMISSIONS>)
        ).map(([category, permissions]) => (
          <div key={category}>
            <h4 className="font-medium text-sm text-gray-700 mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              {category}
            </h4>
            <div className="grid gap-3 md:grid-cols-2">
              {permissions.map((permission) => (
                <div key={permission.key} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {permission.icon}
                    <div>
                      <p className="font-medium text-sm">{permission.label}</p>
                      <p className="text-xs text-gray-500">{permission.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.permissions[permission.key as keyof typeof formData.permissions] || false}
                    onCheckedChange={(enabled) => 
                      handlePermissionChange(permission.key, enabled)
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {initialRole ? 'Update Role' : 'Create Role'}
        </Button>
      </div>
    </form>
  );
};

export default TeamRoles;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Users, 
  Settings, 
  BarChart3, 
  MessageSquare, 
  Shield, 
  CreditCard,
  Plus,
  Activity,
  Calendar,
  Building
} from 'lucide-react';
import TeamOverview from './TeamOverview';
import TeamMembers from './TeamMembers';
import TeamRoles from './TeamRoles';
import TeamAnalytics from './TeamAnalytics';
import TeamCommunication from './TeamCommunication';
import TeamSecurity from './TeamSecurity';
import TeamBilling from './TeamBilling';
import TeamSettings from './TeamSettings';
import CreateTeamModal from './CreateTeamModal';
import InviteMemberModal from './InviteMemberModal';
import TeamActivityFeed from './TeamActivityFeed';
import TeamOnboardingWizard from './TeamOnboardingWizard';

interface Team {
  id: string;
  name: string;
  description: string;
  slug: string;
  plan: string;
  memberCount: number;
  projectCount: number;
  createdAt: Date;
  owner: {
    username: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  isActive: boolean;
}

interface TeamsDashboardProps {
  userId: string;
}

const TeamsDashboard: React.FC<TeamsDashboardProps> = ({ userId }) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserTeams();
  }, [userId]);

  const loadUserTeams = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockTeams: Team[] = [
        {
          id: '1',
          name: 'AI Development Team',
          description: 'Core team for AI model development and deployment',
          slug: 'ai-dev-team',
          plan: 'professional',
          memberCount: 8,
          projectCount: 12,
          createdAt: new Date('2024-01-15'),
          owner: {
            username: 'johndoe',
            firstName: 'John',
            lastName: 'Doe',
            avatarUrl: ''
          },
          isActive: true
        },
        {
          id: '2',
          name: 'Data Science Lab',
          description: 'Research and experimentation team',
          slug: 'data-science-lab',
          plan: 'enterprise',
          memberCount: 15,
          projectCount: 25,
          createdAt: new Date('2023-11-20'),
          owner: {
            username: 'janesmith',
            firstName: 'Jane',
            lastName: 'Smith',
            avatarUrl: ''
          },
          isActive: true
        }
      ];
      
      setTeams(mockTeams);
      if (mockTeams.length > 0) {
        setSelectedTeam(mockTeams[0]);
      }
    } catch (error) {
      console.error('Failed to load teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = (teamData: any) => {
    const newTeam: Team = {
      id: Date.now().toString(),
      ...teamData,
      memberCount: 1,
      projectCount: 0,
      createdAt: new Date(),
      owner: {
        username: 'current_user',
        firstName: 'Current',
        lastName: 'User',
        avatarUrl: ''
      },
      isActive: true
    };
    
    setTeams(prev => [...prev, newTeam]);
    setSelectedTeam(newTeam);
    setShowCreateModal(false);
  };

  const handleInviteMember = (inviteData: any) => {
    console.log('Inviting member:', inviteData);
    setShowInviteModal(false);
  };

  const getPlanColor = (plan: string) => {
    switch (plan.toLowerCase()) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'professional': return 'bg-blue-100 text-blue-800';
      case 'enterprise': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Building className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Team Management</h1>
          <p className="text-lg text-gray-600 mb-8">
            Create your first team to start collaborating on AI projects
          </p>
          <Button onClick={() => setShowOnboarding(true)} className="mr-4">
            <Plus className="mr-2 h-4 w-4" />
            Get Started
          </Button>
          <Button variant="outline" onClick={() => setShowCreateModal(true)}>
            Create Team Manually
          </Button>
        </div>

        {showCreateModal && (
          <CreateTeamModal
            userId={userId}
            onClose={() => setShowCreateModal(false)}
            onSubmit={handleCreateTeam}
          />
        )}

        {showOnboarding && (
          <TeamOnboardingWizard
            userId={userId}
            onComplete={() => setShowOnboarding(false)}
            onSkip={() => setShowOnboarding(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
          <p className="text-gray-600">Manage your teams, members, and collaborations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowInviteModal(true)}>
            <Users className="mr-2 h-4 w-4" />
            Invite Member
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Team
          </Button>
        </div>
      </div>

      {/* Team Selector */}
      <div className="mb-6">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {teams.map((team) => (
            <Card
              key={team.id}
              className={`min-w-80 cursor-pointer transition-all ${
                selectedTeam?.id === team.id
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'hover:shadow-md'
              }`}
              onClick={() => setSelectedTeam(team)}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{team.name}</CardTitle>
                    <CardDescription>{team.description}</CardDescription>
                  </div>
                  <Badge className={getPlanColor(team.plan)}>
                    {team.plan}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{team.memberCount}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="h-4 w-4" />
                      <span>{team.projectCount}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={team.owner.avatarUrl} />
                      <AvatarFallback>
                        {team.owner.firstName[0]}{team.owner.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span>{team.owner.firstName}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Main Content */}
      {selectedTeam && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="communication">Chat</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <TeamOverview team={selectedTeam} />
            <TeamActivityFeed teamId={selectedTeam.id} />
          </TabsContent>

          <TabsContent value="members">
            <TeamMembers team={selectedTeam} />
          </TabsContent>

          <TabsContent value="roles">
            <TeamRoles team={selectedTeam} />
          </TabsContent>

          <TabsContent value="analytics">
            <TeamAnalytics team={selectedTeam} />
          </TabsContent>

          <TabsContent value="communication">
            <TeamCommunication team={selectedTeam} userId={userId} />
          </TabsContent>

          <TabsContent value="security">
            <TeamSecurity team={selectedTeam} />
          </TabsContent>

          <TabsContent value="billing">
            <TeamBilling team={selectedTeam} />
          </TabsContent>

          <TabsContent value="settings">
            <TeamSettings team={selectedTeam} />
          </TabsContent>
        </Tabs>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateTeamModal
          userId={userId}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTeam}
        />
      )}

      {showInviteModal && selectedTeam && (
        <InviteMemberModal
          teamId={selectedTeam.id}
          onClose={() => setShowInviteModal(false)}
          onSubmit={handleInviteMember}
        />
      )}
    </div>
  );
};

export default TeamsDashboard;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Mail, 
  Clock, 
  CheckCircle, 
  XCircle,
  Users,
  Calendar,
  UserPlus
} from 'lucide-react';

interface TeamInvitationsProps {
  team: {
    id: string;
    name: string;
    plan: string;
  };
}

const TeamInvitations: React.FC<TeamInvitationsProps> = ({ team }) => {
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvitations();
  }, [team.id]);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockInvitations = [
        {
          id: '1',
          email: 'newuser@company.com',
          role: 'member',
          invitedBy: 'John Doe',
          invitedAt: new Date('2024-01-15T10:30:00'),
          expiresAt: new Date('2024-01-22T10:30:00'),
          status: 'pending',
          avatar: ''
        },
        {
          id: '2',
          email: 'developer@company.com',
          role: 'developer',
          invitedBy: 'Alice Johnson',
          invitedAt: new Date('2024-01-14T14:20:00'),
          expiresAt: new Date('2024-01-21T14:20:00'),
          status: 'accepted',
          avatar: ''
        }
      ];

      setTimeout(() => {
        setInvitations(mockInvitations);
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error('Failed to load invitations:', error);
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'declined':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge variant="default">Accepted</Badge>;
      case 'declined':
        return <Badge variant="destructive">Declined</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="h-16 bg-gray-200 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Invitations</h2>
          <p className="text-gray-600">Manage pending and sent invitations for {team.name}</p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Send Invitation
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Mail className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Total Invitations</p>
                <p className="text-2xl font-bold">{invitations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Pending</p>
                <p className="text-2xl font-bold">
                  {invitations.filter(inv => inv.status === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Accepted</p>
                <p className="text-2xl font-bold">
                  {invitations.filter(inv => inv.status === 'accepted').length}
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
                <p className="text-sm font-medium">This Week</p>
                <p className="text-2xl font-bold">{invitations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invitations List */}
      <Card>
        <CardHeader>
          <CardTitle>Invitation History</CardTitle>
          <CardDescription>Track all team invitations and their status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={invitation.avatar} />
                    <AvatarFallback>
                      {invitation.email.split('@')[0].charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{invitation.email}</h3>
                      {getStatusBadge(invitation.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span>Role: {invitation.role}</span>
                      <span>•</span>
                      <span>Invited by {invitation.invitedBy}</span>
                      <span>•</span>
                      <span>{invitation.invitedAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    {getStatusIcon(invitation.status)}
                    <p className="text-xs text-gray-500 mt-1">
                      Expires: {invitation.expiresAt.toLocaleDateString()}
                    </p>
                  </div>
                  
                  {invitation.status === 'pending' && (
                    <Button variant="outline" size="sm">
                      Resend
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamInvitations;
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { User } from 'lucide-react';

interface TeamMemberCardProps {
  member: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
  onEdit?: (member: any) => void;
  onRemove?: (memberId: string) => void;
}

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({ member, onEdit, onRemove }) => {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <User className="h-8 w-8 text-gray-400" />
          <div className="flex-1">
            <h4 className="font-medium">{member.name}</h4>
            <p className="text-sm text-gray-600">{member.email}</p>
            <p className="text-xs text-gray-500">{member.role}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamMemberCard;
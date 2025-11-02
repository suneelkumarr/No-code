import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { MessageSquare } from 'lucide-react';

interface TeamChannelsProps {
  channels: Array<{
    id: string;
    name: string;
    type: string;
    memberCount: number;
  }>;
}

const TeamChannels: React.FC<TeamChannelsProps> = ({ channels }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Communication Channels
        </CardTitle>
        <CardDescription>
          Team communication channels and discussions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <MessageSquare className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <p className="text-gray-500">Channel management interface would be displayed here</p>
          <p className="text-sm text-gray-400">Create and manage team communication channels</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamChannels;
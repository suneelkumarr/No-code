import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Folder } from 'lucide-react';

interface TeamResourcesProps {
  team: {
    id: string;
    name: string;
  };
}

const TeamResources: React.FC<TeamResourcesProps> = ({ team }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Folder className="h-5 w-5" />
          Team Resources
        </CardTitle>
        <CardDescription>
          Shared resources and documentation for {team.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <Folder className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <p className="text-gray-500">Team resources would be displayed here</p>
          <p className="text-sm text-gray-400">Shared files, documents, and resources</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamResources;
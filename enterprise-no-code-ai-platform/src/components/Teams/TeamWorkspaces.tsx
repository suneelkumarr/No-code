import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Folder, Plus, Settings } from 'lucide-react';
import { Button } from '../ui/button';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamWorkspacesProps {
  team: Team;
}

const TeamWorkspaces: React.FC<TeamWorkspacesProps> = ({ team }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Workspaces</h2>
          <p className="text-gray-600">Organize projects and resources in dedicated workspaces</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Workspace
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            Workspace Management
          </CardTitle>
          <CardDescription>
            Create and manage different workspaces for your team projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Folder className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p className="text-gray-500">Workspace functionality would be implemented here</p>
            <p className="text-sm text-gray-400">Organize projects by team, department, or project type</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamWorkspaces;
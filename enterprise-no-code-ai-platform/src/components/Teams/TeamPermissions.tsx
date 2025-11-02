import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Shield } from 'lucide-react';

interface TeamPermissionsProps {
  role: string;
}

const TeamPermissions: React.FC<TeamPermissionsProps> = ({ role }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Permissions for {role}
        </CardTitle>
        <CardDescription>
          View and manage permissions for this role
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <Shield className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <p className="text-gray-500">Permissions matrix would be displayed here</p>
          <p className="text-sm text-gray-400">Granular permission controls</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamPermissions;
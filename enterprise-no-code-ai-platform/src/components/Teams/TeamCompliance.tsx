import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Shield } from 'lucide-react';

interface TeamComplianceProps {
  team: {
    id: string;
    name: string;
  };
}

const TeamCompliance: React.FC<TeamComplianceProps> = ({ team }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Compliance & Governance
        </CardTitle>
        <CardDescription>
          Compliance monitoring and governance for {team.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <Shield className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <p className="text-gray-500">Compliance dashboard would be displayed here</p>
          <p className="text-sm text-gray-400">Audit trails and compliance monitoring</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamCompliance;
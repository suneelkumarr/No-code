import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { BarChart3 } from 'lucide-react';

interface TeamMetricsProps {
  team: {
    id: string;
    name: string;
  };
}

const TeamMetrics: React.FC<TeamMetricsProps> = ({ team }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Team Metrics
        </CardTitle>
        <CardDescription>
          Key performance indicators for {team.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <BarChart3 className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <p className="text-gray-500">Team metrics dashboard would be displayed here</p>
          <p className="text-sm text-gray-400">Performance charts and KPI tracking</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamMetrics;
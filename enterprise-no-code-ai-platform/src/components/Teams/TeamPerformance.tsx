import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { BarChart3 } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamPerformanceProps {
  team: Team;
}

const TeamPerformance: React.FC<TeamPerformanceProps> = ({ team }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Team Performance</h2>
        <p className="text-gray-600">Track and analyze team productivity and performance metrics</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Analytics
          </CardTitle>
          <CardDescription>
            Monitor team productivity and performance trends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p className="text-gray-500">Performance analytics would be displayed here</p>
            <p className="text-sm text-gray-400">Charts and metrics for team productivity analysis</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamPerformance;
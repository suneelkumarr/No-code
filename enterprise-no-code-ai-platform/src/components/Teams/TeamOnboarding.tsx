import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { FileText } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamOnboardingProps {
  team: Team;
}

const TeamOnboarding: React.FC<TeamOnboardingProps> = ({ team }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Team Onboarding</h2>
        <p className="text-gray-600">Help new team members get started quickly</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Onboarding Guide
          </CardTitle>
          <CardDescription>
            Step-by-step guide for new team members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p className="text-gray-500">Onboarding content would be displayed here</p>
            <p className="text-sm text-gray-400">Interactive guides and tutorials for new members</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamOnboarding;
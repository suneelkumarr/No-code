import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Zap,
  Play,
  Pause,
  Settings,
  Users,
  TrendingUp,
  Target,
  Plus,
  Edit,
  Trash2,
  BarChart3,
} from 'lucide-react';

const ABTestManager: React.FC = () => {
  const [tests, setTests] = useState<any[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    // Mock data
    setTests([
      {
        id: 1,
        test_name: 'Homepage CTA Button',
        test_description: 'Test different colors for call-to-action button',
        status: 'running',
        variants: [
          { name: 'Control', traffic: 50, description: 'Blue button' },
          { name: 'Variant A', traffic: 50, description: 'Green button' }
        ],
        participants: 1250,
        conversions: 89,
        conversion_rate: 7.1,
        confidence_level: 95,
        winner: null,
      },
      {
        id: 2,
        test_name: 'Pricing Page Layout',
        test_description: 'Compare single column vs three column pricing',
        status: 'completed',
        variants: [
          { name: 'Single Column', traffic: 50, description: 'Vertical layout' },
          { name: 'Three Column', traffic: 50, description: 'Grid layout' }
        ],
        participants: 890,
        conversions: 134,
        conversion_rate: 15.1,
        confidence_level: 98,
        winner: 'Three Column',
      }
    ]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                A/B Test Manager
              </CardTitle>
              <CardDescription>
                Manage and analyze A/B tests for behavior comparison
              </CardDescription>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Test
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New A/B Test</DialogTitle>
                  <DialogDescription>
                    Set up a new experiment to test different variations
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Test Name</label>
                    <Input placeholder="e.g., Header Navigation Test" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Input placeholder="Brief description of the test" />
                  </div>
                  <Button className="w-full">Create Test</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Tests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Test Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Variants</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Conversion Rate</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Winner</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((test) => (
                <TableRow key={test.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{test.test_name}</div>
                      <div className="text-sm text-gray-500">{test.test_description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(test.status)}>
                      {test.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {test.variants.map((variant: any, index: number) => (
                        <Badge key={index} variant="outline">
                          {variant.name}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{test.participants.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{test.conversion_rate}%</span>
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    </div>
                  </TableCell>
                  <TableCell>{test.confidence_level}%</TableCell>
                  <TableCell>
                    {test.winner ? (
                      <Badge variant="default">{test.winner}</Badge>
                    ) : (
                      <span className="text-gray-400">Pending</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <BarChart3 className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4" />
                      </Button>
                      {test.status === 'running' ? (
                        <Button size="sm" variant="outline">
                          <Pause className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline">
                          <Play className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ABTestManager;
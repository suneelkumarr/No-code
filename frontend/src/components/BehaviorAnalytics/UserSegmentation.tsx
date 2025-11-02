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
  TrendingUp,
  Users,
  Target,
  Filter,
  Plus,
  Edit,
  Trash2,
  Activity,
} from 'lucide-react';

const UserSegmentation: React.FC = () => {
  const [segments, setSegments] = useState<any[]>([]);

  useEffect(() => {
    // Mock data
    setSegments([
      {
        id: 1,
        segment_name: 'High-Value Customers',
        segment_description: 'Users with purchase history over $500',
        segment_type: 'transactional',
        user_count: 1247,
        is_active: true,
        criteria: {
          total_purchases: { min: 500 },
          last_purchase_date: { days: 90 }
        }
      },
      {
        id: 2,
        segment_name: 'Mobile Users',
        segment_description: 'Users primarily accessing from mobile devices',
        segment_type: 'behavioral',
        user_count: 892,
        is_active: true,
        criteria: {
          device_type: 'mobile',
          sessions_percentage: { min: 70 }
        }
      },
      {
        id: 3,
        segment_name: 'Power Users',
        segment_description: 'Users with high engagement and feature usage',
        segment_type: 'behavioral',
        user_count: 456,
        is_active: true,
        criteria: {
          session_frequency: { min: 10 },
          feature_usage_score: { min: 80 }
        }
      }
    ]);
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                User Segmentation
              </CardTitle>
              <CardDescription>
                Create and manage user segments based on behavior patterns
              </CardDescription>
            </div>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Segment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create User Segment</DialogTitle>
                  <DialogDescription>
                    Define criteria for a new user segment
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Segment Name</label>
                    <Input placeholder="e.g., Weekend Visitors" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Segment Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="behavioral">Behavioral</SelectItem>
                        <SelectItem value="demographic">Demographic</SelectItem>
                        <SelectItem value="transactional">Transactional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full">Create Segment</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>User Segments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Segment Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>User Count</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {segments.map((segment) => (
                <TableRow key={segment.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{segment.segment_name}</div>
                      <div className="text-sm text-gray-500">{segment.segment_description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {segment.segment_type}
                    </Badge>
                  </TableCell>
                  <TableCell>{segment.user_count.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={segment.is_active ? "default" : "secondary"}>
                      {segment.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>2 days ago</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Activity className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Trash2 className="h-4 w-4" />
                      </Button>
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

export default UserSegmentation;
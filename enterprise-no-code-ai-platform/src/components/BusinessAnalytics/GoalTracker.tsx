import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Target, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
  BarChart3,
  Users,
  DollarSign,
  Activity
} from 'lucide-react';

interface Milestone {
  name: string;
  target_date: string;
  target_value: number;
  achieved: boolean;
  achieved_at?: string;
}

interface Goal {
  id: number;
  goal_name: string;
  goal_type: 'metric_target' | 'growth_target' | 'efficiency_target';
  target_value: number;
  current_value: number;
  target_date: string;
  progress_percentage: number;
  status: 'on_track' | 'at_risk' | 'behind' | 'achieved' | 'missed';
  milestones: Milestone[];
  created_by?: number;
  created_at: string;
  updated_at: string;
}

interface GoalTrackerProps {
  onGoalUpdate?: (goal: Goal) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ onGoalUpdate }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [filteredGoals, setFilteredGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    goal_name: '',
    goal_type: 'metric_target' as Goal['goal_type'],
    target_value: 0,
    current_value: 0,
    target_date: '',
    milestones: [] as Milestone[]
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  useEffect(() => {
    filterGoals();
  }, [goals, selectedFilter]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      
      // Mock goals data - replace with actual API call
      const mockGoals: Goal[] = [
        {
          id: 1,
          goal_name: 'Increase MRR to $150K',
          goal_type: 'growth_target',
          target_value: 150000,
          current_value: 127500,
          target_date: '2025-12-31',
          progress_percentage: 85.0,
          status: 'on_track',
          milestones: [
            {
              name: 'Hit $100K MRR',
              target_date: '2025-03-31',
              target_value: 100000,
              achieved: true,
              achieved_at: '2025-03-15'
            },
            {
              name: 'Hit $125K MRR',
              target_date: '2025-06-30',
              target_value: 125000,
              achieved: true,
              achieved_at: '2025-05-20'
            },
            {
              name: 'Hit $150K MRR',
              target_date: '2025-12-31',
              target_value: 150000,
              achieved: false
            }
          ],
          created_by: 1,
          created_at: '2025-01-01T00:00:00Z',
          updated_at: '2025-11-01T10:30:00Z'
        },
        {
          id: 2,
          goal_name: 'Reduce Customer Churn to 3%',
          goal_type: 'efficiency_target',
          target_value: 3.0,
          current_value: 5.2,
          target_date: '2025-09-30',
          progress_percentage: 57.7,
          status: 'at_risk',
          milestones: [
            {
              name: 'Reduce to 5%',
              target_date: '2025-06-30',
              target_value: 5.0,
              achieved: true,
              achieved_at: '2025-06-15'
            },
            {
              name: 'Reduce to 3%',
              target_date: '2025-09-30',
              target_value: 3.0,
              achieved: false
            }
          ],
          created_by: 1,
          created_at: '2025-01-15T00:00:00Z',
          updated_at: '2025-11-01T09:15:00Z'
        },
        {
          id: 3,
          goal_name: 'Achieve 80% Feature Adoption',
          goal_type: 'metric_target',
          target_value: 80,
          current_value: 62,
          target_date: '2025-08-15',
          progress_percentage: 77.5,
          status: 'on_track',
          milestones: [
            {
              name: 'Reach 70%',
              target_date: '2025-05-15',
              target_value: 70,
              achieved: true,
              achieved_at: '2025-04-20'
            },
            {
              name: 'Reach 80%',
              target_date: '2025-08-15',
              target_value: 80,
              achieved: false
            }
          ],
          created_by: 1,
          created_at: '2025-02-01T00:00:00Z',
          updated_at: '2025-11-01T11:45:00Z'
        },
        {
          id: 4,
          goal_name: 'Launch in 3 New Markets',
          goal_type: 'growth_target',
          target_value: 3,
          current_value: 1,
          target_date: '2025-06-30',
          progress_percentage: 33.3,
          status: 'behind',
          milestones: [
            {
              name: 'Launch in Europe',
              target_date: '2025-03-31',
              target_value: 1,
              achieved: true,
              achieved_at: '2025-03-10'
            },
            {
              name: 'Launch in Asia',
              target_date: '2025-05-31',
              target_value: 2,
              achieved: false
            },
            {
              name: 'Launch in Latin America',
              target_date: '2025-06-30',
              target_value: 3,
              achieved: false
            }
          ],
          created_by: 1,
          created_at: '2024-12-01T00:00:00Z',
          updated_at: '2025-11-01T08:20:00Z'
        },
        {
          id: 5,
          goal_name: 'Reach 10,000 Active Users',
          goal_type: 'growth_target',
          target_value: 10000,
          current_value: 8945,
          target_date: '2025-10-31',
          progress_percentage: 89.5,
          status: 'on_track',
          milestones: [
            {
              name: 'Reach 5,000 users',
              target_date: '2025-06-30',
              target_value: 5000,
              achieved: true,
              achieved_at: '2025-06-25'
            },
            {
              name: 'Reach 8,000 users',
              target_date: '2025-09-15',
              target_value: 8000,
              achieved: true,
              achieved_at: '2025-09-10'
            },
            {
              name: 'Reach 10,000 users',
              target_date: '2025-10-31',
              target_value: 10000,
              achieved: false
            }
          ],
          created_by: 1,
          created_at: '2025-01-10T00:00:00Z',
          updated_at: '2025-11-01T12:00:00Z'
        }
      ];

      setGoals(mockGoals);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterGoals = () => {
    let filtered = [...goals];
    
    if (selectedFilter !== 'all') {
      switch (selectedFilter) {
        case 'on_track':
          filtered = filtered.filter(g => g.status === 'on_track');
          break;
        case 'at_risk':
          filtered = filtered.filter(g => g.status === 'at_risk');
          break;
        case 'behind':
          filtered = filtered.filter(g => g.status === 'behind');
          break;
        case 'achieved':
          filtered = filtered.filter(g => g.status === 'achieved');
          break;
      }
    }
    
    setFilteredGoals(filtered);
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newGoal: Goal = {
        id: Date.now(),
        goal_name: formData.goal_name,
        goal_type: formData.goal_type,
        target_value: formData.target_value,
        current_value: formData.current_value,
        target_date: formData.target_date,
        progress_percentage: (formData.current_value / formData.target_value) * 100,
        status: getStatusFromProgress((formData.current_value / formData.target_value) * 100),
        milestones: formData.milestones,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setGoals(prev => [...prev, newGoal]);
      onGoalUpdate?.(newGoal);
      
      // Reset form
      setFormData({
        goal_name: '',
        goal_type: 'metric_target',
        target_value: 0,
        current_value: 0,
        target_date: '',
        milestones: []
      });
      setShowCreateDialog(false);
    } catch (error) {
      console.error('Error creating goal:', error);
    }
  };

  const updateGoalProgress = async (goalId: number, newValue: number) => {
    try {
      setGoals(prev => prev.map(goal => {
        if (goal.id === goalId) {
          const progressPercentage = (newValue / goal.target_value) * 100;
          const status = getStatusFromProgress(progressPercentage);
          
          // Check milestones
          const updatedMilestones = goal.milestones.map(milestone => {
            if (!milestone.achieved && newValue >= milestone.target_value) {
              return { ...milestone, achieved: true, achieved_at: new Date().toISOString() };
            }
            return milestone;
          });

          const updatedGoal = {
            ...goal,
            current_value: newValue,
            progress_percentage: progressPercentage,
            status,
            milestones: updatedMilestones,
            updated_at: new Date().toISOString()
          };

          onGoalUpdate?.(updatedGoal);
          return updatedGoal;
        }
        return goal;
      }));
    } catch (error) {
      console.error('Error updating goal progress:', error);
    }
  };

  const getStatusFromProgress = (progress: number): Goal['status'] => {
    if (progress >= 100) return 'achieved';
    if (progress >= 90) return 'on_track';
    if (progress >= 70) return 'at_risk';
    return 'behind';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'achieved':
        return 'bg-green-500';
      case 'on_track':
        return 'bg-blue-500';
      case 'at_risk':
        return 'bg-yellow-500';
      case 'behind':
        return 'bg-red-500';
      case 'missed':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'achieved':
        return <Award className="h-4 w-4 text-green-500" />;
      case 'on_track':
        return <Target className="h-4 w-4 text-blue-500" />;
      case 'at_risk':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'behind':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'missed':
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const getGoalTypeIcon = (type: string) => {
    switch (type) {
      case 'metric_target':
        return <BarChart3 className="h-4 w-4" />;
      case 'growth_target':
        return <TrendingUp className="h-4 w-4" />;
      case 'efficiency_target':
        return <Activity className="h-4 w-4" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [...prev.milestones, {
        name: '',
        target_date: '',
        target_value: 0,
        achieved: false
      }]
    }));
  };

  const removeMilestone = (index: number) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index)
    }));
  };

  const updateMilestone = (index: number, field: keyof Milestone, value: any) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.map((milestone, i) => 
        i === index ? { ...milestone, [field]: value } : milestone
      )
    }));
  };

  const formatValue = (value: number, type: string) => {
    if (type === 'growth_target' && value < 10) return `${value}`;
    if (type === 'efficiency_target') return `${value.toFixed(1)}%`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString();
  };

  const getDaysRemaining = (targetDate: string) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading goals...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Goal Tracker</h1>
          <p className="text-muted-foreground">
            Track and manage your business objectives and key results
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
              <DialogDescription>
                Set up a new business goal with target values and milestones
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="goal_name">Goal Name</Label>
                  <Input
                    id="goal_name"
                    value={formData.goal_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, goal_name: e.target.value }))}
                    placeholder="e.g., Increase MRR to $150K"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal_type">Goal Type</Label>
                  <Select 
                    value={formData.goal_type} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, goal_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="metric_target">Metric Target</SelectItem>
                      <SelectItem value="growth_target">Growth Target</SelectItem>
                      <SelectItem value="efficiency_target">Efficiency Target</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="target_value">Target Value</Label>
                  <Input
                    id="target_value"
                    type="number"
                    value={formData.target_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, target_value: parseFloat(e.target.value) || 0 }))}
                    placeholder="100000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="current_value">Current Value</Label>
                  <Input
                    id="current_value"
                    type="number"
                    value={formData.current_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, current_value: parseFloat(e.target.value) || 0 }))}
                    placeholder="50000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target_date">Target Date</Label>
                  <Input
                    id="target_date"
                    type="date"
                    value={formData.target_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, target_date: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Milestones (Optional)</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addMilestone}>
                    <Plus className="h-3 w-3 mr-1" />
                    Add Milestone
                  </Button>
                </div>
                {formData.milestones.map((milestone, index) => (
                  <div key={index} className="grid grid-cols-4 gap-2 p-2 border rounded">
                    <Input
                      placeholder="Milestone name"
                      value={milestone.name}
                      onChange={(e) => updateMilestone(index, 'name', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Target value"
                      value={milestone.target_value}
                      onChange={(e) => updateMilestone(index, 'target_value', parseFloat(e.target.value) || 0)}
                    />
                    <Input
                      type="date"
                      value={milestone.target_date}
                      onChange={(e) => updateMilestone(index, 'target_date', e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeMilestone(index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Goal</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goal Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <div className="text-2xl font-bold">{goals.length}</div>
                <div className="text-sm text-muted-foreground">Total Goals</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Award className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">
                  {goals.filter(g => g.status === 'achieved').length}
                </div>
                <div className="text-sm text-muted-foreground">Achieved</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">
                  {goals.filter(g => g.status === 'on_track').length}
                </div>
                <div className="text-sm text-muted-foreground">On Track</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <div className="text-2xl font-bold">
                  {goals.filter(g => g.status === 'at_risk' || g.status === 'behind').length}
                </div>
                <div className="text-sm text-muted-foreground">At Risk</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={selectedFilter} onValueChange={setSelectedFilter}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Goals</TabsTrigger>
          <TabsTrigger value="on_track">On Track</TabsTrigger>
          <TabsTrigger value="at_risk">At Risk</TabsTrigger>
          <TabsTrigger value="behind">Behind</TabsTrigger>
          <TabsTrigger value="achieved">Achieved</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredGoals.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center h-32">
                <div className="text-center">
                  <Target className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No goals found</p>
                  <Button variant="outline" className="mt-2" onClick={() => setShowCreateDialog(true)}>
                    Create your first goal
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredGoals.map((goal) => (
                <Card key={goal.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getGoalTypeIcon(goal.goal_type)}
                        <div>
                          <CardTitle className="text-lg">{goal.goal_name}</CardTitle>
                          <CardDescription className="capitalize">
                            {goal.goal_type.replace('_', ' ')}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(goal.status)}
                        <Badge className={`${getStatusColor(goal.status)} text-white`}>
                          {goal.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Progress */}
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{goal.progress_percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={goal.progress_percentage} className="h-3" />
                      </div>

                      {/* Values */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Current</div>
                          <div className="font-semibold">
                            {formatValue(goal.current_value, goal.goal_type)}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Target</div>
                          <div className="font-semibold">
                            {formatValue(goal.target_value, goal.goal_type)}
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Due:</span>
                          <span>{new Date(goal.target_date).toLocaleDateString()}</span>
                        </div>
                        <div className="text-muted-foreground">
                          {getDaysRemaining(goal.target_date)} days remaining
                        </div>
                      </div>

                      {/* Milestones */}
                      {goal.milestones && goal.milestones.length > 0 && (
                        <div>
                          <div className="text-sm font-medium mb-2">Milestones</div>
                          <div className="space-y-2">
                            {goal.milestones.map((milestone, index) => (
                              <div key={index} className="flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                  <div className={`w-2 h-2 rounded-full ${
                                    milestone.achieved ? 'bg-green-500' : 'bg-gray-300'
                                  }`} />
                                  <span className={milestone.achieved ? 'line-through text-muted-foreground' : ''}>
                                    {milestone.name}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2 text-muted-foreground">
                                  <span>{formatValue(milestone.target_value, goal.goal_type)}</span>
                                  {milestone.achieved && milestone.achieved_at && (
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="text-xs text-muted-foreground">
                          Updated {new Date(goal.updated_at).toLocaleDateString()}
                        </div>
                        <div className="flex space-x-2">
                          <GoalProgressUpdater 
                            goal={goal} 
                            onUpdate={(value) => updateGoalProgress(goal.id, value)} 
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const GoalProgressUpdater: React.FC<{ 
  goal: Goal; 
  onUpdate: (value: number) => void; 
}> = ({ goal, onUpdate }) => {
  const [showUpdater, setShowUpdater] = useState(false);
  const [newValue, setNewValue] = useState(goal.current_value);

  const handleUpdate = () => {
    onUpdate(newValue);
    setShowUpdater(false);
  };

  if (!showUpdater) {
    return (
      <Button size="sm" variant="outline" onClick={() => setShowUpdater(true)}>
        Update Progress
      </Button>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <Input
        type="number"
        value={newValue}
        onChange={(e) => setNewValue(parseFloat(e.target.value) || 0)}
        className="w-24 h-8 text-xs"
      />
      <Button size="sm" onClick={handleUpdate} className="h-8">
        Save
      </Button>
      <Button size="sm" variant="outline" onClick={() => setShowUpdater(false)} className="h-8">
        Cancel
      </Button>
    </div>
  );
};

export default GoalTracker;
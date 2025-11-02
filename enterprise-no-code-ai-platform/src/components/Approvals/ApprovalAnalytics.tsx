import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Target,
  AlertTriangle,
  Activity,
  Timer,
  FileText,
  Award
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

// Mock data for charts
const mockTimeSeriesData = [
  { date: '2024-01-01', requests: 12, approved: 10, rejected: 2, avgTime: 48 },
  { date: '2024-01-02', requests: 15, approved: 12, rejected: 3, avgTime: 52 },
  { date: '2024-01-03', requests: 18, approved: 15, rejected: 3, avgTime: 45 },
  { date: '2024-01-04', requests: 22, approved: 19, rejected: 3, avgTime: 41 },
  { date: '2024-01-05', requests: 25, approved: 22, rejected: 3, avgTime: 38 },
  { date: '2024-01-06', requests: 20, approved: 17, rejected: 3, avgTime: 42 },
  { date: '2024-01-07', requests: 28, approved: 25, rejected: 3, avgTime: 35 },
];

const mockWorkflowData = [
  { name: 'Purchase Approval', requests: 145, approved: 128, rejected: 17, avgTime: 72 },
  { name: 'Employee Onboarding', requests: 89, approved: 82, rejected: 7, avgTime: 168 },
  { name: 'Budget Amendment', requests: 56, approved: 45, rejected: 11, avgTime: 96 },
  { name: 'Contract Review', requests: 34, approved: 29, rejected: 5, avgTime: 120 },
  { name: 'Access Request', requests: 78, approved: 71, rejected: 7, avgTime: 24 },
];

const mockReviewerData = [
  { name: 'John Smith', decisions: 89, approvals: 76, rejections: 13, avgResponse: 4.2 },
  { name: 'Jane Doe', decisions: 67, approvals: 58, rejections: 9, avgResponse: 6.8 },
  { name: 'Bob Johnson', decisions: 54, approvals: 48, rejections: 6, avgResponse: 3.1 },
  { name: 'Alice Brown', decisions: 43, approvals: 39, rejections: 4, avgResponse: 5.5 },
  { name: 'Mike Wilson', decisions: 38, approvals: 32, rejected: 6, avgResponse: 7.2 },
];

const mockPriorityData = [
  { name: 'Critical', value: 15, color: '#ef4444' },
  { name: 'High', value: 35, color: '#f97316' },
  { name: 'Medium', value: 125, color: '#3b82f6' },
  { name: 'Low', value: 75, color: '#6b7280' },
];

interface MetricsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

function MetricsCard({ title, value, change, changeType, icon: Icon, description }: MetricsCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change !== undefined && (
              <div className="flex items-center mt-1">
                {changeType === 'increase' ? (
                  <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                )}
                <span className={cn(
                  "text-xs",
                  changeType === 'increase' ? "text-green-600" : "text-red-600"
                )}>
                  {change}% from last month
                </span>
              </div>
            )}
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <div className="p-3 bg-blue-100 rounded-full">
            <Icon className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ApprovalAnalyticsProps {
  className?: string;
}

export function ApprovalAnalytics({ className }: ApprovalAnalyticsProps) {
  const [dateRange, setDateRange] = useState('30d');
  const [selectedWorkflow, setSelectedWorkflow] = useState('all');
  const [loading, setLoading] = useState(false);

  // Mock analytics data
  const [analyticsData, setAnalyticsData] = useState({
    totalRequests: 2847,
    approvedRequests: 2456,
    rejectedRequests: 391,
    avgCompletionTime: 48.5,
    approvalRate: 86.3,
    pendingRequests: 147,
    overdueRequests: 23,
    escalationRate: 8.2,
    onTimeCompletionRate: 78.9
  });

  const refreshData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  const exportData = () => {
    // Implementation for exporting analytics data
    console.log('Exporting analytics data...');
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Approval Analytics</h1>
          <p className="text-muted-foreground">Insights and performance metrics for approval workflows</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedWorkflow} onValueChange={setSelectedWorkflow}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Workflows</SelectItem>
              <SelectItem value="purchase">Purchase Approval</SelectItem>
              <SelectItem value="onboarding">Employee Onboarding</SelectItem>
              <SelectItem value="budget">Budget Amendment</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={refreshData} disabled={loading}>
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Refresh
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportData}>
                <FileText className="h-4 w-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportData}>
                <BarChart className="h-4 w-4 mr-2" />
                Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricsCard
          title="Total Requests"
          value={analyticsData.totalRequests.toLocaleString()}
          change={12.5}
          changeType="increase"
          icon={FileText}
          description="This month"
        />
        
        <MetricsCard
          title="Approval Rate"
          value={`${analyticsData.approvalRate}%`}
          change={2.1}
          changeType="increase"
          icon={CheckCircle}
          description="vs last month"
        />
        
        <MetricsCard
          title="Avg. Completion Time"
          value={`${analyticsData.avgCompletionTime}h`}
          change={-5.3}
          changeType="decrease"
          icon={Timer}
          description="Improvement"
        />
        
        <MetricsCard
          title="Pending Requests"
          value={analyticsData.pendingRequests}
          change={8.7}
          changeType="increase"
          icon={Clock}
          description="Need attention"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                <p className="text-xl font-bold text-red-600">{analyticsData.overdueRequests}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Escalations</p>
                <p className="text-xl font-bold text-orange-600">{analyticsData.escalationRate}%</p>
              </div>
              <Activity className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">On-Time Rate</p>
                <p className="text-xl font-bold text-green-600">{analyticsData.onTimeCompletionRate}%</p>
              </div>
              <Target className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Reviewers</p>
                <p className="text-xl font-bold text-blue-600">47</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="reviewers">Reviewers</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Request Volume and Approval Rate */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Request Volume Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={mockTimeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="requests"
                      stackId="1"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Priority Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={mockPriorityData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {mockPriorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Completion Time Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Average Completion Time Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockTimeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="avgTime"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Workflow Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={mockWorkflowData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="approved" stackId="a" fill="#10b981" name="Approved" />
                  <Bar dataKey="rejected" stackId="a" fill="#ef4444" name="Rejected" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {mockWorkflowData.map((workflow) => (
              <Card key={workflow.name}>
                <CardHeader>
                  <CardTitle className="text-lg">{workflow.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Requests</span>
                    <span className="font-medium">{workflow.requests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Approved</span>
                    <span className="font-medium text-green-600">{workflow.approved}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Rejected</span>
                    <span className="font-medium text-red-600">{workflow.rejected}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Avg. Time</span>
                    <span className="font-medium">{workflow.avgTime}h</span>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Success Rate</span>
                      <span>{Math.round((workflow.approved / workflow.requests) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${(workflow.approved / workflow.requests) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reviewers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reviewer Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={mockReviewerData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="approvals" fill="#10b981" name="Approvals" />
                  <Bar dataKey="rejections" fill="#ef4444" name="Rejections" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockReviewerData.slice(0, 3).map((reviewer, index) => (
                    <div key={reviewer.name} className="flex items-center space-x-4">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-white font-medium",
                        index === 0 ? "bg-yellow-500" :
                        index === 1 ? "bg-gray-400" :
                        "bg-orange-500"
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{reviewer.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {reviewer.decisions} decisions • {reviewer.avgResponse}h avg response
                        </p>
                      </div>
                      <Badge variant="outline" className="text-green-600">
                        {Math.round((reviewer.approvals / reviewer.decisions) * 100)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Response Time Leaders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockReviewerData
                    .sort((a, b) => a.avgResponse - b.avgResponse)
                    .slice(0, 3)
                    .map((reviewer, index) => (
                    <div key={reviewer.name} className="flex items-center space-x-4">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-white font-medium",
                        index === 0 ? "bg-green-500" :
                        index === 1 ? "bg-blue-500" :
                        "bg-purple-500"
                      )}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{reviewer.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {reviewer.decisions} decisions • {Math.round((reviewer.approvals / reviewer.decisions) * 100)}% approval rate
                        </p>
                      </div>
                      <Badge variant="outline" className="text-blue-600">
                        {reviewer.avgResponse}h
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Approval Rate Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={mockTimeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="approved"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Approved"
                    />
                    <Line
                      type="monotone"
                      dataKey="rejected"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Rejected"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Request Volume by Day</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mockTimeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="requests" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">On-Time Completion</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">78.9%</span>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">First-Time Approval</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">65.2%</span>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Average Escalations</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">8.2%</span>
                    <TrendingDown className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">SLA Compliance</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">92.1%</span>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bottleneck Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Manager Review</span>
                    <span>34%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '34%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Finance Approval</span>
                    <span>28%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: '28%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Legal Review</span>
                    <span>18%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '18%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Improvement Opportunities</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Award className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Auto-approve low-risk requests</span>
                  </div>
                  <p className="text-xs text-muted-foreground ml-6">
                    Could reduce processing time by 25%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Timer className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">Implement reminders</span>
                  </div>
                  <p className="text-xs text-muted-foreground ml-6">
                    Reduce overdue approvals by 40%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-purple-600" />
                    <span className="text-sm">Cross-train reviewers</span>
                  </div>
                  <p className="text-xs text-muted-foreground ml-6">
                    Improve backup coverage by 60%
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
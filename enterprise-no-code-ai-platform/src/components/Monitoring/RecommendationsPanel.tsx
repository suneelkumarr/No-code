// Performance Recommendations Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Brain, TrendingUp, Clock, DollarSign, Target, CheckCircle, AlertCircle, Lightbulb } from 'lucide-react';

interface Recommendation {
  id: string;
  type: string;
  title: string;
  description: string;
  impactScore: number;
  effortScore: number;
  estimatedImprovement: number;
  roiEstimate: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected' | 'planned';
  prerequisites: string[];
  resourcesRequired: string[];
  implementationSteps: string[];
  createdAt: string;
  appliedAt?: string;
  results?: any;
}

interface RecommendationsPanelProps {
  timeRange: string;
}

const RecommendationsPanel: React.FC<RecommendationsPanelProps> = ({ timeRange }) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchRecommendations();
  }, [timeRange, filterPriority, filterStatus]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/recommendations?priority=${filterPriority}&status=${filterStatus}`);
      const data = await response.json();
      
      setRecommendations(data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      // Mock data
      setRecommendations(generateMockRecommendations());
    } finally {
      setLoading(false);
    }
  };

  const generateMockRecommendations = (): Recommendation[] => [
    {
      id: 'rec-1',
      type: 'caching',
      title: 'Implement Redis Caching Layer',
      description: 'Add Redis caching for frequently accessed data to reduce database load and improve response times',
      impactScore: 8.5,
      effortScore: 6.2,
      estimatedImprovement: 40.0,
      roiEstimate: 320,
      priority: 'high',
      status: 'pending',
      prerequisites: ['Redis server setup', 'Cache invalidation strategy'],
      resourcesRequired: ['Redis instance', 'Cache middleware implementation'],
      implementationSteps: [
        'Install and configure Redis server',
        'Implement cache middleware in application',
        'Define cache keys and TTL policies',
        'Implement cache warming strategies',
        'Monitor cache hit rates'
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'rec-2',
      type: 'database_optimization',
      title: 'Optimize Database Queries',
      description: 'Review and optimize slow database queries with proper indexing and query restructuring',
      impactScore: 7.8,
      effortScore: 4.5,
      estimatedImprovement: 25.0,
      roiEstimate: 180,
      priority: 'high',
      status: 'in_progress',
      prerequisites: ['Query performance analysis'],
      resourcesRequired: ['Database administrator', 'Query optimization tools'],
      implementationSteps: [
        'Analyze slow query logs',
        'Identify missing indexes',
        'Optimize query execution plans',
        'Implement database monitoring',
        'Validate performance improvements'
      ],
      createdAt: new Date(Date.now() - 172800000).toISOString()
    },
    {
      id: 'rec-3',
      type: 'load_balancing',
      title: 'Implement Load Balancing',
      description: 'Distribute traffic across multiple servers to improve performance and reliability',
      impactScore: 9.0,
      effortScore: 8.5,
      estimatedImprovement: 60.0,
      roiEstimate: 450,
      priority: 'critical',
      status: 'pending',
      prerequisites: ['Multiple server instances', 'Health check implementation'],
      resourcesRequired: ['Load balancer', 'Server instances', 'Infrastructure setup'],
      implementationSteps: [
        'Set up load balancer configuration',
        'Configure health checks',
        'Distribute traffic to backend servers',
        'Implement session affinity if needed',
        'Monitor load distribution'
      ],
      createdAt: new Date(Date.now() - 259200000).toISOString()
    },
    {
      id: 'rec-4',
      type: 'code_optimization',
      title: 'Optimize Application Code',
      description: 'Refactor inefficient code sections to improve response times and reduce resource usage',
      impactScore: 6.5,
      effortScore: 7.0,
      estimatedImprovement: 20.0,
      roiEstimate: 120,
      priority: 'medium',
      status: 'pending',
      prerequisites: ['Code performance analysis'],
      resourcesRequired: ['Senior developers', 'Performance profiling tools'],
      implementationSteps: [
        'Identify performance bottlenecks',
        'Refactor inefficient algorithms',
        'Optimize data structures',
        'Implement lazy loading',
        'Test performance improvements'
      ],
      createdAt: new Date(Date.now() - 345600000).toISOString()
    },
    {
      id: 'rec-5',
      type: 'cdn_implementation',
      title: 'Add Content Delivery Network',
      description: 'Implement CDN for static assets to reduce latency and improve global performance',
      impactScore: 7.2,
      effortScore: 5.8,
      estimatedImprovement: 35.0,
      roiEstimate: 280,
      priority: 'medium',
      status: 'completed',
      prerequisites: ['Static asset optimization'],
      resourcesRequired: ['CDN service', 'Asset migration'],
      implementationSteps: [
        'Configure CDN provider',
        'Migrate static assets to CDN',
        'Update asset URLs in application',
        'Implement cache invalidation',
        'Monitor performance improvements'
      ],
      createdAt: new Date(Date.now() - 432000000).toISOString(),
      appliedAt: new Date(Date.now() - 86400000).toISOString(),
      results: {
        responseTimeImprovement: 35.2,
        bandwidthSavings: 28.5,
        userSatisfactionScore: 4.2
      }
    }
  ];

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in_progress': return 'text-blue-600';
      case 'planned': return 'text-purple-600';
      case 'pending': return 'text-yellow-600';
      case 'rejected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      case 'planned': return <Target className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'rejected': return <AlertCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const handleApplyRecommendation = async (recommendationId: string) => {
    try {
      const response = await fetch(`/api/monitoring/recommendations/${recommendationId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        setRecommendations(recommendations.map(rec => 
          rec.id === recommendationId 
            ? { ...rec, status: 'in_progress' as const }
            : rec
        ));
      }
    } catch (error) {
      console.error('Error applying recommendation:', error);
      // Mock update
      setRecommendations(recommendations.map(rec => 
        rec.id === recommendationId 
          ? { ...rec, status: 'in_progress' as const }
          : rec
      ));
    }
  };

  const handleCompleteRecommendation = async (recommendationId: string) => {
    try {
      const response = await fetch(`/api/monitoring/recommendations/${recommendationId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        setRecommendations(recommendations.map(rec => 
          rec.id === recommendationId 
            ? { 
                ...rec, 
                status: 'completed' as const,
                appliedAt: new Date().toISOString()
              }
            : rec
        ));
      }
    } catch (error) {
      console.error('Error completing recommendation:', error);
      // Mock update
      setRecommendations(recommendations.map(rec => 
        rec.id === recommendationId 
          ? { 
              ...rec, 
              status: 'completed' as const,
              appliedAt: new Date().toISOString()
            }
          : rec
      ));
    }
  };

  const filteredRecommendations = recommendations.filter(rec => {
    const matchesPriority = filterPriority === 'all' || rec.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || rec.status === filterStatus;
    return matchesPriority && matchesStatus;
  });

  const stats = {
    total: recommendations.length,
    pending: recommendations.filter(r => r.status === 'pending').length,
    inProgress: recommendations.filter(r => r.status === 'in_progress').length,
    completed: recommendations.filter(r => r.status === 'completed').length,
    potentialSavings: recommendations.reduce((sum, r) => sum + r.roiEstimate, 0)
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Recommendations</CardTitle>
          <CardDescription>Loading recommendations...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Performance Recommendations
              </CardTitle>
              <CardDescription>
                AI-powered suggestions to improve system performance
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-green-600">
              <Lightbulb className="h-3 w-3 mr-1" />
              {stats.total} Total
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">${stats.potentialSavings}</div>
              <div className="text-sm text-gray-600">Potential Savings</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-4">
            <select 
              value={filterPriority} 
              onChange={(e) => setFilterPriority(e.target.value)}
              className="text-sm border rounded px-3 py-1"
            >
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border rounded px-3 py-1"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="planned">Planned</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Recommendation</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Impact vs Effort</TableHead>
                <TableHead>Est. Improvement</TableHead>
                <TableHead>ROI</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecommendations.map((recommendation) => (
                <TableRow key={recommendation.id}>
                  <TableCell>
                    <div className="space-y-2">
                      <div>
                        <div className="font-medium">{recommendation.title}</div>
                        <div className="text-sm text-gray-600 max-w-md">{recommendation.description}</div>
                      </div>
                      <div className="flex gap-2">
                        {recommendation.prerequisites.slice(0, 2).map((prereq, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {prereq}
                          </Badge>
                        ))}
                        {recommendation.prerequisites.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{recommendation.prerequisites.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getPriorityColor(recommendation.priority)}>
                      {recommendation.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm w-12">Impact:</span>
                        <Progress value={recommendation.impactScore * 10} className="flex-1 h-2" />
                        <span className="text-sm font-medium">{recommendation.impactScore.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm w-12">Effort:</span>
                        <Progress value={recommendation.effortScore * 10} className="flex-1 h-2" />
                        <span className="text-sm font-medium">{recommendation.effortScore.toFixed(1)}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">
                        {recommendation.estimatedImprovement.toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-600">improvement</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="font-bold">${recommendation.roiEstimate}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(recommendation.status)}
                      <span className={`text-sm font-medium ${getStatusColor(recommendation.status)}`}>
                        {recommendation.status.replace('_', ' ')}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {recommendation.status === 'pending' && (
                        <Button 
                          size="sm"
                          onClick={() => handleApplyRecommendation(recommendation.id)}
                        >
                          Apply
                        </Button>
                      )}
                      {recommendation.status === 'in_progress' && (
                        <Button 
                          size="sm"
                          onClick={() => handleCompleteRecommendation(recommendation.id)}
                        >
                          Complete
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed View for Selected Recommendation */}
      {filteredRecommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Implementation Guide: {filteredRecommendations[0].title}</CardTitle>
            <CardDescription>Step-by-step implementation instructions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Implementation Steps */}
              <div>
                <h4 className="font-medium mb-2">Implementation Steps</h4>
                <div className="space-y-2">
                  {filteredRecommendations[0].implementationSteps.map((step, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="text-sm">{step}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resources Required */}
              <div>
                <h4 className="font-medium mb-2">Resources Required</h4>
                <div className="flex flex-wrap gap-2">
                  {filteredRecommendations[0].resourcesRequired.map((resource, index) => (
                    <Badge key={index} variant="secondary">{resource}</Badge>
                  ))}
                </div>
              </div>

              {/* Prerequisites */}
              <div>
                <h4 className="font-medium mb-2">Prerequisites</h4>
                <div className="flex flex-wrap gap-2">
                  {filteredRecommendations[0].prerequisites.map((prereq, index) => (
                    <Badge key={index} variant="outline">{prereq}</Badge>
                  ))}
                </div>
              </div>

              {/* Results if completed */}
              {filteredRecommendations[0].status === 'completed' && filteredRecommendations[0].results && (
                <div>
                  <h4 className="font-medium mb-2">Implementation Results</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-green-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {filteredRecommendations[0].results.responseTimeImprovement.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Response Time Improvement</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {filteredRecommendations[0].results.bandwidthSavings.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Bandwidth Savings</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {filteredRecommendations[0].results.userSatisfactionScore.toFixed(1)}/5
                      </div>
                      <div className="text-sm text-gray-600">User Satisfaction</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RecommendationsPanel;
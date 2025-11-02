import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  Search,
  User,
  Flag,
  Eye,
  CheckCircle,
  XCircle,
  Activity,
  Zap,
  Target
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FlaggedActivity {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  pattern_type: string;
  pattern_name: string;
  activity_type: string;
  confidence_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'investigating' | 'confirmed' | 'dismissed' | 'resolved';
  activity_data: any;
  created_at: string;
  investigation_notes?: string;
  investigator_id?: string;
}

interface SuspiciousPattern {
  id: string;
  name: string;
  description: string;
  pattern_type: string;
  confidence_threshold: number;
  detection_rules: any;
  enabled: boolean;
  total_triggers: number;
  last_triggered?: string;
}

interface FraudRiskScore {
  user_id: string;
  user_name: string;
  risk_score: number;
  risk_factors: any[];
  last_updated: string;
  entity_type: string;
}

export function FraudDetectionPanel() {
  const [flaggedActivities, setFlaggedActivities] = useState<FlaggedActivity[]>([]);
  const [suspiciousPatterns, setSuspiciousPatterns] = useState<SuspiciousPattern[]>([]);
  const [fraudRiskScores, setFraudRiskScores] = useState<FraudRiskScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState<FlaggedActivity | null>(null);
  const [investigationNotes, setInvestigationNotes] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchFraudData();
  }, []);

  const fetchFraudData = async () => {
    try {
      // In a real implementation, this would call the API
      const mockFlaggedActivities: FlaggedActivity[] = [
        {
          id: '1',
          user_id: 'user-123',
          user_name: 'John Doe',
          user_email: 'john@example.com',
          pattern_type: 'rapid_submission',
          pattern_name: 'Rapid Content Submission',
          activity_type: 'content_submission',
          confidence_score: 0.85,
          risk_level: 'high',
          status: 'investigating',
          activity_data: { submissions_in_hour: 15 },
          created_at: '2024-01-15T14:30:00Z',
          investigation_notes: 'User submitted 15 pieces of content in the last hour',
          investigator_id: 'mod-1'
        },
        {
          id: '2',
          user_id: 'user-456',
          user_name: 'Jane Smith',
          user_email: 'jane@example.com',
          pattern_type: 'duplicate_content',
          pattern_name: 'Duplicate Content Detection',
          activity_type: 'content_submission',
          confidence_score: 0.92,
          risk_level: 'critical',
          status: 'active',
          activity_data: { similar_content_count: 8 },
          created_at: '2024-01-15T13:45:00Z'
        },
        {
          id: '3',
          user_id: 'user-789',
          user_name: 'Bob Wilson',
          user_email: 'bob@example.com',
          pattern_type: 'bot_activity',
          pattern_name: 'Bot-like Behavior',
          activity_type: 'account_action',
          confidence_score: 0.78,
          risk_level: 'medium',
          status: 'resolved',
          activity_data: { automated_actions: 25 },
          created_at: '2024-01-15T12:20:00Z'
        },
        {
          id: '4',
          user_id: 'user-101',
          user_name: 'Alice Brown',
          user_email: 'alice@example.com',
          pattern_type: 'coordinated_behavior',
          pattern_name: 'Coordinated Review Activity',
          activity_type: 'review',
          confidence_score: 0.65,
          risk_level: 'low',
          status: 'dismissed',
          activity_data: { suspicious_patterns: 3 },
          created_at: '2024-01-15T11:10:00Z'
        }
      ];

      const mockSuspiciousPatterns: SuspiciousPattern[] = [
        {
          id: '1',
          name: 'Rapid Content Submission',
          description: 'Detects users who submit content at an unusually high frequency',
          pattern_type: 'rapid_submission',
          confidence_threshold: 0.7,
          detection_rules: { max_submissions_per_hour: 10 },
          enabled: true,
          total_triggers: 23,
          last_triggered: '2024-01-15T14:30:00Z'
        },
        {
          id: '2',
          name: 'Duplicate Content Detection',
          description: 'Identifies content that appears to be duplicated or plagiarized',
          pattern_type: 'duplicate_content',
          confidence_threshold: 0.8,
          detection_rules: { similarity_threshold: 0.85 },
          enabled: true,
          total_triggers: 15,
          last_triggered: '2024-01-15T13:45:00Z'
        },
        {
          id: '3',
          name: 'Bot Activity Detection',
          description: 'Recognizes automated or bot-like user behavior patterns',
          pattern_type: 'bot_activity',
          confidence_threshold: 0.75,
          detection_rules: { action_frequency_threshold: 20 },
          enabled: true,
          total_triggers: 8,
          last_triggered: '2024-01-15T12:20:00Z'
        },
        {
          id: '4',
          name: 'Coordinated Behavior',
          description: 'Detects potentially coordinated activities between multiple users',
          pattern_type: 'coordinated_behavior',
          confidence_threshold: 0.8,
          detection_rules: { network_analysis: true },
          enabled: false,
          total_triggers: 2,
          last_triggered: '2024-01-15T11:10:00Z'
        }
      ];

      const mockFraudRiskScores: FraudRiskScore[] = [
        {
          user_id: 'user-123',
          user_name: 'John Doe',
          risk_score: 0.85,
          risk_factors: [
            { factor: 'rapid_submission', score: 0.5 },
            { factor: 'suspicious_timing', score: 0.35 }
          ],
          last_updated: '2024-01-15T14:30:00Z',
          entity_type: 'user'
        },
        {
          user_id: 'user-456',
          user_name: 'Jane Smith',
          risk_score: 0.92,
          risk_factors: [
            { factor: 'duplicate_content', score: 0.6 },
            { factor: 'copyright_violation', score: 0.32 }
          ],
          last_updated: '2024-01-15T13:45:00Z',
          entity_type: 'user'
        },
        {
          user_id: 'user-789',
          user_name: 'Bob Wilson',
          risk_score: 0.78,
          risk_factors: [
            { factor: 'bot_activity', score: 0.45 },
            { factor: 'automated_interactions', score: 0.33 }
          ],
          last_updated: '2024-01-15T12:20:00Z',
          entity_type: 'user'
        }
      ];

      setFlaggedActivities(mockFlaggedActivities);
      setSuspiciousPatterns(mockSuspiciousPatterns);
      setFraudRiskScores(mockFraudRiskScores);
    } catch (error) {
      console.error('Failed to fetch fraud detection data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600';
      case 'investigating': return 'text-yellow-600';
      case 'confirmed': return 'text-orange-600';
      case 'resolved': return 'text-green-600';
      case 'dismissed': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const handleInvestigateActivity = (activity: FlaggedActivity) => {
    setSelectedActivity(activity);
    setInvestigationNotes(activity.investigation_notes || '');
  };

  const handleUpdateActivityStatus = async (activityId: string, newStatus: string, notes?: string) => {
    try {
      // In a real implementation, this would call the API
      setFlaggedActivities(prev => 
        prev.map(activity => 
          activity.id === activityId 
            ? { ...activity, status: newStatus as any, investigation_notes: notes || activity.investigation_notes }
            : activity
        )
      );
      setSelectedActivity(null);
    } catch (error) {
      console.error('Failed to update activity status:', error);
    }
  };

  const handleTogglePattern = async (patternId: string, enabled: boolean) => {
    try {
      // In a real implementation, this would call the API
      setSuspiciousPatterns(prev => 
        prev.map(pattern => 
          pattern.id === patternId ? { ...pattern, enabled } : pattern
        )
      );
    } catch (error) {
      console.error('Failed to toggle pattern:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Fraud Detection & Security</h1>
          <p className="text-muted-foreground">
            Monitor suspicious activities and manage fraud prevention
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Target className="h-4 w-4 mr-2" />
            Configure Rules
          </Button>
          <Button>
            <Zap className="h-4 w-4 mr-2" />
            Run Scan
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {flaggedActivities.filter(a => a.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investigating</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {flaggedActivities.filter(a => a.status === 'investigating').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Under review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Users</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {fraudRiskScores.filter(u => u.risk_score > 0.7).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Risk score &gt; 70%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Patterns Active</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {suspiciousPatterns.filter(p => p.enabled).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Detection rules enabled
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activities">Flagged Activities</TabsTrigger>
          <TabsTrigger value="patterns">Detection Patterns</TabsTrigger>
          <TabsTrigger value="risk-scores">Risk Scores</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Threats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Recent Threats
                </CardTitle>
                <CardDescription>
                  Latest suspicious activities detected
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {flaggedActivities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <User className="h-5 w-5 text-red-600" />
                      <div>
                        <p className="font-medium">{activity.user_name}</p>
                        <p className="text-sm text-gray-600">
                          {activity.pattern_name} ({(activity.confidence_score * 100).toFixed(0)}%)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getRiskLevelColor(activity.risk_level)}>
                        {activity.risk_level}
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleInvestigateActivity(activity)}
                      >
                        Investigate
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Risk Score Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Risk Score Distribution
                </CardTitle>
                <CardDescription>
                  User risk level breakdown
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Critical (90-100%)</span>
                    <span>{fraudRiskScores.filter(u => u.risk_score > 0.9).length} users</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${(fraudRiskScores.filter(u => u.risk_score > 0.9).length / fraudRiskScores.length) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>High (70-89%)</span>
                    <span>{fraudRiskScores.filter(u => u.risk_score > 0.7 && u.risk_score <= 0.9).length} users</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(fraudRiskScores.filter(u => u.risk_score > 0.7 && u.risk_score <= 0.9).length / fraudRiskScores.length) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Medium (50-69%)</span>
                    <span>{fraudRiskScores.filter(u => u.risk_score > 0.5 && u.risk_score <= 0.7).length} users</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${(fraudRiskScores.filter(u => u.risk_score > 0.5 && u.risk_score <= 0.7).length / fraudRiskScores.length) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Low (0-49%)</span>
                    <span>{fraudRiskScores.filter(u => u.risk_score <= 0.5).length} users</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(fraudRiskScores.filter(u => u.risk_score <= 0.5).length / fraudRiskScores.length) * 100}%` }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Flag className="h-5 w-5 mr-2" />
                Flagged Activities
              </CardTitle>
              <CardDescription>
                Suspicious activities requiring investigation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {flaggedActivities.map((activity) => (
                  <div key={activity.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5" />
                        <div>
                          <p className="font-medium">{activity.user_name}</p>
                          <p className="text-sm text-muted-foreground">{activity.user_email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getRiskLevelColor(activity.risk_level)}>
                          {activity.risk_level} risk
                        </Badge>
                        <span className={getStatusColor(activity.status)}>
                          {activity.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium">Pattern:</span>
                        <p className="text-sm">{activity.pattern_name}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Confidence:</span>
                        <p className="text-sm">{(activity.confidence_score * 100).toFixed(1)}%</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Activity Type:</span>
                        <p className="text-sm">{activity.activity_type}</p>
                      </div>
                    </div>

                    {activity.activity_data && (
                      <div className="mb-3">
                        <span className="text-sm font-medium">Details:</span>
                        <pre className="text-sm bg-gray-50 p-2 rounded mt-1">
                          {JSON.stringify(activity.activity_data, null, 2)}
                        </pre>
                      </div>
                    )}

                    {activity.investigation_notes && (
                      <div className="mb-3">
                        <span className="text-sm font-medium">Investigation Notes:</span>
                        <p className="text-sm mt-1">{activity.investigation_notes}</p>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      {activity.status === 'active' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleInvestigateActivity(activity)}
                        >
                          Investigate
                        </Button>
                      )}
                      {activity.status === 'investigating' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleUpdateActivityStatus(activity.id, 'confirmed')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Confirm
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleUpdateActivityStatus(activity.id, 'dismissed')}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Dismiss
                          </Button>
                        </>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleUpdateActivityStatus(activity.id, 'resolved')}
                      >
                        Mark Resolved
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Detection Patterns
              </CardTitle>
              <CardDescription>
                Configure and monitor fraud detection patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {suspiciousPatterns.map((pattern) => (
                  <div key={pattern.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{pattern.name}</h3>
                        <p className="text-sm text-muted-foreground">{pattern.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={pattern.enabled ? 'default' : 'secondary'}>
                          {pattern.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTogglePattern(pattern.id, !pattern.enabled)}
                        >
                          {pattern.enabled ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <span className="text-sm font-medium">Type:</span>
                        <p className="text-sm capitalize">{pattern.pattern_type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Threshold:</span>
                        <p className="text-sm">{(pattern.confidence_threshold * 100).toFixed(0)}%</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Total Triggers:</span>
                        <p className="text-sm">{pattern.total_triggers}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Last Triggered:</span>
                        <p className="text-sm">
                          {pattern.last_triggered ? new Date(pattern.last_triggered).toLocaleDateString() : 'Never'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <span className="text-sm font-medium">Detection Rules:</span>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-1">
                        {JSON.stringify(pattern.detection_rules, null, 2)}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk-scores" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                User Risk Scores
              </CardTitle>
              <CardDescription>
                Individual user risk assessment and factors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {fraudRiskScores.map((user) => (
                  <div key={user.user_id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{user.user_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Last updated: {new Date(user.last_updated).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {(user.risk_score * 100).toFixed(0)}%
                        </div>
                        <Badge variant={getRiskLevelColor(user.risk_score > 0.8 ? 'critical' : user.risk_score > 0.6 ? 'high' : user.risk_score > 0.4 ? 'medium' : 'low')}>
                          {user.risk_score > 0.8 ? 'Critical' : user.risk_score > 0.6 ? 'High' : user.risk_score > 0.4 ? 'Medium' : 'Low'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-sm font-medium">Risk Factors:</span>
                      <div className="mt-2 space-y-2">
                        {user.risk_factors.map((factor, index) => (
                          <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span className="text-sm capitalize">
                              {factor.factor.replace('_', ' ')}
                            </span>
                            <div className="flex items-center space-x-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-red-500 h-2 rounded-full" 
                                  style={{ width: `${factor.score * 100}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium">
                                {(factor.score * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Investigation Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <h3 className="text-lg font-semibold mb-4">Investigate Activity</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Investigation Notes</label>
                <Textarea
                  value={investigationNotes}
                  onChange={(e) => setInvestigationNotes(e.target.value)}
                  placeholder="Add investigation notes..."
                  rows={4}
                />
              </div>
              
              <div className="flex items-center justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedActivity(null)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleUpdateActivityStatus(selectedActivity.id, 'investigating', investigationNotes)}
                >
                  Start Investigation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
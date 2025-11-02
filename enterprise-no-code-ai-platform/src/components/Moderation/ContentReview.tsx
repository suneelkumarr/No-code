import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  User, 
  Calendar, 
  Shield, 
  Flag, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Clock,
  Eye,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  Scale
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ContentItem {
  id: string;
  title: string;
  content_type: string;
  content_body: string;
  author_id: string;
  author_name: string;
  author_email: string;
  created_at: string;
  updated_at: string;
  quality_score: number;
  status: string;
  moderation_priority: string;
  tags: string[];
  language: string;
  file_path?: string;
  metadata?: any;
}

interface ScanResult {
  rule_type: string;
  confidence_score: number;
  detected_issues: any[];
  severity: string;
  flagged_content: any;
}

interface QualityMetric {
  metric_type: string;
  metric_value: number;
  max_value: number;
  calculation_method: string;
}

export function ContentReview({ contentId, onClose }: { contentId: string; onClose: () => void }) {
  const [content, setContent] = useState<ContentItem | null>(null);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewNotes, setReviewNotes] = useState('');
  const [confidenceScore, setConfidenceScore] = useState(5);
  const [decision, setDecision] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (contentId) {
      fetchContentDetails();
    }
  }, [contentId]);

  const fetchContentDetails = async () => {
    try {
      // In a real implementation, this would call the API
      const mockContent: ContentItem = {
        id: contentId,
        title: 'Getting Started with Machine Learning',
        content_type: 'Tutorial',
        content_body: `# Getting Started with Machine Learning

Machine learning is a powerful field that allows computers to learn from data without being explicitly programmed. In this comprehensive guide, we'll explore the fundamental concepts and practical applications of ML.

## What is Machine Learning?

Machine learning is a subset of artificial intelligence (AI) that provides systems the ability to automatically learn and improve from experience without being explicitly programmed. ML focuses on the development of computer programs that can access data and use it to learn for themselves.

## Types of Machine Learning

1. **Supervised Learning**: Learning with labeled training data
2. **Unsupervised Learning**: Finding patterns in data without labels
3. **Reinforcement Learning**: Learning through interaction with environment

## Getting Started

To begin your machine learning journey, you'll need to:

- Learn Python programming
- Understand statistics and linear algebra
- Familiarize yourself with popular ML libraries like scikit-learn
- Practice with real datasets

## Common Algorithms

- Linear Regression
- Decision Trees
- Random Forest
- Neural Networks
- Support Vector Machines

This guide provides a solid foundation for anyone looking to enter the exciting world of machine learning.`,
        author_id: 'user-123',
        author_name: 'Alice Johnson',
        author_email: 'alice@example.com',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z',
        quality_score: 0.85,
        status: 'pending',
        moderation_priority: 'high',
        tags: ['tutorial', 'machine-learning', 'beginner'],
        language: 'en'
      };

      const mockScanResults: ScanResult[] = [
        {
          rule_type: 'profanity',
          confidence_score: 0.1,
          detected_issues: [],
          severity: 'none',
          flagged_content: {}
        },
        {
          rule_type: 'spam',
          confidence_score: 0.3,
          detected_issues: [
            {
              type: 'excessive_capitalization',
              ratio: 0.15,
              severity: 'low'
            }
          ],
          severity: 'low',
          flagged_content: {}
        },
        {
          rule_type: 'harassment',
          confidence_score: 0.05,
          detected_issues: [],
          severity: 'none',
          flagged_content: {}
        },
        {
          rule_type: 'misinformation',
          confidence_score: 0.2,
          detected_issues: [],
          severity: 'none',
          flagged_content: {}
        }
      ];

      const mockQualityMetrics: QualityMetric[] = [
        {
          metric_type: 'readability',
          metric_value: 0.87,
          max_value: 1.0,
          calculation_method: 'automated'
        },
        {
          metric_type: 'completeness',
          metric_value: 0.92,
          max_value: 1.0,
          calculation_method: 'automated'
        },
        {
          metric_type: 'originality',
          metric_value: 0.78,
          max_value: 1.0,
          calculation_method: 'system_calculation'
        },
        {
          metric_type: 'engagement',
          metric_value: 0.83,
          max_value: 1.0,
          calculation_method: 'automated'
        }
      ];

      setContent(mockContent);
      setScanResults(mockScanResults);
      setQualityMetrics(mockQualityMetrics);
    } catch (error) {
      console.error('Failed to fetch content details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      case 'none': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getScanTypeIcon = (ruleType: string) => {
    switch (ruleType) {
      case 'profanity': return <MessageSquare className="h-4 w-4" />;
      case 'spam': return <Flag className="h-4 w-4" />;
      case 'harassment': return <AlertTriangle className="h-4 w-4" />;
      case 'misinformation': return <AlertCircle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const handleSubmitReview = async () => {
    if (!decision) {
      alert('Please select a decision');
      return;
    }

    setSaving(true);
    try {
      // In a real implementation, this would submit the review
      console.log('Submitting review:', {
        contentId,
        decision,
        reviewNotes,
        confidenceScore
      });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onClose();
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestChanges = () => {
    setDecision('request_changes');
    handleSubmitReview();
  };

  const handleEscalate = () => {
    setDecision('escalate');
    handleSubmitReview();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Content not found</p>
        <Button onClick={onClose} className="mt-4">Close</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Content Review</h1>
          <p className="text-muted-foreground">Review and moderate content item</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={content.moderation_priority === 'critical' ? 'destructive' : 'default'}>
            {content.moderation_priority} priority
          </Badge>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Content Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Content Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold mb-2">{content.title}</h2>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    {content.author_name}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {new Date(content.created_at).toLocaleDateString()}
                  </span>
                  <Badge variant="outline">{content.content_type}</Badge>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="font-medium mb-2">Content Body</h3>
                <div className="prose max-w-none p-4 bg-gray-50 rounded-lg">
                  <div dangerouslySetInnerHTML={{ 
                    __html: content.content_body.replace(/\n/g, '<br>') 
                  }} />
                </div>
              </div>

              {content.tags && content.tags.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {content.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Content Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Content Analysis
              </CardTitle>
              <CardDescription>
                Automated scanning results and quality metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="scans" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="scans">Automated Scans</TabsTrigger>
                  <TabsTrigger value="quality">Quality Metrics</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                
                <TabsContent value="scans" className="space-y-4">
                  {scanResults.map((result, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getScanTypeIcon(result.rule_type)}
                          <span className="font-medium capitalize">
                            {result.rule_type.replace('_', ' ')} Detection
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            {(result.confidence_score * 100).toFixed(1)}%
                          </span>
                          <Badge className={getSeverityColor(result.severity)}>
                            {result.severity}
                          </Badge>
                        </div>
                      </div>
                      
                      <Progress 
                        value={result.confidence_score * 100} 
                        className="mb-2" 
                      />
                      
                      {result.detected_issues.length > 0 && (
                        <div className="space-y-1">
                          {result.detected_issues.map((issue, issueIndex) => (
                            <div key={issueIndex} className="text-sm">
                              • {issue.type}: {issue.description || 'Detected issue'}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </TabsContent>
                
                <TabsContent value="quality" className="space-y-4">
                  {qualityMetrics.map((metric, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium capitalize">
                          {metric.metric_type.replace('_', ' ')}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {(metric.metric_value * 100).toFixed(0)}% • {metric.calculation_method}
                        </span>
                      </div>
                      <Progress value={metric.metric_value * 100} />
                    </div>
                  ))}
                  
                  <div className="border rounded-lg p-4 bg-blue-50">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Overall Quality Score</span>
                      <span className="text-lg font-bold text-blue-600">
                        {(content.quality_score * 100).toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={content.quality_score * 100} className="mt-2" />
                  </div>
                </TabsContent>
                
                <TabsContent value="history">
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4" />
                    <p>No review history available</p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Review Panel */}
        <div className="space-y-6">
          {/* Author Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Author Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="font-medium">{content.author_name}</div>
                <div className="text-sm text-muted-foreground">{content.author_email}</div>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Content Quality:</span>
                  <span>{(content.quality_score * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Language:</span>
                  <span>{content.language.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(content.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Decision Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Scale className="h-5 w-5 mr-2" />
                Make Decision
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Decision</label>
                <Select value={decision} onValueChange={setDecision}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select decision" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approve">
                      <div className="flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                        Approve
                      </div>
                    </SelectItem>
                    <SelectItem value="reject">
                      <div className="flex items-center">
                        <XCircle className="h-4 w-4 mr-2 text-red-600" />
                        Reject
                      </div>
                    </SelectItem>
                    <SelectItem value="flag">
                      <div className="flex items-center">
                        <Flag className="h-4 w-4 mr-2 text-orange-600" />
                        Flag for Review
                      </div>
                    </SelectItem>
                    <SelectItem value="escalate">
                      <div className="flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-purple-600" />
                        Escalate
                      </div>
                    </SelectItem>
                    <SelectItem value="request_changes">
                      <div className="flex items-center">
                        <MessageSquare className="h-4 w-4 mr-2 text-blue-600" />
                        Request Changes
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Confidence Score (1-10)
                </label>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={confidenceScore}
                    onChange={(e) => setConfidenceScore(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Low</span>
                    <span className="font-medium">{confidenceScore}/10</span>
                    <span>High</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Review Notes</label>
                <Textarea
                  placeholder="Add your review notes, feedback, or reasoning..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Button 
                  onClick={handleSubmitReview}
                  disabled={!decision || saving}
                  className="w-full"
                >
                  {saving ? 'Submitting...' : 'Submit Review'}
                </Button>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleRequestChanges}
                    disabled={saving}
                  >
                    Request Changes
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleEscalate}
                    disabled={saving}
                  >
                    Escalate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Total Scans:</span>
                <span>{scanResults.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Issues Found:</span>
                <span>
                  {scanResults.reduce((sum, result) => sum + result.detected_issues.length, 0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>High Risk:</span>
                <span className="text-red-600">
                  {scanResults.filter(r => r.severity === 'high' || r.severity === 'critical').length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Review Priority:</span>
                <Badge variant={content.moderation_priority === 'critical' ? 'destructive' : 'default'}>
                  {content.moderation_priority}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
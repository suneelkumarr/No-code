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
import { Textarea } from '@/components/ui/textarea';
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
  Eye,
  Star,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Heart,
  ThumbsDown,
} from 'lucide-react';

const FeedbackCollector: React.FC = () => {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    // Mock feedback data
    setFeedback([
      {
        id: 1,
        feedback_type: 'nps',
        nps_score: 9,
        feedback_text: 'Great product! Really love the new features.',
        sentiment_score: 0.8,
        is_actionable: false,
        created_at: '2025-01-15T10:30:00Z'
      },
      {
        id: 2,
        feedback_type: 'rating',
        rating_value: 4,
        feedback_text: 'The interface could be more intuitive',
        sentiment_score: -0.2,
        is_actionable: true,
        created_at: '2025-01-15T11:15:00Z'
      },
      {
        id: 3,
        feedback_type: 'comment',
        feedback_text: 'Feature request: dark mode please!',
        sentiment_score: 0.1,
        is_actionable: true,
        created_at: '2025-01-15T12:00:00Z'
      }
    ]);
  }, []);

  const calculateNPS = () => {
    const npsFeedback = feedback.filter(f => f.feedback_type === 'nps' && f.nps_score !== null);
    if (npsFeedback.length === 0) return 0;
    
    const promoters = npsFeedback.filter(f => f.nps_score >= 9).length;
    const detractors = npsFeedback.filter(f => f.nps_score <= 6).length;
    const total = npsFeedback.length;
    
    return Math.round(((promoters - detractors) / total) * 100);
  };

  const getSentimentColor = (score: number) => {
    if (score > 0.3) return 'text-green-600';
    if (score < -0.3) return 'text-red-600';
    return 'text-yellow-600';
  };

  const submitFeedback = () => {
    // Mock submit
    console.log('Submitting feedback:', { npsScore, feedbackText });
    setShowFeedbackDialog(false);
    setNpsScore(null);
    setFeedbackText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                User Feedback Collection
              </CardTitle>
              <CardDescription>
                Collect and analyze user feedback and NPS scores
              </CardDescription>
            </div>
            
            <Dialog open={showFeedbackDialog} onOpenChange={setShowFeedbackDialog}>
              <DialogTrigger asChild>
                <Button>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Collect Feedback
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Share Your Feedback</DialogTitle>
                  <DialogDescription>
                    Help us improve by sharing your experience
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">How likely are you to recommend our product?</label>
                    <div className="flex gap-2 mt-2">
                      {Array.from({ length: 11 }, (_, i) => (
                        <button
                          key={i}
                          onClick={() => setNpsScore(i)}
                          className={`w-8 h-8 rounded-full border-2 text-sm font-medium ${
                            npsScore === i 
                              ? 'border-blue-500 bg-blue-500 text-white' 
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {i}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Not likely</span>
                      <span>Very likely</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Additional comments (optional)</label>
                    <Textarea
                      placeholder="Tell us more about your experience..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  
                  <Button onClick={submitFeedback} className="w-full">
                    Submit Feedback
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* NPS Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">NPS Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{calculateNPS()}</div>
            <p className="text-xs text-muted-foreground">
              Net Promoter Score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{feedback.length}</div>
            <p className="text-xs text-muted-foreground">
              Responses received
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {feedback.filter(f => f.rating_value).length > 0 
                ? (feedback.filter(f => f.rating_value).reduce((sum, f) => sum + f.rating_value, 0) / feedback.filter(f => f.rating_value).length).toFixed(1)
                : '0.0'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Average rating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Actionable</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {feedback.filter(f => f.is_actionable).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Needs attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Feedback List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Score/Rating</TableHead>
                <TableHead>Feedback</TableHead>
                <TableHead>Sentiment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feedback.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {item.feedback_type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.nps_score !== null && (
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">{item.nps_score}/10</span>
                      </div>
                    )}
                    {item.rating_value && (
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < item.rating_value ? 'text-yellow-500 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate" title={item.feedback_text}>
                      {item.feedback_text}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className={`flex items-center gap-1 ${getSentimentColor(item.sentiment_score)}`}>
                      {item.sentiment_score > 0.3 ? (
                        <Heart className="h-4 w-4" />
                      ) : item.sentiment_score < -0.3 ? (
                        <ThumbsDown className="h-4 w-4" />
                      ) : (
                        <MessageSquare className="h-4 w-4" />
                      )}
                      <span className="text-sm">
                        {item.sentiment_score > 0.3 ? 'Positive' : 
                         item.sentiment_score < -0.3 ? 'Negative' : 'Neutral'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.is_actionable ? (
                      <Badge variant="destructive">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Action Needed
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Reviewed
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(item.created_at).toLocaleDateString()}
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

export default FeedbackCollector;
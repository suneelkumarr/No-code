import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  TestTube, 
  Users, 
  Plus, 
  Settings, 
  Mail, 
  Calendar,
  Download,
  Activity,
  MessageSquare,
  TrendingUp,
  Apple,
  PlayCircle,
  Smartphone,
  UserPlus,
  Eye,
  Trash2,
  Edit,
  Send
} from 'lucide-react';

interface BetaTest {
  id: string;
  appName: string;
  betaName: string;
  description: string;
  status: 'not_started' | 'internal_testing' | 'closed_beta' | 'open_beta' | 'completed';
  storeType: 'apple_app_store' | 'google_play_store';
  buildId: string;
  currentTesters: number;
  maxTesters: number;
  testFlightUrl?: string;
  testingUrl?: string;
  inviteCode?: string;
  feedbackEmail: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface BetaTester {
  id: string;
  betaTestId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  deviceInfo: {
    model: string;
    os: string;
    version: string;
  };
  status: 'invited' | 'joined' | 'active' | 'inactive';
  joinedAt?: string;
  lastActiveAt?: string;
  feedbackCount: number;
}

interface BetaFeedback {
  id: string;
  testerId: string;
  testerEmail: string;
  rating: number;
  comment: string;
  category: 'bug' | 'feature_request' | 'general' | 'ui_ux';
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
  appVersion: string;
}

const BetaTesting: React.FC = () => {
  const [betaTests, setBetaTests] = useState<BetaTest[]>([]);
  const [testers, setTesters] = useState<BetaTester[]>([]);
  const [feedback, setFeedback] = useState<BetaFeedback[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedTest, setSelectedTest] = useState<BetaTest | null>(null);
  const [loading, setLoading] = useState(true);

  const [newTestForm, setNewTestForm] = useState({
    appId: '',
    appName: '',
    betaName: '',
    description: '',
    storeType: 'apple_app_store' as 'apple_app_store' | 'google_play_store',
    buildId: '',
    isInternal: true,
    maxTesters: 10000,
    feedbackEmail: ''
  });

  const [inviteForm, setInviteForm] = useState({
    emails: '',
    message: '',
    sendImmediately: true
  });

  useEffect(() => {
    fetchBetaData();
  }, []);

  const fetchBetaData = async () => {
    try {
      // Simulate API call
      setTimeout(() => {
        setBetaTests([
          {
            id: '1',
            appName: 'TaskMaster Pro',
            betaName: 'TaskMaster v2.2 Beta',
            description: 'Testing new team collaboration features and improved UI',
            status: 'closed_beta',
            storeType: 'apple_app_store',
            buildId: '2.2.0-beta.1',
            currentTesters: 45,
            maxTesters: 100,
            testFlightUrl: 'https://testflight.apple.com/join/abc123',
            inviteCode: 'ABC123',
            feedbackEmail: 'feedback@taskmaster.com',
            createdAt: '2025-10-01',
            startedAt: '2025-10-05'
          },
          {
            id: '2',
            appName: 'BudgetTracker',
            betaName: 'BudgetTracker Internal Test',
            description: 'Internal testing of new budgeting algorithms',
            status: 'internal_testing',
            storeType: 'google_play_store',
            buildId: '1.6.0-internal',
            currentTesters: 12,
            maxTesters: 25,
            testingUrl: 'https://play.google.com/console/internal/testing/xyz789',
            feedbackEmail: 'beta@budgettracker.com',
            createdAt: '2025-10-10',
            startedAt: '2025-10-12'
          }
        ]);

        setTesters([
          {
            id: '1',
            betaTestId: '1',
            email: 'john.doe@example.com',
            firstName: 'John',
            lastName: 'Doe',
            deviceInfo: {
              model: 'iPhone 14 Pro',
              os: 'iOS',
              version: '17.0.1'
            },
            status: 'active',
            joinedAt: '2025-10-05',
            lastActiveAt: '2025-10-20',
            feedbackCount: 3
          },
          {
            id: '2',
            betaTestId: '1',
            email: 'jane.smith@example.com',
            firstName: 'Jane',
            lastName: 'Smith',
            deviceInfo: {
              model: 'iPhone 13',
              os: 'iOS',
              version: '16.6'
            },
            status: 'active',
            joinedAt: '2025-10-06',
            lastActiveAt: '2025-10-19',
            feedbackCount: 1
          }
        ]);

        setFeedback([
          {
            id: '1',
            testerId: '1',
            testerEmail: 'john.doe@example.com',
            rating: 4,
            comment: 'Great new features! The team chat is very intuitive.',
            category: 'general',
            status: 'new',
            createdAt: '2025-10-18',
            appVersion: '2.2.0-beta.1'
          },
          {
            id: '2',
            testerId: '2',
            testerEmail: 'jane.smith@example.com',
            rating: 3,
            comment: 'Found a bug with notifications not working properly on iOS 16.',
            category: 'bug',
            status: 'reviewed',
            createdAt: '2025-10-19',
            appVersion: '2.2.0-beta.1'
          }
        ]);

        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to fetch beta data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not_started': return 'bg-gray-100 text-gray-800';
      case 'internal_testing': return 'bg-purple-100 text-purple-800';
      case 'closed_beta': return 'bg-blue-100 text-blue-800';
      case 'open_beta': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-4 h-4" />;
      case 'google_play_store': return <PlayCircle className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  const handleCreateTest = async () => {
    try {
      const newTest: BetaTest = {
        id: Date.now().toString(),
        appName: newTestForm.appName,
        betaName: newTestForm.betaName,
        description: newTestForm.description,
        status: 'not_started',
        storeType: newTestForm.storeType,
        buildId: newTestForm.buildId,
        currentTesters: 0,
        maxTesters: newTestForm.maxTesters,
        feedbackEmail: newTestForm.feedbackEmail,
        createdAt: new Date().toISOString().split('T')[0],
        ...(newTestForm.storeType === 'apple_app_store' ? {
          testFlightUrl: `https://testflight.apple.com/join/${Math.random().toString(36).substr(2, 9)}`,
          inviteCode: Math.random().toString(36).substr(2, 9).toUpperCase()
        } : {
          testingUrl: `https://play.google.com/console/internal/testing/${Math.random().toString(36).substr(2, 9)}`
        })
      };

      setBetaTests(prev => [...prev, newTest]);
      setShowCreateDialog(false);
      setNewTestForm({
        appId: '',
        appName: '',
        betaName: '',
        description: '',
        storeType: 'apple_app_store',
        buildId: '',
        isInternal: true,
        maxTesters: 10000,
        feedbackEmail: ''
      });
    } catch (error) {
      console.error('Failed to create beta test:', error);
    }
  };

  const handleStartTest = async (testId: string) => {
    setBetaTests(prev => prev.map(test => 
      test.id === testId 
        ? { ...test, status: 'internal_testing', startedAt: new Date().toISOString().split('T')[0] }
        : test
    ));
  };

  const handleInviteTesters = async () => {
    if (!selectedTest) return;

    const emails = inviteForm.emails.split(',').map(email => email.trim()).filter(Boolean);
    
    // Simulate sending invitations
    emails.forEach((email, index) => {
      const newTester: BetaTester = {
        id: `${Date.now()}-${index}`,
        betaTestId: selectedTest.id,
        email,
        status: 'invited',
        deviceInfo: {
          model: 'Unknown',
          os: 'Unknown',
          version: 'Unknown'
        },
        feedbackCount: 0,
        joinedAt: new Date().toISOString()
      };
      
      setTesters(prev => [...prev, newTester]);
    });

    // Update current testers count
    setBetaTests(prev => prev.map(test =>
      test.id === selectedTest.id
        ? { ...test, currentTesters: test.currentTesters + emails.length }
        : test
    ));

    setShowInviteDialog(false);
    setInviteForm({ emails: '', message: '', sendImmediately: true });
    setSelectedTest(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Beta Testing</h2>
          <p className="text-gray-600 mt-1">
            Manage TestFlight and Google Play beta testing programs
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Beta Test
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Beta Test</DialogTitle>
              <DialogDescription>
                Set up a new beta testing program for your app
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="appName" className="text-right">
                  App Name
                </Label>
                <Input
                  id="appName"
                  value={newTestForm.appName}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, appName: e.target.value }))}
                  className="col-span-3"
                  placeholder="My Awesome App"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="betaName" className="text-right">
                  Beta Name
                </Label>
                <Input
                  id="betaName"
                  value={newTestForm.betaName}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, betaName: e.target.value }))}
                  className="col-span-3"
                  placeholder="v1.2 Beta"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="storeType" className="text-right">
                  Store
                </Label>
                <Select value={newTestForm.storeType} onValueChange={(value: 'apple_app_store' | 'google_play_store') => 
                  setNewTestForm(prev => ({ ...prev, storeType: value }))
                }>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apple_app_store">Apple App Store (TestFlight)</SelectItem>
                    <SelectItem value="google_play_store">Google Play Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="buildId" className="text-right">
                  Build ID
                </Label>
                <Input
                  id="buildId"
                  value={newTestForm.buildId}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, buildId: e.target.value }))}
                  className="col-span-3"
                  placeholder="1.2.0-beta.1"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="maxTesters" className="text-right">
                  Max Testers
                </Label>
                <Input
                  id="maxTesters"
                  type="number"
                  value={newTestForm.maxTesters}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, maxTesters: parseInt(e.target.value) || 10000 }))}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="feedbackEmail" className="text-right">
                  Feedback Email
                </Label>
                <Input
                  id="feedbackEmail"
                  type="email"
                  value={newTestForm.feedbackEmail}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, feedbackEmail: e.target.value }))}
                  className="col-span-3"
                  placeholder="beta@company.com"
                />
              </div>

              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={newTestForm.description}
                  onChange={(e) => setNewTestForm(prev => ({ ...prev, description: e.target.value }))}
                  className="col-span-3"
                  placeholder="Describe what's being tested in this beta..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" onClick={handleCreateTest}>
                Create Beta Test
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Beta Tests Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Tests</p>
                <p className="text-2xl font-bold text-gray-900">
                  {betaTests.filter(test => test.status !== 'completed').length}
                </p>
              </div>
              <TestTube className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Testers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {betaTests.reduce((sum, test) => sum + test.currentTesters, 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Feedback Items</p>
                <p className="text-2xl font-bold text-gray-900">{feedback.length}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {feedback.length > 0 ? (feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length).toFixed(1) : 'N/A'}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="tests" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tests">Beta Tests</TabsTrigger>
          <TabsTrigger value="testers">Testers</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="tests" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {betaTests.map((test) => (
              <Card key={test.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{test.betaName}</CardTitle>
                      <CardDescription>{test.appName}</CardDescription>
                    </div>
                    <Badge className={getStatusColor(test.status)}>
                      {test.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">{test.description}</p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Store:</span>
                    <div className="flex items-center space-x-2">
                      {getStoreIcon(test.storeType)}
                      <span>
                        {test.storeType === 'apple_app_store' ? 'TestFlight' : 'Play Console'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Build:</span>
                    <span className="font-medium">{test.buildId}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Testers:</span>
                    <span className="font-medium">
                      {test.currentTesters} / {test.maxTesters}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{width: `${(test.currentTesters / test.maxTesters) * 100}%`}}
                    ></div>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    {test.status === 'not_started' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleStartTest(test.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Activity className="w-3 h-3 mr-1" />
                        Start Test
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedTest(test);
                        setShowInviteDialog(true);
                      }}
                    >
                      <UserPlus className="w-3 h-3 mr-1" />
                      Invite Testers
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Eye className="w-3 h-3" />
                    </Button>
                  </div>

                  {(test.testFlightUrl || test.testingUrl) && (
                    <div className="text-xs text-gray-500 break-all">
                      {test.testFlightUrl || test.testingUrl}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="testers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Beta Testers</CardTitle>
              <CardDescription>Manage testers across all beta programs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testers.map((tester) => {
                  const test = betaTests.find(t => t.id === tester.betaTestId);
                  return (
                    <div key={tester.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {tester.firstName} {tester.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{tester.email}</p>
                          <p className="text-xs text-gray-500">
                            {tester.deviceInfo.model} • {tester.deviceInfo.os} {tester.deviceInfo.version}
                          </p>
                          <p className="text-xs text-gray-500">
                            Beta: {test?.betaName}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge 
                          variant={tester.status === 'active' ? 'default' : 'secondary'}
                          className="mb-2"
                        >
                          {tester.status}
                        </Badge>
                        <p className="text-sm text-gray-600">
                          {tester.feedbackCount} feedback items
                        </p>
                        {tester.lastActiveAt && (
                          <p className="text-xs text-gray-500">
                            Last active: {tester.lastActiveAt}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Beta Feedback</CardTitle>
              <CardDescription>Review and manage tester feedback</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feedback.map((item) => {
                  const tester = testers.find(t => t.id === item.testerId);
                  return (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <div className="flex text-yellow-400">
                              {'★'.repeat(item.rating)}
                              {'☆'.repeat(5 - item.rating)}
                            </div>
                            <Badge variant="outline">
                              {item.category}
                            </Badge>
                            <Badge 
                              variant={item.status === 'new' ? 'default' : 'secondary'}
                            >
                              {item.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            From: {tester?.email || item.testerEmail} • {item.createdAt}
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-gray-900 mb-2">{item.comment}</p>
                      
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-3 h-3 mr-1" />
                          Mark as Reviewed
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="w-3 h-3 mr-1" />
                          Reply
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite Testers Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Invite Testers</DialogTitle>
            <DialogDescription>
              Invite testers to join {selectedTest?.betaName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="emails">Email Addresses</Label>
              <Textarea
                id="emails"
                value={inviteForm.emails}
                onChange={(e) => setInviteForm(prev => ({ ...prev, emails: e.target.value }))}
                placeholder="Enter email addresses separated by commas..."
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="message">Personal Message (Optional)</Label>
              <Textarea
                id="message"
                value={inviteForm.message}
                onChange={(e) => setInviteForm(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Add a personal message to the invitation..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" onClick={handleInviteTesters}>
              <Send className="w-4 h-4 mr-2" />
              Send Invitations
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BetaTesting;
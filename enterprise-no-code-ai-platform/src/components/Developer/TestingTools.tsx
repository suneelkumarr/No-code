/**
 * Testing Tools Component
 * API testing and debugging tools for developers
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Square, 
  Plus, 
  Save, 
  Trash2,
  CheckCircle,
  AlertCircle,
  Clock,
  Code,
  Zap,
  Book,
  RefreshCw
} from 'lucide-react';

interface TestSuite {
  id: string;
  name: string;
  description: string;
  tests: TestCase[];
  status: 'active' | 'inactive' | 'archived';
  lastRunAt?: string;
  lastRunResult?: TestResult;
  createdAt: string;
}

interface TestCase {
  id: string;
  name: string;
  method: string;
  endpoint: string;
  headers: Record<string, string>;
  body?: string;
  expectedStatus?: number;
  expectedResponse?: any;
  timeout?: number;
}

interface TestResult {
  passed: number;
  failed: number;
  total: number;
  duration: number;
  results: Array<{
    testId: string;
    testName: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    response?: any;
    error?: string;
  }>;
}

interface TestingToolsProps {
  developerAccountId: string;
}

const AVAILABLE_ENDPOINTS = [
  { method: 'GET', path: '/api/v1/models', description: 'List all models' },
  { method: 'GET', path: '/api/v1/models/{id}', description: 'Get model details' },
  { method: 'POST', path: '/api/v1/models', description: 'Create a new model' },
  { method: 'PUT', path: '/api/v1/models/{id}', description: 'Update model' },
  { method: 'DELETE', path: '/api/v1/models/{id}', description: 'Delete model' },
  { method: 'POST', path: '/api/v1/models/{id}/predict', description: 'Run inference' },
  { method: 'GET', path: '/api/v1/datasets', description: 'List datasets' },
  { method: 'POST', path: '/api/v1/datasets', description: 'Create dataset' }
];

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer YOUR_API_KEY'
};

export const TestingTools: React.FC<TestingToolsProps> = ({ developerAccountId }) => {
  const [testSuites, setTestSuites] = useState<TestSuite[]>([]);
  const [activeTest, setActiveTest] = useState<TestCase | null>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSuite, setSelectedSuite] = useState<string>('');
  const [activeTab, setActiveTab] = useState('api-tester');
  const [newTestData, setNewTestData] = useState({
    name: '',
    method: 'GET',
    endpoint: '',
    headers: DEFAULT_HEADERS,
    body: '',
    expectedStatus: 200
  });

  useEffect(() => {
    loadTestSuites();
  }, [developerAccountId]);

  const loadTestSuites = async () => {
    try {
      // Mock data - in real implementation, fetch from API
      const mockSuites: TestSuite[] = [
        {
          id: 'suite-1',
          name: 'Model API Tests',
          description: 'Test all model-related API endpoints',
          status: 'active',
          lastRunAt: new Date(Date.now() - 3600000).toISOString(),
          lastRunResult: {
            passed: 7,
            failed: 1,
            total: 8,
            duration: 2340,
            results: [
              {
                testId: 'test-1',
                testName: 'List Models',
                status: 'passed',
                duration: 234,
                response: { models: [], total: 0 }
              },
              {
                testId: 'test-2',
                testName: 'Get Model Details',
                status: 'failed',
                duration: 156,
                error: 'Model not found'
              }
            ]
          },
          createdAt: new Date('2025-01-15').toISOString(),
          tests: [
            {
              id: 'test-1',
              name: 'List Models',
              method: 'GET',
              endpoint: '/api/v1/models',
              headers: DEFAULT_HEADERS,
              expectedStatus: 200
            },
            {
              id: 'test-2',
              name: 'Get Model Details',
              method: 'GET',
              endpoint: '/api/v1/models/{id}',
              headers: DEFAULT_HEADERS,
              expectedStatus: 200
            }
          ]
        },
        {
          id: 'suite-2',
          name: 'Inference API Tests',
          description: 'Test inference endpoints',
          status: 'active',
          createdAt: new Date('2025-01-20').toISOString(),
          tests: []
        }
      ];
      
      setTestSuites(mockSuites);
    } catch (error) {
      console.error('Failed to load test suites:', error);
    }
  };

  const createTestSuite = async () => {
    try {
      const newSuite: TestSuite = {
        id: 'suite-' + Date.now(),
        name: 'New Test Suite',
        description: 'Automated test suite',
        status: 'active',
        createdAt: new Date().toISOString(),
        tests: []
      };
      
      setTestSuites(prev => [newSuite, ...prev]);
    } catch (error) {
      console.error('Failed to create test suite:', error);
    }
  };

  const addTestCase = async (suiteId: string) => {
    try {
      const testCase: TestCase = {
        id: 'test-' + Date.now(),
        name: newTestData.name || 'New Test',
        method: newTestData.method,
        endpoint: newTestData.endpoint,
        headers: newTestData.headers,
        body: newTestData.body,
        expectedStatus: newTestData.expectedStatus,
        timeout: 30000
      };

      setTestSuites(prev => prev.map(suite => 
        suite.id === suiteId 
          ? { ...suite, tests: [...suite.tests, testCase] }
          : suite
      ));

      // Reset form
      setNewTestData({
        name: '',
        method: 'GET',
        endpoint: '',
        headers: DEFAULT_HEADERS,
        body: '',
        expectedStatus: 200
      });
    } catch (error) {
      console.error('Failed to add test case:', error);
    }
  };

  const runTest = async (test: TestCase) => {
    setIsRunning(true);
    setActiveTest(test);
    
    try {
      // Simulate API call
      const startTime = Date.now();
      
      // Mock response based on endpoint
      const mockResponse = {
        status: test.expectedStatus || 200,
        data: {
          success: true,
          timestamp: new Date().toISOString(),
          endpoint: test.endpoint,
          method: test.method
        }
      };

      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 500));
      
      const duration = Date.now() - startTime;
      
      const result: TestResult = {
        passed: mockResponse.status >= 200 && mockResponse.status < 300 ? 1 : 0,
        failed: mockResponse.status >= 400 ? 1 : 0,
        total: 1,
        duration,
        results: [{
          testId: test.id,
          testName: test.name,
          status: mockResponse.status >= 200 && mockResponse.status < 300 ? 'passed' : 'failed',
          duration,
          response: mockResponse.data,
          error: mockResponse.status >= 400 ? `HTTP ${mockResponse.status}` : undefined
        }]
      };

      setTestResult(result);
    } catch (error) {
      const result: TestResult = {
        passed: 0,
        failed: 1,
        total: 1,
        duration: 0,
        results: [{
          testId: test.id,
          testName: test.name,
          status: 'failed',
          duration: 0,
          error: error instanceof Error ? error.message : 'Unknown error'
        }]
      };

      setTestResult(result);
    } finally {
      setIsRunning(false);
      setActiveTest(null);
    }
  };

  const runTestSuite = async (suiteId: string) => {
    const suite = testSuites.find(s => s.id === suiteId);
    if (!suite) return;

    setIsRunning(true);
    
    try {
      const results = [];
      let passed = 0;
      let failed = 0;
      let totalDuration = 0;

      for (const test of suite.tests) {
        await runTest(test);
        if (testResult) {
          results.push(...testResult.results);
          passed += testResult.passed;
          failed += testResult.failed;
          totalDuration += testResult.duration;
        }
      }

      const suiteResult: TestResult = {
        passed,
        failed,
        total: suite.tests.length,
        duration: totalDuration,
        results
      };

      // Update suite with last run result
      setTestSuites(prev => prev.map(s => 
        s.id === suiteId 
          ? { 
              ...s, 
              lastRunAt: new Date().toISOString(),
              lastRunResult: suiteResult 
            }
          : s
      ));
    } catch (error) {
      console.error('Failed to run test suite:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      passed: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      failed: { variant: 'destructive' as const, icon: AlertCircle, color: 'text-red-600' },
      skipped: { variant: 'secondary' as const, icon: Clock, color: 'text-gray-600' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.skipped;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Testing Tools</h2>
          <p className="text-muted-foreground">
            Test and debug your API integrations
          </p>
        </div>
        <Button onClick={createTestSuite}>
          <Plus className="w-4 h-4 mr-2" />
          New Test Suite
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="api-tester">API Tester</TabsTrigger>
          <TabsTrigger value="test-suites">Test Suites</TabsTrigger>
          <TabsTrigger value="history">Test History</TabsTrigger>
        </TabsList>

        {/* API Tester Tab */}
        <TabsContent value="api-tester" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Request Builder */}
            <Card>
              <CardHeader>
                <CardTitle>Request Builder</CardTitle>
                <CardDescription>
                  Build and execute API requests
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <Select value={newTestData.method} onValueChange={(value) => setNewTestData(prev => ({ ...prev, method: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GET">GET</SelectItem>
                      <SelectItem value="POST">POST</SelectItem>
                      <SelectItem value="PUT">PUT</SelectItem>
                      <SelectItem value="DELETE">DELETE</SelectItem>
                      <SelectItem value="PATCH">PATCH</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={newTestData.endpoint} onValueChange={(value) => setNewTestData(prev => ({ ...prev, endpoint: value }))}>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select endpoint" />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABLE_ENDPOINTS.map((endpoint) => (
                        <SelectItem key={`${endpoint.method}-${endpoint.path}`} value={endpoint.path}>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{endpoint.method}</Badge>
                            <span>{endpoint.path}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Custom Endpoint</Label>
                  <Input
                    placeholder="/api/v1/custom/endpoint"
                    value={newTestData.endpoint}
                    onChange={(e) => setNewTestData(prev => ({ ...prev, endpoint: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Headers (JSON)</Label>
                  <Textarea
                    placeholder='{"Authorization": "Bearer YOUR_API_KEY"}'
                    rows={4}
                    value={JSON.stringify(newTestData.headers, null, 2)}
                    onChange={(e) => {
                      try {
                        const headers = JSON.parse(e.target.value);
                        setNewTestData(prev => ({ ...prev, headers }));
                      } catch (error) {
                        // Invalid JSON, ignore
                      }
                    }}
                  />
                </div>

                {newTestData.method !== 'GET' && (
                  <div className="space-y-2">
                    <Label>Request Body (JSON)</Label>
                    <Textarea
                      placeholder='{"key": "value"}'
                      rows={4}
                      value={newTestData.body}
                      onChange={(e) => setNewTestData(prev => ({ ...prev, body: e.target.value }))}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Expected Status Code</Label>
                  <Input
                    type="number"
                    value={newTestData.expectedStatus}
                    onChange={(e) => setNewTestData(prev => ({ ...prev, expectedStatus: parseInt(e.target.value) }))}
                  />
                </div>

                <Button 
                  className="w-full" 
                  onClick={() => runTest({
                    id: 'temp-test',
                    name: 'API Test',
                    method: newTestData.method,
                    endpoint: newTestData.endpoint,
                    headers: newTestData.headers,
                    body: newTestData.body,
                    expectedStatus: newTestData.expectedStatus,
                    timeout: 30000
                  })}
                  disabled={isRunning || !newTestData.endpoint}
                >
                  {isRunning ? (
                    <Square className="w-4 h-4 mr-2" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  {isRunning ? 'Running...' : 'Send Request'}
                </Button>
              </CardContent>
            </Card>

            {/* Response Viewer */}
            <Card>
              <CardHeader>
                <CardTitle>Response</CardTitle>
                <CardDescription>
                  API response and test results
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testResult ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Test Result</h4>
                      {getStatusBadge(testResult.results[0]?.status || 'skipped')}
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{testResult.passed}</div>
                        <div className="text-muted-foreground">Passed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-red-600">{testResult.failed}</div>
                        <div className="text-muted-foreground">Failed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">{testResult.duration}ms</div>
                        <div className="text-muted-foreground">Duration</div>
                      </div>
                    </div>

                    {testResult.results[0]?.response && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Response Body</Label>
                        <pre className="p-3 bg-gray-50 rounded-lg text-xs overflow-auto">
                          {JSON.stringify(testResult.results[0].response, null, 2)}
                        </pre>
                      </div>
                    )}

                    {testResult.results[0]?.error && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-red-600">Error</Label>
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                          {testResult.results[0].error}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Code className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Send a request to see the response
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Test Suites Tab */}
        <TabsContent value="test-suites" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Test Suites List */}
            <Card>
              <CardHeader>
                <CardTitle>Test Suites</CardTitle>
                <CardDescription>
                  Manage your automated test suites
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testSuites.length === 0 ? (
                  <div className="text-center py-8">
                    <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No test suites yet
                    </p>
                    <Button onClick={createTestSuite}>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Test Suite
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {testSuites.map((suite) => (
                      <div key={suite.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{suite.name}</h4>
                          <Badge variant="outline">{suite.tests.length} tests</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {suite.description}
                        </p>
                        {suite.lastRunResult && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              Last run: {suite.lastRunAt && new Date(suite.lastRunAt).toLocaleString()}
                            </span>
                            <div className="flex items-center space-x-2">
                              <span className="text-green-600">
                                {suite.lastRunResult.passed} passed
                              </span>
                              <span className="text-red-600">
                                {suite.lastRunResult.failed} failed
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="flex space-x-2 mt-3">
                          <Button 
                            size="sm" 
                            onClick={() => runTestSuite(suite.id)}
                            disabled={isRunning}
                          >
                            <Play className="w-4 h-4 mr-1" />
                            Run Suite
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedSuite(suite.id)}
                          >
                            <Code className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Add Test Case */}
            <Card>
              <CardHeader>
                <CardTitle>Add Test Case</CardTitle>
                <CardDescription>
                  Create a new test case
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Test Name</Label>
                  <Input
                    placeholder="e.g., List All Models"
                    value={newTestData.name}
                    onChange={(e) => setNewTestData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Method</Label>
                    <Select value={newTestData.method} onValueChange={(value) => setNewTestData(prev => ({ ...prev, method: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                        <SelectItem value="PATCH">PATCH</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Expected Status</Label>
                    <Input
                      type="number"
                      value={newTestData.expectedStatus}
                      onChange={(e) => setNewTestData(prev => ({ ...prev, expectedStatus: parseInt(e.target.value) }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Endpoint</Label>
                  <Input
                    placeholder="/api/v1/endpoint"
                    value={newTestData.endpoint}
                    onChange={(e) => setNewTestData(prev => ({ ...prev, endpoint: e.target.value }))}
                  />
                </div>

                <Button 
                  onClick={() => selectedSuite && addTestCase(selectedSuite)}
                  disabled={!selectedSuite || !newTestData.name || !newTestData.endpoint}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Test Case
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Test History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test History</CardTitle>
              <CardDescription>
                View historical test results and trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <RefreshCw className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Test history will appear here after running tests
                </p>
                <Button variant="outline">
                  <Book className="w-4 h-4 mr-2" />
                  View Documentation
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TestingTools;

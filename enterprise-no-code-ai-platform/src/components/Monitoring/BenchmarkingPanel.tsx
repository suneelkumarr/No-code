// Benchmarking Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar } from 'recharts';
import { Target, Trophy, TrendingUp, Activity, Zap, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Benchmark {
  id: string;
  name: string;
  category: string;
  description: string;
  targetMetrics: any;
  baselineResults: any;
  currentResults: any;
  improvementPercentage: number;
  lastComparison: string;
  isActive: boolean;
  performanceRating: 'excellent' | 'good' | 'average' | 'poor' | 'critical';
}

interface BenchmarkComparison {
  id: string;
  benchmarkId: string;
  metricName: string;
  previousValue: number;
  currentValue: number;
  changePercentage: number;
  changeAbsolute: number;
  performanceRating: string;
  comparisonDate: string;
}

interface BenchmarkingPanelProps {
  timeRange: string;
}

const BenchmarkingPanel: React.FC<BenchmarkingPanelProps> = ({ timeRange }) => {
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [comparisons, setComparisons] = useState<BenchmarkComparison[]>([]);
  const [selectedBenchmark, setSelectedBenchmark] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showRunComparison, setShowRunComparison] = useState(false);

  useEffect(() => {
    fetchBenchmarkData();
  }, [timeRange]);

  useEffect(() => {
    if (selectedBenchmark) {
      fetchBenchmarkComparisons(selectedBenchmark);
    }
  }, [selectedBenchmark]);

  const fetchBenchmarkData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/benchmarks?timeRange=${timeRange}`);
      const data = await response.json();
      
      setBenchmarks(data.benchmarks || []);
      if (data.benchmarks && data.benchmarks.length > 0) {
        setSelectedBenchmark(data.benchmarks[0].id);
      }
    } catch (error) {
      console.error('Error fetching benchmark data:', error);
      // Mock data
      setBenchmarks(generateMockBenchmarks());
      setSelectedBenchmark('bench-1');
    } finally {
      setLoading(false);
    }
  };

  const fetchBenchmarkComparisons = async (benchmarkId: string) => {
    try {
      const response = await fetch(`/api/monitoring/benchmarks/${benchmarkId}/comparisons`);
      const data = await response.json();
      
      setComparisons(data.comparisons || []);
    } catch (error) {
      console.error('Error fetching benchmark comparisons:', error);
      setComparisons(generateMockComparisons());
    }
  };

  const generateMockBenchmarks = (): Benchmark[] => [
    {
      id: 'bench-1',
      name: 'API Response Time Benchmark',
      category: 'Performance',
      description: 'Comprehensive API response time testing across all endpoints',
      targetMetrics: {
        response_time: 200,
        throughput: 1000,
        error_rate: 1.0,
        availability: 99.9
      },
      baselineResults: {
        response_time: 180,
        throughput: 850,
        error_rate: 1.5,
        availability: 99.7
      },
      currentResults: {
        response_time: 165,
        throughput: 920,
        error_rate: 0.8,
        availability: 99.95
      },
      improvementPercentage: 8.3,
      lastComparison: new Date(Date.now() - 86400000).toISOString(),
      isActive: true,
      performanceRating: 'good'
    },
    {
      id: 'bench-2',
      name: 'Database Performance Test',
      category: 'Database',
      description: 'Database query performance and throughput benchmark',
      targetMetrics: {
        query_time: 50,
        transactions_per_second: 5000,
        connection_pool_utilization: 70,
        deadlock_rate: 0.1
      },
      baselineResults: {
        query_time: 65,
        transactions_per_second: 4200,
        connection_pool_utilization: 85,
        deadlock_rate: 0.3
      },
      currentResults: {
        query_time: 48,
        transactions_per_second: 4800,
        connection_pool_utilization: 75,
        deadlock_rate: 0.05
      },
      improvementPercentage: 15.2,
      lastComparison: new Date(Date.now() - 172800000).toISOString(),
      isActive: true,
      performanceRating: 'excellent'
    },
    {
      id: 'bench-3',
      name: 'Load Testing Benchmark',
      category: 'Scalability',
      description: 'System performance under various load conditions',
      targetMetrics: {
        max_users: 10000,
        response_time_under_load: 300,
        cpu_utilization: 80,
        memory_utilization: 75
      },
      baselineResults: {
        max_users: 7500,
        response_time_under_load: 420,
        cpu_utilization: 92,
        memory_utilization: 88
      },
      currentResults: {
        max_users: 8800,
        response_time_under_load: 380,
        cpu_utilization: 85,
        memory_utilization: 82
      },
      improvementPercentage: 6.7,
      lastComparison: new Date(Date.now() - 259200000).toISOString(),
      isActive: true,
      performanceRating: 'average'
    },
    {
      id: 'bench-4',
      name: 'Security Performance Test',
      category: 'Security',
      description: 'Security feature performance and impact assessment',
      targetMetrics: {
        auth_response_time: 100,
        encryption_overhead: 5,
        ssl_handshake_time: 150,
        vulnerability_scan_time: 300
      },
      baselineResults: {
        auth_response_time: 125,
        encryption_overhead: 8,
        ssl_handshake_time: 180,
        vulnerability_scan_time: 420
      },
      currentResults: {
        auth_response_time: 95,
        encryption_overhead: 4.5,
        ssl_handshake_time: 140,
        vulnerability_scan_time: 350
      },
      improvementPercentage: 12.1,
      lastComparison: new Date(Date.now() - 345600000).toISOString(),
      isActive: true,
      performanceRating: 'good'
    }
  ];

  const generateMockComparisons = (): BenchmarkComparison[] => [
    {
      id: 'comp-1',
      benchmarkId: 'bench-1',
      metricName: 'response_time',
      previousValue: 180,
      currentValue: 165,
      changePercentage: -8.3,
      changeAbsolute: -15,
      performanceRating: 'good',
      comparisonDate: new Date().toISOString()
    },
    {
      id: 'comp-2',
      benchmarkId: 'bench-1',
      metricName: 'throughput',
      previousValue: 850,
      currentValue: 920,
      changePercentage: 8.2,
      changeAbsolute: 70,
      performanceRating: 'good',
      comparisonDate: new Date().toISOString()
    },
    {
      id: 'comp-3',
      benchmarkId: 'bench-1',
      metricName: 'error_rate',
      previousValue: 1.5,
      currentValue: 0.8,
      changePercentage: -46.7,
      changeAbsolute: -0.7,
      performanceRating: 'excellent',
      comparisonDate: new Date().toISOString()
    },
    {
      id: 'comp-4',
      benchmarkId: 'bench-1',
      metricName: 'availability',
      previousValue: 99.7,
      currentValue: 99.95,
      changePercentage: 0.25,
      changeAbsolute: 0.25,
      performanceRating: 'excellent',
      comparisonDate: new Date().toISOString()
    }
  ];

  const getRatingColor = (rating: string): string => {
    switch (rating) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'average': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'poor': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRatingIcon = (rating: string) => {
    switch (rating) {
      case 'excellent': return <Trophy className="h-4 w-4 text-green-600" />;
      case 'good': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'average': return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'poor': return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'critical': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatMetricName = (name: string): string => {
    return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const runBenchmarkComparison = async (benchmarkId: string) => {
    try {
      const response = await fetch(`/api/monitoring/benchmarks/${benchmarkId}/run-comparison`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        await fetchBenchmarkComparisons(benchmarkId);
        await fetchBenchmarkData();
        setShowRunComparison(false);
      }
    } catch (error) {
      console.error('Error running benchmark comparison:', error);
      // Mock execution
      setTimeout(() => {
        fetchBenchmarkComparisons(benchmarkId);
        fetchBenchmarkData();
        setShowRunComparison(false);
      }, 2000);
    }
  };

  const selectedBenchmarkData = benchmarks.find(b => b.id === selectedBenchmark);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Benchmarking</CardTitle>
          <CardDescription>Loading benchmark data...</CardDescription>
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
                <Target className="h-5 w-5" />
                Performance Benchmarking
              </CardTitle>
              <CardDescription>
                Compare current performance against historical baselines and industry standards
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowRunComparison(true)}
              >
                <Zap className="h-4 w-4 mr-2" />
                Run Benchmark
              </Button>
              <Badge variant="outline" className="text-purple-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                Analytics
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Benchmark Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {benchmarks.slice(0, 4).map((benchmark) => (
          <Card key={benchmark.id} className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedBenchmark(benchmark.id)}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-sm">{benchmark.name}</h4>
                    <p className="text-xs text-gray-600">{benchmark.category}</p>
                  </div>
                  <Badge variant="outline" className={getRatingColor(benchmark.performanceRating)}>
                    {getRatingIcon(benchmark.performanceRating)}
                    <span className="ml-1">{benchmark.performanceRating}</span>
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Improvement:</span>
                    <span className={`font-bold ${benchmark.improvementPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {benchmark.improvementPercentage >= 0 ? '+' : ''}{benchmark.improvementPercentage.toFixed(1)}%
                    </span>
                  </div>
                  <Progress 
                    value={Math.max(0, Math.min(100, 50 + benchmark.improvementPercentage))} 
                    className="h-2"
                  />
                </div>

                <div className="text-xs text-gray-500">
                  Last run: {new Date(benchmark.lastComparison).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Benchmark Selection */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Select Benchmark to Analyze</CardTitle>
            <select 
              value={selectedBenchmark} 
              onChange={(e) => setSelectedBenchmark(e.target.value)}
              className="text-sm border rounded px-3 py-1"
            >
              {benchmarks.map(benchmark => (
                <option key={benchmark.id} value={benchmark.id}>
                  {benchmark.name}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Benchmark</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Performance Rating</TableHead>
                <TableHead>Improvement</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Run</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {benchmarks.map((benchmark) => (
                <TableRow 
                  key={benchmark.id} 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => setSelectedBenchmark(benchmark.id)}
                >
                  <TableCell>
                    <div>
                      <div className="font-medium">{benchmark.name}</div>
                      <div className="text-sm text-gray-600">{benchmark.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{benchmark.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getRatingColor(benchmark.performanceRating)}>
                      {getRatingIcon(benchmark.performanceRating)}
                      <span className="ml-1">{benchmark.performanceRating}</span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className={`font-bold ${benchmark.improvementPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {benchmark.improvementPercentage >= 0 ? '+' : ''}{benchmark.improvementPercentage.toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={benchmark.isActive ? "default" : "secondary"}>
                      {benchmark.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(benchmark.lastComparison).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed Benchmark Analysis */}
      {selectedBenchmarkData && (
        <>
          {/* Current vs Baseline Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Current vs Baseline Performance</CardTitle>
              <CardDescription>{selectedBenchmarkData.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(selectedBenchmarkData.targetMetrics).map(([metric, target]) => {
                  const current = selectedBenchmarkData.currentResults[metric] || 0;
                  const baseline = selectedBenchmarkData.baselineResults[metric] || 0;
                  const improvement = ((current - baseline) / baseline) * 100;
                  
                  return (
                    <div key={metric} className="text-center p-4 border rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">{formatMetricName(metric)}</div>
                      <div className="text-2xl font-bold mb-2">{current}</div>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>Baseline:</span>
                          <span>{baseline}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Target:</span>
                          <span>{target as number}</span>
                        </div>
                        <div className={`flex justify-between font-medium ${improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          <span>Change:</span>
                          <span>{improvement >= 0 ? '+' : ''}{improvement.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Performance Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Trend</CardTitle>
              <CardDescription>Historical performance comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisons}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="comparisonDate" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value: any, name: string) => [
                        value, 
                        name === 'previousValue' ? 'Baseline' : 
                        name === 'currentValue' ? 'Current' : name
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="previousValue" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="previousValue"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="currentValue" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="currentValue"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Metrics Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead>Previous Value</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Change</TableHead>
                    <TableHead>Performance Rating</TableHead>
                    <TableHead>Target</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisons.map((comparison) => (
                    <TableRow key={comparison.id}>
                      <TableCell>{formatMetricName(comparison.metricName)}</TableCell>
                      <TableCell>{comparison.previousValue}</TableCell>
                      <TableCell className="font-medium">{comparison.currentValue}</TableCell>
                      <TableCell>
                        <div className={`flex items-center gap-1 ${comparison.changePercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {comparison.changePercentage >= 0 ? '+' : ''}{comparison.changePercentage.toFixed(1)}%
                          <span className="text-xs text-gray-500">
                            ({comparison.changeAbsolute >= 0 ? '+' : ''}{comparison.changeAbsolute.toFixed(1)})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getRatingColor(comparison.performanceRating)}>
                          {getRatingIcon(comparison.performanceRating)}
                          <span className="ml-1">{comparison.performanceRating}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {selectedBenchmarkData.targetMetrics[comparison.metricName] || 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {/* Run Benchmark Modal */}
      {showRunComparison && (
        <Card>
          <CardHeader>
            <CardTitle>Run New Benchmark Comparison</CardTitle>
            <CardDescription>Execute performance benchmark tests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Select Benchmark</label>
                <select 
                  value={selectedBenchmark} 
                  onChange={(e) => setSelectedBenchmark(e.target.value)}
                  className="w-full mt-1 text-sm border rounded px-3 py-2"
                >
                  {benchmarks.filter(b => b.isActive).map(benchmark => (
                    <option key={benchmark.id} value={benchmark.id}>
                      {benchmark.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowRunComparison(false)}>
                  Cancel
                </Button>
                <Button onClick={() => runBenchmarkComparison(selectedBenchmark)}>
                  <Zap className="h-4 w-4 mr-2" />
                  Run Benchmark
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BenchmarkingPanel;
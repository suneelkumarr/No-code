import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Users, TrendingUp, ShoppingBag, Heart, Clock, DollarSign } from 'lucide-react';
import { DateRange } from 'react-day-picker';

interface BuyerSegment {
  segment: string;
  count: number;
  percentage: number;
  avgOrderValue: number;
  purchaseFrequency: number;
  recencyDays: number;
  totalRevenue: number;
  lifetimeValue: number;
  churnRisk: 'Low' | 'Medium' | 'High';
  characteristics: string[];
  color: string;
}

interface BuyerSegmentationPanelProps {
  dateRange?: DateRange;
  category?: string;
}

export const BuyerSegmentationPanel: React.FC<BuyerSegmentationPanelProps> = ({
  dateRange,
  category
}) => {
  const [segments, setSegments] = useState<BuyerSegment[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuyerSegmentation();
  }, [dateRange, category]);

  const fetchBuyerSegmentation = async () => {
    setLoading(true);
    try {
      // Mock RFM segmentation data
      const mockSegments: BuyerSegment[] = [
        {
          segment: 'Champions',
          count: 234,
          percentage: 8.2,
          avgOrderValue: 450.80,
          purchaseFrequency: 12.5,
          recencyDays: 15,
          totalRevenue: 165420,
          lifetimeValue: 707.20,
          churnRisk: 'Low',
          characteristics: ['High value', 'Frequent buyer', 'Recent activity', 'Engaged'],
          color: '#10b981'
        },
        {
          segment: 'Loyal Customers',
          count: 567,
          percentage: 19.8,
          avgOrderValue: 325.60,
          purchaseFrequency: 8.2,
          recencyDays: 25,
          totalRevenue: 184532,
          lifetimeValue: 325.45,
          churnRisk: 'Low',
          characteristics: ['Regular buyers', 'Good value', 'Consistent'],
          color: '#3b82f6'
        },
        {
          segment: 'Potential Loyalists',
          count: 423,
          percentage: 14.8,
          avgOrderValue: 280.40,
          purchaseFrequency: 4.1,
          recencyDays: 35,
          totalRevenue: 118609,
          lifetimeValue: 280.40,
          churnRisk: 'Medium',
          characteristics: ['Recent buyers', 'Moderate value', 'Growth potential'],
          color: '#8b5cf6'
        },
        {
          segment: 'New Customers',
          count: 678,
          percentage: 23.7,
          avgOrderValue: 195.30,
          purchaseFrequency: 1.2,
          recencyDays: 8,
          totalRevenue: 132413,
          lifetimeValue: 195.30,
          churnRisk: 'Medium',
          characteristics: ['First purchase', 'Recent', 'Unproven value'],
          color: '#f59e0b'
        },
        {
          segment: 'At Risk',
          count: 289,
          percentage: 10.1,
          avgOrderValue: 380.90,
          purchaseFrequency: 6.8,
          recencyDays: 90,
          totalRevenue: 110080,
          lifetimeValue: 381.00,
          churnRisk: 'High',
          characteristics: ['Previously valuable', 'Inactive', 'Need re-engagement'],
          color: '#ef4444'
        },
        {
          segment: 'Cannot Lose Them',
          count: 156,
          percentage: 5.5,
          avgOrderValue: 520.70,
          purchaseFrequency: 9.1,
          recencyDays: 120,
          totalRevenue: 81229,
          lifetimeValue: 520.70,
          churnRisk: 'High',
          characteristics: ['High value', 'Inactive', 'Urgent attention needed'],
          color: '#dc2626'
        },
        {
          segment: 'Hibernating',
          count: 445,
          percentage: 15.6,
          avgOrderValue: 180.20,
          purchaseFrequency: 2.1,
          recencyDays: 180,
          totalRevenue: 80189,
          lifetimeValue: 180.20,
          churnRisk: 'High',
          characteristics: ['Low activity', 'Long inactive', 'Low value'],
          color: '#6b7280'
        },
        {
          segment: 'Lost',
          count: 89,
          percentage: 3.1,
          avgOrderValue: 120.50,
          purchaseFrequency: 1.0,
          recencyDays: 365,
          totalRevenue: 10725,
          lifetimeValue: 120.50,
          churnRisk: 'High',
          characteristics: ['No recent activity', 'Low value', 'Likely churned'],
          color: '#374151'
        }
      ];

      setSegments(mockSegments);
    } catch (error) {
      console.error('Failed to fetch buyer segmentation:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getChurnRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalRevenue = segments.reduce((sum, segment) => sum + segment.totalRevenue, 0);
  const totalCustomers = segments.reduce((sum, segment) => sum + segment.count, 0);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{totalCustomers.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Customers</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{formatCurrency(totalRevenue / totalCustomers)}</div>
                <div className="text-sm text-gray-600">Avg Customer Value</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-600" />
              <div>
                <div className="text-2xl font-bold">
                  {segments.filter(s => s.churnRisk === 'Low').reduce((sum, s) => sum + s.count, 0)}
                </div>
                <div className="text-sm text-gray-600">Low Churn Risk</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Segment Overview</TabsTrigger>
          <TabsTrigger value="rfm">RFM Analysis</TabsTrigger>
          <TabsTrigger value="behavior">Behavior Patterns</TabsTrigger>
          <TabsTrigger value="retention">Retention Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Segment Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Segments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={segments}
                        dataKey="count"
                        nameKey="segment"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ segment, percentage }) => `${segment}: ${percentage}%`}
                      >
                        {segments.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any, name: string, props: any) => [
                          `${value} customers (${props.payload.percentage}%)`,
                          props.payload.segment
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Revenue by Segment */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Segment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={segments} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} />
                      <YAxis dataKey="segment" type="category" width={100} />
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                      <Bar dataKey="totalRevenue" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Segment Table */}
          <Card>
            <CardHeader>
              <CardTitle>Segment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {segments.map((segment) => (
                  <div key={segment.segment} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: segment.color }}
                        />
                        <h3 className="font-semibold">{segment.segment}</h3>
                        <Badge className={getChurnRiskColor(segment.churnRisk)}>
                          {segment.churnRisk} Risk
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{segment.count} customers</div>
                        <div className="text-sm text-gray-600">{segment.percentage}% of total</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <div className="text-sm text-gray-600">Avg Order Value</div>
                        <div className="font-medium">{formatCurrency(segment.avgOrderValue)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Purchase Frequency</div>
                        <div className="font-medium">{segment.purchaseFrequency.toFixed(1)}/year</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Last Purchase</div>
                        <div className="font-medium">{segment.recencyDays} days ago</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Lifetime Value</div>
                        <div className="font-medium">{formatCurrency(segment.lifetimeValue)}</div>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-1">Characteristics</div>
                      <div className="flex flex-wrap gap-1">
                        {segment.characteristics.map((char, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {char}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Revenue Contribution</span>
                        <span>{((segment.totalRevenue / totalRevenue) * 100).toFixed(1)}%</span>
                      </div>
                      <Progress 
                        value={(segment.totalRevenue / totalRevenue) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rfm" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>RFM Analysis Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-3 text-green-600">Recent (R)</h4>
                  <div className="space-y-2">
                    {segments.filter(s => s.recencyDays <= 30).map(segment => (
                      <div key={segment.segment} className="flex justify-between">
                        <span className="text-sm">{segment.segment}</span>
                        <span className="text-sm font-medium">{segment.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3 text-blue-600">Frequent (F)</h4>
                  <div className="space-y-2">
                    {segments.filter(s => s.purchaseFrequency >= 5).map(segment => (
                      <div key={segment.segment} className="flex justify-between">
                        <span className="text-sm">{segment.segment}</span>
                        <span className="text-sm font-medium">{segment.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3 text-purple-600">Monetary (M)</h4>
                  <div className="space-y-2">
                    {segments.filter(s => s.lifetimeValue >= 300).map(segment => (
                      <div key={segment.segment} className="flex justify-between">
                        <span className="text-sm">{segment.segment}</span>
                        <span className="text-sm font-medium">{segment.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Purchase Frequency Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {segments.map(segment => (
                    <div key={segment.segment} className="flex items-center justify-between">
                      <span className="text-sm">{segment.segment}</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={segment.purchaseFrequency * 10} className="w-24 h-2" />
                        <span className="text-sm font-medium w-12 text-right">
                          {segment.purchaseFrequency.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Customer Value Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {segments.map(segment => (
                    <div key={segment.segment} className="flex items-center justify-between">
                      <span className="text-sm">{segment.segment}</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={(segment.lifetimeValue / 800) * 100} className="w-24 h-2" />
                        <span className="text-sm font-medium w-16 text-right">
                          {formatCurrency(segment.lifetimeValue)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="retention" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Low Risk Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">
                  {segments.filter(s => s.churnRisk === 'Low').reduce((sum, s) => sum + s.count, 0)}
                </div>
                <div className="text-sm text-gray-600">
                  {((segments.filter(s => s.churnRisk === 'Low').reduce((sum, s) => sum + s.count, 0) / totalCustomers) * 100).toFixed(1)}% 
                  of customers
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-yellow-600">Medium Risk Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">
                  {segments.filter(s => s.churnRisk === 'Medium').reduce((sum, s) => sum + s.count, 0)}
                </div>
                <div className="text-sm text-gray-600">
                  {((segments.filter(s => s.churnRisk === 'Medium').reduce((sum, s) => sum + s.count, 0) / totalCustomers) * 100).toFixed(1)}% 
                  of customers
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">High Risk Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">
                  {segments.filter(s => s.churnRisk === 'High').reduce((sum, s) => sum + s.count, 0)}
                </div>
                <div className="text-sm text-gray-600">
                  {((segments.filter(s => s.churnRisk === 'High').reduce((sum, s) => sum + s.count, 0) / totalCustomers) * 100).toFixed(1)}% 
                  of customers
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
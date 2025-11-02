import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { 
    DollarSign, 
    TrendingUp, 
    TrendingDown,
    Users,
    ShoppingCart,
    Eye,
    Calendar,
    Download,
    Filter,
    RefreshCw
} from 'lucide-react';

interface RevenueAnalyticsProps {
    creatorId: string;
    timeframe: '7d' | '30d' | '90d' | '1y';
}

interface AnalyticsData {
    totalRevenue: number;
    totalTransactions: number;
    averageTransactionValue: number;
    growthRate: number;
    commissionPaid: number;
    topPerformingContent: Array<{
        id: string;
        title: string;
        revenue: number;
        sales: number;
    }>;
    revenueByPeriod: Array<{
        date: string;
        revenue: number;
        transactions: number;
    }>;
    revenueByCategory: Array<{
        category: string;
        revenue: number;
        percentage: number;
    }>;
    forecast: {
        nextPeriod: number;
        confidence: number;
    };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const RevenueDashboard: React.FC<RevenueAnalyticsProps> = ({ 
    creatorId, 
    timeframe 
}) => {
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'transactions'>('revenue');
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);

    useEffect(() => {
        fetchAnalyticsData();
        
        // Auto-refresh every 5 minutes
        const interval = setInterval(fetchAnalyticsData, 5 * 60 * 1000);
        setRefreshInterval(interval);

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [creatorId, timeframe]);

    const fetchAnalyticsData = async () => {
        try {
            setLoading(true);
            // Mock data - replace with actual API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            setAnalyticsData({
                totalRevenue: 125750.50,
                totalTransactions: 1247,
                averageTransactionValue: 100.84,
                growthRate: 15.3,
                commissionPaid: 18862.58,
                topPerformingContent: [
                    { id: '1', title: 'AI Model Bundle', revenue: 25600.00, sales: 256 },
                    { id: '2', title: 'Data Processing Tool', revenue: 18900.50, sales: 189 },
                    { id: '3', title: 'Analytics Dashboard', revenue: 15600.00, sales: 156 },
                    { id: '4', title: 'ML Algorithm Suite', revenue: 12300.75, sales: 123 },
                    { id: '5', title: 'Visualization Kit', revenue: 9800.25, sales: 98 }
                ],
                revenueByPeriod: generateMockTimeSeriesData(timeframe),
                revenueByCategory: [
                    { category: 'AI Models', revenue: 45000, percentage: 35.8 },
                    { category: 'Analytics Tools', revenue: 32000, percentage: 25.4 },
                    { category: 'Data Processing', revenue: 28000, percentage: 22.3 },
                    { category: 'Visualization', revenue: 15000, percentage: 11.9 },
                    { category: 'Utilities', revenue: 5750, percentage: 4.6 }
                ],
                forecast: {
                    nextPeriod: 145000,
                    confidence: 0.87
                }
            });
        } catch (error) {
            console.error('Error fetching analytics data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatPercentage = (value: number) => {
        return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <RefreshCw className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading revenue analytics...</span>
            </div>
        );
    }

    if (!analyticsData) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">No revenue data available</p>
                <Button onClick={fetchAnalyticsData} className="mt-4">
                    Refresh Data
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Revenue Dashboard</h2>
                    <p className="text-gray-600">
                        Track your earnings and performance metrics
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={fetchAnalyticsData}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(analyticsData.totalRevenue)}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                            {analyticsData.growthRate >= 0 ? (
                                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                                <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            {formatPercentage(analyticsData.growthRate)} from last period
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {analyticsData.totalTransactions.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {formatCurrency(analyticsData.averageTransactionValue)} avg. per transaction
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Platform Commission</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(analyticsData.commissionPaid)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {((analyticsData.commissionPaid / analyticsData.totalRevenue) * 100).toFixed(1)}% of total revenue
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Period Forecast</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(analyticsData.forecast.nextPeriod)}
                        </div>
                        <div className="flex items-center space-x-2">
                            <Progress value={analyticsData.forecast.confidence * 100} className="flex-1" />
                            <span className="text-xs text-muted-foreground">
                                {Math.round(analyticsData.forecast.confidence * 100)}%
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts and Analytics */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="trends">Trends</TabsTrigger>
                    <TabsTrigger value="content">Top Content</TabsTrigger>
                    <TabsTrigger value="forecast">Forecast</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Over Time</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <AreaChart data={analyticsData.revenueByPeriod}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip 
                                            formatter={(value: any, name: string) => [
                                                formatCurrency(value), 
                                                name === 'revenue' ? 'Revenue' : name
                                            ]}
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="revenue" 
                                            stroke="#8884d8" 
                                            fill="#8884d8" 
                                            fillOpacity={0.6}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue by Category</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={analyticsData.revenueByCategory}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ category, percentage }) => 
                                                `${category} (${percentage}%)`
                                            }
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="revenue"
                                        >
                                            {analyticsData.revenueByCategory.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: any) => formatCurrency(value)} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="trends" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue & Transaction Trends</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <LineChart data={analyticsData.revenueByPeriod}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <Tooltip />
                                    <Legend />
                                    <Line 
                                        yAxisId="left"
                                        type="monotone" 
                                        dataKey="revenue" 
                                        stroke="#8884d8" 
                                        name="Revenue"
                                        strokeWidth={2}
                                    />
                                    <Line 
                                        yAxisId="right"
                                        type="monotone" 
                                        dataKey="transactions" 
                                        stroke="#82ca9d" 
                                        name="Transactions"
                                        strokeWidth={2}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="content" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Top Performing Content</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {analyticsData.topPerformingContent.map((content, index) => (
                                    <div key={content.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center space-x-4">
                                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-semibold">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <h4 className="font-medium">{content.title}</h4>
                                                <p className="text-sm text-gray-600">
                                                    {content.sales} sales
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">
                                                {formatCurrency(content.revenue)}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {formatCurrency(content.revenue / content.sales)} avg.
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="forecast" className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Forecast</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-600">Predicted Revenue</p>
                                    <p className="text-3xl font-bold">
                                        {formatCurrency(analyticsData.forecast.nextPeriod)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Confidence Level</p>
                                    <div className="flex items-center space-x-2">
                                        <Progress value={analyticsData.forecast.confidence * 100} className="flex-1" />
                                        <span className="text-sm font-medium">
                                            {Math.round(analyticsData.forecast.confidence * 100)}%
                                        </span>
                                    </div>
                                </div>
                                <div className="pt-4 border-t">
                                    <p className="text-xs text-gray-500">
                                        Forecast based on historical data and trends
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Forecast Factors</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm">Historical Trend</span>
                                        <Badge variant="secondary">Strong</Badge>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm">Seasonal Pattern</span>
                                        <Badge variant="secondary">Moderate</Badge>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm">Market Conditions</span>
                                        <Badge variant="secondary">Stable</Badge>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm">Content Performance</span>
                                        <Badge variant="secondary">Improving</Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

// Helper function to generate mock time series data
function generateMockTimeSeriesData(timeframe: string) {
    const days = {
        '7d': 7,
        '30d': 30,
        '90d': 90,
        '1y': 365
    }[timeframe];

    const data = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const baseRevenue = 500 + Math.random() * 1000;
        const trend = (days - i) * 5; // Increasing trend
        const season = Math.sin((i / days) * Math.PI * 2) * 100; // Seasonal variation
        
        data.push({
            date: date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            }),
            revenue: Math.round(baseRevenue + trend + season),
            transactions: Math.round((baseRevenue + trend + season) / 100 + Math.random() * 5)
        });
    }

    return data;
}
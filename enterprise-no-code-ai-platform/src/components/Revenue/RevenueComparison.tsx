import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell
} from 'recharts';
import { 
    TrendingUp, 
    TrendingDown,
    BarChart3,
    Users,
    Target,
    Award,
    ArrowUp,
    ArrowDown,
    Minus,
    Download,
    Filter,
    RefreshCw,
    Eye,
    Star
} from 'lucide-react';

interface CreatorProfile {
    id: string;
    name: string;
    avatar?: string;
    category: string;
    joinDate: string;
    verified: boolean;
    stats: {
        totalRevenue: number;
        totalSales: number;
        averageRating: number;
        totalModels: number;
        conversionRate: number;
        revenuePerModel: number;
    };
    tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

interface BenchmarkData {
    myMetrics: {
        revenue: number;
        sales: number;
        averageRating: number;
        conversionRate: number;
        revenuePerModel: number;
        growthRate: number;
    };
    category: {
        average: number;
        top25: number;
        top10: number;
        top1: number;
    };
    platform: {
        average: number;
        top25: number;
        top10: number;
        top1: number;
    };
}

interface ComparisonItem {
    creator: CreatorProfile;
    metrics: {
        revenue: number;
        sales: number;
        averageRating: number;
        conversionRate: number;
        revenuePerModel: number;
        growthRate: number;
    };
    similarity: number;
    rank: number;
}

interface IndustryTrend {
    month: string;
    platformRevenue: number;
    categoryRevenue: number;
    averagePrice: number;
    totalSales: number;
    newCreators: number;
}

const MOCK_CREATORS: CreatorProfile[] = [
    {
        id: '1',
        name: 'AI Innovations Lab',
        category: 'AI Models',
        joinDate: '2023-01-15',
        verified: true,
        stats: {
            totalRevenue: 285000,
            totalSales: 2850,
            averageRating: 4.8,
            totalModels: 45,
            conversionRate: 8.5,
            revenuePerModel: 6333
        },
        tier: 'platinum'
    },
    {
        id: '2',
        name: 'DataScience Pro',
        category: 'Analytics',
        joinDate: '2023-03-22',
        verified: true,
        stats: {
            totalRevenue: 198500,
            totalSales: 1890,
            averageRating: 4.6,
            totalModels: 32,
            conversionRate: 7.2,
            revenuePerModel: 6203
        },
        tier: 'gold'
    },
    {
        id: '3',
        name: 'Vision AI Studio',
        category: 'Computer Vision',
        joinDate: '2023-05-10',
        verified: true,
        stats: {
            totalRevenue: 156200,
            totalSales: 1560,
            averageRating: 4.7,
            totalModels: 28,
            conversionRate: 6.8,
            revenuePerModel: 5579
        },
        tier: 'gold'
    },
    {
        id: '4',
        name: 'NLP Experts',
        category: 'Natural Language',
        joinDate: '2023-02-28',
        verified: false,
        stats: {
            totalRevenue: 142800,
            totalSales: 1420,
            averageRating: 4.5,
            totalModels: 25,
            conversionRate: 6.5,
            revenuePerModel: 5712
        },
        tier: 'silver'
    },
    {
        id: '5',
        name: 'ML Toolkits Co',
        category: 'Machine Learning',
        joinDate: '2023-04-18',
        verified: true,
        stats: {
            totalRevenue: 98000,
            totalSales: 980,
            averageRating: 4.4,
            totalModels: 22,
            conversionRate: 5.8,
            revenuePerModel: 4455
        },
        tier: 'silver'
    }
];

const MOCK_BENCHMARK_DATA: BenchmarkData = {
    myMetrics: {
        revenue: 125750,
        sales: 1247,
        averageRating: 4.3,
        conversionRate: 6.2,
        revenuePerModel: 5231,
        growthRate: 15.3
    },
    category: {
        average: 165200,
        top25: 95000,
        top10: 180000,
        top1: 285000
    },
    platform: {
        average: 89500,
        top25: 45000,
        top10: 125000,
        top1: 500000
    }
};

const MOCK_INDUSTRY_TRENDS: IndustryTrend[] = [
    { month: 'Jan', platformRevenue: 2.1, categoryRevenue: 0.8, averagePrice: 95, totalSales: 22000, newCreators: 120 },
    { month: 'Feb', platformRevenue: 2.3, categoryRevenue: 0.9, averagePrice: 98, totalSales: 23500, newCreators: 135 },
    { month: 'Mar', platformRevenue: 2.8, categoryRevenue: 1.1, averagePrice: 102, totalSales: 27400, newCreators: 158 },
    { month: 'Apr', platformRevenue: 3.2, categoryRevenue: 1.3, averagePrice: 105, totalSales: 30400, newCreators: 142 },
    { month: 'May', platformRevenue: 3.5, categoryRevenue: 1.5, averagePrice: 108, totalSales: 32400, newCreators: 167 },
    { month: 'Jun', platformRevenue: 3.9, categoryRevenue: 1.7, averagePrice: 112, totalSales: 34800, newCreators: 189 },
    { month: 'Jul', platformRevenue: 4.2, categoryRevenue: 1.9, averagePrice: 115, totalSales: 36500, newCreators: 203 },
    { month: 'Aug', platformRevenue: 4.6, categoryRevenue: 2.1, averagePrice: 118, totalSales: 38900, newCreators: 225 },
    { month: 'Sep', platformRevenue: 5.1, categoryRevenue: 2.4, averagePrice: 122, totalSales: 41800, newCreators: 241 },
    { month: 'Oct', platformRevenue: 5.5, categoryRevenue: 2.7, averagePrice: 125, totalSales: 44000, newCreators: 267 },
    { month: 'Nov', platformRevenue: 6.2, categoryRevenue: 3.0, averagePrice: 128, totalSales: 48400, newCreators: 289 },
    { month: 'Dec', platformRevenue: 7.1, categoryRevenue: 3.5, averagePrice: 132, totalSales: 53800, newCreators: 312 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

export const RevenueComparison: React.FC = () => {
    const [benchmarkData, setBenchmarkData] = useState<BenchmarkData>(MOCK_BENCHMARK_DATA);
    const [creators] = useState<CreatorProfile[]>(MOCK_CREATORS);
    const [industryTrends] = useState<IndustryTrend[]>(MOCK_INDUSTRY_TRENDS);
    const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'sales' | 'rating' | 'conversion'>('revenue');
    const [selectedPeriod, setSelectedPeriod] = useState<'3m' | '6m' | '1y'>('6m');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const getTierColor = (tier: string) => {
        const colors = {
            bronze: 'bg-orange-100 text-orange-800',
            silver: 'bg-gray-100 text-gray-800',
            gold: 'bg-yellow-100 text-yellow-800',
            platinum: 'bg-purple-100 text-purple-800'
        };
        return colors[tier as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const getPerformanceIndicator = (myValue: number, benchmark: number) => {
        const percentage = ((myValue - benchmark) / benchmark) * 100;
        if (percentage > 10) return { icon: ArrowUp, color: 'text-green-500', text: '+' + percentage.toFixed(1) + '%' };
        if (percentage < -10) return { icon: ArrowDown, color: 'text-red-500', text: percentage.toFixed(1) + '%' };
        return { icon: Minus, color: 'text-gray-500', text: percentage.toFixed(1) + '%' };
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            notation: 'compact'
        }).format(amount);
    };

    const formatPercentage = (value: number) => {
        return `${value.toFixed(1)}%`;
    };

    const generateRadarData = () => [
        {
            metric: 'Revenue',
            myValue: (benchmarkData.myMetrics.revenue / benchmarkData.category.top1) * 100,
            categoryAvg: (benchmarkData.category.average / benchmarkData.category.top1) * 100,
            platformAvg: (benchmarkData.platform.average / benchmarkData.platform.top1) * 100
        },
        {
            metric: 'Sales',
            myValue: (benchmarkData.myMetrics.sales / 3000) * 100, // Assume 3000 is max
            categoryAvg: 60,
            platformAvg: 40
        },
        {
            metric: 'Rating',
            myValue: (benchmarkData.myMetrics.averageRating / 5) * 100,
            categoryAvg: 88,
            platformAvg: 82
        },
        {
            metric: 'Conversion',
            myValue: (benchmarkData.myMetrics.conversionRate / 10) * 100,
            categoryAvg: 70,
            platformAvg: 60
        },
        {
            metric: 'Growth',
            myValue: (benchmarkData.myMetrics.growthRate / 25) * 100,
            categoryAvg: 60,
            platformAvg: 45
        }
    ];

    const similarCreators: ComparisonItem[] = creators
        .slice(1)
        .map(creator => ({
            creator,
            metrics: {
                revenue: creator.stats.totalRevenue,
                sales: creator.stats.totalSales,
                averageRating: creator.stats.averageRating,
                conversionRate: creator.stats.conversionRate,
                revenuePerModel: creator.stats.revenuePerModel,
                growthRate: Math.random() * 20 + 5 // Mock growth rate
            },
            similarity: Math.random() * 30 + 70, // 70-100% similarity
            rank: Math.floor(Math.random() * 10) + 1
        }))
        .sort((a, b) => b.metrics.revenue - a.metrics.revenue)
        .map((item, index) => ({ ...item, rank: index + 1 }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Revenue Comparison & Benchmarking</h2>
                    <p className="text-gray-600">
                        Compare your performance against other creators and industry standards
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Export Report
                    </Button>
                    <Button variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Performance Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Your Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(benchmarkData.myMetrics.revenue)}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                            {(() => {
                                const indicator = getPerformanceIndicator(
                                    benchmarkData.myMetrics.revenue,
                                    benchmarkData.category.average
                                );
                                const IconComponent = indicator.icon;
                                return (
                                    <>
                                        <IconComponent className={`h-3 w-3 mr-1 ${indicator.color}`} />
                                        {indicator.text} vs category avg
                                    </>
                                );
                            })()}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Category Rank</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            Top 35%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Among AI/ML creators
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatPercentage(benchmarkData.myMetrics.conversionRate)}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                            {(() => {
                                const indicator = getPerformanceIndicator(
                                    benchmarkData.myMetrics.conversionRate,
                                    7.5 // Category average
                                );
                                const IconComponent = indicator.icon;
                                return (
                                    <>
                                        <IconComponent className={`h-3 w-3 mr-1 ${indicator.color}`} />
                                        {indicator.text} vs category avg
                                    </>
                                );
                            })()}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            +{formatPercentage(benchmarkData.myMetrics.growthRate)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Last 6 months
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Comparison Tabs */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Performance Overview</TabsTrigger>
                    <TabsTrigger value="creators">Creator Comparison</TabsTrigger>
                    <TabsTrigger value="industry">Industry Trends</TabsTrigger>
                    <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Performance Radar</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RadarChart data={generateRadarData()}>
                                        <PolarGrid />
                                        <PolarAngleAxis dataKey="metric" />
                                        <PolarRadiusAxis domain={[0, 100]} />
                                        <Radar
                                            name="You"
                                            dataKey="myValue"
                                            stroke="#8884d8"
                                            fill="#8884d8"
                                            fillOpacity={0.6}
                                        />
                                        <Radar
                                            name="Category Avg"
                                            dataKey="categoryAvg"
                                            stroke="#82ca9d"
                                            fill="#82ca9d"
                                            fillOpacity={0.3}
                                        />
                                        <Radar
                                            name="Platform Avg"
                                            dataKey="platformAvg"
                                            stroke="#ffc658"
                                            fill="#ffc658"
                                            fillOpacity={0.2}
                                        />
                                        <Legend />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue vs Competition</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <ScatterChart>
                                        <CartesianGrid />
                                        <XAxis 
                                            dataKey="sales" 
                                            name="Total Sales"
                                            label={{ value: 'Sales', position: 'insideBottom', offset: -10 }}
                                        />
                                        <YAxis 
                                            dataKey="revenue" 
                                            name="Revenue"
                                            tickFormatter={(value) => formatCurrency(value)}
                                        />
                                        <Tooltip 
                                            formatter={(value: any, name: string) => [
                                                name === 'revenue' ? formatCurrency(value) : value,
                                                name === 'revenue' ? 'Revenue' : 'Sales'
                                            ]}
                                        />
                                        <Scatter 
                                            data={[
                                                {
                                                    name: 'You',
                                                    sales: benchmarkData.myMetrics.sales,
                                                    revenue: benchmarkData.myMetrics.revenue,
                                                    fill: '#8884d8'
                                                },
                                                ...similarCreators.slice(0, 4).map((item, index) => ({
                                                    name: item.creator.name,
                                                    sales: item.metrics.sales,
                                                    revenue: item.metrics.revenue,
                                                    fill: COLORS[index + 1]
                                                }))
                                            ]}
                                            fill="#8884d8"
                                        />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Metric Breakdown */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Detailed Metrics Comparison</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {/* Revenue */}
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <Label>Revenue</Label>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium">
                                                {formatCurrency(benchmarkData.myMetrics.revenue)}
                                            </span>
                                            {(() => {
                                                const indicator = getPerformanceIndicator(
                                                    benchmarkData.myMetrics.revenue,
                                                    benchmarkData.category.average
                                                );
                                                const IconComponent = indicator.icon;
                                                return (
                                                    <div className="flex items-center space-x-1">
                                                        <IconComponent className={`h-3 w-3 ${indicator.color}`} />
                                                        <span className={`text-xs ${indicator.color}`}>
                                                            {indicator.text}
                                                        </span>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Progress value={65} className="h-2" />
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Category Avg: {formatCurrency(benchmarkData.category.average)}</span>
                                            <span>Top 10%: {formatCurrency(benchmarkData.category.top10)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Conversion Rate */}
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <Label>Conversion Rate</Label>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium">
                                                {formatPercentage(benchmarkData.myMetrics.conversionRate)}
                                            </span>
                                            {(() => {
                                                const indicator = getPerformanceIndicator(
                                                    benchmarkData.myMetrics.conversionRate,
                                                    7.5
                                                );
                                                const IconComponent = indicator.icon;
                                                return (
                                                    <div className="flex items-center space-x-1">
                                                        <IconComponent className={`h-3 w-3 ${indicator.color}`} />
                                                        <span className={`text-xs ${indicator.color}`}>
                                                            {indicator.text}
                                                        </span>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Progress value={62} className="h-2" />
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Category Avg: 7.5%</span>
                                            <span>Top 10%: 9.2%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Average Rating */}
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <Label>Average Rating</Label>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium">
                                                {benchmarkData.myMetrics.averageRating}/5.0
                                            </span>
                                            {(() => {
                                                const indicator = getPerformanceIndicator(
                                                    benchmarkData.myMetrics.averageRating,
                                                    4.5
                                                );
                                                const IconComponent = indicator.icon;
                                                return (
                                                    <div className="flex items-center space-x-1">
                                                        <IconComponent className={`h-3 w-3 ${indicator.color}`} />
                                                        <span className={`text-xs ${indicator.color}`}>
                                                            {indicator.text}
                                                        </span>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Progress value={86} className="h-2" />
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Category Avg: 4.5/5</span>
                                            <span>Top 10%: 4.8/5</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="creators" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>Similar Creators Comparison</CardTitle>
                                <div className="flex space-x-2">
                                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue placeholder="All Categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Categories</SelectItem>
                                            <SelectItem value="ai_models">AI Models</SelectItem>
                                            <SelectItem value="analytics">Analytics</SelectItem>
                                            <SelectItem value="computer_vision">Computer Vision</SelectItem>
                                            <SelectItem value="nlp">Natural Language</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Rank</TableHead>
                                        <TableHead>Creator</TableHead>
                                        <TableHead>Revenue</TableHead>
                                        <TableHead>Sales</TableHead>
                                        <TableHead>Avg Rating</TableHead>
                                        <TableHead>Conversion</TableHead>
                                        <TableHead>Similarity</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow className="bg-blue-50">
                                        <TableCell className="font-medium">You</TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <span>Current Profile</span>
                                                <Badge className={getTierColor('gold')}>Gold</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>{formatCurrency(benchmarkData.myMetrics.revenue)}</TableCell>
                                        <TableCell>{benchmarkData.myMetrics.sales.toLocaleString()}</TableCell>
                                        <TableCell>{benchmarkData.myMetrics.averageRating}/5</TableCell>
                                        <TableCell>{formatPercentage(benchmarkData.myMetrics.conversionRate)}</TableCell>
                                        <TableCell>-</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline" size="sm">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                    {similarCreators.slice(0, 5).map((item) => (
                                        <TableRow key={item.creator.id}>
                                            <TableCell>
                                                <div className="flex items-center space-x-1">
                                                    <span>#{item.rank}</span>
                                                    {item.rank <= 3 && <Star className="h-3 w-3 text-yellow-500" />}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <div>
                                                        <div className="font-medium">{item.creator.name}</div>
                                                        <div className="text-xs text-gray-500">{item.creator.category}</div>
                                                    </div>
                                                    {item.creator.verified && (
                                                        <Badge variant="outline" className="text-xs">Verified</Badge>
                                                    )}
                                                    <Badge className={getTierColor(item.creator.tier)}>
                                                        {item.creator.tier}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell>{formatCurrency(item.metrics.revenue)}</TableCell>
                                            <TableCell>{item.metrics.sales.toLocaleString()}</TableCell>
                                            <TableCell>{item.metrics.averageRating}/5</TableCell>
                                            <TableCell>{formatPercentage(item.metrics.conversionRate)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <Progress value={item.similarity} className="w-16 h-2" />
                                                    <span className="text-xs">{Math.round(item.similarity)}%</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="outline" size="sm">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="industry" className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Platform Growth Trends</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={industryTrends}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line 
                                            type="monotone" 
                                            dataKey="platformRevenue" 
                                            stroke="#8884d8" 
                                            name="Platform Revenue ($M)"
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="categoryRevenue" 
                                            stroke="#82ca9d" 
                                            name="Category Revenue ($M)"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Sales & Creator Growth</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={industryTrends}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip />
                                        <Legend />
                                        <Bar 
                                            yAxisId="left"
                                            dataKey="totalSales" 
                                            fill="#8884d8" 
                                            name="Total Sales"
                                        />
                                        <Line 
                                            yAxisId="right"
                                            type="monotone" 
                                            dataKey="newCreators" 
                                            stroke="#ff7300" 
                                            name="New Creators"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Market Insights</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="text-center p-4 bg-green-50 rounded-lg">
                                    <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-green-600">+238%</p>
                                    <p className="text-sm text-gray-600">Platform growth YoY</p>
                                </div>
                                <div className="text-center p-4 bg-blue-50 rounded-lg">
                                    <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-blue-600">2,147</p>
                                    <p className="text-sm text-gray-600">Active creators</p>
                                </div>
                                <div className="text-center p-4 bg-purple-50 rounded-lg">
                                    <BarChart3 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-purple-600">$156</p>
                                    <p className="text-sm text-gray-600">Avg model price</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="benchmarks" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Category Benchmarks</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span>Average Revenue</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.category.average)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 25%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.category.top25)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 10%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.category.top10)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 1%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.category.top1)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Platform Benchmarks</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span>Average Revenue</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.platform.average)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 25%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.platform.top25)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 10%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.platform.top10)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Top 1%</span>
                                        <span className="font-semibold">{formatCurrency(benchmarkData.platform.top1)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Performance Gaps</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <div>
                                        <p className="font-medium">Revenue Gap to Top 10%</p>
                                        <p className="text-sm text-gray-600">Target revenue to reach top 10% category</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-red-600">
                                            {formatCurrency(benchmarkData.category.top10 - benchmarkData.myMetrics.revenue)}
                                        </p>
                                        <p className="text-sm text-gray-600">needed</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <div>
                                        <p className="font-medium">Conversion Rate Improvement</p>
                                        <p className="text-sm text-gray-600">Increase conversion to category average</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-orange-600">
                                            +{(7.5 - benchmarkData.myMetrics.conversionRate).toFixed(1)}%
                                        </p>
                                        <p className="text-sm text-gray-600">improvement needed</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <div>
                                        <p className="font-medium">Rating Enhancement</p>
                                        <p className="text-sm text-gray-600">Improve rating to top performers</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-blue-600">
                                            +{(4.8 - benchmarkData.myMetrics.averageRating).toFixed(1)}
                                        </p>
                                        <p className="text-sm text-gray-600">rating points</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};
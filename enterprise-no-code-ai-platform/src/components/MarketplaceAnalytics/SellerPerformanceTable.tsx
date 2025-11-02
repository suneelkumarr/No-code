import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ChevronUp, 
  ChevronDown, 
  TrendingUp, 
  TrendingDown,
  Star,
  Award,
  Users,
  DollarSign,
  ShoppingCart,
  Target
} from 'lucide-react';
import { DateRange } from 'react-day-picker';

interface SellerPerformance {
  id: number;
  seller_name: string;
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  conversion_rate: number;
  customer_satisfaction_score: number;
  listing_views: number;
  click_through_rate: number;
  repeat_customer_rate: number;
  revenue_rank: number;
  trend_direction: 'up' | 'down' | 'stable';
  growth_rate: number;
  market_share: number;
}

interface SellerPerformanceTableProps {
  sellerId?: number;
  dateRange?: DateRange;
  category?: string;
}

export const SellerPerformanceTable: React.FC<SellerPerformanceTableProps> = ({
  sellerId,
  dateRange,
  category
}) => {
  const [data, setData] = useState<SellerPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<keyof SellerPerformance>('total_revenue');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filterTier, setFilterTier] = useState<string>('all');

  useEffect(() => {
    fetchSellerPerformance();
  }, [sellerId, dateRange, category, filterTier]);

  const fetchSellerPerformance = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockSellers: SellerPerformance[] = [
        {
          id: 1,
          seller_name: 'TechStore Pro',
          total_revenue: 125000,
          total_orders: 324,
          average_order_value: 385.80,
          conversion_rate: 4.2,
          customer_satisfaction_score: 4.7,
          listing_views: 15600,
          click_through_rate: 8.5,
          repeat_customer_rate: 45.2,
          revenue_rank: 1,
          trend_direction: 'up',
          growth_rate: 15.3,
          market_share: 12.4
        },
        {
          id: 2,
          seller_name: 'Fashion Forward',
          total_revenue: 98000,
          total_orders: 456,
          average_order_value: 214.90,
          conversion_rate: 3.8,
          customer_satisfaction_score: 4.5,
          listing_views: 23400,
          click_through_rate: 7.2,
          repeat_customer_rate: 38.9,
          revenue_rank: 2,
          trend_direction: 'up',
          growth_rate: 12.1,
          market_share: 9.8
        },
        {
          id: 3,
          seller_name: 'Home Essentials',
          total_revenue: 87000,
          total_orders: 289,
          average_order_value: 301.04,
          conversion_rate: 3.1,
          customer_satisfaction_score: 4.3,
          listing_views: 18900,
          click_through_rate: 6.8,
          repeat_customer_rate: 42.1,
          revenue_rank: 3,
          trend_direction: 'stable',
          growth_rate: 2.3,
          market_share: 8.7
        },
        {
          id: 4,
          seller_name: 'Book Haven',
          total_revenue: 65000,
          total_orders: 567,
          average_order_value: 114.64,
          conversion_rate: 5.2,
          customer_satisfaction_score: 4.8,
          listing_views: 12300,
          click_through_rate: 9.1,
          repeat_customer_rate: 52.3,
          revenue_rank: 4,
          trend_direction: 'up',
          growth_rate: 8.7,
          market_share: 6.5
        },
        {
          id: 5,
          seller_name: 'Sports Central',
          total_revenue: 54000,
          total_orders: 198,
          average_order_value: 272.73,
          conversion_rate: 2.9,
          customer_satisfaction_score: 4.1,
          listing_views: 14200,
          click_through_rate: 5.4,
          repeat_customer_rate: 31.8,
          revenue_rank: 5,
          trend_direction: 'down',
          growth_rate: -3.2,
          market_share: 5.4
        }
      ];

      let filteredData = mockSellers;
      
      if (filterTier !== 'all') {
        switch (filterTier) {
          case 'top':
            filteredData = mockSellers.filter(s => s.revenue_rank <= 3);
            break;
          case 'rising':
            filteredData = mockSellers.filter(s => s.trend_direction === 'up' && s.growth_rate > 10);
            break;
          case 'high-satisfaction':
            filteredData = mockSellers.filter(s => s.customer_satisfaction_score >= 4.5);
            break;
        }
      }

      setData(filteredData);
    } catch (error) {
      console.error('Failed to fetch seller performance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (column: keyof SellerPerformance) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('desc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Award className="h-4 w-4 text-yellow-500" />;
      case 2:
        return <Award className="h-4 w-4 text-gray-400" />;
      case 3:
        return <Award className="h-4 w-4 text-amber-600" />;
      default:
        return <span className="text-sm font-medium text-gray-600">#{rank}</span>;
    }
  };

  const getTrendIcon = (direction: string, growthRate: number) => {
    if (direction === 'up' && growthRate > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (direction === 'down' && growthRate < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <span className="text-xs text-gray-500">→</span>;
  };

  const getPerformanceBadge = (score: number) => {
    if (score >= 4.5) return <Badge variant="default" className="bg-green-100 text-green-800">Excellent</Badge>;
    if (score >= 4.0) return <Badge variant="secondary">Good</Badge>;
    if (score >= 3.5) return <Badge variant="outline">Average</Badge>;
    return <Badge variant="destructive">Poor</Badge>;
  };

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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Seller Performance</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={filterTier} onValueChange={setFilterTier}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sellers</SelectItem>
                <SelectItem value="top">Top 3</SelectItem>
                <SelectItem value="rising">Rising Stars</SelectItem>
                <SelectItem value="high-satisfaction">High Satisfaction</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Rank</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('seller_name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Seller</span>
                    {sortBy === 'seller_name' && (
                      sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50 text-right"
                  onClick={() => handleSort('total_revenue')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <DollarSign className="h-4 w-4" />
                    <span>Revenue</span>
                    {sortBy === 'total_revenue' && (
                      sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50 text-right"
                  onClick={() => handleSort('total_orders')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Orders</span>
                    {sortBy === 'total_orders' && (
                      sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-right">AOV</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50 text-right"
                  onClick={() => handleSort('conversion_rate')}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <Target className="h-4 w-4" />
                    <span>Conv. Rate</span>
                    {sortBy === 'conversion_rate' && (
                      sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-center">Satisfaction</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-center">Growth</TableHead>
                <TableHead className="text-right">Market Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.map((seller) => (
                <TableRow key={seller.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center">
                      {getRankIcon(seller.revenue_rank)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{seller.seller_name}</div>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(seller.total_revenue)}
                  </TableCell>
                  <TableCell className="text-right">
                    {seller.total_orders.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(seller.average_order_value)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatPercentage(seller.conversion_rate)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{seller.customer_satisfaction_score}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {seller.listing_views.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center space-x-1">
                      {getTrendIcon(seller.trend_direction, seller.growth_rate)}
                      <span className={`text-sm font-medium ${
                        seller.growth_rate > 0 ? 'text-green-600' : 
                        seller.growth_rate < 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {seller.growth_rate > 0 ? '+' : ''}{seller.growth_rate.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatPercentage(seller.market_share)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {/* Summary statistics */}
        <div className="mt-6 grid grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(data.reduce((sum, seller) => sum + seller.total_revenue, 0))}
            </div>
            <div className="text-sm text-gray-500">Total Revenue</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {data.reduce((sum, seller) => sum + seller.total_orders, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total Orders</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {(data.reduce((sum, seller) => sum + seller.conversion_rate, 0) / data.length).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-500">Avg Conversion</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {(data.reduce((sum, seller) => sum + seller.customer_satisfaction_score, 0) / data.length).toFixed(1)}
            </div>
            <div className="text-sm text-gray-500">Avg Satisfaction</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
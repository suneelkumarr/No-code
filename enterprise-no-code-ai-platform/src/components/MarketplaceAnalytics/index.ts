// Marketplace Analytics Components Export
export { MarketplaceAnalyticsDashboard } from './MarketplaceAnalyticsDashboard';
export { SellerPerformanceTable } from './SellerPerformanceTable';
export { BuyerSegmentationPanel } from './BuyerSegmentationPanel';
export { MarketTrendsView } from './MarketTrendsView';
export { PricingOptimizationPanel } from './PricingOptimizationPanel';
export { DemandForecastChart } from './DemandForecastChart';
export { ABTestDashboard } from './ABTestDashboard';

// Chart Components
export { KPICard } from './charts/KPICard';
export { RevenueTrendChart } from './charts/RevenueTrendChart';
export { ConversionFunnelChart } from './charts/ConversionFunnelChart';
export { GeographicHeatmap } from './charts/GeographicHeatmap';

// Additional Components to be created
export { CompetitiveAnalysisView } from './CompetitiveAnalysisView';
export { SeasonalTrendsChart } from './SeasonalTrendsChart';
export { CustomReportBuilder } from './CustomReportBuilder';
export { RealtimeActivityFeed } from './RealtimeActivityFeed';

// Types
export interface MarketplaceAnalyticsProps {
  userId?: number;
  sellerId?: number;
  showAll?: boolean;
}

export interface SellerPerformanceData {
  id: number;
  seller_name: string;
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  conversion_rate: number;
  customer_satisfaction_score: number;
  trend_direction: 'up' | 'down' | 'stable';
  growth_rate: number;
  market_share: number;
}

export interface BuyerSegmentData {
  segment: string;
  count: number;
  percentage: number;
  avgOrderValue: number;
  purchaseFrequency: number;
  recencyDays: number;
  churnRisk: 'Low' | 'Medium' | 'High';
  lifetimeValue: number;
}

export interface MarketTrendData {
  category: string;
  demand_index: number;
  supply_index: number;
  growth_rate: number;
  market_opportunity_score: number;
  price_trend: 'increasing' | 'decreasing' | 'stable';
}

export interface PricingOptimizationData {
  product_name: string;
  current_price: number;
  recommended_price: number;
  projected_revenue_change: number;
  recommendation_confidence: number;
  status: 'pending' | 'approved' | 'implemented' | 'rejected';
}

export interface DemandForecastData {
  date: string;
  forecasted_demand: number;
  confidence_lower: number;
  confidence_upper: number;
  accuracy?: number;
}

export interface ABTestData {
  id: number;
  test_name: string;
  status: 'draft' | 'running' | 'completed' | 'cancelled';
  variants: {
    name: string;
    conversion_rate: number;
    traffic_allocation: number;
    is_significant: boolean;
    confidence_level?: number;
  }[];
  business_impact?: number;
}
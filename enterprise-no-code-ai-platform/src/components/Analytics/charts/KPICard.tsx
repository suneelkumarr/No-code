import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  format?: 'number' | 'currency' | 'percentage';
  currency?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    label?: string;
  };
  prefix?: string;
  suffix?: string;
  decimals?: number;
  showSparkline?: boolean;
  sparklineData?: number[];
  className?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  format = 'number',
  currency = 'USD',
  trend,
  prefix = '',
  suffix = '',
  decimals = 0,
  showSparkline = false,
  sparklineData = [],
  className = ''
}) => {
  const formatValue = (val: string | number) => {
    const numValue = typeof val === 'string' ? parseFloat(val) : val;
    
    if (isNaN(numValue)) return val;
    
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        }).format(numValue);
      
      case 'percentage':
        return `${numValue.toFixed(decimals)}%`;
      
      case 'number':
      default:
        if (Math.abs(numValue) >= 1000000) {
          return `${(numValue / 1000000).toFixed(decimals)}M`;
        } else if (Math.abs(numValue) >= 1000) {
          return `${(numValue / 1000).toFixed(decimals)}K`;
        }
        return numValue.toFixed(decimals);
    }
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    
    switch (trend.direction) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'neutral':
        return <Minus className="h-4 w-4 text-gray-400" />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    if (!trend) return 'text-gray-600';
    
    switch (trend.direction) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      case 'neutral':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  const renderSparkline = () => {
    if (!showSparkline || sparklineData.length === 0) return null;

    const width = 60;
    const height = 20;
    const padding = 2;
    
    const maxValue = Math.max(...sparklineData);
    const minValue = Math.min(...sparklineData);
    const range = maxValue - minValue || 1;
    
    const points = sparklineData.map((val, index) => {
      const x = padding + (index / (sparklineData.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - minValue) / range) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    const isPositive = sparklineData[sparklineData.length - 1] > sparklineData[0];
    const strokeColor = isPositive ? '#10B981' : '#EF4444';

    return (
      <svg width={width} height={height} className="ml-2">
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          points={points}
        />
      </svg>
    );
  };

  return (
    <Card className={`${className}`}>
      <CardContent className="p-6">
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-600">{title}</div>
          
          <div className="flex items-end space-x-2">
            <div className="text-2xl font-bold">
              {prefix}{formatValue(value)}{suffix}
            </div>
            {renderSparkline()}
          </div>
          
          {trend && (
            <div className={`flex items-center space-x-1 text-sm ${getTrendColor()}`}>
              {getTrendIcon()}
              <span>
                {Math.abs(trend.value).toFixed(1)}% 
                {trend.label && ` ${trend.label}`}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default KPICard;
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ChartProps } from '../types';

interface LineChartProps extends ChartProps {
  config: {
    type: 'line';
    title?: string;
    x_axis?: string;
    y_axis?: string;
    colors?: string[];
    showTrend?: boolean;
  };
}

const LineChart: React.FC<LineChartProps> = ({
  data,
  config,
  width = 400,
  height = 300,
  interactive = true,
  onDataPointClick,
  onDataPointHover
}) => {
  // Convert data to SVG path
  const generatePath = (dataPoints: any[], width: number, height: number) => {
    if (!dataPoints.length) return '';

    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    const xValues = dataPoints.map((_, index) => index);
    const yValues = dataPoints.map(point => 
      typeof point.y === 'number' ? point.y : parseFloat(point.y) || 0
    );

    const maxY = Math.max(...yValues, 1);
    const minY = Math.min(...yValues, 0);

    const xScale = (index: number) => 
      padding + (index / (xValues.length - 1)) * chartWidth;
    
    const yScale = (value: number) => 
      height - padding - ((value - minY) / (maxY - minY)) * chartHeight;

    let path = `M ${xScale(0)} ${yScale(yValues[0])}`;
    
    for (let i = 1; i < dataPoints.length; i++) {
      const x = xScale(i);
      const y = yScale(yValues[i]);
      path += ` L ${x} ${y}`;
    }

    return path;
  };

  const path = generatePath(Array.isArray(data) ? data : data[0]?.data || [], width, height);

  // Calculate trend
  const calculateTrend = () => {
    const values = (Array.isArray(data) ? data : data[0]?.data || []).map(d => 
      typeof d.y === 'number' ? d.y : parseFloat(d.y) || 0
    );
    if (values.length < 2) return 0;
    return ((values[values.length - 1] - values[0]) / Math.abs(values[0])) * 100;
  };

  const trend = calculateTrend();
  const isPositiveTrend = trend > 0;
  const isNeutralTrend = Math.abs(trend) < 1;

  const TrendIcon = isNeutralTrend ? Minus : isPositiveTrend ? TrendingUp : TrendingDown;

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{config.title || 'Line Chart'}</CardTitle>
          {config.showTrend && (
            <div className="flex items-center space-x-1">
              <TrendIcon 
                className={`h-3 w-3 ${isPositiveTrend ? 'text-green-500' : isNeutralTrend ? 'text-gray-400' : 'text-red-500'}`} 
              />
              <span className={`text-xs ${isPositiveTrend ? 'text-green-600' : isNeutralTrend ? 'text-gray-600' : 'text-red-600'}`}>
                {trend.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <svg width={width} height={height} className="overflow-visible">
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f0f0f0" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Line path */}
            {path && (
              <path
                d={path}
                fill="none"
                stroke={config.colors?.[0] || '#3B82F6'}
                strokeWidth="2"
                className="transition-all duration-300"
              />
            )}

            {/* Data points */}
            {(Array.isArray(data) ? data : data[0]?.data || []).map((point, index) => {
              const x = 40 + (index / Math.max((Array.isArray(data) ? data : data[0]?.data || []).length - 1, 1)) * (width - 80);
              const y = height - 40 - (((typeof point.y === 'number' ? point.y : parseFloat(point.y) || 0) - 0) / 1) * (height - 80);
              
              return (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r="4"
                  fill={config.colors?.[0] || '#3B82F6'}
                  className={`cursor-pointer transition-all duration-200 ${
                    interactive ? 'hover:r-6 hover:fill-opacity-80' : ''
                  }`}
                  onClick={() => interactive && onDataPointClick?.(point)}
                  onMouseEnter={() => interactive && onDataPointHover?.(point)}
                />
              );
            })}
          </svg>

          {/* Empty state */}
          {(!data || (Array.isArray(data) ? data.length === 0 : !data[0]?.data?.length)) && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between mt-3 text-xs text-gray-600">
          <span>{config.x_axis || 'X Axis'}</span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div 
                className="w-3 h-0.5" 
                style={{ backgroundColor: config.colors?.[0] || '#3B82F6' }}
              />
              <span>{config.y_axis || 'Y Axis'}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LineChart;
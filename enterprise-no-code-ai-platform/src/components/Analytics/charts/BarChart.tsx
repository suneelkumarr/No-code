import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartProps } from '../types';

interface BarChartProps extends ChartProps {
  config: {
    type: 'bar';
    title?: string;
    x_axis?: string;
    y_axis?: string;
    colors?: string[];
  };
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  config,
  width = 400,
  height = 300
}) => {
  const chartData = Array.isArray(data) ? data : data[0]?.data || [];

  if (chartData.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-sm">{config.title || 'Bar Chart'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <p>No data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const padding = 40;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  const maxValue = Math.max(...chartData.map(d => 
    typeof d.y === 'number' ? d.y : parseFloat(d.y) || 0
  ));

  const barWidth = chartWidth / chartData.length * 0.8;
  const barSpacing = chartWidth / chartData.length * 0.2;

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{config.title || 'Bar Chart'}</CardTitle>
      </CardHeader>
      <CardContent>
        <svg width={width} height={height}>
          {/* Background */}
          <rect width="100%" height="100%" fill="transparent" />
          
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
            <g key={index}>
              <line
                x1={padding}
                y1={height - padding - ratio * chartHeight}
                x2={width - padding}
                y2={height - padding - ratio * chartHeight}
                stroke="#f0f0f0"
                strokeWidth="1"
              />
              <text
                x={padding - 10}
                y={height - padding - ratio * chartHeight}
                fontSize="10"
                fill="#666"
                textAnchor="end"
                alignmentBaseline="middle"
              >
                {Math.round(maxValue * ratio)}
              </text>
            </g>
          ))}
          
          {/* Bars */}
          {chartData.map((item, index) => {
            const value = typeof item.y === 'number' ? item.y : parseFloat(item.y) || 0;
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - padding - barHeight;
            const color = config.colors?.[index % (config.colors?.length || 1)] || '#3B82F6';
            
            return (
              <g key={index}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={color}
                  rx="2"
                />
                {/* X-axis labels */}
                <text
                  x={x + barWidth / 2}
                  y={height - padding + 15}
                  fontSize="10"
                  fill="#666"
                  textAnchor="middle"
                >
                  {item.x || item.label || `Item ${index + 1}`}
                </text>
                {/* Value labels on top of bars */}
                <text
                  x={x + barWidth / 2}
                  y={y - 5}
                  fontSize="10"
                  fill="#666"
                  textAnchor="middle"
                >
                  {value.toLocaleString()}
                </text>
              </g>
            );
          })}
        </svg>
        
        {/* Axis labels */}
        <div className="flex justify-between items-center mt-3 text-xs text-gray-600">
          <span>{config.x_axis || 'Categories'}</span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div 
                className="w-3 h-3 rounded" 
                style={{ backgroundColor: config.colors?.[0] || '#3B82F6' }}
              />
              <span>{config.y_axis || 'Values'}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BarChart;
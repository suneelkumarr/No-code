import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartProps } from '../types';

interface ScatterChartProps extends ChartProps {
  config: {
    type: 'scatter';
    title?: string;
    x_axis?: string;
    y_axis?: string;
    colors?: string[];
  };
}

const ScatterChart: React.FC<ScatterChartProps> = ({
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
          <CardTitle className="text-sm">{config.title || 'Scatter Plot'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <p>Scatter plot visualization coming soon</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const padding = 40;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  const xValues = chartData.map(d => typeof d.x === 'number' ? d.x : parseFloat(d.x) || 0);
  const yValues = chartData.map(d => typeof d.y === 'number' ? d.y : parseFloat(d.y) || 0);
  
  const maxX = Math.max(...xValues, 1);
  const maxY = Math.max(...yValues, 1);
  const minX = Math.min(...xValues, 0);
  const minY = Math.min(...yValues, 0);

  const xScale = (val: number) => padding + ((val - minX) / (maxX - minX || 1)) * chartWidth;
  const yScale = (val: number) => height - padding - ((val - minY) / (maxY - minY || 1)) * chartHeight;

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{config.title || 'Scatter Plot'}</CardTitle>
      </CardHeader>
      <CardContent>
        <svg width={width} height={height}>
          {/* Grid */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f0f0f0" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Scatter points */}
          {chartData.map((point, index) => {
            const x = xScale(typeof point.x === 'number' ? point.x : parseFloat(point.x) || 0);
            const y = yScale(typeof point.y === 'number' ? point.y : parseFloat(point.y) || 0);
            const color = config.colors?.[0] || '#3B82F6';
            
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill={color}
                fillOpacity="0.7"
                stroke="white"
                strokeWidth="1"
              />
            );
          })}
        </svg>
        
        <div className="flex justify-between items-center mt-3 text-xs text-gray-600">
          <span>{config.x_axis || 'X Axis'}</span>
          <span>{config.y_axis || 'Y Axis'}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScatterChart;
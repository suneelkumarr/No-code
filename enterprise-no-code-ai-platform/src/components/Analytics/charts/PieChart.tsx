import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChartProps } from '../types';

interface PieChartProps extends ChartProps {
  config: {
    type: 'pie';
    title?: string;
    value_field?: string;
    label_field?: string;
    colors?: string[];
  };
}

const PieChart: React.FC<PieChartProps> = ({
  data,
  config,
  width = 300,
  height = 300
}) => {
  const chartData = Array.isArray(data) ? data : data[0]?.data || [];

  if (chartData.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-sm">{config.title || 'Pie Chart'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <p>No data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 40;
  const innerRadius = radius * 0.4;

  const total = chartData.reduce((sum, item) => {
    const value = typeof item.value === 'number' ? item.value : parseFloat(item.value) || 0;
    return sum + value;
  }, 0);

  let currentAngle = -Math.PI / 2; // Start from top

  const slices = chartData.map((item, index) => {
    const value = typeof item.value === 'number' ? item.value : parseFloat(item.value) || 0;
    const percentage = (value / total) * 100;
    const sliceAngle = (value / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    
    // Create pie slice path
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    
    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);
    
    const x3 = centerX + innerRadius * Math.cos(endAngle);
    const y3 = centerY + innerRadius * Math.sin(endAngle);
    const x4 = centerX + innerRadius * Math.cos(startAngle);
    const y4 = centerY + innerRadius * Math.sin(startAngle);
    
    const pathData = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}`,
      'Z'
    ].join(' ');
    
    currentAngle += sliceAngle;
    
    const color = config.colors?.[index % (config.colors?.length || 1)] || '#3B82F6';
    const label = item.label || item[config.label_field || 'label'] || `Item ${index + 1}`;
    
    return {
      path: pathData,
      color,
      label,
      value,
      percentage,
      midAngle: startAngle + sliceAngle / 2
    };
  });

  // Position labels
  const labelRadius = (radius + innerRadius) / 2;

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{config.title || 'Pie Chart'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex">
          <svg width={width} height={height}>
            {/* Background */}
            <rect width="100%" height="100%" fill="transparent" />
            
            {/* Pie slices */}
            {slices.map((slice, index) => (
              <path
                key={index}
                d={slice.path}
                fill={slice.color}
                stroke="white"
                strokeWidth="2"
              />
            ))}
            
            {/* Labels */}
            {slices.map((slice, index) => {
              const labelX = centerX + labelRadius * Math.cos(slice.midAngle);
              const labelY = centerY + labelRadius * Math.sin(slice.midAngle);
              
              return (
                <g key={index}>
                  {/* Label line */}
                  <line
                    x1={labelX}
                    y1={labelY}
                    x2={centerX + (radius + 10) * Math.cos(slice.midAngle)}
                    y2={centerY + (radius + 10) * Math.sin(slice.midAngle)}
                    stroke={slice.color}
                    strokeWidth="1"
                  />
                  {/* Label text */}
                  <text
                    x={centerX + (radius + 15) * Math.cos(slice.midAngle)}
                    y={centerY + (radius + 15) * Math.sin(slice.midAngle)}
                    fontSize="10"
                    fill="#666"
                    textAnchor={Math.cos(slice.midAngle) > 0 ? 'start' : 'end'}
                    alignmentBaseline="middle"
                  >
                    {slice.percentage.toFixed(1)}%
                  </text>
                </g>
              );
            })}
          </svg>
          
          {/* Legend */}
          <div className="ml-4 space-y-2">
            {slices.map((slice, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-sm text-gray-600">
                  {slice.label} ({slice.value})
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="mt-3 text-center text-xs text-gray-600">
          Total: {total.toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default PieChart;
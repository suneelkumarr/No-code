import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartProps } from '../types';

interface HeatmapChartProps extends ChartProps {
  config: {
    type: 'heatmap';
    title?: string;
    x_axis?: string;
    y_axis?: string;
    value_field?: string;
    colorScale?: string;
  };
}

const HeatmapChart: React.FC<HeatmapChartProps> = ({
  data,
  config,
  width = 400,
  height = 300
}) => {
  const chartData = Array.isArray(data) ? data : data[0]?.data || [];

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{config.title || 'Heatmap'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <div className="text-lg mb-2">🔥</div>
            <p>Heatmap visualization coming soon</p>
            <p className="text-sm">Data density and pattern visualization</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HeatmapChart;
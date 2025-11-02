import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartProps } from '../types';

interface GeographicChartProps extends ChartProps {
  config: {
    type: 'geographic';
    title?: string;
    geo_field?: string;
    value_field?: string;
    map_type?: string;
  };
}

const GeographicChart: React.FC<GeographicChartProps> = ({
  data,
  config,
  width = 400,
  height = 300
}) => {
  const chartData = Array.isArray(data) ? data : data[0]?.data || [];

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{config.title || 'Geographic Map'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <div className="text-lg mb-2">🌍</div>
            <p>Geographic visualization coming soon</p>
            <p className="text-sm">World map with regional data</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GeographicChart;
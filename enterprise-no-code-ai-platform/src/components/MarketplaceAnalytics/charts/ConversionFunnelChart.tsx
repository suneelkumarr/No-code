import React, { useState, useEffect } from 'react';
import { FunnelChart, Funnel, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DateRange } from 'react-day-picker';

interface ConversionFunnelChartProps {
  dateRange?: DateRange;
  category?: string;
}

export const ConversionFunnelChart: React.FC<ConversionFunnelChartProps> = ({
  dateRange,
  category
}) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      try {
        // Mock funnel data
        const funnelData = [
          {
            stage: 'Visits',
            count: 50000,
            percentage: 100,
            color: '#3b82f6'
          },
          {
            stage: 'Product Views',
            count: 25000,
            percentage: 50,
            color: '#8b5cf6'
          },
          {
            stage: 'Add to Cart',
            count: 7500,
            percentage: 15,
            color: '#f59e0b'
          },
          {
            stage: 'Checkout',
            count: 3000,
            percentage: 6,
            color: '#10b981'
          },
          {
            stage: 'Purchase',
            count: 1600,
            percentage: 3.2,
            color: '#059669'
          }
        ];
        
        setData(funnelData);
      } catch (error) {
        console.error('Failed to fetch funnel data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange, category]);

  const formatNumber = (value: number) => {
    return value.toLocaleString();
  };

  const getConversionRate = (current: number, previous: number) => {
    return ((current / previous) * 100).toFixed(1);
  };

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <FunnelChart>
          <Tooltip
            formatter={(value: any, name: string) => [
              `${formatNumber(value)} (${data.find(d => d.count === value)?.percentage}%)`,
              name
            ]}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Funnel
            dataKey="count"
            data={data}
            isAnimationActive
            labelLine={false}
            label={({ stage, percentage }) => `${stage}: ${percentage}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
      
      {/* Detailed breakdown */}
      <div className="mt-4 space-y-2">
        {data.map((stage, index) => (
          <div key={stage.stage} className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: stage.color }}
              />
              <span className="font-medium">{stage.stage}</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                {formatNumber(stage.count)}
              </span>
              {index > 0 && (
                <span className="text-green-600 text-xs">
                  {getConversionRate(stage.count, data[index - 1].count)}% conversion
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Overall conversion metrics */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Overall Conversion Rate:</span>
            <span className="ml-2 font-semibold text-green-600">
              {data[data.length - 1]?.percentage}%
            </span>
          </div>
          <div>
            <span className="text-gray-600">Cart Abandonment:</span>
            <span className="ml-2 font-semibold text-red-600">
              {((data[2]?.count - data[4]?.count) / data[2]?.count * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
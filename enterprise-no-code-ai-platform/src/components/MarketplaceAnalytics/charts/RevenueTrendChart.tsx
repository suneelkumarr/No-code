import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { DateRange } from 'react-day-picker';

interface RevenueTrendChartProps {
  dateRange?: DateRange;
  category?: string;
  showForecast?: boolean;
}

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({
  dateRange,
  category,
  showForecast = false
}) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      try {
        // Mock data generation
        const mockData = [];
        const startDate = dateRange?.from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = dateRange?.to || new Date();
        
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          const baseRevenue = 50000 + Math.random() * 20000;
          const trend = Math.sin(d.getTime() / (7 * 24 * 60 * 60 * 1000)) * 10000; // Weekly pattern
          const noise = (Math.random() - 0.5) * 5000;
          const actual = baseRevenue + trend + noise;
          
          mockData.push({
            date: d.toISOString().split('T')[0],
            actual: Math.max(0, actual),
            forecast: showForecast && d > new Date() ? actual * 1.05 : null,
            target: 60000,
            revenue: actual,
            orders: Math.floor(actual / 150) + Math.floor(Math.random() * 20),
            averageOrderValue: actual / (Math.floor(actual / 150) + Math.floor(Math.random() * 20))
          });
        }
        
        setData(mockData);
      } catch (error) {
        console.error('Failed to fetch revenue trend data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange, category, showForecast]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            stroke="#666"
            fontSize={12}
          />
          <YAxis 
            tickFormatter={formatCurrency}
            stroke="#666"
            fontSize={12}
            width={80}
          />
          <Tooltip
            formatter={(value: any, name: string) => [
              formatCurrency(value),
              name === 'actual' ? 'Actual Revenue' :
              name === 'forecast' ? 'Forecast' :
              name === 'target' ? 'Target' : name
            ]}
            labelFormatter={(label) => `Date: ${formatDate(label)}`}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          />
          
          {/* Target line */}
          <ReferenceLine 
            y={60000} 
            stroke="#ef4444" 
            strokeDasharray="5 5" 
            label={{ value: "Target", position: "topRight" }}
          />
          
          {/* Actual revenue line */}
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: '#2563eb' }}
          />
          
          {/* Forecast line (if enabled) */}
          {showForecast && (
            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
              connectNulls={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex justify-center space-x-6 mt-4">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-0.5 bg-blue-600"></div>
          <span className="text-sm text-gray-600">Actual Revenue</span>
        </div>
        {showForecast && (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-yellow-500" style={{ background: 'repeating-linear-gradient(to right, #f59e0b 0, #f59e0b 5px, transparent 5px, transparent 10px)' }}></div>
            <span className="text-sm text-gray-600">Forecast</span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <div className="w-3 h-0.5 bg-red-500" style={{ background: 'repeating-linear-gradient(to right, #ef4444 0, #ef4444 5px, transparent 5px, transparent 10px)' }}></div>
          <span className="text-sm text-gray-600">Target</span>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { MapPin } from 'lucide-react';

interface GeographicData {
  country: string;
  visitors: number;
  orders: number;
  revenue?: number;
}

interface GeographicHeatmapProps {
  data: GeographicData[];
  showRevenue?: boolean;
}

export const GeographicHeatmap: React.FC<GeographicHeatmapProps> = ({
  data,
  showRevenue = false
}) => {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [sortedData, setSortedData] = useState<GeographicData[]>([]);

  useEffect(() => {
    if (data && data.length > 0) {
      // Sort by visitors and add conversion rates
      const processedData = [...data]
        .sort((a, b) => b.visitors - a.visitors)
        .map((item, index) => ({
          ...item,
          rank: index + 1,
          conversionRate: item.visitors > 0 ? (item.orders / item.visitors * 100) : 0,
          // Normalize visitor count for color intensity (0-100)
          intensity: Math.min(100, (item.visitors / Math.max(...data.map(d => d.visitors))) * 100)
        }));
      setSortedData(processedData);
    }
  }, [data]);

  const getColorIntensity = (intensity: number) => {
    // Create a blue gradient based on intensity
    const alpha = Math.max(0.2, intensity / 100);
    return `rgba(59, 130, 246, ${alpha})`;
  };

  const formatNumber = (value: number) => {
    return value.toLocaleString();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  if (!sortedData.length) {
    return (
      <div className="h-[300px] flex items-center justify-center text-gray-500">
        <div className="text-center">
          <MapPin className="h-8 w-8 mx-auto mb-2" />
          <p>No geographic data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sortedData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="country" 
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
              width={60}
            />
            <Tooltip
              formatter={(value: any, name: string) => [
                name === 'visitors' ? formatNumber(value) :
                name === 'orders' ? formatNumber(value) :
                showRevenue && name === 'revenue' ? formatCurrency(value) :
                `${value.toFixed(1)}%`,
                name === 'visitors' ? 'Visitors' :
                name === 'orders' ? 'Orders' :
                name === 'revenue' ? 'Revenue' :
                'Conversion Rate'
              ]}
              labelFormatter={(label) => `Country: ${label}`}
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Bar 
              dataKey="visitors" 
              radius={[4, 4, 0, 0]}
              onMouseEnter={(data) => setHoveredCountry(data.country)}
              onMouseLeave={() => setHoveredCountry(null)}
            >
              {sortedData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getColorIntensity(entry.intensity)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Detailed breakdown table */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        <h4 className="font-medium text-sm text-gray-700 mb-2">Geographic Breakdown</h4>
        {sortedData.map((item) => (
          <div 
            key={item.country}
            className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
              hoveredCountry === item.country ? 'bg-blue-50' : 'hover:bg-gray-50'
            }`}
            onMouseEnter={() => setHoveredCountry(item.country)}
            onMouseLeave={() => setHoveredCountry(null)}
          >
            <div className="flex items-center space-x-3">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: getColorIntensity(item.intensity) }}
              />
              <div>
                <span className="font-medium text-sm">{item.country}</span>
                <div className="text-xs text-gray-500">
                  Rank #{item.rank}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-sm">
                {formatNumber(item.visitors)}
              </div>
              <div className="text-xs text-gray-500">
                {item.orders} orders • {item.conversionRate.toFixed(1)}% conv.
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Summary statistics */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-lg font-bold text-blue-600">
            {formatNumber(sortedData.reduce((sum, item) => sum + item.visitors, 0))}
          </div>
          <div className="text-xs text-gray-500">Total Visitors</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">
            {formatNumber(sortedData.reduce((sum, item) => sum + item.orders, 0))}
          </div>
          <div className="text-xs text-gray-500">Total Orders</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-purple-600">
            {(sortedData.reduce((sum, item) => sum + item.conversionRate, 0) / sortedData.length).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500">Avg Conversion</div>
        </div>
      </div>
    </div>
  );
};
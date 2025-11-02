import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity, 
  Globe, 
  Grid3X3,
  Plus,
  Eye,
  Settings,
  Palette,
  Zap
} from 'lucide-react';

interface ChartLibraryProps {
  onChartCreate: (chartConfig: any) => void;
}

const ChartLibrary: React.FC<ChartLibraryProps> = ({ onChartCreate }) => {
  const [selectedChart, setSelectedChart] = useState<any>(null);
  const [chartConfig, setChartConfig] = useState({
    title: '',
    x_axis: '',
    y_axis: '',
    colors: ['#3B82F6']
  });

  const chartTypes = [
    {
      id: 'line',
      name: 'Line Chart',
      description: 'Show trends over time',
      icon: TrendingUp,
      category: 'Time Series',
      config: {
        type: 'line',
        colors: ['#3B82F6', '#10B981', '#F59E0B']
      }
    },
    {
      id: 'bar',
      name: 'Bar Chart',
      description: 'Compare categories',
      icon: BarChart3,
      category: 'Categorical',
      config: {
        type: 'bar',
        colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444']
      }
    },
    {
      id: 'pie',
      name: 'Pie Chart',
      description: 'Show proportions',
      icon: PieChart,
      category: 'Distribution',
      config: {
        type: 'pie',
        colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
      }
    },
    {
      id: 'scatter',
      name: 'Scatter Plot',
      description: 'Show relationships',
      icon: Activity,
      category: 'Correlation',
      config: {
        type: 'scatter',
        colors: ['#8B5CF6', '#EC4899']
      }
    },
    {
      id: 'heatmap',
      name: 'Heatmap',
      description: 'Show data density',
      icon: Grid3X3,
      category: 'Matrix',
      config: {
        type: 'heatmap',
        colors: ['#FEF3C7', '#F59E0B', '#DC2626']
      }
    },
    {
      id: 'geographic',
      name: 'Geographic',
      description: 'Map visualization',
      icon: Globe,
      category: 'Geographic',
      config: {
        type: 'geographic',
        colors: ['#3B82F6']
      }
    }
  ];

  const handleChartCreate = () => {
    const config = {
      ...chartConfig,
      ...selectedChart?.config
    };
    onChartCreate(config);
  };

  const colorPalettes = [
    ['#3B82F6', '#10B981', '#F59E0B'],
    ['#EF4444', '#F97316', '#EAB308'],
    ['#8B5CF6', '#A855F7', '#C084FC'],
    ['#06B6D4', '#0891B2', '#0E7490'],
    ['#84CC16', '#65A30D', '#4D7C0F']
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Chart Library</h2>
          <p className="text-gray-600">Choose from a variety of chart types for your data</p>
        </div>
      </div>

      <Tabs defaultValue="types" className="w-full">
        <TabsList>
          <TabsTrigger value="types">Chart Types</TabsTrigger>
          <TabsTrigger value="customize">Customize</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        {/* Chart Types */}
        <TabsContent value="types" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {chartTypes.map((chart) => {
              const IconComponent = chart.icon;
              const isSelected = selectedChart?.id === chart.id;
              
              return (
                <Card 
                  key={chart.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedChart(chart)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-100' : 'bg-gray-100'}`}>
                        <IconComponent className={`h-5 w-5 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`} />
                      </div>
                      <div>
                        <CardTitle className="text-sm">{chart.name}</CardTitle>
                        <Badge variant="outline" className="text-xs">{chart.category}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">{chart.description}</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-gray-500">{chart.id} chart</span>
                      <Button 
                        size="sm" 
                        variant={isSelected ? "default" : "outline"}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedChart(chart);
                        }}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Select
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Customize */}
        <TabsContent value="customize" className="space-y-6">
          {selectedChart ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Chart Configuration</CardTitle>
                  <CardDescription>Customize your {selectedChart.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Chart Title</label>
                    <Input
                      value={chartConfig.title}
                      onChange={(e) => setChartConfig(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter chart title"
                    />
                  </div>

                  {selectedChart.id !== 'pie' && selectedChart.id !== 'heatmap' && (
                    <>
                      <div>
                        <label className="text-sm font-medium">X-Axis Label</label>
                        <Input
                          value={chartConfig.x_axis}
                          onChange={(e) => setChartConfig(prev => ({ ...prev, x_axis: e.target.value }))}
                          placeholder="X-axis label"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Y-Axis Label</label>
                        <Input
                          value={chartConfig.y_axis}
                          onChange={(e) => setChartConfig(prev => ({ ...prev, y_axis: e.target.value }))}
                          placeholder="Y-axis label"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="text-sm font-medium">Color Palette</label>
                    <div className="grid grid-cols-5 gap-2 mt-2">
                      {colorPalettes.map((palette, index) => (
                        <div
                          key={index}
                          className={`flex space-x-1 cursor-pointer p-1 rounded ${
                            JSON.stringify(chartConfig.colors) === JSON.stringify(palette) ? 'ring-2 ring-blue-500' : ''
                          }`}
                          onClick={() => setChartConfig(prev => ({ ...prev, colors: palette }))}
                        >
                          {palette.map((color, colorIndex) => (
                            <div
                              key={colorIndex}
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Advanced Options</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="showLegend" className="rounded" />
                    <label htmlFor="showLegend" className="text-sm">Show Legend</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="showGrid" className="rounded" defaultChecked />
                    <label htmlFor="showGrid" className="text-sm">Show Grid Lines</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="animate" className="rounded" defaultChecked />
                    <label htmlFor="animate" className="text-sm">Enable Animations</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="interactive" className="rounded" defaultChecked />
                    <label htmlFor="interactive" className="text-sm">Interactive</label>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Palette className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Select a chart type to customize</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Preview */}
        <TabsContent value="preview" className="space-y-6">
          {selectedChart ? (
            <Card>
              <CardHeader>
                <CardTitle>Chart Preview</CardTitle>
                <CardDescription>Preview of your {selectedChart.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-100 rounded-lg p-8 min-h-[400px] flex items-center justify-center">
                  <div className="text-center">
                    <selectedChart.icon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">
                      {chartConfig.title || selectedChart.name}
                    </h3>
                    <p className="text-gray-600 mb-4">{selectedChart.description}</p>
                    <div className="flex justify-center space-x-2">
                      {chartConfig.colors.map((color: string, index: number) => (
                        <div
                          key={index}
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Eye className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Preview will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Action Bar */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          More Options
        </Button>
        <Button 
          onClick={handleChartCreate}
          disabled={!selectedChart}
        >
          <Zap className="h-4 w-4 mr-2" />
          Create Chart
        </Button>
      </div>
    </div>
  );
};

export default ChartLibrary;
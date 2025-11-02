import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  MousePointer,
  Heatmap,
  Eye,
  Search,
  Filter,
  Download,
  Share,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Grid,
  Target,
  TrendingUp,
  AlertCircle,
  BarChart3,
} from 'lucide-react';

interface HeatmapVisualizationProps {
  dateRange: { start: Date; end: Date };
  filters: {
    deviceType: string;
    browserType: string;
    sourceChannel: string;
  };
}

interface HeatmapData {
  id: string;
  page_url: string;
  element_selector?: string;
  element_id?: string;
  element_class?: string;
  click_count: number;
  hover_count: number;
  total_interactions: number;
  heat_score: number;
  x_position?: number;
  y_position?: number;
  width?: number;
  height?: number;
  device_type?: string;
  browser_type?: string;
  date_bucket: string;
  metadata: any;
}

interface HeatmapPoint {
  x: number;
  y: number;
  intensity: number;
  count: number;
  element?: string;
}

const HeatmapVisualization: React.FC<HeatmapVisualizationProps> = ({
  dateRange,
  filters,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [selectedPage, setSelectedPage] = useState<string>('/dashboard');
  const [selectedDevice, setSelectedDevice] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('7d');
  const [interactionType, setInteractionType] = useState<'all' | 'clicks' | 'hovers'>('all');
  const [loading, setLoading] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [maxIntensity, setMaxIntensity] = useState(100);
  const [hoveredPoint, setHoveredPoint] = useState<HeatmapPoint | null>(null);

  // Load heatmap data
  const loadHeatmapData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchHeatmapData({
        pageUrl: selectedPage,
        deviceType: selectedDevice,
        timeframe: selectedTimeframe,
        interactionType,
        dateRange,
      });
      setHeatmapData(response);
    } catch (error) {
      console.error('Failed to load heatmap data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPage, selectedDevice, selectedTimeframe, interactionType, dateRange]);

  useEffect(() => {
    loadHeatmapData();
  }, [loadHeatmapData]);

  // Convert heatmap data to canvas points
  const convertToCanvasPoints = (): HeatmapPoint[] => {
    return heatmapData.map(item => ({
      x: item.x_position || Math.random() * 800 + 100,
      y: item.y_position || Math.random() * 600 + 100,
      intensity: Math.min(item.heat_score / maxIntensity, 1),
      count: item.total_interactions,
      element: item.element_selector || item.element_id || item.element_class,
    }));
  };

  // Render heatmap
  const renderHeatmap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background (mock webpage)
    drawMockPage(ctx, canvas.width, canvas.height);

    // Draw heatmap points
    const points = convertToCanvasPoints();
    const radius = 30 * zoomLevel;

    points.forEach(point => {
      drawHeatPoint(ctx, point.x * zoomLevel, point.y * zoomLevel, point.intensity, radius);
    });

    // Draw grid if enabled
    if (showGrid) {
      drawGrid(ctx, canvas.width, canvas.height);
    }

    // Draw hotspots if enabled
    if (showHotspots) {
      drawHotspots(ctx, points, zoomLevel);
    }
  }, [heatmapData, zoomLevel, showGrid, showHotspots, maxIntensity]);

  useEffect(() => {
    renderHeatmap();
  }, [renderHeatmap]);

  // Draw mock webpage
  const drawMockPage = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 20, width - 40, 60);
    ctx.fillStyle = '#1e293b';
    ctx.font = '18px sans-serif';
    ctx.fillText('Website Header', 30, 55);

    // Navigation
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(20, 90, width - 40, 40);
    ctx.fillStyle = '#475569';
    ctx.font = '14px sans-serif';
    ctx.fillText('Home', 40, 115);
    ctx.fillText('About', 100, 115);
    ctx.fillText('Services', 160, 115);
    ctx.fillText('Contact', 230, 115);

    // Main content
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 140, (width - 60) * 0.7, height - 200);
    ctx.fillStyle = '#1e293b';
    ctx.font = '16px sans-serif';
    ctx.fillText('Main Content Area', 30, 170);

    // Sidebar
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(width * 0.7 + 10, 140, (width - 60) * 0.3 - 10, height - 200);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px sans-serif';
    ctx.fillText('Sidebar Content', width * 0.7 + 20, 170);

    // Footer
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(20, height - 40, width - 40, 30);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.fillText('© 2025 Your Website. All rights reserved.', 30, height - 20);
  };

  // Draw heat point
  const drawHeatPoint = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    intensity: number,
    radius: number
  ) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    
    if (intensity > 0.8) {
      gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
      gradient.addColorStop(0.5, 'rgba(255, 165, 0, 0.4)');
      gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
    } else if (intensity > 0.6) {
      gradient.addColorStop(0, 'rgba(255, 165, 0, 0.7)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.3)');
      gradient.addColorStop(1, 'rgba(0, 255, 0, 0)');
    } else if (intensity > 0.4) {
      gradient.addColorStop(0, 'rgba(255, 255, 0, 0.6)');
      gradient.addColorStop(0.5, 'rgba(0, 255, 0, 0.2)');
      gradient.addColorStop(1, 'rgba(0, 0, 255, 0)');
    } else {
      gradient.addColorStop(0, 'rgba(0, 255, 0, 0.4)');
      gradient.addColorStop(0.5, 'rgba(0, 0, 255, 0.2)');
      gradient.addColorStop(1, 'rgba(0, 0, 255, 0)');
    }

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  };

  // Draw grid
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += 50 * zoomLevel) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += 50 * zoomLevel) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  // Draw hotspots
  const drawHotspots = (
    ctx: CanvasRenderingContext2D,
    points: HeatmapPoint[],
    zoom: number
  ) => {
    const highIntensityPoints = points.filter(p => p.intensity > 0.7);
    
    highIntensityPoints.forEach(point => {
      const x = point.x * zoom;
      const y = point.y * zoom;
      
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, 2 * Math.PI);
      ctx.stroke();
      
      ctx.setLineDash([]);
    });
  };

  // Handle mouse movement
  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoomLevel;
    const y = (event.clientY - rect.top) / zoomLevel;

    // Find closest heatmap point
    const points = convertToCanvasPoints();
    const closestPoint = points.find(point => {
      const distance = Math.sqrt(
        Math.pow(point.x - x, 2) + Math.pow(point.y - y, 2)
      );
      return distance < 30;
    });

    setHoveredPoint(closestPoint || null);
  };

  // Mock API function
  const fetchHeatmapData = async (params: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate mock heatmap data
    return Array.from({ length: 20 }, (_, i) => ({
      id: `heatmap_${i + 1}`,
      page_url: params.pageUrl,
      element_selector: i % 5 === 0 ? `#element-${i}` : undefined,
      element_id: i % 3 === 0 ? `element-${i}` : undefined,
      element_class: i % 4 === 0 ? `class-element-${i}` : undefined,
      click_count: Math.floor(Math.random() * 50) + 1,
      hover_count: Math.floor(Math.random() * 100) + 10,
      total_interactions: Math.floor(Math.random() * 150) + 20,
      heat_score: Math.random() * 1000,
      x_position: Math.floor(Math.random() * 800) + 100,
      y_position: Math.floor(Math.random() * 600) + 100,
      width: Math.floor(Math.random() * 200) + 50,
      height: Math.floor(Math.random() * 100) + 30,
      device_type: params.deviceType === 'all' ? ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)] : params.deviceType,
      browser_type: ['chrome', 'firefox', 'safari', 'edge'][Math.floor(Math.random() * 4)],
      date_bucket: params.dateRange.start.toISOString().split('T')[0],
      metadata: {},
    }));
  };

  // Get intensity color
  const getIntensityColor = (intensity: number) => {
    if (intensity > 0.8) return 'bg-red-500';
    if (intensity > 0.6) return 'bg-orange-500';
    if (intensity > 0.4) return 'bg-yellow-500';
    if (intensity > 0.2) return 'bg-green-500';
    return 'bg-blue-500';
  };

  // Get top hot areas
  const topHotAreas = heatmapData
    .sort((a, b) => b.heat_score - a.heat_score)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MousePointer className="h-5 w-5" />
                Heatmap Visualization
              </CardTitle>
              <CardDescription>
                Visualize user interaction patterns and click behavior
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.25))}
                disabled={zoomLevel <= 0.5}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">{Math.round(zoomLevel * 100)}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel(Math.min(3, zoomLevel + 0.25))}
                disabled={zoomLevel >= 3}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={loadHeatmapData}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Page URL */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Page URL</label>
              <Select value={selectedPage} onValueChange={setSelectedPage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select page" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="/dashboard">/dashboard</SelectItem>
                  <SelectItem value="/analytics">/analytics</SelectItem>
                  <SelectItem value="/settings">/settings</SelectItem>
                  <SelectItem value="/reports">/reports</SelectItem>
                  <SelectItem value="/help">/help</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Device Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Device Type</label>
              <Select value={selectedDevice} onValueChange={setSelectedDevice}>
                <SelectTrigger>
                  <SelectValue placeholder="All devices" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Devices</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="tablet">Tablet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timeframe */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Timeframe</label>
              <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                <SelectTrigger>
                  <SelectValue placeholder="Time period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">Last 24 Hours</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Interaction Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Interaction Type</label>
              <Select value={interactionType} onValueChange={(v) => setInteractionType(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Interaction type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Interactions</SelectItem>
                  <SelectItem value="clicks">Clicks Only</SelectItem>
                  <SelectItem value="hovers">Hovers Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Controls */}
            <div className="space-y-2">
              <label className="text-sm font-medium">View Options</label>
              <div className="flex gap-2">
                <Button
                  variant={showGrid ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowGrid(!showGrid)}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={showHotspots ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowHotspots(!showHotspots)}
                >
                  <Target className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Heatmap Visualization */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Heatmap className="h-5 w-5" />
                  Heatmap - {selectedPage}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {selectedDevice} • {selectedTimeframe}
                  </Badge>
                  {interactionType !== 'all' && (
                    <Badge variant="secondary">
                      {interactionType}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={800 * zoomLevel}
                  height={600 * zoomLevel}
                  className="border border-gray-200 rounded-lg cursor-crosshair"
                  style={{ maxWidth: '100%', height: 'auto' }}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                
                {/* Hover tooltip */}
                {hoveredPoint && (
                  <div
                    className="absolute bg-black text-white px-3 py-2 rounded text-sm pointer-events-none z-10"
                    style={{
                      left: hoveredPoint.x * zoomLevel + 10,
                      top: hoveredPoint.y * zoomLevel - 40,
                    }}
                  >
                    <div>Interactions: {hoveredPoint.count}</div>
                    <div>Intensity: {(hoveredPoint.intensity * 100).toFixed(1)}%</div>
                    {hoveredPoint.element && (
                      <div>Element: {hoveredPoint.element}</div>
                    )}
                  </div>
                )}
                
                {/* Loading overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
                    <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar with analytics */}
        <div className="lg:col-span-1 space-y-6">
          {/* Intensity Legend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Intensity Legend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-sm">Very High (80-100%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span className="text-sm">High (60-80%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-sm">Medium (40-60%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm">Low (20-40%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm">Very Low (0-20%)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Hot Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Top Hot Areas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {topHotAreas.map((area, index) => (
                    <div
                      key={area.id}
                      className="flex items-center justify-between p-2 border rounded text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-3 h-3 rounded ${getIntensityColor(
                            area.heat_score / maxIntensity
                          )}`}
                        ></div>
                        <span className="truncate">#{index + 1}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{area.total_interactions}</div>
                        <div className="text-xs text-gray-500">interactions</div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Total Interactions</span>
                  <span className="text-sm font-medium">
                    {heatmapData.reduce((sum, item) => sum + item.total_interactions, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Click Count</span>
                  <span className="text-sm font-medium">
                    {heatmapData.reduce((sum, item) => sum + item.click_count, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Hover Count</span>
                  <span className="text-sm font-medium">
                    {heatmapData.reduce((sum, item) => sum + item.hover_count, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Avg. Heat Score</span>
                  <span className="text-sm font-medium">
                    {(heatmapData.reduce((sum, item) => sum + item.heat_score, 0) / heatmapData.length || 0).toFixed(1)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Interaction Data</CardTitle>
          <CardDescription>
            Detailed breakdown of user interactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Element</TableHead>
                <TableHead>Position (X, Y)</TableHead>
                <TableHead>Clicks</TableHead>
                <TableHead>Hovers</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Heat Score</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Browser</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {heatmapData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="text-sm">
                      {item.element_selector || item.element_id || item.element_class || (
                        <span className="text-gray-500">No element</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {item.x_position}, {item.y_position}
                    </div>
                  </TableCell>
                  <TableCell>{item.click_count}</TableCell>
                  <TableCell>{item.hover_count}</TableCell>
                  <TableCell className="font-medium">{item.total_interactions}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded ${getIntensityColor(
                          item.heat_score / maxIntensity
                        )}`}
                      ></div>
                      <span>{item.heat_score.toFixed(1)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{item.device_type}</TableCell>
                  <TableCell className="capitalize">{item.browser_type}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default HeatmapVisualization;
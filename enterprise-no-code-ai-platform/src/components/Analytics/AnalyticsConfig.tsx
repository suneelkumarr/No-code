import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Settings, 
  Database, 
  Shield, 
  Zap, 
  Clock,
  Users,
  Palette,
  Globe,
  Save,
  RotateCcw
} from 'lucide-react';

interface AnalyticsConfigProps {
  userId: number;
}

const AnalyticsConfig: React.FC<AnalyticsConfigProps> = ({ userId }) => {
  const [config, setConfig] = useState({
    // Dashboard Settings
    defaultDashboardTheme: 'light',
    autoSave: true,
    autoSaveInterval: 30,
    showTooltips: true,
    enableAnimations: true,
    
    // Data Settings
    dataRefreshInterval: 30,
    maxDataPoints: 1000,
    enableRealTime: true,
    cacheEnabled: true,
    cacheExpiration: 300,
    
    // Export Settings
    defaultExportFormat: 'pdf',
    includeMetadata: true,
    exportQuality: 'high',
    
    // Security Settings
    enableRowLevelSecurity: false,
    sessionTimeout: 60,
    enableAuditLog: true,
    
    // Performance Settings
    enableCaching: true,
    compressionEnabled: true,
    maxConcurrentQueries: 5,
    
    // UI Settings
    defaultChartType: 'line',
    colorPalette: 'default',
    showDataLabels: true,
    gridLinesEnabled: true
  });

  const themes = [
    { value: 'light', label: 'Light Theme', preview: 'bg-white border' },
    { value: 'dark', label: 'Dark Theme', preview: 'bg-gray-800 border-gray-700' },
    { value: 'auto', label: 'Auto (System)', preview: 'bg-gradient-to-r from-white to-gray-800' }
  ];

  const chartTypes = [
    { value: 'line', label: 'Line Chart' },
    { value: 'bar', label: 'Bar Chart' },
    { value: 'pie', label: 'Pie Chart' },
    { value: 'area', label: 'Area Chart' },
    { value: 'scatter', label: 'Scatter Plot' }
  ];

  const colorPalettes = [
    { value: 'default', label: 'Default Blues' },
    { value: 'vibrant', label: 'Vibrant Colors' },
    { value: 'pastel', label: 'Pastel Tones' },
    { value: 'monochrome', label: 'Monochrome' },
    { value: 'professional', label: 'Professional' }
  ];

  const exportFormats = [
    { value: 'pdf', label: 'PDF' },
    { value: 'excel', label: 'Excel' },
    { value: 'csv', label: 'CSV' },
    { value: 'image', label: 'Image' }
  ];

  const handleSave = () => {
    // Save configuration to backend
    console.log('Saving configuration:', config);
  };

  const handleReset = () => {
    // Reset to defaults
    setConfig({
      defaultDashboardTheme: 'light',
      autoSave: true,
      autoSaveInterval: 30,
      showTooltips: true,
      enableAnimations: true,
      dataRefreshInterval: 30,
      maxDataPoints: 1000,
      enableRealTime: true,
      cacheEnabled: true,
      cacheExpiration: 300,
      defaultExportFormat: 'pdf',
      includeMetadata: true,
      exportQuality: 'high',
      enableRowLevelSecurity: false,
      sessionTimeout: 60,
      enableAuditLog: true,
      enableCaching: true,
      compressionEnabled: true,
      maxConcurrentQueries: 5,
      defaultChartType: 'line',
      colorPalette: 'default',
      showDataLabels: true,
      gridLinesEnabled: true
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Analytics Configuration</h2>
          <p className="text-gray-600">Customize your analytics dashboard settings</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Configuration
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dashboard Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Dashboard Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Default Theme</Label>
              <Select 
                value={config.defaultDashboardTheme} 
                onValueChange={(value) => setConfig(prev => ({ ...prev, defaultDashboardTheme: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {themes.map((theme) => (
                    <SelectItem key={theme.value} value={theme.value}>
                      {theme.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Default Chart Type</Label>
              <Select 
                value={config.defaultChartType} 
                onValueChange={(value) => setConfig(prev => ({ ...prev, defaultChartType: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chartTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Color Palette</Label>
              <Select 
                value={config.colorPalette} 
                onValueChange={(value) => setConfig(prev => ({ ...prev, colorPalette: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorPalettes.map((palette) => (
                    <SelectItem key={palette.value} value={palette.value}>
                      {palette.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="autoSave">Auto-save Dashboard</Label>
                <Switch
                  id="autoSave"
                  checked={config.autoSave}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, autoSave: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showTooltips">Show Tooltips</Label>
                <Switch
                  id="showTooltips"
                  checked={config.showTooltips}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, showTooltips: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="enableAnimations">Enable Animations</Label>
                <Switch
                  id="enableAnimations"
                  checked={config.enableAnimations}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableAnimations: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showDataLabels">Show Data Labels</Label>
                <Switch
                  id="showDataLabels"
                  checked={config.showDataLabels}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, showDataLabels: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="gridLinesEnabled">Grid Lines</Label>
                <Switch
                  id="gridLinesEnabled"
                  checked={config.gridLinesEnabled}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, gridLinesEnabled: checked }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data & Performance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Data & Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Data Refresh Interval (seconds)</Label>
              <Input 
                type="number"
                value={config.dataRefreshInterval}
                onChange={(e) => setConfig(prev => ({ ...prev, dataRefreshInterval: parseInt(e.target.value) }))}
                min="5"
                max="3600"
              />
            </div>

            <div>
              <Label>Max Data Points per Query</Label>
              <Input 
                type="number"
                value={config.maxDataPoints}
                onChange={(e) => setConfig(prev => ({ ...prev, maxDataPoints: parseInt(e.target.value) }))}
                min="100"
                max="10000"
              />
            </div>

            <div>
              <Label>Cache Expiration (seconds)</Label>
              <Input 
                type="number"
                value={config.cacheExpiration}
                onChange={(e) => setConfig(prev => ({ ...prev, cacheExpiration: parseInt(e.target.value) }))}
                min="60"
                max="3600"
              />
            </div>

            <div>
              <Label>Max Concurrent Queries</Label>
              <Input 
                type="number"
                value={config.maxConcurrentQueries}
                onChange={(e) => setConfig(prev => ({ ...prev, maxConcurrentQueries: parseInt(e.target.value) }))}
                min="1"
                max="20"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="enableRealTime">Real-time Updates</Label>
                <Switch
                  id="enableRealTime"
                  checked={config.enableRealTime}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableRealTime: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="cacheEnabled">Enable Caching</Label>
                <Switch
                  id="cacheEnabled"
                  checked={config.cacheEnabled}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, cacheEnabled: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="compressionEnabled">Compression</Label>
                <Switch
                  id="compressionEnabled"
                  checked={config.compressionEnabled}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, compressionEnabled: checked }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>Export Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Default Export Format</Label>
              <Select 
                value={config.defaultExportFormat} 
                onValueChange={(value) => setConfig(prev => ({ ...prev, defaultExportFormat: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {exportFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      {format.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Export Quality</Label>
              <Select 
                value={config.exportQuality} 
                onValueChange={(value) => setConfig(prev => ({ ...prev, exportQuality: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft (72 DPI)</SelectItem>
                  <SelectItem value="standard">Standard (150 DPI)</SelectItem>
                  <SelectItem value="high">High (300 DPI)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="includeMetadata">Include Metadata</Label>
                <Switch
                  id="includeMetadata"
                  checked={config.includeMetadata}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, includeMetadata: checked }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Security & Access</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Session Timeout (minutes)</Label>
              <Input 
                type="number"
                value={config.sessionTimeout}
                onChange={(e) => setConfig(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
                min="5"
                max="480"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="enableRowLevelSecurity">Row Level Security</Label>
                <Switch
                  id="enableRowLevelSecurity"
                  checked={config.enableRowLevelSecurity}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableRowLevelSecurity: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="enableAuditLog">Audit Logging</Label>
                <Switch
                  id="enableAuditLog"
                  checked={config.enableAuditLog}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enableAuditLog: checked }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configuration Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium">Theme:</span> {themes.find(t => t.value === config.defaultDashboardTheme)?.label}
            </div>
            <div>
              <span className="font-medium">Real-time:</span> {config.enableRealTime ? 'Enabled' : 'Disabled'}
            </div>
            <div>
              <span className="font-medium">Auto-save:</span> {config.autoSave ? `Every ${config.autoSaveInterval}s` : 'Disabled'}
            </div>
            <div>
              <span className="font-medium">Cache:</span> {config.cacheEnabled ? `Expires in ${config.cacheExpiration}s` : 'Disabled'}
            </div>
            <div>
              <span className="font-medium">Security:</span> {config.enableRowLevelSecurity ? 'RLS Enabled' : 'Standard'}
            </div>
            <div>
              <span className="font-medium">Export Format:</span> {config.defaultExportFormat.toUpperCase()}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsConfig;
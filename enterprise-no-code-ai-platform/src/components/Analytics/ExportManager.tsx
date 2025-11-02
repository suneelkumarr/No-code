import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Download, 
  FileText, 
  Image, 
  Mail, 
  Settings,
  Clock,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { ReportDefinition } from './types';

interface ExportManagerProps {
  dashboardId?: number;
  reports: ReportDefinition[];
  onExport: (format: 'pdf' | 'excel' | 'csv') => void;
}

const ExportManager: React.FC<ExportManagerProps> = ({
  dashboardId,
  reports,
  onExport
}) => {
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [exportConfig, setExportConfig] = useState({
    includeCharts: true,
    includeTables: true,
    pageOrientation: 'portrait',
    includeTimestamp: true,
    customBranding: false,
    watermark: false
  });

  const exportFormats = [
    {
      id: 'pdf',
      name: 'PDF Report',
      description: 'Professional PDF with charts and tables',
      icon: FileText,
      color: 'text-red-500',
      features: ['Charts', 'Tables', 'Branding', 'Password protection']
    },
    {
      id: 'excel',
      name: 'Excel Workbook',
      description: 'Excel file with multiple sheets and data',
      icon: FileSpreadsheet,
      color: 'text-green-500',
      features: ['Multiple sheets', 'Formulas', 'Charts', 'Data validation']
    },
    {
      id: 'csv',
      name: 'CSV Data',
      description: 'Raw data in CSV format',
      icon: Download,
      color: 'text-blue-500',
      features: ['Raw data', 'UTF-8 encoding', 'Custom delimiters', 'Large datasets']
    },
    {
      id: 'image',
      name: 'Image Export',
      description: 'Dashboard screenshots as images',
      icon: Image,
      color: 'text-purple-500',
      features: ['High resolution', 'Multiple formats', 'Custom sizing', 'Batch export']
    }
  ];

  const exportHistory = [
    {
      id: 1,
      name: 'Sales Dashboard',
      format: 'PDF',
      size: '2.4 MB',
      createdAt: '2024-01-25 14:30:00',
      status: 'completed'
    },
    {
      id: 2,
      name: 'Monthly Report',
      format: 'Excel',
      size: '1.8 MB',
      createdAt: '2024-01-25 09:15:00',
      status: 'completed'
    },
    {
      id: 3,
      name: 'Customer Data',
      format: 'CSV',
      size: '856 KB',
      createdAt: '2024-01-24 16:45:00',
      status: 'failed'
    },
    {
      id: 4,
      name: 'Marketing Analytics',
      format: 'PDF',
      size: '3.1 MB',
      createdAt: '2024-01-24 11:20:00',
      status: 'completed'
    }
  ];

  const handleExport = () => {
    onExport(selectedFormat as any);
  };

  const getFormatIcon = (format: string) => {
    const formatConfig = exportFormats.find(f => f.id === format);
    if (formatConfig) {
      return <formatConfig.icon className={`h-5 w-5 ${formatConfig.color}`} />;
    }
    return <FileText className="h-5 w-5 text-gray-500" />;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Export Manager</h2>
          <p className="text-gray-600">Export your dashboards and reports in various formats</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Export Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Format Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Export Format</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exportFormats.map((format) => {
                  const IconComponent = format.icon;
                  const isSelected = selectedFormat === format.id;
                  
                  return (
                    <div
                      key={format.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedFormat(format.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <IconComponent className={`h-6 w-6 ${format.color} mt-1`} />
                        <div className="flex-1">
                          <h3 className="font-medium">{format.name}</h3>
                          <p className="text-sm text-gray-600 mb-3">{format.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {format.features.map((feature, index) => (
                              <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Export Options</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Page Orientation</label>
                  <Select value={exportConfig.pageOrientation} onValueChange={(value) => 
                    setExportConfig(prev => ({ ...prev, pageOrientation: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Export Quality</label>
                  <Select defaultValue="high">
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
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="includeCharts"
                    checked={exportConfig.includeCharts}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeCharts: e.target.checked }))}
                  />
                  <label htmlFor="includeCharts" className="text-sm">Include charts and visualizations</label>
                </div>

                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="includeTables"
                    checked={exportConfig.includeTables}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeTables: e.target.checked }))}
                  />
                  <label htmlFor="includeTables" className="text-sm">Include data tables</label>
                </div>

                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="includeTimestamp"
                    checked={exportConfig.includeTimestamp}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeTimestamp: e.target.checked }))}
                  />
                  <label htmlFor="includeTimestamp" className="text-sm">Include timestamp</label>
                </div>

                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="customBranding"
                    checked={exportConfig.customBranding}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, customBranding: e.target.checked }))}
                  />
                  <label htmlFor="customBranding" className="text-sm">Apply custom branding</label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Export Action */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">Ready to Export</h3>
                  <p className="text-sm text-gray-600">
                    Format: {selectedFormat.toUpperCase()} • 
                    Charts: {exportConfig.includeCharts ? 'Yes' : 'No'} • 
                    Tables: {exportConfig.includeTables ? 'Yes' : 'No'}
                  </p>
                </div>
                <Button onClick={handleExport} size="lg">
                  <Download className="h-5 w-5 mr-2" />
                  Export Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Export */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Export</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Export as PDF
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Export as Excel
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Download className="h-4 w-4 mr-2" />
                Export as CSV
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Image className="h-4 w-4 mr-2" />
                Export as Image
              </Button>
            </CardContent>
          </Card>

          {/* Export History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Recent Exports</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {exportHistory.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3 p-2 border rounded">
                    {getFormatIcon(item.format.toLowerCase())}
                    <div className="flex-1">
                      <div className="font-medium text-sm">{item.name}</div>
                      <div className="text-xs text-gray-600">
                        {item.format} • {item.size} • {item.createdAt}
                      </div>
                    </div>
                    {getStatusIcon(item.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Email Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Email Delivery</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Recipient email" />
              <Button variant="outline" className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                Send via Email
              </Button>
              <p className="text-xs text-gray-600">
                Configure scheduled email delivery for regular reports
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ExportManager;
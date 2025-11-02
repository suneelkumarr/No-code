import React, { useState, useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Download,
  FileText,
  Calendar,
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Clock,
} from 'lucide-react';

interface ReportGeneratorProps {
  dateRange: { start: Date; end: Date };
  filters: {
    deviceType: string;
    browserType: string;
    sourceChannel: string;
  };
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  sections: string[];
  estimatedTime: string;
}

interface GeneratedReport {
  id: string;
  templateId: string;
  name: string;
  status: 'generating' | 'completed' | 'failed';
  progress: number;
  createdAt: Date;
  downloadUrl?: string;
  size?: string;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  dateRange,
  filters,
}) => {
  const [reportTemplates] = useState<ReportTemplate[]>([
    {
      id: 'overview',
      name: 'User Behavior Overview',
      description: 'Comprehensive overview of user behavior patterns',
      category: 'General',
      sections: ['Session Summary', 'Top Pages', 'Device Breakdown', 'Key Metrics'],
      estimatedTime: '2-3 minutes'
    },
    {
      id: 'conversion',
      name: 'Conversion Funnel Analysis',
      description: 'Detailed conversion funnel performance report',
      category: 'Conversion',
      sections: ['Funnel Overview', 'Step Analysis', 'Drop-off Points', 'Recommendations'],
      estimatedTime: '3-5 minutes'
    },
    {
      id: 'performance',
      name: 'Performance Report',
      description: 'Page performance and user experience metrics',
      category: 'Performance',
      sections: ['Page Load Times', 'User Experience', 'Error Analysis', 'Optimization Tips'],
      estimatedTime: '2-4 minutes'
    },
    {
      id: 'abtest',
      name: 'A/B Test Results',
      description: 'Statistical analysis of A/B test results',
      category: 'Experimentation',
      sections: ['Test Overview', 'Statistical Significance', 'Winner Analysis', 'Recommendations'],
      estimatedTime: '1-2 minutes'
    },
    {
      id: 'custom',
      name: 'Custom Report',
      description: 'Build a custom report with selected metrics',
      category: 'Custom',
      sections: ['Flexible', 'Multiple Metrics', 'Custom Date Ranges', 'Export Options'],
      estimatedTime: '5-10 minutes'
    }
  ]);

  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('overview');
  const [customSections, setCustomSections] = useState<string[]>([
    'Session Summary',
    'Top Pages',
    'Device Breakdown'
  ]);

  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Load previously generated reports
    setGeneratedReports([
      {
        id: '1',
        templateId: 'overview',
        name: 'User Behavior Overview - Jan 2025',
        status: 'completed',
        progress: 100,
        createdAt: new Date('2025-01-15'),
        downloadUrl: '/reports/user-behavior-overview-jan-2025.pdf',
        size: '2.4 MB'
      },
      {
        id: '2',
        templateId: 'conversion',
        name: 'Conversion Funnel Analysis - Q4 2024',
        status: 'completed',
        progress: 100,
        createdAt: new Date('2025-01-10'),
        downloadUrl: '/reports/conversion-funnel-q4-2024.pdf',
        size: '1.8 MB'
      }
    ]);
  }, []);

  const generateReport = async () => {
    setIsGenerating(true);
    
    // Simulate report generation
    const newReport: GeneratedReport = {
      id: Date.now().toString(),
      templateId: selectedTemplate,
      name: `${reportTemplates.find(t => t.id === selectedTemplate)?.name} - ${new Date().toLocaleDateString()}`,
      status: 'generating',
      progress: 0,
      createdAt: new Date()
    };

    setGeneratedReports(prev => [newReport, ...prev]);

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setGeneratedReports(prev => prev.map(report => {
        if (report.id === newReport.id && report.status === 'generating') {
          const newProgress = Math.min(report.progress + Math.random() * 15, 100);
          if (newProgress >= 100) {
            return {
              ...report,
              status: 'completed',
              progress: 100,
              downloadUrl: `/reports/${report.name.toLowerCase().replace(/\s+/g, '-')}.pdf`,
              size: `${(Math.random() * 3 + 1).toFixed(1)} MB`
            };
          }
          return { ...report, progress: newProgress };
        }
        return report;
      }));
    }, 500);

    // Simulate completion
    setTimeout(() => {
      clearInterval(progressInterval);
      setIsGenerating(false);
    }, 8000);
  };

  const downloadReport = (report: GeneratedReport) => {
    // Mock download
    console.log('Downloading report:', report.name);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'generating': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'General': return <BarChart3 className="h-4 w-4" />;
      case 'Conversion': return <Target className="h-4 w-4" />;
      case 'Performance': return <TrendingUp className="h-4 w-4" />;
      case 'Experimentation': return <Users className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Report Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Report Generator
          </CardTitle>
          <CardDescription>
            Generate comprehensive user behavior reports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Template Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Select Report Template</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reportTemplates.map((template) => (
                <div
                  key={template.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedTemplate === template.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {getCategoryIcon(template.category)}
                    <h4 className="font-medium">{template.name}</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {template.category}
                      </Badge>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {template.estimatedTime}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Sections: {template.sections.join(', ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Date Range and Filters Summary */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Report Parameters</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Date Range:</span>
                <div className="font-medium">
                  {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Device:</span>
                <div className="font-medium capitalize">{filters.deviceType}</div>
              </div>
              <div>
                <span className="text-gray-500">Browser:</span>
                <div className="font-medium capitalize">{filters.browserType}</div>
              </div>
              <div>
                <span className="text-gray-500">Source:</span>
                <div className="font-medium capitalize">{filters.sourceChannel}</div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex justify-center">
            <Button
              onClick={generateReport}
              disabled={isGenerating}
              size="lg"
              className="px-8"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating Report...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Generated Reports</CardTitle>
          <CardDescription>
            Download previously generated reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          {generatedReports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No reports generated yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report Name</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {generatedReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>
                      <div className="font-medium">{report.name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {reportTemplates.find(t => t.id === report.templateId)?.name}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(report.status)}>
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              report.status === 'completed' ? 'bg-green-500' :
                              report.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${report.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{Math.round(report.progress)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{report.createdAt.toLocaleDateString()}</TableCell>
                    <TableCell>{report.size || 'Generating...'}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadReport(report)}
                        disabled={report.status !== 'completed'}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportGenerator;
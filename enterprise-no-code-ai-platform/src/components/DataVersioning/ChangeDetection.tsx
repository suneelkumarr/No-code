import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  GitDiff, 
  Search, 
  Download, 
  Upload,
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
  Plus,
  Trash2,
  Edit,
  ArrowRight,
  FileText,
  Database,
  Code,
  Eye
} from 'lucide-react';

interface ChangeDetectionProps {
  entityType: string;
  entityId?: string;
  onChangesDetected?: (changes: ChangeRecord[]) => void;
}

interface ChangeRecord {
  id: string;
  field: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE';
  oldValue?: any;
  newValue?: any;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'schema' | 'data' | 'metadata';
  description?: string;
}

interface DiffOptions {
  deepComparison: boolean;
  ignoreFields: string[];
  tolerance: number;
  showOnlyChanges: boolean;
  groupByType: boolean;
}

const ChangeDetection: React.FC<ChangeDetectionProps> = ({
  entityType,
  entityId,
  onChangesDetected
}) => {
  const [oldData, setOldData] = useState<string>('');
  const [newData, setNewData] = useState<string>('');
  const [detectedChanges, setDetectedChanges] = useState<ChangeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [diffOptions, setDiffOptions] = useState<DiffOptions>({
    deepComparison: true,
    ignoreFields: ['updatedAt', 'createdAt', 'id'],
    tolerance: 0.01,
    showOnlyChanges: true,
    groupByType: true
  });
  const [selectedVersionA, setSelectedVersionA] = useState<string>('');
  const [selectedVersionB, setSelectedVersionB] = useState<string>('');
  const [availableVersions, setAvailableVersions] = useState<Array<{ id: string; version: string; timestamp: string }>>([]);
  const [uploadMode, setUploadMode] = useState<'paste' | 'upload' | 'version'>('paste');
  const [fileUpload, setFileUpload] = useState<File | null>(null);

  useEffect(() => {
    loadAvailableVersions();
  }, [entityType, entityId]);

  const loadAvailableVersions = async () => {
    try {
      // Mock versions data - in production, fetch from backend
      const mockVersions = [
        { id: '1', version: 'v2.1.0', timestamp: '2025-10-30T15:30:00Z' },
        { id: '2', version: 'v2.0.5', timestamp: '2025-10-29T10:15:00Z' },
        { id: '3', version: 'v2.0.4', timestamp: '2025-10-28T14:22:00Z' },
        { id: '4', version: 'v2.0.3', timestamp: '2025-10-27T09:45:00Z' }
      ];
      setAvailableVersions(mockVersions);
    } catch (error) {
      console.error('Failed to load versions:', error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileUpload(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (uploadMode === 'paste') {
          setOldData(content);
        } else {
          setNewData(content);
        }
      };
      reader.readAsText(file);
    }
  };

  const detectChanges = async () => {
    if (!oldData.trim() || !newData.trim()) {
      alert('Please provide both old and new data for comparison');
      return;
    }

    setIsLoading(true);
    try {
      // Parse data
      const oldDataObj = JSON.parse(oldData);
      const newDataObj = JSON.parse(newData);

      // Simulate change detection process
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock detected changes
      const mockChanges: ChangeRecord[] = [
        {
          id: '1',
          field: 'name',
          changeType: 'UPDATE',
          oldValue: 'John Doe',
          newValue: 'John Smith',
          severity: 'LOW',
          category: 'data',
          description: 'User name updated'
        },
        {
          id: '2',
          field: 'email',
          changeType: 'UPDATE',
          oldValue: 'john.doe@example.com',
          newValue: 'john.smith@example.com',
          severity: 'MEDIUM',
          category: 'data',
          description: 'Email address changed'
        },
        {
          id: '3',
          field: 'preferences.theme',
          changeType: 'UPDATE',
          oldValue: 'light',
          newValue: 'dark',
          severity: 'LOW',
          category: 'data',
          description: 'Theme preference updated'
        },
        {
          id: '4',
          field: 'metadata.version',
          changeType: 'UPDATE',
          oldValue: '2.0.0',
          newValue: '2.1.0',
          severity: 'MEDIUM',
          category: 'metadata',
          description: 'Version metadata updated'
        },
        {
          id: '5',
          field: 'settings.notifications',
          changeType: 'CREATE',
          newValue: true,
          severity: 'LOW',
          category: 'data',
          description: 'New notifications setting added'
        }
      ];

      setDetectedChanges(mockChanges);
      onChangesDetected?.(mockChanges);

    } catch (error) {
      console.error('Failed to detect changes:', error);
      alert('Error parsing data. Please ensure both inputs are valid JSON.');
    } finally {
      setIsLoading(false);
    }
  };

  const exportChanges = (format: 'json' | 'csv' | 'html') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    switch (format) {
      case 'json':
        content = JSON.stringify(detectedChanges, null, 2);
        filename = 'changes.json';
        mimeType = 'application/json';
        break;
      case 'csv':
        content = 'Field,Change Type,Old Value,New Value,Severity,Category,Description\n';
        detectedChanges.forEach(change => {
          content += `"${change.field}","${change.changeType}","${change.oldValue || ''}","${change.newValue || ''}","${change.severity}","${change.category}","${change.description || ''}"\n`;
        });
        filename = 'changes.csv';
        mimeType = 'text/csv';
        break;
      case 'html':
        content = generateHTMLReport();
        filename = 'changes.html';
        mimeType = 'text/html';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateHTMLReport = () => {
    const groupedChanges = detectedChanges.reduce((acc, change) => {
      if (!acc[change.category]) acc[change.category] = [];
      acc[change.category].push(change);
      return acc;
    }, {} as Record<string, ChangeRecord[]>);

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Data Change Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { background: #f5f5f5; padding: 20px; border-radius: 5px; }
          .change { margin: 10px 0; padding: 10px; border-left: 4px solid #ccc; }
          .change.create { border-left-color: #22c55e; }
          .change.update { border-left-color: #3b82f6; }
          .change.delete { border-left-color: #ef4444; }
          .severity { font-weight: bold; }
          .severity.low { color: #22c55e; }
          .severity.medium { color: #eab308; }
          .severity.high { color: #f97316; }
          .severity.critical { color: #dc2626; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f5f5f5; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Data Change Report</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
          <p>Entity Type: ${entityType}${entityId ? ` (${entityId})` : ''}</p>
          <p>Total Changes: ${detectedChanges.length}</p>
        </div>
    `;

    Object.entries(groupedChanges).forEach(([category, changes]) => {
      html += `<h2>${category.charAt(0).toUpperCase() + category.slice(1)} Changes</h2>`;
      html += `
        <table>
          <tr>
            <th>Field</th>
            <th>Type</th>
            <th>Old Value</th>
            <th>New Value</th>
            <th>Severity</th>
            <th>Description</th>
          </tr>
      `;
      
      changes.forEach(change => {
        html += `
          <tr>
            <td>${change.field}</td>
            <td>${change.changeType}</td>
            <td>${change.oldValue || '-'}</td>
            <td>${change.newValue || '-'}</td>
            <td class="severity ${change.severity.toLowerCase()}">${change.severity}</td>
            <td>${change.description || '-'}</td>
          </tr>
        `;
      });
      
      html += '</table>';
    });

    html += '</body></html>';
    return html;
  };

  const getChangeTypeIcon = (changeType: string) => {
    switch (changeType) {
      case 'CREATE': return <Plus className="h-4 w-4 text-green-500" />;
      case 'UPDATE': return <Edit className="h-4 w-4 text-blue-500" />;
      case 'DELETE': return <Trash2 className="h-4 w-4 text-red-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const groupedChanges = detectedChanges.reduce((acc, change) => {
    if (!acc[change.category]) acc[change.category] = [];
    acc[change.category].push(change);
    return acc;
  }, {} as Record<string, ChangeRecord[]>);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <GitDiff className="h-5 w-5" />
            <span>Change Detection</span>
          </CardTitle>
          <CardDescription>
            Detect and analyze differences between data versions with advanced comparison algorithms
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={uploadMode} onValueChange={(v) => setUploadMode(v as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="paste">Paste Data</TabsTrigger>
              <TabsTrigger value="upload">Upload Files</TabsTrigger>
              <TabsTrigger value="version">Version Compare</TabsTrigger>
            </TabsList>

            <TabsContent value="paste" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="old-data">Old Data (JSON)</Label>
                  <Textarea
                    id="old-data"
                    placeholder="Paste previous version data here..."
                    value={oldData}
                    onChange={(e) => setOldData(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="new-data">New Data (JSON)</Label>
                  <Textarea
                    id="new-data"
                    placeholder="Paste new version data here..."
                    value={newData}
                    onChange={(e) => setNewData(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="upload" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <Label>Old Version File</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <Input
                      type="file"
                      accept=".json,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="old-file"
                    />
                    <Label htmlFor="old-file" className="cursor-pointer">
                      Choose old version file
                    </Label>
                    {fileUpload && <p className="text-sm text-gray-500 mt-1">{fileUpload.name}</p>}
                  </div>
                </div>
                <div>
                  <Label>New Version File</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <Input
                      type="file"
                      accept=".json,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="new-file"
                    />
                    <Label htmlFor="new-file" className="cursor-pointer">
                      Choose new version file
                    </Label>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="version" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <Label>Select Version A (Old)</Label>
                  <Select value={selectedVersionA} onValueChange={setSelectedVersionA}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose first version" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableVersions.map((version) => (
                        <SelectItem key={version.id} value={version.id}>
                          {version.version} - {new Date(version.timestamp).toLocaleDateString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Select Version B (New)</Label>
                  <Select value={selectedVersionB} onValueChange={setSelectedVersionB}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose second version" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableVersions.map((version) => (
                        <SelectItem key={version.id} value={version.id}>
                          {version.version} - {new Date(version.timestamp).toLocaleDateString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Diff Options */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium">Detection Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={diffOptions.deepComparison}
                    onChange={(e) => setDiffOptions(prev => ({ ...prev, deepComparison: e.target.checked }))}
                  />
                  <span>Deep Comparison</span>
                </Label>
              </div>
              <div>
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={diffOptions.showOnlyChanges}
                    onChange={(e) => setDiffOptions(prev => ({ ...prev, showOnlyChanges: e.target.checked }))}
                  />
                  <span>Show Only Changes</span>
                </Label>
              </div>
              <div>
                <Label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={diffOptions.groupByType}
                    onChange={(e) => setDiffOptions(prev => ({ ...prev, groupByType: e.target.checked }))}
                  />
                  <span>Group by Type</span>
                </Label>
              </div>
              <div>
                <Label htmlFor="tolerance">Numerical Tolerance</Label>
                <Input
                  id="tolerance"
                  type="number"
                  min="0"
                  max="1"
                  step="0.001"
                  value={diffOptions.tolerance}
                  onChange={(e) => setDiffOptions(prev => ({ ...prev, tolerance: parseFloat(e.target.value) }))}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button 
              onClick={detectChanges} 
              disabled={isLoading || !oldData.trim() || !newData.trim()}
              className="min-w-32"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              {isLoading ? 'Detecting...' : 'Detect Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {detectedChanges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Detected Changes ({detectedChanges.length})</span>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => exportChanges('json')}>
                  <Download className="h-4 w-4 mr-2" />
                  JSON
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportChanges('csv')}>
                  <Download className="h-4 w-4 mr-2" />
                  CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportChanges('html')}>
                  <Download className="h-4 w-4 mr-2" />
                  HTML
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="grouped">
              <TabsList>
                <TabsTrigger value="grouped">Grouped View</TabsTrigger>
                <TabsTrigger value="detailed">Detailed View</TabsTrigger>
              </TabsList>

              <TabsContent value="grouped" className="space-y-4">
                {Object.entries(groupedChanges).map(([category, changes]) => (
                  <div key={category} className="space-y-2">
                    <h3 className="font-medium flex items-center space-x-2">
                      {category === 'data' && <Database className="h-4 w-4" />}
                      {category === 'schema' && <Code className="h-4 w-4" />}
                      {category === 'metadata' && <FileText className="h-4 w-4" />}
                      <span className="capitalize">{category} Changes</span>
                      <Badge variant="secondary">{changes.length}</Badge>
                    </h3>
                    <ScrollArea className="h-64">
                      <div className="space-y-2">
                        {changes.map((change) => (
                          <div key={change.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center space-x-3">
                              {getChangeTypeIcon(change.changeType)}
                              <div>
                                <div className="font-mono text-sm">{change.field}</div>
                                <div className="text-xs text-gray-500">{change.description}</div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              {change.oldValue !== undefined && change.newValue !== undefined && (
                                <div className="text-xs text-gray-500">
                                  <span className="line-through">{String(change.oldValue)}</span>
                                  <ArrowRight className="h-3 w-3 inline mx-1" />
                                  <span>{String(change.newValue)}</span>
                                </div>
                              )}
                              <Badge className={getSeverityColor(change.severity)}>
                                {change.severity}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="detailed">
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {detectedChanges.map((change) => (
                      <div key={change.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getChangeTypeIcon(change.changeType)}
                            <span className="font-mono text-sm">{change.field}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getSeverityColor(change.severity)}>
                              {change.severity}
                            </Badge>
                            <Badge variant="outline">{change.category}</Badge>
                          </div>
                        </div>
                        
                        {change.description && (
                          <p className="text-sm text-gray-600 mb-3">{change.description}</p>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-gray-500">Old Value</Label>
                            <div className="font-mono text-sm bg-gray-50 p-2 rounded">
                              {change.oldValue !== undefined ? JSON.stringify(change.oldValue, null, 2) : 'N/A'}
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs text-gray-500">New Value</Label>
                            <div className="font-mono text-sm bg-gray-50 p-2 rounded">
                              {change.newValue !== undefined ? JSON.stringify(change.newValue, null, 2) : 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ChangeDetection;
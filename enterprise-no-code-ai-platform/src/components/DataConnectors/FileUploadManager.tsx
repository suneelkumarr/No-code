import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { 
  Upload, 
  FileText, 
  Database, 
  CheckCircle,
  AlertCircle,
  Clock,
  Download,
  Eye,
  Trash2,
  Loader2,
  FileImage,
  FileSpreadsheet,
  FileCode,
  Archive
} from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';

interface UploadedFile {
  id: string;
  name: string;
  originalName: string;
  size: number;
  type: string;
  format: string;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  uploadProgress: number;
  processingProgress: number;
  createdAt: string;
  dataSourceId?: string;
  tableName?: string;
  schema?: any;
  recordCount?: number;
  error?: string;
}

interface FileProcessingResult {
  fileId: string;
  recordsProcessed: number;
  schema: any;
  errors: string[];
  warnings: string[];
}

interface FileUploadManagerProps {
  className?: string;
}

const FILE_TYPES = [
  { 
    value: 'csv', 
    label: 'CSV (Comma Separated Values)', 
    icon: FileSpreadsheet,
    description: 'Structured tabular data',
    acceptedFormats: ['.csv'],
    maxSize: '100MB'
  },
  { 
    value: 'json', 
    label: 'JSON (JavaScript Object Notation)', 
    icon: FileCode,
    description: 'Structured data format',
    acceptedFormats: ['.json'],
    maxSize: '500MB'
  },
  { 
    value: 'xml', 
    label: 'XML (eXtensible Markup Language)', 
    icon: FileText,
    description: 'Hierarchical data format',
    acceptedFormats: ['.xml'],
    maxSize: '200MB'
  },
  { 
    value: 'parquet', 
    label: 'Parquet', 
    icon: Archive,
    description: 'Columnar storage format',
    acceptedFormats: ['.parquet'],
    maxSize: '1GB'
  },
  { 
    value: 'xlsx', 
    label: 'Excel (XLSX)', 
    icon: FileSpreadsheet,
    description: 'Microsoft Excel format',
    acceptedFormats: ['.xlsx', '.xls'],
    maxSize: '50MB'
  },
  { 
    value: 'images', 
    label: 'Images', 
    icon: FileImage,
    description: 'Image files for analysis',
    acceptedFormats: ['.jpg', '.jpeg', '.png', '.gif', '.bmp'],
    maxSize: '25MB'
  },
];

export function FileUploadManager({ className }: FileUploadManagerProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedFileType, setSelectedFileType] = useState<string>('csv');
  const [dragActive, setDragActive] = useState(false);
  const [processingResults, setProcessingResults] = useState<FileProcessingResult[]>([]);

  // Mock data for demonstration
  React.useEffect(() => {
    const mockFiles: UploadedFile[] = [
      {
        id: '1',
        name: 'user_data_2024.csv',
        originalName: 'user_data_2024.csv',
        size: 2456789,
        type: 'csv',
        format: 'csv',
        status: 'completed',
        uploadProgress: 100,
        processingProgress: 100,
        createdAt: '2024-01-20T10:30:00Z',
        dataSourceId: 'file_csv_1',
        tableName: 'user_data_2024',
        schema: {
          columns: [
            { name: 'id', type: 'integer', nullable: false },
            { name: 'name', type: 'string', nullable: false },
            { name: 'email', type: 'string', nullable: false },
            { name: 'created_at', type: 'timestamp', nullable: false },
          ],
        },
        recordCount: 1247,
      },
      {
        id: '2',
        name: 'analytics_data.parquet',
        originalName: 'analytics_data.parquet',
        size: 15728640,
        type: 'parquet',
        format: 'parquet',
        status: 'processing',
        uploadProgress: 100,
        processingProgress: 67,
        createdAt: '2024-01-20T14:15:00Z',
      },
      {
        id: '3',
        name: 'products.json',
        originalName: 'products.json',
        size: 1048576,
        type: 'json',
        format: 'json',
        status: 'error',
        uploadProgress: 100,
        processingProgress: 0,
        createdAt: '2024-01-20T16:45:00Z',
        error: 'Invalid JSON format: unexpected token at line 42',
      },
    ];

    setUploadedFiles(mockFiles);

    const mockResults: FileProcessingResult[] = [
      {
        fileId: '1',
        recordsProcessed: 1247,
        schema: {
          columns: [
            { name: 'id', type: 'integer', nullable: false },
            { name: 'name', type: 'string', nullable: false },
            { name: 'email', type: 'string', nullable: false },
            { name: 'created_at', type: 'timestamp', nullable: false },
          ],
        },
        errors: [],
        warnings: ['Column "name" contains some empty values'],
      },
    ];

    setProcessingResults(mockResults);
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(Array.from(e.dataTransfer.files));
    }
  }, []);

  const handleFileUpload = (files: File[]) => {
    files.forEach(file => {
      const newFile: UploadedFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        originalName: file.name,
        size: file.size,
        type: selectedFileType,
        format: file.name.split('.').pop()?.toLowerCase() || '',
        status: 'uploading',
        uploadProgress: 0,
        processingProgress: 0,
        createdAt: new Date().toISOString(),
      };

      setUploadedFiles(prev => [...prev, newFile]);

      // Simulate upload and processing
      simulateFileUpload(newFile);
    });
  };

  const simulateFileUpload = (file: UploadedFile) => {
    let uploadProgress = 0;
    let processingProgress = 0;

    // Upload simulation
    const uploadInterval = setInterval(() => {
      uploadProgress += Math.random() * 30;
      if (uploadProgress >= 100) {
        uploadProgress = 100;
        clearInterval(uploadInterval);
        
        // Start processing
        setUploadedFiles(prev => prev.map(f => 
          f.id === file.id 
            ? { ...f, status: 'processing', uploadProgress: 100 }
            : f
        ));

        // Processing simulation
        const processingInterval = setInterval(() => {
          processingProgress += Math.random() * 20;
          if (processingProgress >= 100) {
            processingProgress = 100;
            clearInterval(processingInterval);

            // Randomly succeed or fail
            const success = Math.random() > 0.2;
            
            setUploadedFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { 
                    ...f, 
                    status: success ? 'completed' : 'error',
                    processingProgress: 100,
                    dataSourceId: success ? `file_${selectedFileType}_${f.id}` : undefined,
                    tableName: success ? file.name.split('.')[0] : undefined,
                    recordCount: success ? Math.floor(Math.random() * 10000) + 100 : undefined,
                    error: success ? undefined : 'Processing failed: invalid file format',
                  }
                : f
            ));
          } else {
            setUploadedFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { ...f, processingProgress: Math.floor(processingProgress) }
                : f
            ));
          }
        }, 500);
      } else {
        setUploadedFiles(prev => prev.map(f => 
          f.id === file.id 
            ? { ...f, uploadProgress: Math.floor(uploadProgress) }
            : f
        ));
      }
    }, 200);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    const fileType = FILE_TYPES.find(ft => ft.value === type);
    const IconComponent = fileType?.icon || FileText;
    return IconComponent;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'uploading':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'uploading':
        return <Upload className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const deleteFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const previewFile = (file: UploadedFile) => {
    // Mock preview - in real app, this would show file content
    console.log('Previewing file:', file.name);
  };

  const downloadFile = (file: UploadedFile) => {
    // Mock download - in real app, this would download the file
    console.log('Downloading file:', file.name);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">File Upload Manager</h2>
          <p className="text-muted-foreground">
            Upload and process data files from various sources
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {uploadedFiles.filter(f => f.status === 'completed').length} completed
          </Badge>
          <Badge variant="outline">
            {formatFileSize(uploadedFiles.reduce((acc, f) => acc + f.size, 0))} total
          </Badge>
        </div>
      </div>

      {/* Upload Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uploadedFiles.length}</div>
            <p className="text-xs text-muted-foreground">
              {uploadedFiles.filter(f => f.status === 'completed').length} successful
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing</CardTitle>
            <Loader2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {uploadedFiles.filter(f => f.status === 'processing').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Files being processed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {uploadedFiles.reduce((acc, f) => acc + (f.recordCount || 0), 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              From all files
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((uploadedFiles.filter(f => f.status === 'completed').length / Math.max(uploadedFiles.length, 1)) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Upload success rate
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="upload" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upload">Upload Files</TabsTrigger>
          <TabsTrigger value="files">File Library</TabsTrigger>
          <TabsTrigger value="processing">Processing Results</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            {/* File Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">File Type</CardTitle>
                <CardDescription>
                  Select the type of file you're uploading
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {FILE_TYPES.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <div 
                      key={type.value}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedFileType === type.value 
                          ? 'border-primary bg-primary/5' 
                          : 'hover:border-muted-foreground/50'
                      }`}
                      onClick={() => setSelectedFileType(type.value)}
                    >
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-4 w-4" />
                        <div>
                          <div className="font-medium text-sm">{type.label}</div>
                          <div className="text-xs text-muted-foreground">{type.description}</div>
                          <div className="text-xs text-muted-foreground">Max: {type.maxSize}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Upload Area */}
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle className="text-base">Upload Files</CardTitle>
                <CardDescription>
                  Drag and drop files or click to browse
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive 
                      ? 'border-primary bg-primary/5' 
                      : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Drop files here</h3>
                    <p className="text-sm text-muted-foreground">
                      or click to browse your files
                    </p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept={FILE_TYPES.find(t => t.value === selectedFileType)?.acceptedFormats.join(',')}
                    onChange={(e) => {
                      if (e.target.files) {
                        handleFileUpload(Array.from(e.target.files));
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="files" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Uploaded Files</CardTitle>
              <CardDescription>
                Manage your uploaded files and data sources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Records</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uploadedFiles.map((file) => {
                      const IconComponent = getFileIcon(file.type);
                      
                      return (
                        <TableRow key={file.id}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <IconComponent className="h-4 w-4" />
                              <div className="space-y-1">
                                <div className="font-medium">{file.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(file.createdAt).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {file.format}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatFileSize(file.size)}</TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getStatusIcon(file.status)}
                              <Badge className={getStatusColor(file.status)}>
                                {file.status}
                              </Badge>
                            </div>
                            {file.error && (
                              <div className="text-xs text-red-600 mt-1">
                                {file.error}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Progress 
                                value={
                                  file.status === 'uploading' ? file.uploadProgress :
                                  file.status === 'processing' ? file.processingProgress :
                                  100
                                } 
                                className="w-24 h-2"
                              />
                              <div className="text-xs text-muted-foreground">
                                {file.status === 'uploading' ? `${file.uploadProgress}% uploaded` :
                                 file.status === 'processing' ? `${file.processingProgress}% processed` :
                                 'Complete'}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {file.recordCount ? (
                              <div className="font-medium">{file.recordCount.toLocaleString()}</div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {file.status === 'completed' && (
                                <>
                                  <Button variant="outline" size="sm" onClick={() => previewFile(file)}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => downloadFile(file)}>
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => deleteFile(file.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="processing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Processing Results</CardTitle>
              <CardDescription>
                Detailed results from file processing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {processingResults.map((result) => {
                const file = uploadedFiles.find(f => f.id === result.fileId);
                
                if (!file) return null;
                
                return (
                  <div key={result.fileId} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-medium">{file.name}</span>
                      </div>
                      <Badge variant="outline">
                        {result.recordsProcessed} records
                      </Badge>
                    </div>
                    
                    {result.schema && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Schema</h4>
                        <div className="bg-muted p-3 rounded text-xs font-mono">
                          {JSON.stringify(result.schema, null, 2)}
                        </div>
                      </div>
                    )}
                    
                    {result.warnings.length > 0 && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="space-y-1">
                            <div className="font-medium">Warnings:</div>
                            <ul className="list-disc list-inside">
                              {result.warnings.map((warning, index) => (
                                <li key={index}>{warning}</li>
                              ))}
                            </ul>
                          </div>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
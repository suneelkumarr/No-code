import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Code, 
  Copy, 
  ExternalLink, 
  MapPin, 
  Clock, 
  FileText, 
  Download,
  Eye,
  Search,
  Filter,
  ChevronRight,
  ChevronDown,
  Info
} from 'lucide-react';
import { toast } from 'sonner';

interface StackTraceEntry {
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  sourceFile?: string;
  originalFile?: string;
  originalLine?: number;
  originalColumn?: number;
}

interface ErrorItem {
  id: string;
  errorType: string;
  errorMessage: string;
  errorCategory: string;
  stackTrace?: string;
  url?: string;
  userAgent?: string;
  occurredAt: string;
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
}

interface StackTraceViewerProps {
  error: ErrorItem;
  open: boolean;
  onClose: () => void;
}

export const StackTraceViewer: React.FC<StackTraceViewerProps> = ({ error, open, onClose }) => {
  const [activeTab, setActiveTab] = useState('stack');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFrame, setSelectedFrame] = useState<number | null>(null);
  const [sourceMapVisible, setSourceMapVisible] = useState(false);

  const parseStackTrace = (stackTrace: string): StackTraceEntry[] => {
    if (!stackTrace) return [];
    
    const lines = stackTrace.split('\n');
    const entries: StackTraceEntry[] = [];
    
    for (const line of lines) {
      const match = line.match(/at\s+(?:([^\s(]+)\s+)?(?:\(([^)]+)\)|([^)]+))/);
      if (match) {
        const functionName = match[1];
        const location = match[2] || match[3];
        
        if (location) {
          const locationMatch = location.match(/(.+?):(\d+):(\d+)/);
          if (locationMatch) {
            entries.push({
              functionName,
              fileName: locationMatch[1],
              lineNumber: parseInt(locationMatch[2], 10),
              columnNumber: parseInt(locationMatch[3], 10)
            });
          }
        } else {
          entries.push({ functionName });
        }
      }
    }
    
    return entries;
  };

  const stackEntries = error.stackTrace ? parseStackTrace(error.stackTrace) : [];

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const downloadStackTrace = () => {
    const content = `
Error: ${error.errorType}
Message: ${error.errorMessage}
Time: ${error.occurredAt}
URL: ${error.url}
User Agent: ${error.userAgent}

Stack Trace:
${error.stackTrace || 'No stack trace available'}
    `.trim();
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `error-${error.id}-stack-trace.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Stack trace downloaded');
  };

  const filteredEntries = stackEntries.filter(entry => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      entry.functionName?.toLowerCase().includes(searchLower) ||
      entry.fileName?.toLowerCase().includes(searchLower) ||
      entry.sourceFile?.toLowerCase().includes(searchLower)
    );
  });

  const formatFilePath = (filePath: string) => {
    if (!filePath) return '';
    const parts = filePath.split('/');
    return parts[parts.length - 1];
  };

  const getFileIcon = (fileName: string) => {
    if (!fileName) return <FileText className="h-4 w-4" />;
    
    if (fileName.endsWith('.js')) return '📄';
    if (fileName.endsWith('.ts')) return '📘';
    if (fileName.endsWith('.tsx')) return '📗';
    if (fileName.endsWith('.jsx')) return '📙';
    if (fileName.endsWith('.css')) return '🎨';
    if (fileName.endsWith('.html')) return '🌐';
    
    return <FileText className="h-4 w-4" />;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Stack Trace Analysis
          </DialogTitle>
          <DialogDescription>
            Detailed analysis of the error stack trace with source mapping
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Error Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{error.errorType}</CardTitle>
                  <CardDescription className="max-w-2xl">
                    {error.errorMessage}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(error.stackTrace || '')}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadStackTrace}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Time:</span>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(error.occurredAt).toLocaleString()}
                  </div>
                </div>
                {error.url && (
                  <div>
                    <span className="text-muted-foreground">URL:</span>
                    <div className="flex items-center gap-1 truncate">
                      <ExternalLink className="h-3 w-3" />
                      <span className="truncate">{error.url}</span>
                    </div>
                  </div>
                )}
                {error.lineNumber && (
                  <div>
                    <span className="text-muted-foreground">Location:</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {formatFilePath(error.fileName || '')}:{error.lineNumber}
                    </div>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Category:</span>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" className="text-xs">
                      {error.errorCategory}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search */}
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search stack trace..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-3 py-2 border border-input rounded-md bg-background text-sm"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSourceMapVisible(!sourceMapVisible)}
            >
              <MapPin className="h-4 w-4 mr-2" />
              Source Map
            </Button>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="stack">Stack Trace</TabsTrigger>
              <TabsTrigger value="frames">Frame Details</TabsTrigger>
              <TabsTrigger value="source">Source Map</TabsTrigger>
            </TabsList>

            <TabsContent value="stack" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Raw Stack Trace</CardTitle>
                  <CardDescription>
                    The complete stack trace as captured
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64 w-full rounded-md border p-4">
                    <pre className="text-sm font-mono whitespace-pre-wrap break-all">
                      {error.stackTrace || 'No stack trace available'}
                    </pre>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Parsed Stack Trace</CardTitle>
                  <CardDescription>
                    Stack trace parsed into individual frames
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64 w-full">
                    {filteredEntries.length === 0 ? (
                      <div className="flex items-center justify-center h-32 text-muted-foreground">
                        {searchTerm ? 'No frames match your search' : 'No stack trace available'}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredEntries.map((entry, index) => (
                          <div
                            key={index}
                            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                              selectedFrame === index ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                            }`}
                            onClick={() => setSelectedFrame(selectedFrame === index ? null : index)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  {selectedFrame === index ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                  <span className="font-mono text-sm font-medium">
                                    {entry.functionName || '(anonymous)'}
                                  </span>
                                </div>
                                {entry.fileName && (
                                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    {getFileIcon(entry.fileName)}
                                    <span>{formatFilePath(entry.fileName)}</span>
                                  </div>
                                )}
                              </div>
                              {entry.lineNumber && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>Line {entry.lineNumber}</span>
                                  {entry.columnNumber && <span>Col {entry.columnNumber}</span>}
                                </div>
                              )}
                            </div>
                            
                            {selectedFrame === index && (
                              <div className="mt-3 pl-6 space-y-2 text-sm">
                                {entry.fileName && (
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-3 w-3" />
                                    <span className="font-mono">{entry.fileName}</span>
                                  </div>
                                )}
                                {entry.lineNumber && entry.columnNumber && (
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-3 w-3" />
                                    <span>{entry.lineNumber}:{entry.columnNumber}</span>
                                  </div>
                                )}
                                {entry.originalFile && (
                                  <div className="flex items-center gap-2 text-green-600">
                                    <Info className="h-3 w-3" />
                                    <span>Original: {formatFilePath(entry.originalFile)}</span>
                                    {entry.originalLine && `:${entry.originalLine}`}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="frames" className="space-y-4">
              <div className="grid gap-4">
                {filteredEntries.map((entry, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          Frame {filteredEntries.length - index}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          {entry.originalFile && (
                            <Badge variant="secondary">Source Mapped</Badge>
                          )}
                          {entry.fileName && entry.fileName.includes('node_modules') && (
                            <Badge variant="outline">External</Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-3">
                          <div>
                            <span className="text-sm font-medium">Function</span>
                            <div className="font-mono text-sm">{entry.functionName || '(anonymous)'}</div>
                          </div>
                          
                          <div>
                            <span className="text-sm font-medium">Generated Location</span>
                            <div className="space-y-1">
                              {entry.fileName && (
                                <div className="flex items-center gap-2 font-mono text-sm">
                                  {getFileIcon(entry.fileName)}
                                  {entry.fileName}
                                </div>
                              )}
                              {entry.lineNumber && entry.columnNumber && (
                                <div className="text-sm text-muted-foreground">
                                  Line {entry.lineNumber}, Column {entry.columnNumber}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {entry.originalFile && (
                            <div>
                              <span className="text-sm font-medium">Original Location (Source Map)</span>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 font-mono text-sm text-green-600">
                                  {getFileIcon(entry.originalFile)}
                                  {entry.originalFile}
                                </div>
                                {entry.originalLine && entry.originalColumn && (
                                  <div className="text-sm text-muted-foreground">
                                    Line {entry.originalLine}, Column {entry.originalColumn}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          
                          <div>
                            <span className="text-sm font-medium">Analysis</span>
                            <div className="space-y-1 text-sm">
                              {entry.functionName?.includes('render') && (
                                <Badge variant="outline">React Component</Badge>
                              )}
                              {entry.functionName?.includes('fetch') && (
                                <Badge variant="outline">Network Request</Badge>
                              )}
                              {entry.fileName?.includes('vendor') && (
                                <Badge variant="outline">Third Party</Badge>
                              )}
                              {!entry.originalFile && entry.fileName?.includes('.min.') && (
                                <Badge variant="destructive">Minified Code</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="source" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Source Mapping</CardTitle>
                  <CardDescription>
                    Mapping between minified and original source code
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64 w-full">
                    {stackEntries.some(entry => entry.originalFile) ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4 text-sm font-medium border-b pb-2">
                          <span>Generated</span>
                          <span>Original</span>
                          <span>Status</span>
                        </div>
                        {stackEntries.map((entry, index) => (
                          <div key={index} className="grid grid-cols-3 gap-4 py-2 border-b">
                            <div className="space-y-1">
                              {entry.fileName && (
                                <div className="font-mono text-xs">
                                  {formatFilePath(entry.fileName)}
                                </div>
                              )}
                              {entry.lineNumber && entry.columnNumber && (
                                <div className="text-xs text-muted-foreground">
                                  {entry.lineNumber}:{entry.columnNumber}
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-1">
                              {entry.originalFile ? (
                                <>
                                  <div className="font-mono text-xs text-green-600">
                                    {formatFilePath(entry.originalFile)}
                                  </div>
                                  {entry.originalLine && entry.originalColumn && (
                                    <div className="text-xs text-muted-foreground">
                                      {entry.originalLine}:{entry.originalColumn}
                                    </div>
                                  )}
                                </>
                              ) : (
                                <div className="text-xs text-muted-foreground">
                                  No source map
                                </div>
                              )}
                            </div>
                            
                            <div>
                              {entry.originalFile ? (
                                <Badge className="bg-green-500">Mapped</Badge>
                              ) : (
                                <Badge variant="outline">Unmapped</Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-32 text-muted-foreground">
                        No source map data available
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StackTraceViewer;
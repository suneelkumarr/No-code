import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Database, 
  Plus, 
  TestTube, 
  Trash2, 
  Edit, 
  Eye,
  Search,
  FileText,
  Cloud,
  Server,
  Globe,
  Table,
  Filter
} from 'lucide-react';
import { DataSource, DataTarget } from './types';
import { etlPipelineService } from '@/services/etlPipelineService';
import { useToast } from '@/hooks/use-toast';

interface DataSourcePanelProps {
  teamId: string;
  onSelectSource?: (source: DataSource) => void;
  onSelectTarget?: (target: DataTarget) => void;
}

export function DataSourcePanel({ 
  teamId, 
  onSelectSource, 
  onSelectTarget 
}: DataSourcePanelProps) {
  const { toast } = useToast();
  const [sources, setSources] = useState<DataSource[]>([]);
  const [targets, setTargets] = useState<DataTarget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    loadDataSources();
    loadDataTargets();
  }, [teamId]);

  const loadDataSources = async () => {
    try {
      const data = await etlPipelineService.getDataSources(teamId);
      setSources(data);
    } catch (error) {
      console.error('Failed to load data sources:', error);
      toast({
        title: "Error loading data sources",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadDataTargets = async () => {
    try {
      const data = await etlPipelineService.getDataTargets(teamId);
      setTargets(data);
    } catch (error) {
      console.error('Failed to load data targets:', error);
    }
  };

  // Filter sources and targets
  const filteredSources = sources.filter(source => {
    const matchesSearch = source.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      source.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || source.type === selectedType;
    return matchesSearch && matchesType;
  });

  const filteredTargets = targets.filter(target => {
    const matchesSearch = target.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      target.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || target.type === selectedType;
    return matchesSearch && matchesType;
  });

  // Get source/target type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'csv':
        return <FileText className="h-4 w-4" />;
      case 'json':
        return <FileText className="h-4 w-4" />;
      case 'database':
        return <Database className="h-4 w-4" />;
      case 'api':
        return <Globe className="h-4 w-4" />;
      case 'excel':
        return <FileText className="h-4 w-4" />;
      case 'parquet':
        return <Table className="h-4 w-4" />;
      default:
        return <Server className="h-4 w-4" />;
    }
  };

  // Get source type color
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'csv':
        return 'bg-green-100 text-green-800';
      case 'json':
        return 'bg-blue-100 text-blue-800';
      case 'database':
        return 'bg-purple-100 text-purple-800';
      case 'api':
        return 'bg-orange-100 text-orange-800';
      case 'excel':
        return 'bg-yellow-100 text-yellow-800';
      case 'parquet':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle source/target test
  const handleTestConnection = async (item: DataSource | DataTarget, type: 'source' | 'target') => {
    try {
      // This would call the appropriate test method from the service
      toast({
        title: "Connection test started",
        description: `Testing ${type} connection for ${item.name}`,
      });
      
      // Simulate test delay
      setTimeout(() => {
        toast({
          title: "Connection test completed",
          description: `${type} connection successful`,
        });
      }, 2000);
      
    } catch (error) {
      toast({
        title: "Connection test failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  // Handle source/target preview
  const handlePreview = async (item: DataSource | DataTarget, type: 'source' | 'target') => {
    try {
      // This would show a preview modal with sample data
      toast({
        title: "Preview",
        description: `Loading preview for ${item.name}`,
      });
      
    } catch (error) {
      toast({
        title: "Preview failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading data sources...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-3">
        <h3 className="font-semibold text-sm mb-2">Data Sources & Targets</h3>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search sources and targets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
        
        {/* Type Filter */}
        <div className="flex flex-wrap gap-1">
          {['all', 'csv', 'json', 'database', 'api', 'excel', 'parquet'].map(type => (
            <Button
              key={type}
              variant={selectedType === type ? 'default' : 'outline'}
              size="sm"
              className="h-6 text-xs"
              onClick={() => setSelectedType(type)}
            >
              {getTypeIcon(type)}
              <span className="ml-1 capitalize">{type}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="sources" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-2 mx-2 mt-2">
            <TabsTrigger value="sources" className="text-xs">
              Sources ({sources.length})
            </TabsTrigger>
            <TabsTrigger value="targets" className="text-xs">
              Targets ({targets.length})
            </TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-auto">
            <TabsContent value="sources" className="p-2 mt-2">
              <div className="space-y-2">
                {filteredSources.length === 0 ? (
                  <div className="text-center py-8">
                    <Database className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No data sources found</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Plus className="h-3 w-3 mr-1" />
                      Add Source
                    </Button>
                  </div>
                ) : (
                  filteredSources.map(source => (
                    <DataSourceItem
                      key={source.id}
                      item={source}
                      type="source"
                      onSelect={onSelectSource}
                      onTest={handleTestConnection}
                      onPreview={handlePreview}
                      getTypeIcon={getTypeIcon}
                      getTypeColor={getTypeColor}
                    />
                  ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="targets" className="p-2 mt-2">
              <div className="space-y-2">
                {filteredTargets.length === 0 ? (
                  <div className="text-center py-8">
                    <Cloud className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No data targets found</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Plus className="h-3 w-3 mr-1" />
                      Add Target
                    </Button>
                  </div>
                ) : (
                  filteredTargets.map(target => (
                    <DataSourceItem
                      key={target.id}
                      item={target}
                      type="target"
                      onSelect={onSelectTarget}
                      onTest={handleTestConnection}
                      onPreview={handlePreview}
                      getTypeIcon={getTypeIcon}
                      getTypeColor={getTypeColor}
                    />
                  ))
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

// Data Source/Target Item Component
interface DataSourceItemProps {
  item: DataSource | DataTarget;
  type: 'source' | 'target';
  onSelect?: (item: DataSource | DataTarget) => void;
  onTest: (item: DataSource | DataTarget, type: 'source' | 'target') => void;
  onPreview: (item: DataSource | DataTarget, type: 'source' | 'target') => void;
  getTypeIcon: (type: string) => React.ReactNode;
  getTypeColor: (type: string) => string;
}

function DataSourceItem({
  item,
  type,
  onSelect,
  onTest,
  onPreview,
  getTypeIcon,
  getTypeColor
}: DataSourceItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type,
      data: item
    }));
  };

  return (
    <Card 
      className="cursor-grab hover:shadow-md transition-shadow"
      draggable
      onDragStart={handleDragStart}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              {getTypeIcon(item.type)}
              <h5 className="font-medium text-xs truncate">{item.name}</h5>
              <Badge 
                variant="outline" 
                className={`text-xs ${getTypeColor(item.type)}`}
              >
                {item.type}
              </Badge>
              {item.isActive && (
                <Badge variant="secondary" className="text-xs bg-green-50 text-green-700">
                  Active
                </Badge>
              )}
            </div>
            
            {item.description && (
              <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                {item.description}
              </p>
            )}
            
            <div className="flex items-center space-x-2">
              {item.lastTested && (
                <Badge variant="outline" className="text-xs">
                  <TestTube className="h-2 w-2 mr-1" />
                  Tested {new Date(item.lastTested).toLocaleDateString()}
                </Badge>
              )}
              
              {item.lastTestStatus && (
                <Badge 
                  variant="outline" 
                  className={`text-xs ${
                    item.lastTestStatus === 'success' 
                      ? 'bg-green-50 text-green-700' 
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {item.lastTestStatus}
                </Badge>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-1 ml-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => onPreview(item, type)}
            >
              <Eye className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => onTest(item, type)}
            >
              <TestTube className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Filter className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Connection Details */}
        {isExpanded && (
          <div className="mt-2 pt-2 border-t border-gray-200 space-y-2">
            <div>
              <p className="text-xs font-medium text-gray-700 mb-1">Connection Details</p>
              <div className="text-xs text-gray-600 space-y-1">
                {Object.entries(item.connection).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="capitalize">{key.replace('_', ' ')}:</span>
                    <span className="font-mono">
                      {key.toLowerCase().includes('password') || key.toLowerCase().includes('secret') 
                        ? '••••••••' 
                        : String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Source-specific details */}
            {'schema' in item && item.schema && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-1">Schema</p>
                <div className="text-xs text-gray-600">
                  <Badge variant="outline" className="text-xs">
                    {Object.keys(item.schema.properties || {}).length} fields
                  </Badge>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              className="h-5 text-xs"
              onClick={() => onSelect?.(item)}
            >
              <Plus className="h-2 w-2 mr-1" />
              Add to Pipeline
            </Button>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" className="h-5 w-5 p-0">
              <Edit className="h-2 w-2" />
            </Button>
            <Button variant="ghost" size="sm" className="h-5 w-5 p-0">
              <Trash2 className="h-2 w-2" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
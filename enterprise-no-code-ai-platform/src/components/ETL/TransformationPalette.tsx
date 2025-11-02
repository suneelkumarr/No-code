import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Filter, 
  Plus, 
  Database, 
  Calculator, 
  Text, 
  Settings, 
  Zap,
  Clock,
  Target,
  BarChart3,
  Shuffle,
  Merge,
  Copy,
  Trash2
} from 'lucide-react';
import { TransformationFunction } from './types';
import { etlPipelineService } from '@/services/etlPipelineService';

interface TransformationPaletteProps {
  onAddTransformation: (transformation: any) => void;
}

export function TransformationPalette({ onAddTransformation }: TransformationPaletteProps) {
  const [transformations, setTransformations] = useState<TransformationFunction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransformations();
  }, []);

  const loadTransformations = async () => {
    try {
      const data = await etlPipelineService.getTransformationFunctions();
      setTransformations(data);
    } catch (error) {
      console.error('Failed to load transformations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(transformations.map(t => t.category));
    return Array.from(cats).sort();
  }, [transformations]);

  // Filter transformations
  const filteredTransformations = useMemo(() => {
    return transformations.filter(transformation => {
      const matchesSearch = searchTerm === '' || 
        transformation.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transformation.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transformation.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || transformation.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [transformations, searchTerm, selectedCategory]);

  // Get transformation icon
  const getTransformationIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'data quality':
        return <Filter className="h-4 w-4" />;
      case 'analytics':
        return <BarChart3 className="h-4 w-4" />;
      case 'data combining':
        return <Merge className="h-4 w-4" />;
      case 'text processing':
        return <Text className="h-4 w-4" />;
      case 'number processing':
        return <Calculator className="h-4 w-4" />;
      case 'date/time':
        return <Clock className="h-4 w-4" />;
      case 'data cleaning':
        return <Copy className="h-4 w-4" />;
      case 'validation':
        return <Target className="h-4 w-4" />;
      case 'custom':
        return <Settings className="h-4 w-4" />;
      default:
        return <Zap className="h-4 w-4" />;
    }
  };

  // Get complexity badge color
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'very_high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle drag start for palette items
  const handleDragStart = (e: React.DragEvent, transformation: TransformationFunction) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'transformation',
      data: transformation
    }));
  };

  // Handle add transformation
  const handleAddTransformation = (transformation: TransformationFunction) => {
    const newTransformation = {
      id: `transform_${Date.now()}`,
      functionName: transformation.name,
      displayName: transformation.displayName,
      category: transformation.category,
      parameters: {},
      inputSchema: transformation.inputSchema,
      outputSchema: transformation.outputSchema,
      icon: getTransformationIcon(transformation.category),
      description: transformation.description
    };
    
    onAddTransformation(newTransformation);
  };

  // Popular transformations for quick access
  const popularTransformations = useMemo(() => {
    return transformations
      .filter(t => t.usageCount > 10)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 6);
  }, [transformations]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading transformations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-3">
        <h3 className="font-semibold text-sm mb-2">Transformations</h3>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search transformations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
        
        {/* Popular transformations */}
        {popularTransformations.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-600 mb-2">Popular</p>
            <div className="flex flex-wrap gap-1">
              {popularTransformations.map((transformation) => (
                <Button
                  key={transformation.id}
                  variant="outline"
                  size="sm"
                  className="h-6 text-xs"
                  onClick={() => handleAddTransformation(transformation)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, transformation)}
                >
                  {getTransformationIcon(transformation.category)}
                  <span className="ml-1">{transformation.displayName}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="h-full flex flex-col">
          {/* Category Tabs */}
          <TabsList className="grid w-full grid-cols-3 mx-2 mt-2">
            <TabsTrigger value="all" className="text-xs">
              All
            </TabsTrigger>
            <TabsTrigger value="popular" className="text-xs">
              Popular
            </TabsTrigger>
            <TabsTrigger value="custom" className="text-xs">
              Custom
            </TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-auto">
            <TabsContent value="all" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {categories.map(category => (
                    <div key={category}>
                      <div className="flex items-center space-x-2 mb-2">
                        {getTransformationIcon(category)}
                        <h4 className="font-medium text-xs text-gray-700">{category}</h4>
                        <Badge variant="outline" className="text-xs">
                          {transformations.filter(t => t.category === category).length}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1 ml-6">
                        {filteredTransformations
                          .filter(t => t.category === category)
                          .map(transformation => (
                            <TransformationItem
                              key={transformation.id}
                              transformation={transformation}
                              onAdd={() => handleAddTransformation(transformation)}
                              onDragStart={(e) => handleDragStart(e, transformation)}
                              getComplexityColor={getComplexityColor}
                              getTransformationIcon={getTransformationIcon}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="popular" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {popularTransformations.map(transformation => (
                    <TransformationItem
                      key={transformation.id}
                      transformation={transformation}
                      onAdd={() => handleAddTransformation(transformation)}
                      onDragStart={(e) => handleDragStart(e, transformation)}
                      getComplexityColor={getComplexityColor}
                      getTransformationIcon={getTransformationIcon}
                    />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="custom" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {transformations
                    .filter(t => t.functionType === 'custom')
                    .map(transformation => (
                      <TransformationItem
                        key={transformation.id}
                        transformation={transformation}
                        onAdd={() => handleAddTransformation(transformation)}
                        onDragStart={(e) => handleDragStart(e, transformation)}
                        getComplexityColor={getComplexityColor}
                        getTransformationIcon={getTransformationIcon}
                      />
                    ))}
                  
                  {transformations.filter(t => t.functionType === 'custom').length === 0 && (
                    <div className="text-center py-8">
                      <Settings className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">No custom transformations yet</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        <Plus className="h-3 w-3 mr-1" />
                        Create Custom
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

// Transformation Item Component
interface TransformationItemProps {
  transformation: TransformationFunction;
  onAdd: () => void;
  onDragStart: (e: React.DragEvent) => void;
  getComplexityColor: (complexity: string) => string;
  getTransformationIcon: (category: string) => React.ReactNode;
}

function TransformationItem({
  transformation,
  onAdd,
  onDragStart,
  getComplexityColor,
  getTransformationIcon
}: TransformationItemProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Card 
      className="cursor-grab hover:shadow-md transition-shadow"
      draggable
      onDragStart={onDragStart}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              {getTransformationIcon(transformation.category)}
              <h5 className="font-medium text-xs truncate">{transformation.displayName}</h5>
              {transformation.functionType === 'custom' && (
                <Badge variant="secondary" className="text-xs">
                  Custom
                </Badge>
              )}
            </div>
            
            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
              {transformation.description}
            </p>
            
            <div className="flex items-center space-x-2">
              <Badge 
                variant="outline" 
                className={`text-xs ${getComplexityColor(transformation.estimatedComplexity)}`}
              >
                {transformation.estimatedComplexity}
              </Badge>
              
              {transformation.parallelizable && (
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                  Parallel
                </Badge>
              )}
              
              <span className="text-xs text-gray-500">
                {transformation.usageCount} uses
              </span>
            </div>
          </div>
          
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 ml-2"
            onClick={onAdd}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        
        {/* Parameter Schema Preview */}
        {showDetails && transformation.parametersSchema && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-600 mb-1">Parameters:</p>
            <div className="text-xs text-gray-500">
              {Object.keys(transformation.parametersSchema.properties || {}).slice(0, 3).join(', ')}
              {Object.keys(transformation.parametersSchema.properties || {}).length > 3 && '...'}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mt-2">
          <Button
            variant="link"
            size="sm"
            className="h-4 p-0 text-xs"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? 'Hide details' : 'Show details'}
          </Button>
          
          <div className="flex items-center space-x-1">
            {transformation.memoryIntensive && (
              <Badge variant="outline" className="text-xs bg-red-50 text-red-700">
                <Database className="h-2 w-2 mr-1" />
                Memory
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
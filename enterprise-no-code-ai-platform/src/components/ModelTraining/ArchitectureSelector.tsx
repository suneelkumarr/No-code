import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Brain, 
  Layers, 
  Network, 
  Cpu, 
  Image, 
  FileText, 
  Table, 
  Music,
  Info,
  Zap,
  Settings,
  Eye
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ArchitectureConfig {
  type: 'CNN' | 'RNN' | 'Transformer' | 'ResNet' | 'BERT' | 'GPT' | 'Custom';
  framework: 'pytorch' | 'tensorflow' | 'transformers';
  layers: Array<{
    type: string;
    name: string;
    config: Record<string, any>;
  }>;
  parameters: Record<string, any>;
}

interface ArchitectureSelectorProps {
  datasetType?: 'image' | 'text' | 'tabular' | 'audio';
  onSelect: (architecture: ArchitectureConfig) => void;
  selectedArchitecture?: ArchitectureConfig;
}

const ARCHITECTURES = {
  CNN: {
    name: 'Convolutional Neural Network',
    description: 'Best for image classification and computer vision tasks',
    icon: <Image className="w-5 h-5" />,
    framework: 'pytorch' as const,
    supportedTypes: ['image'],
    parameters: {
      conv_layers: { type: 'number', default: 3, min: 1, max: 10 },
      filters: { type: 'number', default: 64, min: 8, max: 512 },
      kernel_size: { type: 'number', default: 3, min: 1, max: 15 },
      pool_size: { type: 'number', default: 2, min: 1, max: 8 },
      dropout_rate: { type: 'number', default: 0.5, min: 0, max: 1 }
    },
    layers: [
      { type: 'Conv2d', name: 'Convolutional', config: { out_channels: 64, kernel_size: 3 } },
      { type: 'ReLU', name: 'Activation', config: {} },
      { type: 'MaxPool2d', name: 'Pooling', config: { kernel_size: 2 } },
      { type: 'Dropout', name: 'Dropout', config: { p: 0.5 } },
      { type: 'Linear', name: 'Dense', config: { out_features: 128 } },
      { type: 'Linear', name: 'Output', config: { out_features: 10 } }
    ]
  },
  RNN: {
    name: 'Recurrent Neural Network',
    description: 'Suitable for sequence data and time series analysis',
    icon: <Network className="w-5 h-5" />,
    framework: 'pytorch' as const,
    supportedTypes: ['text', 'tabular', 'audio'],
    parameters: {
      hidden_size: { type: 'number', default: 128, min: 8, max: 1024 },
      num_layers: { type: 'number', default: 2, min: 1, max: 5 },
      dropout_rate: { type: 'number', default: 0.3, min: 0, max: 1 },
      bidirectional: { type: 'boolean', default: false }
    },
    layers: [
      { type: 'Embedding', name: 'Embedding', config: { num_embeddings: 10000, embedding_dim: 128 } },
      { type: 'LSTM', name: 'RNN Layer', config: { hidden_size: 128, num_layers: 2 } },
      { type: 'Dropout', name: 'Dropout', config: { p: 0.3 } },
      { type: 'Linear', name: 'Dense', config: { out_features: 64 } },
      { type: 'Linear', name: 'Output', config: { out_features: 1 } }
    ]
  },
  Transformer: {
    name: 'Transformer',
    description: 'State-of-the-art architecture for NLP and sequence modeling',
    icon: <Brain className="w-5 h-5" />,
    framework: 'transformers' as const,
    supportedTypes: ['text'],
    parameters: {
      num_layers: { type: 'number', default: 6, min: 1, max: 12 },
      d_model: { type: 'number', default: 512, min: 128, max: 1024 },
      num_heads: { type: 'number', default: 8, min: 1, max: 16 },
      d_ff: { type: 'number', default: 2048, min: 128, max: 4096 },
      dropout_rate: { type: 'number', default: 0.1, min: 0, max: 1 }
    },
    layers: [
      { type: 'Embedding', name: 'Token Embedding', config: { d_model: 512 } },
      { type: 'PositionalEncoding', name: 'Positional Encoding', config: { d_model: 512 } },
      { type: 'TransformerLayer', name: 'Transformer Block', config: { num_layers: 6 } },
      { type: 'Linear', name: 'Output', config: { out_features: 1 } }
    ]
  },
  ResNet: {
    name: 'ResNet',
    description: 'Deep residual networks for image classification',
    icon: <Layers className="w-5 h-5" />,
    framework: 'pytorch' as const,
    supportedTypes: ['image'],
    parameters: {
      num_layers: { type: 'number', default: 50, min: 18, max: 152 },
      pretrained: { type: 'boolean', default: true }
    },
    layers: [
      { type: 'Conv2d', name: 'Initial Conv', config: { out_channels: 64, kernel_size: 7 } },
      { type: 'BatchNorm2d', name: 'Batch Normalization', config: {} },
      { type: 'ReLU', name: 'Activation', config: {} },
      { type: 'MaxPool2d', name: 'Pooling', config: { kernel_size: 3 } },
      { type: 'ResNetBlock', name: 'ResNet Blocks', config: { num_layers: 50 } },
      { type: 'Linear', name: 'Output', config: { out_features: 1000 } }
    ]
  },
  BERT: {
    name: 'BERT',
    description: 'Bidirectional encoder for text understanding',
    icon: <FileText className="w-5 h-5" />,
    framework: 'transformers' as const,
    supportedTypes: ['text'],
    parameters: {
      model_size: { type: 'select', options: ['base', 'large'], default: 'base' },
      max_length: { type: 'number', default: 512, min: 128, max: 1024 },
      learning_rate: { type: 'number', default: 2e-5, min: 1e-6, max: 1e-3 }
    },
    layers: [
      { type: 'BertModel', name: 'BERT Encoder', config: { model_name: 'bert-base-uncased' } },
      { type: 'Dropout', name: 'Dropout', config: { p: 0.1 } },
      { type: 'Linear', name: 'Classification Head', config: { out_features: 2 } }
    ]
  },
  Custom: {
    name: 'Custom Architecture',
    description: 'Build your own custom neural network architecture',
    icon: <Settings className="w-5 h-5" />,
    framework: 'pytorch' as const,
    supportedTypes: ['image', 'text', 'tabular', 'audio'],
    parameters: {},
    layers: []
  }
};

export const ArchitectureSelector: React.FC<ArchitectureSelectorProps> = ({
  datasetType,
  onSelect,
  selectedArchitecture
}) => {
  const [selectedType, setSelectedType] = useState<ArchitectureConfig['type']>('CNN');
  const [framework, setFramework] = useState<'pytorch' | 'tensorflow' | 'transformers'>('pytorch');
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [customLayers, setCustomLayers] = useState<Array<any>>([]);

  useEffect(() => {
    if (datasetType && ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES]) {
      const arch = ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES];
      if (!arch.supportedTypes.includes(datasetType)) {
        const supported = Object.entries(ARCHITECTURES)
          .filter(([_, config]) => config.supportedTypes.includes(datasetType))
          .map(([type, _]) => type);
        setSelectedType(supported[0] as ArchitectureConfig['type']);
        toast({
          title: "Architecture changed",
          description: `${selectedType} doesn't support ${datasetType} data`,
          variant: "destructive"
        });
      }
    }
  }, [datasetType, selectedType]);

  useEffect(() => {
    if (selectedType && ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES]) {
      const arch = ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES];
      setFramework(arch.framework);
      
      // Set default parameters
      const defaultParams: Record<string, any> = {};
      Object.entries(arch.parameters).forEach(([key, param]) => {
        defaultParams[key] = param.default;
      });
      setParameters(defaultParams);
      
      // Set default layers
      setCustomLayers(arch.layers || []);
    }
  }, [selectedType]);

  const handleParameterChange = (key: string, value: any) => {
    setParameters(prev => ({ ...prev, [key]: value }));
  };

  const handleLayerAdd = (layerType: string) => {
    const newLayer = {
      type: layerType,
      name: `Layer ${customLayers.length + 1}`,
      config: {}
    };
    setCustomLayers(prev => [...prev, newLayer]);
  };

  const handleLayerRemove = (index: number) => {
    setCustomLayers(prev => prev.filter((_, i) => i !== index));
  };

  const handleLayerConfig = (index: number, config: Record<string, any>) => {
    setCustomLayers(prev => prev.map((layer, i) => 
      i === index ? { ...layer, config } : layer
    ));
  };

  const handleSelect = () => {
    const architecture: ArchitectureConfig = {
      type: selectedType,
      framework,
      layers: selectedType === 'Custom' ? customLayers : 
        ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES].layers,
      parameters
    };

    onSelect(architecture);
  };

  const getArchitectureIcon = (type: string) => {
    return ARCHITECTURES[type as keyof typeof ARCHITECTURES]?.icon || <Cpu className="w-5 h-5" />;
  };

  const isSupported = (architecture: string, type: string) => {
    return ARCHITECTURES[architecture as keyof typeof ARCHITECTURES]?.supportedTypes.includes(type);
  };

  return (
    <div className="space-y-6">
      {/* Architecture Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Network className="w-5 h-5" />
            <span>Select Architecture</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(ARCHITECTURES).map(([type, config]) => (
              <Card 
                key={type}
                className={`cursor-pointer transition-all ${
                  selectedType === type 
                    ? 'ring-2 ring-blue-500 bg-blue-50' 
                    : 'hover:shadow-md'
                } ${
                  datasetType && !isSupported(type, datasetType) 
                    ? 'opacity-50 cursor-not-allowed' 
                    : ''
                }`}
                onClick={() => {
                  if (datasetType && !isSupported(type, datasetType)) {
                    toast({
                      title: "Unsupported",
                      description: `${config.name} doesn't support ${datasetType} data`,
                      variant: "destructive"
                    });
                    return;
                  }
                  setSelectedType(type as ArchitectureConfig['type']);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    {config.icon}
                    <h3 className="font-semibold">{config.name}</h3>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    {config.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {config.framework}
                    </Badge>
                    
                    <div className="flex space-x-1">
                      {config.supportedTypes.map(type => (
                        <Badge 
                          key={type}
                          variant={datasetType === type ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Architecture Configuration</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="parameters" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="parameters">Parameters</TabsTrigger>
              <TabsTrigger value="layers">Layers</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="parameters" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(
                  ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES]?.parameters || {}
                ).map(([key, param]) => (
                  <div key={key} className="space-y-2">
                    <Label className="capitalize">{key.replace('_', ' ')}</Label>
                    
                    {param.type === 'select' ? (
                      <Select
                        value={parameters[key]?.toString()}
                        onValueChange={(value) => handleParameterChange(key, value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {param.options.map((option: string) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        type={param.type === 'number' ? 'number' : 'text'}
                        min={param.min}
                        max={param.max}
                        step={param.type === 'number' ? 'any' : undefined}
                        value={parameters[key]?.toString() || ''}
                        onChange={(e) => handleParameterChange(key, 
                          param.type === 'number' ? parseFloat(e.target.value) : e.target.value
                        )}
                      />
                    )}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Range: {param.min} - {param.max}</span>
                      <Badge variant="outline">{param.type}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="layers" className="space-y-4">
              {selectedType === 'Custom' ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Custom Layers</h4>
                    <Button 
                      size="sm"
                      onClick={() => handleLayerAdd('Linear')}
                    >
                      Add Layer
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {customLayers.map((layer, index) => (
                      <Card key={index} className="p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getArchitectureIcon(layer.type)}
                            <span className="font-medium">{layer.name}</span>
                          </div>
                          
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleLayerRemove(index)}
                          >
                            Remove
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Type</Label>
                            <Select
                              value={layer.type}
                              onValueChange={(value) => 
                                setCustomLayers(prev => prev.map((l, i) => 
                                  i === index ? { ...l, type: value } : l
                                ))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Linear">Linear</SelectItem>
                                <SelectItem value="Conv2d">Conv2d</SelectItem>
                                <SelectItem value="LSTM">LSTM</SelectItem>
                                <SelectItem value="Embedding">Embedding</SelectItem>
                                <SelectItem value="Dropout">Dropout</SelectItem>
                                <SelectItem value="ReLU">ReLU</SelectItem>
                                <SelectItem value="BatchNorm2d">BatchNorm2d</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div>
                            <Label className="text-xs">Name</Label>
                            <Input
                              value={layer.name}
                              onChange={(e) => 
                                setCustomLayers(prev => prev.map((l, i) => 
                                  i === index ? { ...l, name: e.target.value } : l
                                ))
                              }
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h4 className="font-medium">Default Layers</h4>
                  {ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES]?.layers.map((layer, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 border rounded">
                      {getArchitectureIcon(layer.type)}
                      <div className="flex-1">
                        <span className="font-medium">{layer.name}</span>
                        <div className="text-sm text-gray-600">
                          Type: {layer.type}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Layer {index + 1}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-medium">Architecture Summary</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h5 className="font-medium mb-2">Basic Info</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <Badge>{selectedType}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Framework:</span>
                        <Badge variant="outline">{framework}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Layers:</span>
                        <span>{selectedType === 'Custom' ? customLayers.length : ARCHITECTURES[selectedType as keyof typeof ARCHITECTURES]?.layers.length || 0}</span>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <h5 className="font-medium mb-2">Key Parameters</h5>
                    <div className="space-y-2 text-sm">
                      {Object.entries(parameters).slice(0, 4).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key.replace('_', ' ')}:</span>
                          <span>{value}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                <div className="flex justify-center">
                  <Button onClick={handleSelect} className="w-full max-w-md">
                    <Eye className="w-4 h-4 mr-2" />
                    Use This Architecture
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
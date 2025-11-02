import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { 
  Upload, 
  FileText, 
  Image, 
  Music, 
  Database,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Zap,
  CheckCircle,
  AlertCircle,
  Download,
  Eye,
  Trash2
} from 'lucide-react';
import { DatasetConfig, PreprocessingConfig, AugmentationConfig } from '../../types';

interface DatasetPreprocessingProps {
  datasetConfig: DatasetConfig;
  onConfigChange: (config: Partial<DatasetConfig>) => void;
  onStartPreprocessing: () => void;
  onUploadDataset: (files: FileList) => void;
  isPreprocessing?: boolean;
  preprocessingProgress?: number;
  processedDataset?: any;
}

const DatasetPreprocessing: React.FC<DatasetPreprocessingProps> = ({
  datasetConfig,
  onConfigChange,
  onStartPreprocessing,
  onUploadDataset,
  isPreprocessing = false,
  preprocessingProgress = 0,
  processedDataset
}) => {
  const [activeTab, setActiveTab] = useState('upload');
  const [dragActive, setDragActive] = useState(false);

  const datasetFormats = [
    { value: 'json', label: 'JSON', icon: FileText, description: 'JSON lines with text and labels' },
    { value: 'csv', label: 'CSV', icon: FileText, description: 'Comma-separated values' },
    { value: 'image-folder', label: 'Image Folder', icon: Image, description: 'Folder structure with images' },
    { value: 'custom', label: 'Custom', icon: Database, description: 'Custom format with parser' }
  ];

  const textAugmentations = [
    { key: 'synonymReplacement', label: 'Synonym Replacement', description: 'Replace words with synonyms' },
    { key: 'randomInsertion', label: 'Random Insertion', description: 'Insert random words' },
    { key: 'randomSwap', label: 'Random Swap', description: 'Swap word positions' },
    { key: 'randomDeletion', label: 'Random Deletion', description: 'Delete random words' }
  ];

  const imageAugmentations = [
    { key: 'rotation', label: 'Rotation', description: 'Rotate images by random angles' },
    { key: 'flip', label: 'Flip', description: 'Horizontal/vertical flipping' },
    { key: 'colorJitter', label: 'Color Jitter', description: 'Random color adjustments' },
    { key: 'gaussianBlur', label: 'Gaussian Blur', description: 'Apply gaussian blur' },
    { key: 'noise', label: 'Noise', description: 'Add gaussian noise' },
    { key: 'crop', label: 'Random Crop', description: 'Random crop and resize' }
  ];

  const audioAugmentations = [
    { key: 'timeStretch', label: 'Time Stretch', description: 'Speed up or slow down audio' },
    { key: 'pitchShift', label: 'Pitch Shift', description: 'Shift pitch up or down' },
    { key: 'addNoise', label: 'Add Noise', description: 'Add background noise' },
    { key: 'speedPerturbation', label: 'Speed Perturbation', description: 'Vary playback speed' }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadDataset(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onUploadDataset(e.target.files);
    }
  };

  const updatePreprocessing = (path: string, value: any) => {
    const current = datasetConfig.preprocessing || {};
    const keys = path.split('.');
    const newPreprocessing = { ...current };
    
    let currentLevel: any = newPreprocessing;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!currentLevel[keys[i]]) {
        currentLevel[keys[i]] = {};
      }
      currentLevel[keys[i]] = { ...currentLevel[keys[i]] };
      currentLevel = currentLevel[keys[i]];
    }
    currentLevel[keys[keys.length - 1]] = value;
    
    onConfigChange({
      preprocessing: newPreprocessing
    });
  };

  const updateAugmentation = (path: string, value: any) => {
    const current = datasetConfig.augmentation || {};
    const keys = path.split('.');
    const newAugmentation = { ...current };
    
    let currentLevel: any = newAugmentation;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!currentLevel[keys[i]]) {
        currentLevel[keys[i]] = {};
      }
      currentLevel[keys[i]] = { ...currentLevel[keys[i]] };
      currentLevel = currentLevel[keys[i]];
    }
    currentLevel[keys[keys.length - 1]] = value;
    
    onConfigChange({
      augmentation: newAugmentation
    });
  };

  const renderAugmentationCard = (augmentation: any, configKey: string) => {
    const currentConfig = datasetConfig.augmentation?.[configKey] || {};
    
    return (
      <Card key={augmentation.key} className="border hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-semibold">{augmentation.label}</h4>
              <p className="text-sm text-gray-600">{augmentation.description}</p>
            </div>
            <Switch
              checked={!!currentConfig[augmentation.key]}
              onCheckedChange={(checked) => {
                const newConfig = { ...currentConfig };
                if (checked) {
                  newConfig[augmentation.key] = { probability: 0.5 };
                } else {
                  delete newConfig[augmentation.key];
                }
                updateAugmentation(configKey, newConfig);
              }}
            />
          </div>
          
          {currentConfig[augmentation.key] && (
            <div className="mt-3 space-y-2">
              {Object.entries(currentConfig[augmentation.key]).map(([key, value]) => (
                <div key={key} className="text-sm">
                  <Label className="capitalize">{key}: {typeof value === 'number' ? value.toString() : ''}</Label>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Dataset Configuration
          </CardTitle>
          <CardDescription>
            Configure your dataset and preprocessing pipeline
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Train Split (%)</Label>
              <Input
                type="number"
                value={datasetConfig.trainSplit}
                onChange={(e) => onConfigChange({ trainSplit: Number(e.target.value) })}
                min="50"
                max="95"
              />
            </div>
            <div>
              <Label>Validation Split (%)</Label>
              <Input
                type="number"
                value={datasetConfig.validationSplit}
                onChange={(e) => onConfigChange({ validationSplit: Number(e.target.value) })}
                min="5"
                max="30"
              />
            </div>
            <div>
              <Label>Test Split (%)</Label>
              <Input
                type="number"
                value={datasetConfig.testSplit}
                onChange={(e) => onConfigChange({ testSplit: Number(e.target.value) })}
                min="5"
                max="20"
              />
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="text-sm text-blue-800">
              <strong>Total: {datasetConfig.trainSplit + datasetConfig.validationSplit + datasetConfig.testSplit}%</strong>
              {datasetConfig.trainSplit + datasetConfig.validationSplit + datasetConfig.testSplit === 100 ? (
                <span className="text-green-600 ml-2">✓ Valid split</span>
              ) : (
                <span className="text-red-600 ml-2">⚠ Splits should equal 100%</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="preprocessing">Preprocessing</TabsTrigger>
          <TabsTrigger value="augmentation">Augmentation</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Upload</CardTitle>
              <CardDescription>
                Upload your dataset in various formats
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Dataset Format</Label>
                  <Select
                    value={datasetConfig.format}
                    onValueChange={(value: any) => onConfigChange({ format: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {datasetFormats.map((format) => {
                        const Icon = format.icon;
                        return (
                          <SelectItem key={format.value} value={format.value}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <div>
                                <div>{format.label}</div>
                                <div className="text-xs text-gray-500">{format.description}</div>
                              </div>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
                  <h3 className="text-lg font-semibold mb-2">
                    {dragActive ? 'Drop your files here' : 'Upload Dataset'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Drag and drop files or click to browse
                  </p>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileInput}
                    className="hidden"
                    id="file-upload"
                    accept={
                      datasetConfig.format === 'csv' ? '.csv' :
                      datasetConfig.format === 'json' ? '.json,.jsonl' :
                      datasetConfig.format === 'image-folder' ? '.zip' :
                      '*'
                    }
                  />
                  <Label htmlFor="file-upload">
                    <Button asChild>
                      <span className="cursor-pointer">Choose Files</span>
                    </Button>
                  </Label>
                  <div className="mt-4 text-sm text-gray-500">
                    {datasetConfig.format === 'image-folder' && 'Upload ZIP file containing image folders'}
                    {datasetConfig.format === 'csv' && 'CSV files with headers'}
                    {datasetConfig.format === 'json' && 'JSON or JSONL files'}
                    {datasetConfig.format === 'custom' && 'Custom format with parser configuration'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preprocessing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Preprocessing Configuration
              </CardTitle>
              <CardDescription>
                Configure data preprocessing steps
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Tabs defaultValue="text" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="text">Text</TabsTrigger>
                  <TabsTrigger value="image">Image</TabsTrigger>
                  <TabsTrigger value="audio">Audio</TabsTrigger>
                  <TabsTrigger value="general">General</TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Tokenizer</Label>
                      <Select
                        value={datasetConfig.preprocessing?.text?.tokenizer || 'bert-base-uncased'}
                        onValueChange={(value) => updatePreprocessing('text.tokenizer', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bert-base-uncased">BERT</SelectItem>
                          <SelectItem value="roberta-base">RoBERTa</SelectItem>
                          <SelectItem value="distilbert-base-uncased">DistilBERT</SelectItem>
                          <SelectItem value="wordpiece">WordPiece</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Max Length</Label>
                      <Input
                        type="number"
                        value={datasetConfig.preprocessing?.text?.maxLength || 512}
                        onChange={(e) => updatePreprocessing('text.maxLength', Number(e.target.value))}
                        min="64"
                        max="1024"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={datasetConfig.preprocessing?.text?.lowerCase ?? true}
                        onCheckedChange={(checked) => updatePreprocessing('text.lowerCase', checked)}
                      />
                      <Label>Convert to lowercase</Label>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={datasetConfig.preprocessing?.text?.removePunctuation ?? false}
                        onCheckedChange={(checked) => updatePreprocessing('text.removePunctuation', checked)}
                      />
                      <Label>Remove punctuation</Label>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="image" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Resize (Width × Height)</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Width"
                          value={datasetConfig.preprocessing?.image?.resize?.width || 224}
                          onChange={(e) => updatePreprocessing('image.resize.width', Number(e.target.value))}
                        />
                        <Input
                          type="number"
                          placeholder="Height"
                          value={datasetConfig.preprocessing?.image?.resize?.height || 224}
                          onChange={(e) => updatePreprocessing('image.resize.height', Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={datasetConfig.preprocessing?.image?.normalize ?? true}
                        onCheckedChange={(checked) => updatePreprocessing('image.normalize', checked)}
                      />
                      <Label>Normalize pixel values (0-1)</Label>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={datasetConfig.preprocessing?.image?.augment ?? false}
                        onCheckedChange={(checked) => updatePreprocessing('image.augment', checked)}
                      />
                      <Label>Apply augmentations during preprocessing</Label>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="general" className="space-y-4">
                  <div>
                    <Label>Normalization Method</Label>
                    <Select
                      value={datasetConfig.preprocessing?.normalization || 'standard'}
                      onValueChange={(value) => updatePreprocessing('normalization', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="minmax">Min-Max</SelectItem>
                        <SelectItem value="standard">Standard (Z-score)</SelectItem>
                        <SelectItem value="robust">Robust</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Text Encoding</Label>
                    <Select
                      value={datasetConfig.preprocessing?.encoding || 'utf8'}
                      onValueChange={(value) => updatePreprocessing('encoding', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="utf8">UTF-8</SelectItem>
                        <SelectItem value="ascii">ASCII</SelectItem>
                        <SelectItem value="base64">Base64</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="augmentation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Data Augmentation
              </CardTitle>
              <CardDescription>
                Apply augmentations to increase dataset diversity
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Tabs defaultValue="text" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="text">Text Augmentation</TabsTrigger>
                  <TabsTrigger value="image">Image Augmentation</TabsTrigger>
                  <TabsTrigger value="audio">Audio Augmentation</TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {textAugmentations.map(aug => 
                      renderAugmentationCard(aug, 'text')
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="image" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {imageAugmentations.map(aug => 
                      renderAugmentationCard(aug, 'image')
                    )}
                  </div>
                  
                  <Card className="mt-4">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">MixUp</h4>
                          <p className="text-sm text-gray-600">Blend images and labels</p>
                        </div>
                        <Switch
                          checked={!!datasetConfig.augmentation?.mixup}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateAugmentation('mixup', { alpha: 0.5, probability: 0.5 });
                            } else {
                              updateAugmentation('mixup', undefined);
                            }
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="audio" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {audioAugmentations.map(aug => 
                      renderAugmentationCard(aug, 'audio')
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Preview</CardTitle>
              <CardDescription>
                Preview of your processed dataset
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">0</div>
                    <div className="text-sm text-gray-600">Training Samples</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-gray-600">Validation Samples</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">0</div>
                    <div className="text-sm text-gray-600">Test Samples</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">0</div>
                    <div className="text-sm text-gray-600">Total Classes</div>
                  </div>
                </div>
                
                <div className="text-center py-8 text-gray-500">
                  <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Upload and configure your dataset to see preview</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Button
                onClick={onStartPreprocessing}
                disabled={isPreprocessing}
                className="flex items-center gap-2"
              >
                {isPreprocessing ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isPreprocessing ? 'Processing...' : 'Start Preprocessing'}
              </Button>
              
              {isPreprocessing && (
                <div className="flex items-center gap-2">
                  <Progress value={preprocessingProgress} className="w-32" />
                  <span className="text-sm">{preprocessingProgress}%</span>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Config
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DatasetPreprocessing;
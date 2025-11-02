import React, { useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  Image, 
  Music, 
  Table, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Trash2,
  Info,
  Settings
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface DatasetInfo {
  name: string;
  type: 'image' | 'text' | 'tabular' | 'audio';
  size: number;
  path: string;
  validation_split: number;
  preprocessing?: {
    normalization: boolean;
    augmentation: boolean;
    tokenization: boolean;
    resizing: string;
  };
  samples?: Array<{
    id: string;
    path: string;
    label: string;
    metadata?: any;
  }>;
}

interface DatasetUploadProps {
  onUploadComplete: (datasetInfo: DatasetInfo) => void;
}

export const DatasetUpload: React.FC<DatasetUploadProps> = ({ onUploadComplete }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [datasetInfo, setDatasetInfo] = useState<Partial<DatasetInfo>>({});
  const [validationSplit, setValidationSplit] = useState(0.2);
  const [preprocessingOptions, setPreprocessingOptions] = useState({
    normalization: true,
    augmentation: false,
    tokenization: false,
    resizing: 'resize'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDatasetType = (files: FileList): 'image' | 'text' | 'tabular' | 'audio' => {
    const firstFile = files[0];
    const extension = firstFile.name.split('.').pop()?.toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(extension || '')) {
      return 'image';
    } else if (['mp3', 'wav', 'flac', 'aac'].includes(extension || '')) {
      return 'audio';
    } else if (['csv', 'json', 'xlsx', 'xls'].includes(extension || '')) {
      return 'tabular';
    } else {
      return 'text';
    }
  };

  const getDatasetTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="w-5 h-5" />;
      case 'audio': return <Music className="w-5 h-5" />;
      case 'tabular': return <Table className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getDatasetTypeColor = (type: string) => {
    switch (type) {
      case 'image': return 'bg-blue-100 text-blue-800';
      case 'audio': return 'bg-purple-100 text-purple-800';
      case 'tabular': return 'bg-green-100 text-green-800';
      case 'text': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const validateDataset = async (files: FileList): Promise<boolean> => {
    const datasetType = getDatasetType(files);
    const maxSize = 100 * 1024 * 1024; // 100MB
    const maxFiles = 1000;

    if (files.length > maxFiles) {
      toast({
        title: "Too many files",
        description: `Maximum ${maxFiles} files allowed`,
        variant: "destructive"
      });
      return false;
    }

    for (let i = 0; i < Math.min(files.length, 10); i++) { // Check first 10 files
      if (files[i].size > maxSize) {
        toast({
          title: "File too large",
          description: `File ${files[i].name} exceeds 100MB limit`,
          variant: "destructive"
        });
        return false;
      }
    }

    return true;
  };

  const uploadDataset = async (files: FileList) => {
    if (!(await validateDataset(files))) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const datasetType = getDatasetType(files);
      const formData = new FormData();
      
      // Add files
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }
      
      // Add metadata
      formData.append('datasetType', datasetType);
      formData.append('validationSplit', validationSplit.toString());
      formData.append('preprocessing', JSON.stringify(preprocessingOptions));

      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          const completeDatasetInfo: DatasetInfo = {
            name: response.datasetName,
            type: datasetType,
            size: response.totalSize,
            path: response.datasetPath,
            validation_split: validationSplit,
            preprocessing: preprocessingOptions,
            samples: response.samples
          };
          
          setDatasetInfo(completeDatasetInfo);
          onUploadComplete(completeDatasetInfo);
          
          toast({
            title: "Dataset uploaded successfully",
            description: `${files.length} files uploaded as ${datasetType} dataset`,
          });
        } else {
          throw new Error('Upload failed');
        }
        setUploading(false);
      });

      xhr.addEventListener('error', () => {
        throw new Error('Upload failed');
      });

      xhr.open('POST', '/api/training/dataset/upload');
      xhr.send(formData);

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive"
      });
      setUploading(false);
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadDataset(e.dataTransfer.files);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadDataset(e.target.files);
    }
  }, []);

  const clearDataset = () => {
    setDatasetInfo({});
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Dataset Upload</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {!datasetInfo.name ? (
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
              <div className="space-y-4">
                <Upload className="w-12 h-12 mx-auto text-gray-400" />
                <div>
                  <p className="text-lg font-medium">Drag and drop your dataset</p>
                  <p className="text-gray-500">or click to browse files</p>
                </div>
                
                <div className="flex justify-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Image className="w-4 h-4" />
                    <span>Images</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <FileText className="w-4 h-4" />
                    <span>Text</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Table className="w-4 h-4" />
                    <span>Tabular</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Music className="w-4 h-4" />
                    <span>Audio</span>
                  </div>
                </div>
                
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Browse Files
                    </>
                  )}
                </Button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.gif,.bmp,.svg,.mp3,.wav,.flac,.aac,.csv,.json,.txt,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dataset Info */}
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium">{datasetInfo.name}</p>
                    <p className="text-sm text-gray-600">
                      {(datasetInfo.size || 0).toLocaleString()} bytes
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Badge className={getDatasetTypeColor(datasetInfo.type || '')}>
                    <div className="flex items-center space-x-1">
                      {getDatasetTypeIcon(datasetInfo.type || '')}
                      <span className="capitalize">{datasetInfo.type}</span>
                    </div>
                  </Badge>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearDataset}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading files...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dataset Configuration */}
      {datasetInfo.name && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Dataset Configuration</span>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Validation Split */}
              <div className="space-y-2">
                <Label>Validation Split</Label>
                <Input
                  type="number"
                  min="0"
                  max="0.5"
                  step="0.1"
                  value={validationSplit}
                  onChange={(e) => setValidationSplit(parseFloat(e.target.value))}
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500">
                  Percentage of data for validation (0.0 - 0.5)
                </p>
              </div>

              {/* Dataset Name */}
              <div className="space-y-2">
                <Label>Dataset Name</Label>
                <Input
                  type="text"
                  value={datasetInfo.name || ''}
                  onChange={(e) => setDatasetInfo(prev => ({ ...prev, name: e.target.value }))}
                  disabled={uploading}
                />
              </div>
            </div>

            {/* Preprocessing Options */}
            <div className="space-y-3">
              <Label className="flex items-center space-x-2">
                <Info className="w-4 h-4" />
                <span>Preprocessing Options</span>
              </Label>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="normalization"
                    checked={preprocessingOptions.normalization}
                    onChange={(e) => setPreprocessingOptions(prev => ({
                      ...prev,
                      normalization: e.target.checked
                    }))}
                    disabled={uploading}
                    className="rounded"
                  />
                  <Label htmlFor="normalization" className="text-sm">
                    Normalization
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="augmentation"
                    checked={preprocessingOptions.augmentation}
                    onChange={(e) => setPreprocessingOptions(prev => ({
                      ...prev,
                      augmentation: e.target.checked
                    }))}
                    disabled={uploading}
                    className="rounded"
                  />
                  <Label htmlFor="augmentation" className="text-sm">
                    Data Augmentation
                  </Label>
                </div>

                {(datasetInfo.type === 'text') && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="tokenization"
                      checked={preprocessingOptions.tokenization}
                      onChange={(e) => setPreprocessingOptions(prev => ({
                        ...prev,
                        tokenization: e.target.checked
                      }))}
                      disabled={uploading}
                      className="rounded"
                    />
                    <Label htmlFor="tokenization" className="text-sm">
                      Text Tokenization
                    </Label>
                  </div>
                )}

                {(datasetInfo.type === 'image') && (
                  <div className="space-y-1">
                    <Label className="text-sm">Image Resizing</Label>
                    <select
                      value={preprocessingOptions.resizing}
                      onChange={(e) => setPreprocessingOptions(prev => ({
                        ...prev,
                        resizing: e.target.value
                      }))}
                      disabled={uploading}
                      className="w-full p-2 border rounded text-sm"
                    >
                      <option value="resize">Resize to 224x224</option>
                      <option value="crop">Center crop</option>
                      <option value="pad">Pad to square</option>
                      <option value="none">No resizing</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Sample Preview */}
            {datasetInfo.samples && datasetInfo.samples.length > 0 && (
              <div className="space-y-2">
                <Label>Sample Preview</Label>
                <div className="grid grid-cols-5 gap-2">
                  {datasetInfo.samples.slice(0, 5).map((sample, index) => (
                    <div key={sample.id} className="border rounded p-2 text-center">
                      <p className="text-xs truncate">{sample.path}</p>
                      <Badge variant="secondary" className="mt-1">
                        {sample.label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
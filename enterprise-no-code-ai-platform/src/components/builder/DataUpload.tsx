import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { AlertCircle, Upload, Download, FileText, Database } from 'lucide-react';

interface DataUploadProps {
  onDataLoaded: (dataset: {
    data: number[][];
    target?: number[];
    featureNames?: string[];
    targetName?: string;
  }) => void;
  taskType: 'classification' | 'regression' | 'clustering';
}

interface UploadedFile {
  file: File;
  data?: number[][];
  target?: number[];
  featureNames?: string[];
  targetName?: string;
  preview?: {
    headers: string[];
    rows: any[][];
    totalRows: number;
  };
}

export const DataUpload: React.FC<DataUploadProps> = ({ onDataLoaded, taskType }) => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualData, setManualData] = useState('');

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const text = await file.text();
      const parsed = parseCSV(text);
      
      if (parsed.data.length === 0) {
        throw new Error('No data found in the file');
      }

      setUploadedFile({
        file,
        ...parsed,
        preview: {
          headers: parsed.featureNames || generateHeaders(parsed.data[0].length, taskType),
          rows: parsed.data.slice(0, 5),
          totalRows: parsed.data.length
        }
      });

      onDataLoaded(parsed);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    } finally {
      setIsUploading(false);
    }
  }, [onDataLoaded, taskType]);

  const handleManualDataSubmit = () => {
    if (!manualData.trim()) {
      setError('Please enter some data');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const parsed = parseCSV(manualData);
      
      if (parsed.data.length === 0) {
        throw new Error('No data found in the input');
      }

      const syntheticFile: UploadedFile = {
        file: new File(['manual'], 'manual_data.csv', { type: 'text/csv' }),
        ...parsed,
        preview: {
          headers: parsed.featureNames || generateHeaders(parsed.data[0].length, taskType),
          rows: parsed.data.slice(0, 5),
          totalRows: parsed.data.length
        }
      };

      setUploadedFile(syntheticFile);
      onDataLoaded(parsed);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse data');
    } finally {
      setIsUploading(false);
    }
  };

  const parseCSV = (text: string): {
    data: number[][];
    target?: number[];
    featureNames?: string[];
    targetName?: string;
  } => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header and one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataRows = lines.slice(1);

    // Determine if there's a target column (last column for classification/regression)
    const hasTarget = taskType !== 'clustering';
    const targetIndex = hasTarget ? headers.length - 1 : -1;
    const featureHeaders = hasTarget ? headers.slice(0, -1) : headers;

    const data: number[][] = [];
    const target: number[] = [];

    for (const row of dataRows) {
      const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
      
      if (values.length !== headers.length) {
        throw new Error(`Row has ${values.length} columns, expected ${headers.length}`);
      }

      const numericRow: number[] = [];
      for (let i = 0; i < (hasTarget ? headers.length - 1 : headers.length); i++) {
        const num = parseFloat(values[i]);
        if (isNaN(num)) {
          throw new Error(`Non-numeric value "${values[i]}" in feature column ${i + 1}`);
        }
        numericRow.push(num);
      }
      data.push(numericRow);

      if (hasTarget) {
        const targetVal = parseFloat(values[targetIndex]);
        if (isNaN(targetVal)) {
          throw new Error(`Non-numeric value "${values[targetIndex]}" in target column`);
        }
        target.push(targetVal);
      }
    }

    return {
      data,
      target: hasTarget ? target : undefined,
      featureNames: featureHeaders,
      targetName: hasTarget ? headers[targetIndex] : undefined
    };
  };

  const generateHeaders = (featureCount: number, taskType: string): string[] => {
    const headers: string[] = [];
    for (let i = 0; i < featureCount; i++) {
      headers.push(`feature_${i + 1}`);
    }
    if (taskType !== 'clustering') {
      headers.push('target');
    }
    return headers;
  };

  const downloadSampleData = () => {
    let sampleData: string;
    
    if (taskType === 'classification') {
      sampleData = `sepal_length,sepal_width,petal_length,petal_width,species
5.1,3.5,1.4,0.2,0
4.9,3.0,1.4,0.2,0
4.7,3.2,1.3,0.2,0
4.6,3.1,1.5,0.2,0
5.0,3.6,1.4,0.2,0
5.4,3.9,1.7,0.4,0
6.4,3.2,4.5,1.5,1
6.9,3.1,4.9,1.5,1
5.5,2.3,4.0,1.3,1
6.5,2.8,4.6,1.5,1
7.6,3.0,6.6,2.1,2
4.9,2.5,4.5,1.7,2
7.3,2.9,6.3,1.8,2
6.7,2.5,5.8,1.8,2
7.2,3.6,6.1,2.5,2`;
    } else if (taskType === 'regression') {
      sampleData = `bedrooms,bathrooms,sqft,age,price
3,2,1800,10,450000
4,3,2200,5,520000
2,1,1200,15,320000
3,2,1600,8,380000
4,2.5,2000,12,480000
3,2.5,1900,7,410000
5,3,2500,3,580000
2,1,1000,20,280000`;
    } else { // clustering
      sampleData = `feature_1,feature_2,feature_3,feature_4
1.0,2.0,3.0,4.0
1.5,2.5,3.5,4.5
2.0,3.0,4.0,5.0
8.0,7.0,6.0,5.0
8.5,7.5,6.5,5.5
9.0,8.0,7.0,6.0
15.0,14.0,13.0,12.0
15.5,14.5,13.5,12.5`;
    }

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sample_${taskType}_data.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Dataset
            </CardTitle>
            <CardDescription>
              Upload a CSV file with your dataset. For {taskType} tasks, 
              the last column will be treated as the target variable.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-upload">CSV File</Label>
              <Input
                id="file-upload"
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
            </div>
            
            <div className="text-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={downloadSampleData}
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Sample {taskType.charAt(0).toUpperCase() + taskType.slice(1)} Data
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Manual Data Input
            </CardTitle>
            <CardDescription>
              Or paste your CSV data directly below
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="manual-data">CSV Data</Label>
              <Textarea
                id="manual-data"
                placeholder={`Paste your CSV data here...\nFor ${taskType}, include headers and target column`}
                value={manualData}
                onChange={(e) => setManualData(e.target.value)}
                rows={8}
                disabled={isUploading}
              />
            </div>
            <Button 
              onClick={handleManualDataSubmit}
              disabled={isUploading || !manualData.trim()}
              className="w-full"
            >
              {isUploading ? 'Processing...' : 'Parse Data'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {uploadedFile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Dataset Loaded Successfully
              <Badge variant="secondary">{uploadedFile.file.name}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {uploadedFile.preview?.totalRows || 0}
                </div>
                <div className="text-sm text-muted-foreground">Total Rows</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {uploadedFile.preview?.headers.length || 0}
                </div>
                <div className="text-sm text-muted-foreground">Total Columns</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {taskType !== 'clustering' ? 'Target + Features' : 'Features Only'}
                </div>
                <div className="text-sm text-muted-foreground">Data Structure</div>
              </div>
            </div>

            {uploadedFile.preview && (
              <div className="space-y-4">
                <h4 className="font-semibold">Data Preview (First 5 rows):</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        {uploadedFile.preview.headers.map((header, index) => (
                          <th key={index} className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {uploadedFile.preview.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="border border-gray-300 px-3 py-2 text-sm">
                              {typeof cell === 'number' ? cell.toFixed(2) : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {uploadedFile.featureNames && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Feature Names:</h4>
                <div className="flex flex-wrap gap-2">
                  {uploadedFile.featureNames.map((name, index) => (
                    <Badge key={index} variant="outline">
                      {name}
                    </Badge>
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
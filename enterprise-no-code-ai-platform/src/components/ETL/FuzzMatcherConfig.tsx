import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Settings, 
  TestTube, 
  Info,
  AlertCircle,
  CheckCircle,
  Zap
} from 'lucide-react';
import { FuzzyMatchConfig } from './types';
import { useToast } from '@/hooks/use-toast';

interface FuzzMatcherConfigProps {
  config: FuzzyMatchConfig;
  onChange: (config: FuzzyMatchConfig) => void;
  dataPreview?: any[];
}

export function FuzzMatcherConfig({ 
  config, 
  onChange, 
  dataPreview = [] 
}: FuzzMatcherConfigProps) {
  const { toast } = useToast();
  const [testInput, setTestInput] = useState({ source: '', target: '' });
  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  const algorithms = [
    { value: 'levenshtein', label: 'Levenshtein Distance', description: 'Edit distance between strings' },
    { value: 'jaro_winkler', label: 'Jaro-Winkler', description: 'Similarity for short strings' },
    { value: 'soundex', label: 'Soundex', description: 'Phonetic algorithm' },
    { value: 'metaphone', label: 'Metaphone', description: 'Advanced phonetic matching' }
  ];

  const handleConfigChange = (updates: Partial<FuzzyMatchConfig>) => {
    onChange({ ...config, ...updates });
  };

  const handleTest = async () => {
    if (!testInput.source || !testInput.target) {
      toast({
        title: "Test input required",
        description: "Please provide both source and target strings",
        variant: "destructive"
      });
      return;
    }

    setIsTesting(true);
    
    // Simulate fuzzy matching algorithm
    setTimeout(() => {
      const similarity = calculateSimilarity(testInput.source, testInput.target, config.algorithm);
      setTestResults({
        similarity,
        match: similarity >= config.threshold,
        source: testInput.source,
        target: testInput.target
      });
      setIsTesting(false);
      
      toast({
        title: "Test completed",
        description: `Similarity: ${(similarity * 100).toFixed(1)}%`,
      });
    }, 1000);
  };

  // Simple similarity calculation (in real implementation, use actual algorithms)
  const calculateSimilarity = (str1: string, str2: string, algorithm: string): number => {
    switch (algorithm) {
      case 'levenshtein':
        return calculateLevenshteinSimilarity(str1.toLowerCase(), str2.toLowerCase());
      case 'jaro_winkler':
        return calculateJaroWinklerSimilarity(str1.toLowerCase(), str2.toLowerCase());
      default:
        return calculateLevenshteinSimilarity(str1.toLowerCase(), str2.toLowerCase());
    }
  };

  const calculateLevenshteinSimilarity = (str1: string, str2: string): number => {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    const distance = matrix[str2.length][str1.length];
    const maxLength = Math.max(str1.length, str2.length);
    return maxLength === 0 ? 1 : (maxLength - distance) / maxLength;
  };

  const calculateJaroWinklerSimilarity = (str1: string, str2: string): number => {
    // Simplified Jaro-Winkler calculation
    if (str1 === str2) return 1;
    
    const len1 = str1.length;
    const len2 = str2.length;
    const matchWindow = Math.floor(Math.max(len1, len2) / 2) - 1;
    
    const str1Matches = new Array(len1).fill(false);
    const str2Matches = new Array(len2).fill(false);
    
    let matches = 0;
    let transpositions = 0;
    
    // Find matches
    for (let i = 0; i < len1; i++) {
      const start = Math.max(0, i - matchWindow);
      const end = Math.min(i + matchWindow + 1, len2);
      
      for (let j = start; j < end; j++) {
        if (str2Matches[j]) continue;
        if (str1[i] !== str2[j]) continue;
        str1Matches[i] = true;
        str2Matches[j] = true;
        matches++;
        break;
      }
    }
    
    if (matches === 0) return 0;
    
    // Count transpositions
    let k = 0;
    for (let i = 0; i < len1; i++) {
      if (!str1Matches[i]) continue;
      while (!str2Matches[k]) k++;
      if (str1[i] !== str2[k]) transpositions++;
      k++;
    }
    
    const jaro = (matches / len1 + matches / len2 + (matches - transpositions / 2) / matches) / 3;
    
    // Winkler prefix scaling
    let prefix = 0;
    for (let i = 0; i < Math.min(4, len1, len2); i++) {
      if (str1[i] === str2[i]) prefix++;
      else break;
    }
    
    return jaro + prefix * 0.1 * (1 - jaro);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <Zap className="h-4 w-4 mr-2" />
            Fuzzy Matching Configuration
          </CardTitle>
          <CardDescription className="text-xs">
            Configure string matching with approximate equality algorithms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Field Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sourceField" className="text-xs">Source Field</Label>
              <Select
                value={config.sourceField}
                onValueChange={(value) => handleConfigChange({ sourceField: value })}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select source field" />
                </SelectTrigger>
                <SelectContent>
                  {dataPreview.length > 0 && Object.keys(dataPreview[0]).map(field => (
                    <SelectItem key={field} value={field} className="text-xs">
                      {field}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="targetField" className="text-xs">Target Field</Label>
              <Select
                value={config.targetField}
                onValueChange={(value) => handleConfigChange({ targetField: value })}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select target field" />
                </SelectTrigger>
                <SelectContent>
                  {dataPreview.length > 0 && Object.keys(dataPreview[0]).map(field => (
                    <SelectItem key={field} value={field} className="text-xs">
                      {field}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Algorithm Selection */}
          <div>
            <Label className="text-xs">Matching Algorithm</Label>
            <Select
              value={config.algorithm}
              onValueChange={(value) => handleConfigChange({ algorithm: value as any })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {algorithms.map(algorithm => (
                  <SelectItem key={algorithm.value} value={algorithm.value} className="text-xs">
                    <div>
                      <div className="font-medium">{algorithm.label}</div>
                      <div className="text-xs text-gray-500">{algorithm.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Threshold */}
          <div>
            <Label className="text-xs flex items-center justify-between">
              Similarity Threshold
              <Badge variant="outline" className="text-xs">
                {(config.threshold * 100).toFixed(0)}%
              </Badge>
            </Label>
            <Slider
              value={[config.threshold]}
              onValueChange={([value]) => handleConfigChange({ threshold: value })}
              max={1}
              min={0}
              step={0.01}
              className="mt-2"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0% (No match)</span>
              <span>100% (Exact match)</span>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs">Case Sensitive</Label>
                <p className="text-xs text-gray-500">Consider letter case in matching</p>
              </div>
              <Switch
                checked={config.caseSensitive || false}
                onCheckedChange={(checked) => handleConfigChange({ caseSensitive: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs">Include Similarity Score</Label>
                <p className="text-xs text-gray-500">Add similarity score as additional field</p>
              </div>
              <Switch
                checked={config.includeScore !== false}
                onCheckedChange={(checked) => handleConfigChange({ includeScore: checked })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <TestTube className="h-4 w-4 mr-2" />
            Test Matching
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Source String</Label>
              <Textarea
                placeholder="Enter source string..."
                value={testInput.source}
                onChange={(e) => setTestInput({ ...testInput, source: e.target.value })}
                className="h-20 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Target String</Label>
              <Textarea
                placeholder="Enter target string..."
                value={testInput.target}
                onChange={(e) => setTestInput({ ...testInput, target: e.target.value })}
                className="h-20 text-xs"
              />
            </div>
          </div>
          
          <Button 
            onClick={handleTest}
            disabled={isTesting || !testInput.source || !testInput.target}
            className="w-full h-8 text-xs"
          >
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                Testing...
              </>
            ) : (
              <>
                <Search className="h-3 w-3 mr-2" />
                Test Matching
              </>
            )}
          </Button>

          {testResults && (
            <div className="mt-3 p-3 border rounded bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium">Test Results</span>
                <Badge 
                  variant={testResults.match ? "default" : "secondary"}
                  className="text-xs"
                >
                  {testResults.match ? (
                    <>
                      <CheckCircle className="h-2 w-2 mr-1" />
                      Match
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-2 w-2 mr-1" />
                      No Match
                    </>
                  )}
                </Badge>
              </div>
              
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Similarity Score:</span>
                  <span className="font-medium">{(testResults.similarity * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Threshold:</span>
                  <span className="font-medium">{(config.threshold * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Algorithm:</span>
                  <span className="font-medium">{config.algorithm}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      {dataPreview.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <Info className="h-4 w-4 mr-2" />
              Data Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs">
              <p className="text-gray-600 mb-2">
                Available fields for fuzzy matching:
              </p>
              <div className="flex flex-wrap gap-1">
                {Object.keys(dataPreview[0]).map(field => (
                  <Badge 
                    key={field} 
                    variant="outline" 
                    className="text-xs"
                  >
                    {field}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
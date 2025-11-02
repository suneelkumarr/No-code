import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Regex, 
  TestTube, 
  Info,
  AlertCircle,
  CheckCircle,
  Code,
  Lightbulb
} from 'lucide-react';
import { RegexExtractConfig } from './types';
import { useToast } from '@/hooks/use-toast';

interface RegexExtractorProps {
  config: RegexExtractConfig;
  onChange: (config: RegexExtractConfig) => void;
  dataPreview?: any[];
}

export function RegexExtractor({ 
  config, 
  onChange, 
  dataPreview = [] 
}: RegexExtractorProps) {
  const { toast } = useToast();
  const [testInput, setTestInput] = useState('');
  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [regexError, setRegexError] = useState<string | null>(null);

  // Common regex patterns
  const commonPatterns = [
    { name: 'Email', pattern: '\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b', description: 'Email addresses' },
    { name: 'Phone (US)', pattern: '\\b\\d{3}[-.]?\\d{3}[-.]?\\d{4}\\b', description: 'US phone numbers' },
    { name: 'URL', pattern: 'https?://[^\\s]+', description: 'HTTP/HTTPS URLs' },
    { name: 'IPv4', pattern: '\\b(?:[0-9]{1,3}\\.){3}[0-9]{1,3}\\b', description: 'IPv4 addresses' },
    { name: 'ZIP Code', pattern: '\\b\\d{5}(?:-\\d{4})?\\b', description: 'US ZIP codes' },
    { name: 'Credit Card', pattern: '\\b\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}\\b', description: 'Credit card numbers' },
    { name: 'Date (MM/DD/YYYY)', pattern: '\\b\\d{1,2}[\\/\\-]\\d{1,2}[\\/\\-]\\d{4}\\b', description: 'Dates in MM/DD/YYYY format' },
    { name: 'Time (24h)', pattern: '\\b\\d{1,2}:\\d{2}(:\\d{2})?\\b', description: '24-hour time format' },
    { name: 'Price', pattern: '\\$[\\d,]+\\.?\\d{0,2}', description: 'Price values with dollar sign' },
    { name: 'Hashtag', pattern: '#[\\w]+', description: 'Social media hashtags' }
  ];

  const handleConfigChange = (updates: Partial<RegexExtractConfig>) => {
    onChange({ ...config, ...updates });
  };

  const handleTest = () => {
    if (!testInput || !config.pattern) {
      toast({
        title: "Test input required",
        description: "Please provide input text and regex pattern",
        variant: "destructive"
      });
      return;
    }

    setIsTesting(true);
    setRegexError(null);

    try {
      // Validate regex pattern
      const regex = new RegExp(config.pattern, config.global ? 'g' : '');
      
      const matches = [];
      let match;
      
      if (config.global) {
        // Global search
        const globalRegex = new RegExp(config.pattern, config.caseInsensitive ? 'gi' : 'g');
        while ((match = globalRegex.exec(testInput)) !== null) {
          matches.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1)
          });
        }
      } else {
        // Single match
        const regex = new RegExp(config.pattern, config.caseInsensitive ? 'i' : '');
        match = regex.exec(testInput);
        
        if (match) {
          matches.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1)
          });
        }
      }

      setTestResults({
        matches,
        totalMatches: matches.length,
        inputText: testInput,
        pattern: config.pattern,
        flags: {
          global: config.global || false,
          caseInsensitive: config.caseInsensitive || false,
          multiline: config.multiline || false
        }
      });

      toast({
        title: "Test completed",
        description: `Found ${matches.length} match${matches.length !== 1 ? 'es' : ''}`,
      });

    } catch (error) {
      setRegexError((error as Error).message);
      toast({
        title: "Regex Error",
        description: (error as Error).message,
        variant: "destructive"
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handlePatternSelect = (pattern: string) => {
    handleConfigChange({ pattern });
    toast({
      title: "Pattern applied",
      description: "Common regex pattern has been applied",
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <Regex className="h-4 w-4 mr-2" />
            Regular Expression Extractor
          </CardTitle>
          <CardDescription className="text-xs">
            Extract text patterns using regular expressions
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
              <Input
                id="targetField"
                value={config.targetField}
                onChange={(e) => handleConfigChange({ targetField: e.target.value })}
                placeholder="extracted_value"
                className="h-8 text-xs"
              />
            </div>
          </div>

          {/* Regex Pattern */}
          <div>
            <Label className="text-xs">Regular Expression Pattern</Label>
            <div className="space-y-2">
              <Input
                value={config.pattern}
                onChange={(e) => handleConfigChange({ pattern: e.target.value })}
                placeholder="Enter regex pattern..."
                className="font-mono text-xs"
              />
              {regexError && (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-xs">{regexError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Common Patterns */}
          <div>
            <Label className="text-xs flex items-center">
              <Lightbulb className="h-3 w-3 mr-1" />
              Common Patterns
            </Label>
            <div className="grid grid-cols-2 gap-1 mt-1">
              {commonPatterns.map(pattern => (
                <Button
                  key={pattern.name}
                  variant="outline"
                  size="sm"
                  className="h-6 text-xs justify-start"
                  onClick={() => handlePatternSelect(pattern.pattern)}
                >
                  <span className="truncate">{pattern.name}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Capture Group</Label>
                <Input
                  type="number"
                  min="0"
                  max="10"
                  value={config.groupIndex || ''}
                  onChange={(e) => handleConfigChange({ 
                    groupIndex: e.target.value ? parseInt(e.target.value) : undefined 
                  })}
                  placeholder="0 (full match)"
                  className="h-8 text-xs"
                />
                <p className="text-xs text-gray-500 mt-1">
                  0 = entire match, 1+ = specific group
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs">Global Search</Label>
                    <p className="text-xs text-gray-500">Find all matches</p>
                  </div>
                  <Switch
                    checked={config.global || false}
                    onCheckedChange={(checked) => handleConfigChange({ global: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs">Case Insensitive</Label>
                    <p className="text-xs text-gray-500">Ignore case differences</p>
                  </div>
                  <Switch
                    checked={config.caseInsensitive || false}
                    onCheckedChange={(checked) => handleConfigChange({ caseInsensitive: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs">Multiline</Label>
                    <p className="text-xs text-gray-500">^ and $ match line boundaries</p>
                  </div>
                  <Switch
                    checked={config.multiline || false}
                    onCheckedChange={(checked) => handleConfigChange({ multiline: checked })}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <TestTube className="h-4 w-4 mr-2" />
            Test Regular Expression
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs">Test Input Text</Label>
            <Textarea
              placeholder="Enter text to test the regex pattern against..."
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              className="h-24 text-xs"
            />
          </div>
          
          <Button 
            onClick={handleTest}
            disabled={isTesting || !testInput || !config.pattern}
            className="w-full h-8 text-xs"
          >
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                Testing...
              </>
            ) : (
              <>
                <Code className="h-3 w-3 mr-2" />
                Test Regex
              </>
            )}
          </Button>

          {testResults && (
            <div className="mt-3 p-3 border rounded bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium">Test Results</span>
                <Badge variant="outline" className="text-xs">
                  {testResults.totalMatches} match{testResults.totalMatches !== 1 ? 'es' : ''}
                </Badge>
              </div>
              
              {testResults.matches.length > 0 ? (
                <div className="space-y-2">
                  {testResults.matches.slice(0, 5).map((match: any, index: number) => (
                    <div key={index} className="p-2 border rounded text-xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">Match {index + 1}</span>
                        <Badge variant="secondary" className="text-xs">
                          Position: {match.index}
                        </Badge>
                      </div>
                      <div className="text-gray-700">{match.match}</div>
                      {match.groups.length > 0 && (
                        <div className="text-gray-600 text-xs mt-1">
                          Groups: {match.groups.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                  {testResults.matches.length > 5 && (
                    <div className="text-xs text-gray-500 text-center">
                      ... and {testResults.matches.length - 5} more matches
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-xs text-gray-500 py-4">
                  No matches found with current pattern
                </div>
              )}
              
              <div className="mt-2 pt-2 border-t border-gray-200">
                <div className="text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Pattern:</span>
                    <code className="font-mono">{config.pattern}</code>
                  </div>
                  <div className="flex justify-between">
                    <span>Flags:</span>
                    <span>
                      {Object.entries(testResults.flags)
                        .filter(([_, enabled]) => enabled)
                        .map(([flag]) => flag[0].toUpperCase())
                        .join('') || 'None'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <Info className="h-4 w-4 mr-2" />
            Regex Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs space-y-2">
            <div>
              <strong>Character Classes:</strong>
              <div className="font-mono text-xs mt-1 space-x-2">
                <code>.</code><span>any character</span>
                <code>\d</code><span>digit [0-9]</span>
                <code>\w</code><span>word [a-zA-Z0-9_]</span>
                <code>\s</code><span>whitespace</span>
              </div>
            </div>
            
            <div>
              <strong>Anchors:</strong>
              <div className="font-mono text-xs mt-1 space-x-2">
                <code>^</code><span>start of line</span>
                <code>$</code><span>end of line</span>
                <code>\b</code><span>word boundary</span>
              </div>
            </div>
            
            <div>
              <strong>Quantifiers:</strong>
              <div className="font-mono text-xs mt-1 space-x-2">
                <code>*</code><span>0 or more</span>
                <code>+</code><span>1 or more</span>
                <code>?</code><span>0 or 1</span>
                <code>{n}</code><span>exactly n</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
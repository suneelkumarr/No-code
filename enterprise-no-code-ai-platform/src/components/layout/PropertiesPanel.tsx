import React, { useState } from 'react';
import { 
  Settings, 
  Zap, 
  History, 
  Eye, 
  Code, 
  Palette, 
  Layout,
  Type,
  Mouse,
  Database,
  Brain,
  Info,
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  Copy,
  Trash2,
  Download,
  Upload,
  Link,
  Unlink,
  RotateCw,
  Move,
  Maximize,
  Minimize
} from 'lucide-react';
import { useBuilderState } from '../../stores/builderStore';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '../ui/accordion';

export function PropertiesPanel() {
  const {
    selectedComponent,
    updateComponent,
    canvasState,
    ai,
    requestSuggestion,
    isPropertiesPanelCollapsed,
  } = useBuilderState();

  const [activeTab, setActiveTab] = useState('properties');
  const [localProps, setLocalProps] = useState(selectedComponent?.props || {});

  // Update local props when selected component changes
  React.useEffect(() => {
    setLocalProps(selectedComponent?.props || {});
  }, [selectedComponent]);

  const handlePropChange = (key: string, value: any) => {
    if (!selectedComponent) return;
    
    setLocalProps(prev => ({ ...prev, [key]: value }));
    
    // Auto-save after debounce
    const timeoutId = setTimeout(() => {
      updateComponent(selectedComponent.id, {
        props: { ...selectedComponent.props, [key]: value }
      });
    }, 300);

    return () => clearTimeout(timeoutId);
  };

  const handleAIConfiguration = (provider: string, model: string) => {
    requestSuggestion(`Configure ${selectedComponent?.name} with ${provider} model: ${model}`);
  };

  const renderCommonProperties = () => (
    <Accordion type="multiple" defaultValue={["layout", "style", "content"]}>
      <AccordionItem value="layout">
        <AccordionTrigger className="text-sm font-medium">
          <div className="flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Layout & Position
          </div>
        </AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="width" className="text-xs">Width</Label>
              <Input
                id="width"
                type="number"
                value={selectedComponent?.width || 0}
                onChange={(e) => updateComponent(selectedComponent!.id, { width: parseInt(e.target.value) || 0 })}
                className="h-8"
              />
            </div>
            <div>
              <Label htmlFor="height" className="text-xs">Height</Label>
              <Input
                id="height"
                type="number"
                value={selectedComponent?.height || 0}
                onChange={(e) => updateComponent(selectedComponent!.id, { height: parseInt(e.target.value) || 0 })}
                className="h-8"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="x" className="text-xs">X Position</Label>
              <Input
                id="x"
                type="number"
                value={selectedComponent?.x || 0}
                onChange={(e) => updateComponent(selectedComponent!.id, { x: parseInt(e.target.value) || 0 })}
                className="h-8"
              />
            </div>
            <div>
              <Label htmlFor="y" className="text-xs">Y Position</Label>
              <Input
                id="y"
                type="number"
                value={selectedComponent?.y || 0}
                onChange={(e) => updateComponent(selectedComponent!.id, { y: parseInt(e.target.value) || 0 })}
                className="h-8"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs">Z-Index (Layer Order)</Label>
            <div className="flex items-center gap-2 mt-1">
              <Slider
                value={[selectedComponent?.zIndex || 1]}
                onValueChange={([value]) => updateComponent(selectedComponent!.id, { zIndex: value })}
                max={1000}
                min={1}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-text-secondary w-8">
                {selectedComponent?.zIndex || 1}
              </span>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="style">
        <AccordionTrigger className="text-sm font-medium">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Style & Appearance
          </div>
        </AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div>
            <Label htmlFor="backgroundColor" className="text-xs">Background Color</Label>
            <div className="flex items-center gap-2 mt-1">
              <Input
                id="backgroundColor"
                type="color"
                value={localProps.backgroundColor || '#FFFFFF'}
                onChange={(e) => handlePropChange('backgroundColor', e.target.value)}
                className="w-12 h-8 p-1"
              />
              <Input
                value={localProps.backgroundColor || '#FFFFFF'}
                onChange={(e) => handlePropChange('backgroundColor', e.target.value)}
                placeholder="#FFFFFF"
                className="flex-1 h-8"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="color" className="text-xs">Text Color</Label>
            <div className="flex items-center gap-2 mt-1">
              <Input
                id="color"
                type="color"
                value={localProps.color || '#171717'}
                onChange={(e) => handlePropChange('color', e.target.value)}
                className="w-12 h-8 p-1"
              />
              <Input
                value={localProps.color || '#171717'}
                onChange={(e) => handlePropChange('color', e.target.value)}
                placeholder="#171717"
                className="flex-1 h-8"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="borderRadius" className="text-xs">Border Radius</Label>
              <div className="flex items-center gap-2 mt-1">
                <Slider
                  value={[Number(localProps.borderRadius) || 0]}
                  onValueChange={([value]) => handlePropChange('borderRadius', value)}
                  max={32}
                  min={0}
                  step={1}
                  className="flex-1"
                />
                <span className="text-xs text-text-secondary w-8">
                  {localProps.borderRadius || 0}px
                </span>
              </div>
            </div>
            <div>
              <Label htmlFor="borderWidth" className="text-xs">Border Width</Label>
              <div className="flex items-center gap-2 mt-1">
                <Slider
                  value={[localProps.borderWidth || 1]}
                  onValueChange={([value]) => handlePropChange('borderWidth', value)}
                  max={8}
                  min={0}
                  step={1}
                  className="flex-1"
                />
                <span className="text-xs text-text-secondary w-8">
                  {localProps.borderWidth || 1}px
                </span>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="padding" className="text-xs">Padding</Label>
            <Input
              id="padding"
              value={localProps.padding || 16}
              onChange={(e) => handlePropChange('padding', parseInt(e.target.value) || 0)}
              type="number"
              placeholder="16"
              className="h-8"
            />
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="content">
        <AccordionTrigger className="text-sm font-medium">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4" />
            Content & Text
          </div>
        </AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div>
            <Label htmlFor="text" className="text-xs">Text Content</Label>
            <Textarea
              id="text"
              value={localProps.text || ''}
              onChange={(e) => handlePropChange('text', e.target.value)}
              placeholder="Enter text content..."
              className="mt-1 min-h-[80px] resize-none"
            />
          </div>

          <div>
            <Label htmlFor="placeholder" className="text-xs">Placeholder</Label>
            <Input
              id="placeholder"
              value={localProps.placeholder || ''}
              onChange={(e) => handlePropChange('placeholder', e.target.value)}
              placeholder="Placeholder text..."
              className="h-8"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fontSize" className="text-xs">Font Size</Label>
              <div className="flex items-center gap-2 mt-1">
                <Slider
                  value={[parseInt(String(localProps.fontSize) || '16')]}
                  onValueChange={([value]) => handlePropChange('fontSize', value)}
                  max={32}
                  min={8}
                  step={1}
                  className="flex-1"
                />
                <span className="text-xs text-text-secondary w-8">
                  {localProps.fontSize || 16}px
                </span>
              </div>
            </div>
            <div>
              <Label htmlFor="fontWeight" className="text-xs">Font Weight</Label>
              <Select
                value={localProps.fontWeight || 'normal'}
                onValueChange={(value) => handlePropChange('fontWeight', value)}
              >
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="semibold">Semibold</SelectItem>
                  <SelectItem value="bold">Bold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="behavior">
        <AccordionTrigger className="text-sm font-medium">
          <div className="flex items-center gap-2">
            <Mouse className="w-4 h-4" />
            Behavior & Interaction
          </div>
        </AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="disabled" className="text-xs">Disabled</Label>
            <Switch
              id="disabled"
              checked={localProps.disabled || false}
              onCheckedChange={(checked) => handlePropChange('disabled', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="required" className="text-xs">Required</Label>
            <Switch
              id="required"
              checked={localProps.required || false}
              onCheckedChange={(checked) => handlePropChange('required', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="readOnly" className="text-xs">Read Only</Label>
            <Switch
              id="readOnly"
              checked={localProps.readOnly || false}
              onCheckedChange={(checked) => handlePropChange('readOnly', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="interactive" className="text-xs">Interactive</Label>
            <Switch
              id="interactive"
              checked={localProps.interactive !== false}
              onCheckedChange={(checked) => handlePropChange('interactive', checked)}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );

  const renderAIProperties = () => (
    <div className="space-y-6">
      {!selectedComponent && (
        <div className="text-center py-8 text-text-secondary">
          <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Select a component to configure AI settings</p>
        </div>
      )}

      {selectedComponent && (
        <>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Brain className="w-4 h-4" />
                AI Model Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="aiProvider" className="text-xs">AI Provider</Label>
                <Select
                  value={localProps.aiProvider || 'openai'}
                  onValueChange={(value) => {
                    handlePropChange('aiProvider', value);
                    // Reset model when provider changes
                    handlePropChange('aiModel', '');
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="anthropic">Anthropic</SelectItem>
                    <SelectItem value="huggingface">Hugging Face</SelectItem>
                    <SelectItem value="google">Google AI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="aiModel" className="text-xs">Model</Label>
                <Select
                  value={localProps.aiModel || ''}
                  onValueChange={(value) => handlePropChange('aiModel', value)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select a model..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4">GPT-4</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="claude-3">Claude 3</SelectItem>
                    <SelectItem value="gemini-pro">Gemini Pro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="aiPrompt" className="text-xs">Custom Prompt</Label>
                <Textarea
                  id="aiPrompt"
                  value={localProps.aiPrompt || ''}
                  onChange={(e) => handlePropChange('aiPrompt', e.target.value)}
                  placeholder="Enter custom instructions for the AI..."
                  className="mt-1 min-h-[100px] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="temperature" className="text-xs">Temperature</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Slider
                      value={[localProps.aiTemperature || 0.7]}
                      onValueChange={([value]) => handlePropChange('aiTemperature', value)}
                      max={2}
                      min={0}
                      step={0.1}
                      className="flex-1"
                    />
                    <span className="text-xs text-text-secondary w-8">
                      {localProps.aiTemperature?.toFixed(1) || 0.7}
                    </span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="maxTokens" className="text-xs">Max Tokens</Label>
                  <Input
                    id="maxTokens"
                    type="number"
                    value={localProps.aiMaxTokens || 1000}
                    onChange={(e) => handlePropChange('aiMaxTokens', parseInt(e.target.value) || 1000)}
                    className="h-9"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4" />
                AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => handleAIConfiguration(localProps.aiProvider, localProps.aiModel)}
                className="w-full"
                disabled={ai.isProcessing}
              >
                {ai.isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Generate Suggestions
                  </>
                )}
              </Button>
              
              {ai.suggestions.length > 0 && (
                <div className="mt-4 space-y-2">
                  {ai.suggestions.slice(0, 3).map((suggestion) => (
                    <div
                      key={suggestion.id}
                      className="p-3 bg-neutral-50 rounded-lg border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium">{suggestion.title}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {Math.round(suggestion.confidence * 100)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-text-secondary mb-3">
                        {suggestion.description}
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          Apply
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs">
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Recent Changes</h3>
        <Button variant="outline" size="sm" className="h-7">
          <History className="w-3 h-3 mr-1" />
          Full History
        </Button>
      </div>

      <ScrollArea className="h-[300px]">
        <div className="space-y-2">
          {[
            { action: 'Component added', component: 'Button', time: '2 minutes ago', user: 'You' },
            { action: 'Property changed', component: 'Text Color', time: '5 minutes ago', user: 'You' },
            { action: 'AI configured', component: 'Text Generator', time: '10 minutes ago', user: 'You' },
            { action: 'Component duplicated', component: 'Card', time: '15 minutes ago', user: 'You' },
            { action: 'Layout adjusted', component: 'Container', time: '20 minutes ago', user: 'You' },
          ].map((entry, index) => (
            <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50">
              <div className="flex-1">
                <p className="text-sm font-medium">{entry.action}</p>
                <p className="text-xs text-text-secondary">{entry.component}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-text-secondary">{entry.time}</p>
                <p className="text-xs text-text-secondary">{entry.user}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );

  if (!selectedComponent) {
    return (
      <div className="h-full bg-bg-surface flex flex-col">
        <div className="p-4 border-b border-neutral-200">
          <h2 className="text-lg font-semibold text-text-primary">Properties</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <Settings className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
            <h3 className="text-lg font-medium mb-2 text-text-primary">No Component Selected</h3>
            <p className="text-text-secondary">
              Select a component on the canvas to view and edit its properties.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-bg-surface flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-text-primary">Properties</h2>
          <Badge variant="secondary" className="text-xs">
            {selectedComponent.type}
          </Badge>
        </div>
        <h3 className="text-sm font-medium text-text-primary">{selectedComponent.name}</h3>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-3 m-4 mb-0">
            <TabsTrigger value="properties" className="text-xs">
              <Settings className="w-3 h-3 mr-1" />
              Properties
            </TabsTrigger>
            <TabsTrigger value="ai" className="text-xs">
              <Brain className="w-3 h-3 mr-1" />
              AI
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs">
              <History className="w-3 h-3 mr-1" />
              History
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="properties" className="h-full m-0 p-4">
              <ScrollArea className="h-full">
                {renderCommonProperties()}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="ai" className="h-full m-0 p-4">
              <ScrollArea className="h-full">
                {renderAIProperties()}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="history" className="h-full m-0 p-4">
              {renderHistory()}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { 
  Search, 
  Heart, 
  Filter, 
  Star, 
  Grid, 
  List,
  ChevronDown,
  Sparkles,
  Database,
  Code,
  Zap,
  Layers,
  TrendingUp,
  BarChart3,
  MessageSquare,
  Bot,
  Image,
  Map,
  Calendar,
  Clock,
  Mail,
  Phone,
  CreditCard,
  Shield,
  Globe,
  Settings,
  Palette,
  Type,
  Mouse,
  Monitor,
  Smartphone,
  Tablet
} from 'lucide-react';
import { useBuilderState } from '../../stores/builderStore';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from '../ui/collapsible';
import { ScrollArea } from '../ui/scroll-area';

interface ComponentItem {
  id: string;
  type: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  tags: string[];
  usageCount: number;
  complexity: 'simple' | 'medium' | 'complex';
  aiEnabled?: boolean;
  dataEnabled?: boolean;
}

const componentData: ComponentItem[] = [
  // UI Components
  { id: 'button-1', type: 'button', name: 'Primary Button', description: 'Main call-to-action button', icon: <Mouse className="w-4 h-4" />, category: 'ui', tags: ['basic', 'action'], usageCount: 152, complexity: 'simple' },
  { id: 'input-1', type: 'input', name: 'Text Input', description: 'Standard text input field', icon: <Type className="w-4 h-4" />, category: 'ui', tags: ['form', 'basic'], usageCount: 89, complexity: 'simple' },
  { id: 'card-1', type: 'card', name: 'Content Card', description: 'Container for content sections', icon: <Layers className="w-4 h-4" />, category: 'ui', tags: ['container', 'layout'], usageCount: 234, complexity: 'simple' },
  { id: 'table-1', type: 'table', name: 'Data Table', description: 'Structured data display', icon: <BarChart3 className="w-4 h-4" />, category: 'ui', tags: ['data', 'complex'], usageCount: 67, complexity: 'medium' },
  { id: 'modal-1', type: 'modal', name: 'Modal Dialog', description: 'Overlay dialog box', icon: <Monitor className="w-4 h-4" />, category: 'ui', tags: ['overlay', 'interaction'], usageCount: 123, complexity: 'medium' },
  { id: 'chart-1', type: 'chart', name: 'Line Chart', description: 'Data visualization chart', icon: <TrendingUp className="w-4 h-4" />, category: 'ui', tags: ['chart', 'visualization'], usageCount: 45, complexity: 'medium' },
  { id: 'nav-1', type: 'navigation', name: 'Navigation Bar', description: 'Primary navigation component', icon: <Globe className="w-4 h-4" />, category: 'ui', tags: ['navigation', 'layout'], usageCount: 156, complexity: 'medium' },
  { id: 'form-1', type: 'form', name: 'Contact Form', description: 'Multi-field contact form', icon: <Mail className="w-4 h-4" />, category: 'ui', tags: ['form', 'contact'], usageCount: 78, complexity: 'medium' },
  { id: 'calendar-1', type: 'calendar', name: 'Event Calendar', description: 'Interactive calendar component', icon: <Calendar className="w-4 h-4" />, category: 'ui', tags: ['calendar', 'date'], usageCount: 34, complexity: 'complex' },
  { id: 'map-1', type: 'map', name: 'Interactive Map', description: 'Location-based map display', icon: <Map className="w-4 h-4" />, category: 'ui', tags: ['map', 'location'], usageCount: 23, complexity: 'complex' },
  
  // AI Components
  { id: 'ai-text-gen', type: 'text-generator', name: 'AI Text Generator', description: 'Generate text using AI models', icon: <Bot className="w-4 h-4" />, category: 'ai', tags: ['ai', 'text'], usageCount: 67, complexity: 'medium', aiEnabled: true },
  { id: 'ai-chatbot', type: 'chatbot', name: 'Smart Chatbot', description: 'AI-powered customer support', icon: <MessageSquare className="w-4 h-4" />, category: 'ai', tags: ['chat', 'ai'], usageCount: 45, complexity: 'complex', aiEnabled: true },
  { id: 'ai-sentiment', type: 'sentiment-analysis', name: 'Sentiment Analysis', description: 'Analyze text sentiment', icon: <Heart className="w-4 h-4" />, category: 'ai', tags: ['analysis', 'ai'], usageCount: 34, complexity: 'medium', aiEnabled: true },
  { id: 'ai-image-classifier', type: 'image-classifier', name: 'Image Classifier', description: 'Classify images using AI', icon: <Image className="w-4 h-4" />, category: 'ai', tags: ['image', 'ai'], usageCount: 28, complexity: 'complex', aiEnabled: true },
  { id: 'ai-ocr', type: 'ocr', name: 'OCR Text Extractor', description: 'Extract text from images', icon: <Type className="w-4 h-4" />, category: 'ai', tags: ['text', 'ai'], usageCount: 52, complexity: 'medium', aiEnabled: true },
  { id: 'ai-translator', type: 'translation', name: 'Language Translator', description: 'Translate text between languages', icon: <Globe className="w-4 h-4" />, category: 'ai', tags: ['translation', 'ai'], usageCount: 41, complexity: 'medium', aiEnabled: true },
  { id: 'ai-recommendation', type: 'recommendation-engine', name: 'Recommendation Engine', description: 'AI-powered product recommendations', icon: <Star className="w-4 h-4" />, category: 'ai', tags: ['recommendation', 'ai'], usageCount: 33, complexity: 'complex', aiEnabled: true },
  { id: 'ai-predictive', type: 'predictive-model', name: 'Predictive Analytics', description: 'Predict future trends', icon: <TrendingUp className="w-4 h-4" />, category: 'ai', tags: ['prediction', 'ai'], usageCount: 29, complexity: 'complex', aiEnabled: true },
  { id: 'ai-anomaly', type: 'anomaly-detection', name: 'Anomaly Detector', description: 'Detect unusual patterns', icon: <Shield className="w-4 h-4" />, category: 'ai', tags: ['security', 'ai'], usageCount: 22, complexity: 'complex', aiEnabled: true },
  { id: 'ai-content-moderator', type: 'content-moderator', name: 'Content Moderator', description: 'AI content safety check', icon: <Shield className="w-4 h-4" />, category: 'ai', tags: ['moderation', 'ai'], usageCount: 18, complexity: 'complex', aiEnabled: true },
  
  // Data Components
  { id: 'data-api', type: 'api-connector', name: 'REST API Connector', description: 'Connect to REST APIs', icon: <Database className="w-4 h-4" />, category: 'data', tags: ['api', 'connection'], usageCount: 145, complexity: 'medium', dataEnabled: true },
  { id: 'data-graphql', type: 'graphql', name: 'GraphQL Client', description: 'Query GraphQL endpoints', icon: <Database className="w-4 h-4" />, category: 'data', tags: ['graphql', 'api'], usageCount: 67, complexity: 'medium', dataEnabled: true },
  { id: 'data-database', type: 'database-connector', name: 'Database Connector', description: 'Connect to databases', icon: <Database className="w-4 h-4" />, category: 'data', tags: ['database', 'connection'], usageCount: 89, complexity: 'complex', dataEnabled: true },
  { id: 'data-webhook', type: 'webhook', name: 'Webhook Receiver', description: 'Handle incoming webhooks', icon: <Zap className="w-4 h-4" />, category: 'data', tags: ['webhook', 'realtime'], usageCount: 56, complexity: 'medium', dataEnabled: true },
  { id: 'data-transform', type: 'data-transform', name: 'Data Transformer', description: 'Transform and format data', icon: <Code className="w-4 h-4" />, category: 'data', tags: ['transform', 'data'], usageCount: 78, complexity: 'medium', dataEnabled: true },
  { id: 'data-filter', type: 'data-filter', name: 'Data Filter', description: 'Filter data based on criteria', icon: <Filter className="w-4 h-4" />, category: 'data', tags: ['filter', 'data'], usageCount: 92, complexity: 'simple', dataEnabled: true },
  { id: 'data-sort', type: 'data-sort', name: 'Data Sorter', description: 'Sort data by multiple fields', icon: <BarChart3 className="w-4 h-4" />, category: 'data', tags: ['sort', 'data'], usageCount: 73, complexity: 'simple', dataEnabled: true },
  { id: 'data-export', type: 'data-export', name: 'Data Export', description: 'Export data to files', icon: <Database className="w-4 h-4" />, category: 'data', tags: ['export', 'file'], usageCount: 45, complexity: 'simple', dataEnabled: true },
  { id: 'data-stream', type: 'data-stream', name: 'Data Stream', description: 'Real-time data streaming', icon: <Zap className="w-4 h-4" />, category: 'data', tags: ['stream', 'realtime'], usageCount: 38, complexity: 'complex', dataEnabled: true },
  { id: 'data-cache', type: 'data-cache', name: 'Data Cache', description: 'Cache frequently accessed data', icon: <Database className="w-4 h-4" />, category: 'data', tags: ['cache', 'performance'], usageCount: 61, complexity: 'medium', dataEnabled: true },
  
  // Logic Components
  { id: 'logic-if', type: 'if-condition', name: 'Conditional Logic', description: 'If-then-else logic flow', icon: <Code className="w-4 h-4" />, category: 'logic', tags: ['logic', 'conditional'], usageCount: 234, complexity: 'simple' },
  { id: 'logic-loop', type: 'loop', name: 'Loop Handler', description: 'Iterate over data arrays', icon: <Code className="w-4 h-4" />, category: 'logic', tags: ['loop', 'iteration'], usageCount: 123, complexity: 'medium' },
  { id: 'logic-switch', type: 'switch', name: 'Switch Statement', description: 'Multi-branch logic flow', icon: <Code className="w-4 h-4" />, category: 'logic', tags: ['switch', 'logic'], usageCount: 89, complexity: 'medium' },
  { id: 'logic-scheduler', type: 'scheduler', name: 'Task Scheduler', description: 'Schedule periodic tasks', icon: <Clock className="w-4 h-4" />, category: 'logic', tags: ['scheduler', 'automation'], usageCount: 67, complexity: 'medium' },
  { id: 'logic-validator', type: 'validator', name: 'Data Validator', description: 'Validate input data', icon: <Shield className="w-4 h-4" />, category: 'logic', tags: ['validation', 'data'], usageCount: 156, complexity: 'simple' },
  { id: 'logic-transformer', type: 'transform', name: 'Data Transformer', description: 'Transform data format', icon: <Code className="w-4 h-4" />, category: 'logic', tags: ['transform', 'data'], usageCount: 98, complexity: 'medium' },
  { id: 'logic-calculator', type: 'calculation', name: 'Calculator', description: 'Perform calculations', icon: <BarChart3 className="w-4 h-4" />, category: 'logic', tags: ['math', 'calculation'], usageCount: 78, complexity: 'simple' },
  { id: 'logic-state-manager', type: 'state-manager', name: 'State Manager', description: 'Manage application state', icon: <Settings className="w-4 h-4" />, category: 'logic', tags: ['state', 'management'], usageCount: 134, complexity: 'complex' },
  { id: 'logic-event-handler', type: 'event-listener', name: 'Event Handler', description: 'Handle custom events', icon: <Zap className="w-4 h-4" />, category: 'logic', tags: ['event', 'handler'], usageCount: 112, complexity: 'medium' },
  { id: 'logic-debouncer', type: 'debounce', name: 'Debouncer', description: 'Debounce rapid inputs', icon: <Zap className="w-4 h-4" />, category: 'logic', tags: ['performance', 'debounce'], usageCount: 56, complexity: 'medium' },
  
  // Integration Components
  { id: 'int-stripe', type: 'stripe-payment', name: 'Stripe Payment', description: 'Process payments with Stripe', icon: <CreditCard className="w-4 h-4" />, category: 'integration', tags: ['payment', 'stripe'], usageCount: 89, complexity: 'complex' },
  { id: 'int-slack', type: 'slack', name: 'Slack Integration', description: 'Send messages to Slack', icon: <MessageSquare className="w-4 h-4" />, category: 'integration', tags: ['slack', 'messaging'], usageCount: 67, complexity: 'medium' },
  { id: 'int-mailchimp', type: 'mailchimp', name: 'Mailchimp Email', description: 'Send emails via Mailchimp', icon: <Mail className="w-4 h-4" />, category: 'integration', tags: ['email', 'marketing'], usageCount: 45, complexity: 'medium' },
  { id: 'int-salesforce', type: 'salesforce-crm', name: 'Salesforce CRM', description: 'Sync with Salesforce', icon: <Database className="w-4 h-4" />, category: 'integration', tags: ['crm', 'salesforce'], usageCount: 38, complexity: 'complex' },
  { id: 'int-google-drive', type: 'google-drive', name: 'Google Drive', description: 'Access Google Drive files', icon: <Database className="w-4 h-4" />, category: 'integration', tags: ['storage', 'google'], usageCount: 52, complexity: 'medium' },
  { id: 'int-zapier', type: 'zapier', name: 'Zapier Connector', description: 'Connect to Zapier workflows', icon: <Zap className="w-4 h-4" />, category: 'integration', tags: ['automation', 'zapier'], usageCount: 41, complexity: 'medium' },
  { id: 'int-github', type: 'github', name: 'GitHub Integration', description: 'Access GitHub repositories', icon: <Code className="w-4 h-4" />, category: 'integration', tags: ['github', 'version-control'], usageCount: 33, complexity: 'medium' },
  { id: 'int-twilio', type: 'twilio-sms', name: 'Twilio SMS', description: 'Send SMS messages', icon: <Phone className="w-4 h-4" />, category: 'integration', tags: ['sms', 'communication'], usageCount: 29, complexity: 'medium' },
  { id: 'int-analytics', type: 'google-analytics', name: 'Google Analytics', description: 'Track website analytics', icon: <BarChart3 className="w-4 h-4" />, category: 'integration', tags: ['analytics', 'tracking'], usageCount: 61, complexity: 'medium' },
  { id: 'int-shopify', type: 'shopify', name: 'Shopify Store', description: 'Integrate Shopify store', icon: <CreditCard className="w-4 h-4" />, category: 'integration', tags: ['ecommerce', 'shopify'], usageCount: 26, complexity: 'complex' },
];

const categories = [
  { id: 'all', name: 'All Components', icon: <Grid className="w-4 h-4" />, count: componentData.length },
  { id: 'ui', name: 'UI Components', icon: <Palette className="w-4 h-4" />, count: componentData.filter(c => c.category === 'ui').length },
  { id: 'ai', name: 'AI Models', icon: <Sparkles className="w-4 h-4" />, count: componentData.filter(c => c.category === 'ai').length },
  { id: 'data', name: 'Data & APIs', icon: <Database className="w-4 h-4" />, count: componentData.filter(c => c.category === 'data').length },
  { id: 'logic', name: 'Logic Blocks', icon: <Code className="w-4 h-4" />, count: componentData.filter(c => c.category === 'logic').length },
  { id: 'integration', name: 'Integrations', icon: <Zap className="w-4 h-4" />, count: componentData.filter(c => c.category === 'integration').length },
];

export function ComponentLibrary() {
  const {
    componentLibrary,
    setComponentLibrary,
    setSearchQuery,
    setSelectedCategory,
    addToFavorites,
    removeFromFavorites,
  } = useBuilderState();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['all', 'ui', 'ai', 'data', 'logic', 'integration']));
  const [localSearchQuery, setLocalSearchQuery] = useState('');

  const filteredComponents = componentData.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
                         component.description.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
                         component.tags.some(tag => tag.toLowerCase().includes(localSearchQuery.toLowerCase()));
    
    const matchesCategory = componentLibrary.selectedCategory === 'all' || 
                           component.category === componentLibrary.selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleComponentDragStart = (e: React.DragEvent, component: ComponentItem) => {
    e.dataTransfer.setData('component', JSON.stringify(component));
  };

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const toggleFavorite = (componentId: string) => {
    if (componentLibrary.favorites.includes(componentId)) {
      removeFromFavorites(componentId);
    } else {
      addToFavorites(componentId);
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'complex': return 'bg-red-100 text-red-800';
      default: return 'bg-neutral-100 text-neutral-800';
    }
  };

  const ComponentCard = ({ component }: { component: ComponentItem }) => (
    <Card 
      className="cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-card-hover hover:transform hover:-translate-y-1 hover:scale-102 group"
      draggable
      onDragStart={(e) => handleComponentDragStart(e, component)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="p-2 bg-neutral-100 rounded-lg group-hover:bg-primary-100 transition-colors">
            {component.icon}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(component.id);
            }}
          >
            <Heart 
              className={`w-3 h-3 ${componentLibrary.favorites.includes(component.id) ? 'fill-red-500 text-red-500' : 'text-neutral-400'}`} 
            />
          </Button>
        </div>
        
        <h3 className="font-semibold text-sm mb-1 text-text-primary">{component.name}</h3>
        <p className="text-xs text-text-secondary mb-3 line-clamp-2">{component.description}</p>
        
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary" className={`text-xs ${getComplexityColor(component.complexity)}`}>
            {component.complexity}
          </Badge>
          {component.aiEnabled && (
            <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-800">
              AI
            </Badge>
          )}
          {component.dataEnabled && (
            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
              Data
            </Badge>
          )}
        </div>
        
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>Used {component.usageCount} times</span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3" />
            <span>4.{Math.floor(Math.random() * 9) + 1}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="h-full flex flex-col bg-bg-surface">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Component Library</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className={`p-1 ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`p-1 ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <Input
            placeholder="Search components..."
            value={localSearchQuery}
            onChange={(e) => setLocalSearchQuery(e.target.value)}
            className="pl-10 h-10"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-2">
            {categories.map((category) => (
              <Collapsible
                key={category.id}
                open={expandedCategories.has(category.id)}
                onOpenChange={() => toggleCategory(category.id)}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg hover:bg-neutral-100 transition-colors">
                  <div className="flex items-center gap-3">
                    {category.icon}
                    <span className="font-medium text-sm">{category.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {category.count}
                    </Badge>
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedCategories.has(category.id) ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                
                <CollapsibleContent className="mt-2">
                  {expandedCategories.has(category.id) && (
                    <div className={`grid gap-3 ${viewMode === 'grid' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {filteredComponents
                        .filter(component => category.id === 'all' || component.category === category.id)
                        .map((component) => (
                          <ComponentCard key={component.id} component={component} />
                        ))}
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

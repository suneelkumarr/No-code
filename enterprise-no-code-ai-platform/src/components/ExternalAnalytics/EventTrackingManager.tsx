import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  Copy,
  Code,
  Zap,
  Users,
  ShoppingCart,
  MousePointer,
  Eye,
  Settings,
  Save,
  TestTube,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface AnalyticsEvent {
  id?: number;
  platform_id: number;
  event_name: string;
  event_type: 'page_view' | 'user_action' | 'ecommerce' | 'conversion' | 'custom';
  event_schema: Record<string, any>;
  trigger_config: Record<string, any>;
  is_active: boolean;
  fire_frequency: 'always' | 'once_per_session' | 'once_per_user' | 'daily';
  platform_mapping: Record<string, any>;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

interface Platform {
  id: number;
  platform_name: string;
  display_name: string;
  is_enabled: boolean;
}

export function EventTrackingManager() {
  const [events, setEvents] = useState<AnalyticsEvent[]>([
    {
      id: 1,
      platform_id: 1,
      event_name: 'page_view',
      event_type: 'page_view',
      event_schema: {
        page_title: { type: 'string', required: true },
        page_url: { type: 'string', required: true },
        referrer: { type: 'string', required: false },
        user_agent: { type: 'string', required: false }
      },
      trigger_config: {
        trigger_on: 'page_load',
        conditions: []
      },
      is_active: true,
      fire_frequency: 'always',
      platform_mapping: {
        google_analytics: 'page_view',
        mixpanel: 'Page View',
        amplitude: 'Page View',
        segment: 'Page Viewed'
      }
    },
    {
      id: 2,
      platform_id: 1,
      event_name: 'purchase_completed',
      event_type: 'ecommerce',
      event_schema: {
        transaction_id: { type: 'string', required: true },
        value: { type: 'number', required: true },
        currency: { type: 'string', required: true },
        items: { type: 'array', required: true },
        payment_method: { type: 'string', required: false }
      },
      trigger_config: {
        trigger_on: 'purchase_success',
        conditions: [
          { field: 'payment_status', operator: 'equals', value: 'completed' }
        ]
      },
      is_active: true,
      fire_frequency: 'once_per_session',
      platform_mapping: {
        google_analytics: 'purchase',
        mixpanel: 'Purchase Completed',
        amplitude: 'Purchase',
        segment: 'Order Completed',
        facebook_pixel: 'Purchase'
      }
    },
    {
      id: 3,
      platform_id: 2,
      event_name: 'user_engagement',
      event_type: 'user_action',
      event_schema: {
        action_type: { type: 'string', required: true },
        element_id: { type: 'string', required: false },
        element_text: { type: 'string', required: false },
        duration: { type: 'number', required: false }
      },
      trigger_config: {
        trigger_on: 'user_interaction',
        conditions: [
          { field: 'action_type', operator: 'in', value: ['click', 'scroll', 'hover', 'form_submit'] }
        ]
      },
      is_active: true,
      fire_frequency: 'always',
      platform_mapping: {
        google_analytics: 'user_engagement',
        mixpanel: 'User Action',
        amplitude: 'User Interaction'
      }
    }
  ]);

  const [selectedEvent, setSelectedEvent] = useState<AnalyticsEvent | null>(null);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [newEvent, setNewEvent] = useState<Partial<AnalyticsEvent>>({
    event_name: '',
    event_type: 'custom',
    event_schema: {},
    trigger_config: {},
    is_active: true,
    fire_frequency: 'always',
    platform_mapping: {}
  });

  const eventTypeIcons = {
    page_view: Eye,
    user_action: MousePointer,
    ecommerce: ShoppingCart,
    conversion: Zap,
    custom: Settings
  };

  const eventTypeColors = {
    page_view: 'bg-blue-100 text-blue-800',
    user_action: 'bg-green-100 text-green-800',
    ecommerce: 'bg-purple-100 text-purple-800',
    conversion: 'bg-orange-100 text-orange-800',
    custom: 'bg-gray-100 text-gray-800'
  };

  const handleCreateEvent = () => {
    const event: AnalyticsEvent = {
      ...newEvent,
      id: Date.now(),
      platform_mapping: newEvent.platform_mapping || {},
      event_schema: newEvent.event_schema || {},
      trigger_config: newEvent.trigger_config || {}
    } as AnalyticsEvent;

    setEvents([...events, event]);
    setShowEventDialog(false);
    setNewEvent({
      event_name: '',
      event_type: 'custom',
      event_schema: {},
      trigger_config: {},
      is_active: true,
      fire_frequency: 'always',
      platform_mapping: {}
    });
  };

  const handleTestEvent = async (event: AnalyticsEvent) => {
    setTesting(true);
    setTestResults({ ...testResults, [event.id!]: { testing: true } });

    try {
      // Simulate test event sending
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock test results for different platforms
      const mockResults = {
        google_analytics: { success: true, message: 'Event tracked successfully', platform: 'GA4' },
        mixpanel: { success: true, message: 'Event recorded in Mixpanel', platform: 'Mixpanel' },
        amplitude: { success: false, message: 'Invalid event schema', platform: 'Amplitude' },
        segment: { success: true, message: 'Event forwarded to Segment', platform: 'Segment' }
      };

      setTestResults({
        ...testResults,
        [event.id!]: {
          testing: false,
          results: mockResults,
          totalSent: 3,
          totalFailed: 1
        }
      });
    } catch (error) {
      setTestResults({
        ...testResults,
        [event.id!]: {
          testing: false,
          success: false,
          message: 'Test failed',
          totalSent: 0,
          totalFailed: 1
        }
      });
    } finally {
      setTesting(false);
    }
  };

  const generateEventCode = (event: AnalyticsEvent) => {
    const schemaEntries = Object.entries(event.event_schema).map(([key, config]: [string, any]) => 
      `  ${key}: /* ${config.required ? 'required' : 'optional'} */ '${key}'`
    ).join(',\n  ');
    
    return `// Track ${event.event_name} event
window.analytics.track('${event.event_name}', {
  ${schemaEntries}
});`;
  };

  const renderEventCard = (event: AnalyticsEvent) => {
    const IconComponent = eventTypeIcons[event.event_type];
    
    return (
      <Card key={event.id}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${eventTypeColors[event.event_type]}`}>
                <IconComponent className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-lg">{event.event_name}</CardTitle>
                <CardDescription>
                  {event.event_type} • {event.fire_frequency} • {event.platform_mapping ? Object.keys(event.platform_mapping).length : 0} platforms
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={event.is_active ? "default" : "secondary"}>
                {event.is_active ? 'Active' : 'Inactive'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTestEvent(event)}
                disabled={testing || testResults[event.id!]?.testing}
              >
                {testResults[event.id!]?.testing ? (
                  'Testing...'
                ) : (
                  <TestTube className="h-4 w-4" />
                )}
                Test
              </Button>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Event Schema */}
          <div className="space-y-2 mb-4">
            <Label className="text-sm font-medium">Event Schema</Label>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(event.event_schema).map(([key, config]: [string, any]) => (
                <div key={key} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="font-mono">{key}</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {config.type}
                    </Badge>
                    {config.required && (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Mapping */}
          <div className="space-y-2 mb-4">
            <Label className="text-sm font-medium">Platform Mapping</Label>
            <div className="flex flex-wrap gap-2">
              {event.platform_mapping && Object.entries(event.platform_mapping).map(([platform, mappedName]) => (
                <Badge key={platform} variant="outline" className="text-xs">
                  {platform}: {mappedName}
                </Badge>
              ))}
            </div>
          </div>

          {/* Test Results */}
          {testResults[event.id!] && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {testResults[event.id!].testing ? (
                  'Testing event...'
                ) : (
                  <div className="space-y-1">
                    <div>Total platforms: {testResults[event.id!].totalSent + testResults[event.id!].totalFailed}</div>
                    <div>Successful: {testResults[event.id!].totalSent}, Failed: {testResults[event.id!].totalFailed}</div>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Generated Code */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-medium">Implementation Code</Label>
              <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(generateEventCode(event))}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
            <pre className="text-xs bg-gray-900 text-green-400 p-3 rounded overflow-x-auto">
              {generateEventCode(event)}
            </pre>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderEventForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="event_name">Event Name</Label>
          <Input
            id="event_name"
            value={newEvent.event_name || ''}
            onChange={(e) => setNewEvent({ ...newEvent, event_name: e.target.value })}
            placeholder="e.g., user_signup, purchase_completed"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="event_type">Event Type</Label>
          <Select 
            value={newEvent.event_type} 
            onValueChange={(value: any) => setNewEvent({ ...newEvent, event_type: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="page_view">Page View</SelectItem>
              <SelectItem value="user_action">User Action</SelectItem>
              <SelectItem value="ecommerce">E-commerce</SelectItem>
              <SelectItem value="conversion">Conversion</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fire_frequency">Fire Frequency</Label>
        <Select 
          value={newEvent.fire_frequency} 
          onValueChange={(value: any) => setNewEvent({ ...newEvent, fire_frequency: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="always">Always</SelectItem>
            <SelectItem value="once_per_session">Once per session</SelectItem>
            <SelectItem value="once_per_user">Once per user</SelectItem>
            <SelectItem value="daily">Once per day</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Event Schema Builder */}
      <div className="space-y-2">
        <Label>Event Schema</Label>
        <EventSchemaBuilder 
          schema={newEvent.event_schema || {}}
          onChange={(schema) => setNewEvent({ ...newEvent, event_schema: schema })}
        />
      </div>

      {/* Platform Mapping */}
      <div className="space-y-2">
        <Label>Platform Mapping</Label>
        <PlatformMappingBuilder 
          mapping={newEvent.platform_mapping || {}}
          onChange={(mapping) => setNewEvent({ ...newEvent, platform_mapping: mapping })}
        />
      </div>

      {/* Trigger Configuration */}
      <div className="space-y-2">
        <Label>Trigger Configuration</Label>
        <TriggerConfigBuilder 
          config={newEvent.trigger_config || {}}
          onChange={(config) => setNewEvent({ ...newEvent, trigger_config: config })}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => setShowEventDialog(false)}>
          Cancel
        </Button>
        <Button onClick={handleCreateEvent}>
          Create Event
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Event Tracking</CardTitle>
              <CardDescription>
                Create and manage custom events across all external analytics platforms
              </CardDescription>
            </div>
            <Dialog open={showEventDialog} onOpenChange={setShowEventDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Custom Event</DialogTitle>
                  <DialogDescription>
                    Configure a new event to track across all your connected platforms
                  </DialogDescription>
                </DialogHeader>
                {renderEventForm()}
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* Event Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Event Templates</CardTitle>
          <CardDescription>Quick-start templates for common events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                name: 'User Registration',
                type: 'conversion',
                description: 'Track when users sign up for your service',
                schema: { user_id: { type: 'string', required: true }, registration_method: { type: 'string', required: false } }
              },
              {
                name: 'Product View',
                type: 'ecommerce',
                description: 'Track product page views and engagement',
                schema: { product_id: { type: 'string', required: true }, product_name: { type: 'string', required: true }, category: { type: 'string', required: false } }
              },
              {
                name: 'Search Performed',
                type: 'user_action',
                description: 'Track search queries and results',
                schema: { search_query: { type: 'string', required: true }, result_count: { type: 'number', required: false }, filters_applied: { type: 'object', required: false } }
              }
            ].map((template, index) => (
              <Card key={index} className="cursor-pointer hover:bg-gray-50" onClick={() => {
                setNewEvent({
                  ...newEvent,
                  event_name: template.name.toLowerCase().replace(/\s+/g, '_'),
                  event_type: template.type as any,
                  event_schema: template.schema
                });
                setShowEventDialog(true);
              }}>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">{template.name}</h4>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {Object.keys(template.schema).map((key) => (
                        <Badge key={key} variant="outline" className="text-xs">
                          {key}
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

      {/* Events List */}
      <div className="space-y-4">
        {events.map(renderEventCard)}
      </div>

      {events.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="space-y-4">
              <Zap className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">No events configured</h3>
                <p className="text-muted-foreground">Create your first event to start tracking user behavior</p>
              </div>
              <Button onClick={() => setShowEventDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Event
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Event Schema Builder Component
interface EventSchemaBuilderProps {
  schema: Record<string, any>;
  onChange: (schema: Record<string, any>) => void;
}

function EventSchemaBuilder({ schema, onChange }: EventSchemaBuilderProps) {
  const [newField, setNewField] = useState({ name: '', type: 'string', required: false });

  const addField = () => {
    if (newField.name) {
      onChange({
        ...schema,
        [newField.name]: {
          type: newField.type,
          required: newField.required
        }
      });
      setNewField({ name: '', type: 'string', required: false });
    }
  };

  const removeField = (fieldName: string) => {
    const newSchema = { ...schema };
    delete newSchema[fieldName];
    onChange(newSchema);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        <Input
          placeholder="Field name"
          value={newField.name}
          onChange={(e) => setNewField({ ...newField, name: e.target.value })}
        />
        <Select 
          value={newField.type} 
          onValueChange={(value) => setNewField({ ...newField, type: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="string">String</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="boolean">Boolean</SelectItem>
            <SelectItem value="array">Array</SelectItem>
            <SelectItem value="object">Object</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center space-x-2">
          <Switch
            checked={newField.required}
            onCheckedChange={(checked) => setNewField({ ...newField, required: checked })}
          />
          <Label className="text-sm">Required</Label>
        </div>
        <Button onClick={addField} size="sm">
          Add Field
        </Button>
      </div>

      <div className="space-y-2">
        {Object.entries(schema).map(([fieldName, config]: [string, any]) => (
          <div key={fieldName} className="flex items-center justify-between p-2 border rounded">
            <div className="flex items-center space-x-3">
              <span className="font-mono">{fieldName}</span>
              <Badge variant="outline">{config.type}</Badge>
              {config.required && <Badge variant="destructive">Required</Badge>}
            </div>
            <Button variant="outline" size="sm" onClick={() => removeField(fieldName)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Platform Mapping Builder Component
interface PlatformMappingBuilderProps {
  mapping: Record<string, string>;
  onChange: (mapping: Record<string, string>) => void;
}

function PlatformMappingBuilder({ mapping, onChange }: PlatformMappingBuilderProps) {
  const [newMapping, setNewMapping] = useState({ platform: '', eventName: '' });

  const platforms = [
    { name: 'google_analytics', display: 'Google Analytics' },
    { name: 'mixpanel', display: 'Mixpanel' },
    { name: 'amplitude', display: 'Amplitude' },
    { name: 'segment', display: 'Segment' },
    { name: 'facebook_pixel', display: 'Facebook Pixel' }
  ];

  const addMapping = () => {
    if (newMapping.platform && newMapping.eventName) {
      onChange({
        ...mapping,
        [newMapping.platform]: newMapping.eventName
      });
      setNewMapping({ platform: '', eventName: '' });
    }
  };

  const removeMapping = (platform: string) => {
    const newMapping = { ...mapping };
    delete newMapping[platform];
    onChange(newMapping);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Select 
          value={newMapping.platform} 
          onValueChange={(value) => setNewMapping({ ...newMapping, platform: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select platform" />
          </SelectTrigger>
          <SelectContent>
            {platforms.map((platform) => (
              <SelectItem key={platform.name} value={platform.name}>
                {platform.display}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          placeholder="Event name for this platform"
          value={newMapping.eventName}
          onChange={(e) => setNewMapping({ ...newMapping, eventName: e.target.value })}
        />
        <Button onClick={addMapping} size="sm">
          Add Mapping
        </Button>
      </div>

      <div className="space-y-2">
        {Object.entries(mapping).map(([platform, eventName]) => (
          <div key={platform} className="flex items-center justify-between p-2 border rounded">
            <div className="flex items-center space-x-3">
              <span className="font-medium">{platform}</span>
              <span>→</span>
              <span className="font-mono">{eventName}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => removeMapping(platform)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Trigger Configuration Builder Component
interface TriggerConfigBuilderProps {
  config: Record<string, any>;
  onChange: (config: Record<string, any>) => void;
}

function TriggerConfigBuilder({ config, onChange }: TriggerConfigBuilderProps) {
  const [newCondition, setNewCondition] = useState({ field: '', operator: 'equals', value: '' });

  const addCondition = () => {
    if (newCondition.field && newCondition.value) {
      const conditions = config.conditions || [];
      onChange({
        ...config,
        conditions: [...conditions, newCondition]
      });
      setNewCondition({ field: '', operator: 'equals', value: '' });
    }
  };

  const removeCondition = (index: number) => {
    const conditions = [...(config.conditions || [])];
    conditions.splice(index, 1);
    onChange({
      ...config,
      conditions
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Trigger On</Label>
        <Select 
          value={config.trigger_on || 'manual'} 
          onValueChange={(value) => onChange({ ...config, trigger_on: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="manual">Manual</SelectItem>
            <SelectItem value="page_load">Page Load</SelectItem>
            <SelectItem value="user_interaction">User Interaction</SelectItem>
            <SelectItem value="purchase_success">Purchase Success</SelectItem>
            <SelectItem value="form_submit">Form Submit</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {config.trigger_on !== 'manual' && (
        <div className="space-y-2">
          <Label>Conditions</Label>
          <div className="grid grid-cols-4 gap-2">
            <Input
              placeholder="Field"
              value={newCondition.field}
              onChange={(e) => setNewCondition({ ...newCondition, field: e.target.value })}
            />
            <Select 
              value={newCondition.operator} 
              onValueChange={(value) => setNewCondition({ ...newCondition, operator: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="equals">Equals</SelectItem>
                <SelectItem value="not_equals">Not Equals</SelectItem>
                <SelectItem value="contains">Contains</SelectItem>
                <SelectItem value="greater_than">Greater Than</SelectItem>
                <SelectItem value="less_than">Less Than</SelectItem>
                <SelectItem value="in">In</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Value"
              value={newCondition.value}
              onChange={(e) => setNewCondition({ ...newCondition, value: e.target.value })}
            />
            <Button onClick={addCondition} size="sm">
              Add
            </Button>
          </div>

          <div className="space-y-2">
            {(config.conditions || []).map((condition: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-2 border rounded">
                <span className="font-mono text-sm">
                  {condition.field} {condition.operator} {condition.value}
                </span>
                <Button variant="outline" size="sm" onClick={() => removeCondition(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
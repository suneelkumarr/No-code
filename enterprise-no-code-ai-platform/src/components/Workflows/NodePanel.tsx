import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Play, 
  Globe, 
  Database, 
  Mail, 
  MessageCircle, 
  GitBranch, 
  Clock, 
  Bell, 
  FileText, 
  Zap,
  Brain,
  Image,
  Variable,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Workflow, WorkflowNode } from './WorkflowBuilder';

export interface NodePanelProps {
  workflow: Workflow;
  onAddNode: (nodeData: Partial<WorkflowNode>) => void;
  className?: string;
}

// Node type definitions
const NODE_TYPES = {
  triggers: [
    {
      id: 'webhook_trigger',
      name: 'Webhook Trigger',
      description: 'Start workflow when webhook is received',
      icon: Zap,
      color: 'bg-blue-500',
      category: 'trigger',
      node_type: 'webhook_trigger',
      config: {
        description: 'Receives HTTP requests to trigger workflow'
      }
    },
    {
      id: 'cron_trigger',
      name: 'Cron Trigger',
      description: 'Start workflow on schedule',
      icon: Clock,
      color: 'bg-blue-500',
      category: 'trigger',
      node_type: 'cron_trigger',
      config: {
        description: 'Schedules workflow execution'
      }
    },
    {
      id: 'manual_trigger',
      name: 'Manual Trigger',
      description: 'Start workflow manually',
      icon: Play,
      color: 'bg-blue-500',
      category: 'trigger',
      node_type: 'manual_trigger',
      config: {
        description: 'Manual workflow start'
      }
    }
  ],
  api: [
    {
      id: 'http_request',
      name: 'HTTP Request',
      description: 'Make HTTP requests to external APIs',
      icon: Globe,
      color: 'bg-green-500',
      category: 'api',
      node_type: 'http_request',
      config: {
        description: 'Call external APIs and services'
      }
    },
    {
      id: 'send_webhook',
      name: 'Send Webhook',
      description: 'Send webhook to external services',
      icon: RefreshCw,
      color: 'bg-green-500',
      category: 'api',
      node_type: 'send_webhook',
      config: {
        description: 'Send data via webhooks'
      }
    }
  ],
  database: [
    {
      id: 'database_query',
      name: 'Database Query',
      description: 'Execute database queries',
      icon: Database,
      color: 'bg-red-500',
      category: 'database',
      node_type: 'database_query',
      config: {
        description: 'Query and manipulate database data'
      }
    }
  ],
  communication: [
    {
      id: 'send_email',
      name: 'Send Email',
      description: 'Send email notifications',
      icon: Mail,
      color: 'bg-purple-500',
      category: 'communication',
      node_type: 'send_email',
      config: {
        description: 'Send email notifications'
      }
    },
    {
      id: 'send_slack',
      name: 'Send Slack Message',
      description: 'Send messages to Slack',
      icon: MessageCircle,
      color: 'bg-green-500',
      category: 'communication',
      node_type: 'send_slack',
      config: {
        description: 'Post messages to Slack channels'
      }
    },
    {
      id: 'notification',
      name: 'Notification',
      description: 'Send system notifications',
      icon: Bell,
      color: 'bg-yellow-500',
      category: 'communication',
      node_type: 'notification',
      config: {
        description: 'Send in-app notifications'
      }
    }
  ],
  logic: [
    {
      id: 'condition',
      name: 'Condition',
      description: 'Add conditional logic',
      icon: GitBranch,
      color: 'bg-yellow-500',
      category: 'logic',
      node_type: 'condition',
      config: {
        description: 'Create conditional branches'
      }
    },
    {
      id: 'switch',
      name: 'Switch',
      description: 'Multi-branch conditional logic',
      icon: GitBranch,
      color: 'bg-yellow-500',
      category: 'logic',
      node_type: 'switch',
      config: {
        description: 'Multiple conditional paths'
      }
    },
    {
      id: 'loop',
      name: 'Loop',
      description: 'Iterate over data sets',
      icon: RefreshCw,
      color: 'bg-purple-500',
      category: 'logic',
      node_type: 'loop',
      config: {
        description: 'Repeat actions for multiple items'
      }
    },
    {
      id: 'delay',
      name: 'Delay',
      description: 'Add delays between steps',
      icon: Clock,
      color: 'bg-yellow-500',
      category: 'logic',
      node_type: 'delay',
      config: {
        description: 'Pause workflow execution'
      }
    }
  ],
  utility: [
    {
      id: 'set_variable',
      name: 'Set Variable',
      description: 'Set workflow variables',
      icon: Variable,
      color: 'bg-gray-500',
      category: 'utility',
      node_type: 'set_variable',
      config: {
        description: 'Store values for later use'
      }
    },
    {
      id: 'get_variable',
      name: 'Get Variable',
      description: 'Get workflow variables',
      icon: Variable,
      color: 'bg-gray-500',
      category: 'utility',
      node_type: 'get_variable',
      config: {
        description: 'Retrieve stored values'
      }
    },
    {
      id: 'log_message',
      name: 'Log Message',
      description: 'Add logging to workflows',
      icon: FileText,
      color: 'bg-gray-500',
      category: 'utility',
      node_type: 'log_message',
      config: {
        description: 'Log data for debugging'
      }
    }
  ],
  ai: [
    {
      id: 'ai_completion',
      name: 'AI Completion',
      description: 'Generate text using AI models',
      icon: Brain,
      color: 'bg-purple-500',
      category: 'ai',
      node_type: 'ai_completion',
      config: {
        description: 'Generate text with AI'
      }
    },
    {
      id: 'image_processing',
      name: 'Image Processing',
      description: 'Process and analyze images',
      icon: Image,
      color: 'bg-red-500',
      category: 'ai',
      node_type: 'image_processing',
      config: {
        description: 'Analyze and process images'
      }
    }
  ]
};

const CATEGORIES = [
  { id: 'triggers', label: 'Triggers', icon: Play, description: 'Start workflows' },
  { id: 'api', label: 'API', icon: Globe, description: 'External integrations' },
  { id: 'database', label: 'Database', icon: Database, description: 'Data operations' },
  { id: 'communication', label: 'Communication', icon: MessageCircle, description: 'Send messages' },
  { id: 'logic', label: 'Logic', icon: GitBranch, description: 'Control flow' },
  { id: 'utility', label: 'Utility', icon: Variable, description: 'Helper functions' },
  { id: 'ai', label: 'AI', icon: Brain, description: 'AI operations' }
];

export const NodePanel: React.FC<NodePanelProps> = ({
  workflow,
  onAddNode,
  className
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('triggers');
  const [draggedNode, setDraggedNode] = useState<string | null>(null);

  const filterNodes = (nodes: any[]) => {
    if (!searchQuery) return nodes;
    
    return nodes.filter(node =>
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredNodes = filterNodes(NODE_TYPES[selectedCategory as keyof typeof NODE_TYPES] || []);

  const handleNodeDragStart = (nodeType: string) => {
    setDraggedNode(nodeType);
  };

  const handleNodeDragEnd = () => {
    setDraggedNode(null);
  };

  const handleAddNode = (nodeType: string) => {
    const nodeCategory = Object.keys(NODE_TYPES).find(category =>
      NODE_TYPES[category as keyof typeof NODE_TYPES].some(node => node.id === nodeType)
    );

    if (!nodeCategory) return;

    const nodeDefinition = NODE_TYPES[nodeCategory as keyof typeof NODE_TYPES]
      .find(node => node.id === nodeType);

    if (!nodeDefinition) return;

    // Add node to canvas at default position
    const defaultX = Math.random() * 400 + 100;
    const defaultY = Math.random() * 300 + 100;

    onAddNode({
      name: nodeDefinition.name,
      node_type: nodeType,
      category: nodeDefinition.category,
      position_x: defaultX,
      position_y: defaultY,
      config: nodeDefinition.config
    });
  };

  return (
    <div className={cn("h-full flex flex-col bg-white", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Node Library</CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>

      <div className="flex-1 overflow-hidden">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="h-full flex flex-col">
          {/* Category Tabs */}
          <TabsList className="grid w-full grid-cols-4 mx-4 mb-4">
            {CATEGORIES.slice(0, 4).map(category => {
              const IconComponent = category.icon;
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex flex-col items-center gap-1 py-2"
                >
                  <IconComponent className="h-4 w-4" />
                  <span className="text-xs">{category.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* More Categories */}
          <div className="flex flex-wrap gap-1 px-4 pb-4">
            {CATEGORIES.slice(4).map(category => {
              const IconComponent = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center gap-1"
                >
                  <IconComponent className="h-3 w-3" />
                  <span className="text-xs">{category.label}</span>
                </Button>
              );
            })}
          </div>

          {/* Node List */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <TabsContent value={selectedCategory} className="m-0">
              <div className="space-y-3">
                {filteredNodes.map(node => {
                  const IconComponent = node.icon;
                  
                  return (
                    <Card
                      key={node.id}
                      className={cn(
                        "cursor-pointer transition-all duration-200 hover:shadow-md",
                        draggedNode === node.id && "opacity-50"
                      )}
                      draggable
                      onDragStart={() => handleNodeDragStart(node.id)}
                      onDragEnd={handleNodeDragEnd}
                      onClick={() => handleAddNode(node.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start space-x-3">
                          <div className={cn("p-2 rounded-lg text-white", node.color)}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {node.name}
                            </h4>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {node.description}
                            </p>
                            <div className="flex items-center mt-2">
                              <Badge variant="secondary" className="text-xs">
                                {node.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {filteredNodes.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No nodes found</p>
                  <p className="text-xs">Try adjusting your search</p>
                </div>
              )}
            </TabsContent>
          </div>

          {/* Recent/Used Nodes */}
          <div className="border-t p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Recent</h4>
            <div className="flex flex-wrap gap-2">
              {/* Show recently used nodes */}
              {workflow.nodes.slice(-3).map(node => (
                <Button
                  key={node.id}
                  variant="outline"
                  size="sm"
                  onClick={() => onAddNode({
                    name: node.name,
                    node_type: node.node_type,
                    category: node.category,
                    config: node.config
                  })}
                  className="text-xs"
                >
                  {node.name}
                </Button>
              ))}
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  );
};
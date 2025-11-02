/**
 * Documentation Viewer Component
 * Interactive API documentation and examples
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  Book, 
  Code, 
  Copy, 
  ExternalLink,
  Play,
  CheckCircle,
  AlertTriangle,
  Info,
  Download,
  Star
} from 'lucide-react';

interface ApiEndpoint {
  id: string;
  name: string;
  method: string;
  path: string;
  description: string;
  category: string;
  parameters: ApiParameter[];
  requestBody?: ApiRequestBody;
  responses: ApiResponse[];
  examples: ApiExample[];
  rateLimit?: {
    requests: number;
    window: string;
  };
  deprecated?: boolean;
  deprecationMessage?: string;
}

interface ApiParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: string;
  example?: string;
}

interface ApiRequestBody {
  description: string;
  schema: any;
  required: boolean;
}

interface ApiResponse {
  statusCode: number;
  description: string;
  schema: any;
  example?: any;
}

interface ApiExample {
  title: string;
  description: string;
  language: string;
  code: string;
  curl?: string;
}

interface DocumentationViewerProps {
  selectedEndpoint?: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  {
    id: 'models-list',
    name: 'List Models',
    method: 'GET',
    path: '/api/v1/models',
    description: 'Retrieve a paginated list of available AI models',
    category: 'Models',
    parameters: [
      {
        name: 'limit',
        type: 'integer',
        required: false,
        description: 'Number of results to return (max 100)',
        defaultValue: '20',
        example: '20'
      },
      {
        name: 'offset',
        type: 'integer',
        required: false,
        description: 'Number of results to skip',
        defaultValue: '0',
        example: '0'
      },
      {
        name: 'category',
        type: 'string',
        required: false,
        description: 'Filter by model category',
        example: 'text-generation'
      },
      {
        name: 'sort',
        type: 'string',
        required: false,
        description: 'Sort results by field',
        defaultValue: 'created_at',
        example: 'name'
      }
    ],
    responses: [
      {
        statusCode: 200,
        description: 'Successfully retrieved models',
        schema: {
          type: 'object',
          properties: {
            models: {
              type: 'array',
              items: { $ref: '#/components/schemas/Model' }
            },
            pagination: {
              type: 'object',
              properties: {
                total: { type: 'integer' },
                limit: { type: 'integer' },
                offset: { type: 'integer' },
                hasMore: { type: 'boolean' }
              }
            }
          }
        },
        example: {
          models: [
            {
              id: 'claude-3-sonnet',
              name: 'Claude 3 Sonnet',
              description: 'Advanced language model for complex reasoning',
              category: 'text-generation',
              provider: 'Anthropic',
              created_at: '2025-01-15T10:00:00Z',
              version: '3.0'
            }
          ],
          pagination: {
            total: 150,
            limit: 20,
            offset: 0,
            hasMore: true
          }
        }
      },
      {
        statusCode: 400,
        description: 'Invalid request parameters',
        schema: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        }
      }
    ],
    examples: [
      {
        title: 'List All Models',
        description: 'Get a list of all available models',
        language: 'javascript',
        code: `import { MarketplaceSDK } from '@marketplace/sdk';

const sdk = new MarketplaceSDK({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.marketplace.com'
});

const response = await sdk.models.list({
  limit: 20,
  offset: 0,
  category: 'text-generation'
});

console.log(response.models);`,
        curl: `curl -X GET "https://api.marketplace.com/v1/models?limit=20&category=text-generation" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json"`
      }
    ],
    rateLimit: {
      requests: 1000,
      window: 'hour'
    }
  },
  {
    id: 'models-create',
    name: 'Create Model',
    method: 'POST',
    path: '/api/v1/models',
    description: 'Create a new AI model in the marketplace',
    category: 'Models',
    parameters: [],
    requestBody: {
      description: 'Model creation data',
      schema: {
        type: 'object',
        required: ['name', 'description', 'category'],
        properties: {
          name: { type: 'string', maxLength: 100 },
          description: { type: 'string', maxLength: 1000 },
          category: { type: 'string' },
          version: { type: 'string' },
          metadata: { type: 'object' }
        }
      },
      required: true
    },
    responses: [
      {
        statusCode: 201,
        description: 'Model created successfully',
        schema: { $ref: '#/components/schemas/Model' }
      },
      {
        statusCode: 400,
        description: 'Invalid model data',
        schema: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            fields: { type: 'array', items: { type: 'string' } }
          }
        }
      }
    ],
    examples: [
      {
        title: 'Create a New Model',
        description: 'Upload and register a new AI model',
        language: 'javascript',
        code: `import { MarketplaceSDK } from '@marketplace/sdk';

const sdk = new MarketplaceSDK({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.marketplace.com'
});

const model = await sdk.models.create({
  name: 'Custom BERT Model',
  description: 'Fine-tuned BERT for sentiment analysis',
  category: 'text-classification',
  version: '1.0.0',
  metadata: {
    architecture: 'bert-base-uncased',
    training_data: 'custom-sentiment-dataset'
  }
});

console.log('Model created:', model.id);`,
        curl: `curl -X POST "https://api.marketplace.com/v1/models" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Custom BERT Model",
    "description": "Fine-tuned BERT for sentiment analysis",
    "category": "text-classification",
    "version": "1.0.0"
  }'`
      }
    ],
    rateLimit: {
      requests: 100,
      window: 'hour'
    }
  },
  {
    id: 'inference-predict',
    name: 'Run Inference',
    method: 'POST',
    path: '/api/v1/models/{id}/predict',
    description: 'Run inference on a deployed model',
    category: 'Inference',
    parameters: [
      {
        name: 'id',
        type: 'string',
        required: true,
        description: 'Model ID',
        example: 'claude-3-sonnet'
      }
    ],
    requestBody: {
      description: 'Inference request data',
      schema: {
        type: 'object',
        required: ['input'],
        properties: {
          input: { type: 'any', description: 'Input data for the model' },
          parameters: { 
            type: 'object',
            description: 'Model-specific parameters',
            additionalProperties: true
          }
        }
      },
      required: true
    },
    responses: [
      {
        statusCode: 200,
        description: 'Inference completed successfully',
        schema: {
          type: 'object',
          properties: {
            output: { type: 'any' },
            confidence: { type: 'number' },
            processing_time: { type: 'number' }
          }
        }
      },
      {
        statusCode: 404,
        description: 'Model not found',
        schema: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    ],
    examples: [
      {
        title: 'Text Classification',
        description: 'Classify text using a sentiment analysis model',
        language: 'javascript',
        code: `import { MarketplaceSDK } from '@marketplace/sdk';

const sdk = new MarketplaceSDK({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.marketplace.com'
});

const result = await sdk.models.predict('sentiment-model-v1', {
  input: 'I love this product!',
  parameters: {
    confidence_threshold: 0.8
  }
});

console.log('Sentiment:', result.output); // "positive"
console.log('Confidence:', result.confidence); // 0.95`,
        curl: `curl -X POST "https://api.marketplace.com/v1/models/sentiment-model-v1/predict" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "input": "I love this product!",
    "parameters": {
      "confidence_threshold": 0.8
    }
  }'`
      }
    ],
    rateLimit: {
      requests: 5000,
      window: 'hour'
    }
  }
];

const CATEGORIES = [
  { id: 'all', name: 'All Endpoints', count: API_ENDPOINTS.length },
  { id: 'Models', name: 'Models', count: API_ENDPOINTS.filter(e => e.category === 'Models').length },
  { id: 'Inference', name: 'Inference', count: API_ENDPOINTS.filter(e => e.category === 'Inference').length },
  { id: 'Datasets', name: 'Datasets', count: 0 },
  { id: 'Analytics', name: 'Analytics', count: 0 }
];

export const DocumentationViewer: React.FC<DocumentationViewerProps> = ({ 
  selectedEndpoint 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEndpointData, setSelectedEndpointData] = useState<ApiEndpoint | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (selectedEndpoint) {
      const endpoint = API_ENDPOINTS.find(e => e.id === selectedEndpoint);
      if (endpoint) {
        setSelectedEndpointData(endpoint);
      }
    } else if (API_ENDPOINTS.length > 0) {
      setSelectedEndpointData(API_ENDPOINTS[0]);
    }
  }, [selectedEndpoint]);

  const filteredEndpoints = API_ENDPOINTS.filter(endpoint => {
    const matchesSearch = endpoint.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         endpoint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         endpoint.path.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || endpoint.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const getMethodColor = (method: string) => {
    const colors = {
      GET: 'bg-green-100 text-green-800',
      POST: 'bg-blue-100 text-blue-800',
      PUT: 'bg-orange-100 text-orange-800',
      DELETE: 'bg-red-100 text-red-800',
      PATCH: 'bg-purple-100 text-purple-800'
    };
    return colors[method as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (statusCode: number) => {
    if (statusCode >= 200 && statusCode < 300) return 'text-green-600';
    if (statusCode >= 400 && statusCode < 500) return 'text-orange-600';
    if (statusCode >= 500) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Documentation</h2>
          <p className="text-muted-foreground">
            Complete reference for the marketplace API
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download SDKs
          </Button>
          <Button variant="outline" size="sm">
            <ExternalLink className="w-4 h-4 mr-2" />
            OpenAPI Spec
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              {/* Search */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search endpoints..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>

                {/* Categories */}
                <div className="space-y-1">
                  {CATEGORIES.map((category) => (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.id ? 'default' : 'ghost'}
                      className="w-full justify-between"
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <span>{category.name}</span>
                      <Badge variant="secondary">{category.count}</Badge>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator className="my-4" />

              {/* Endpoints List */}
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {filteredEndpoints.map((endpoint) => (
                    <div
                      key={endpoint.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedEndpointData?.id === endpoint.id
                          ? 'bg-blue-50 border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedEndpointData(endpoint)}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge className={getMethodColor(endpoint.method)}>
                          {endpoint.method}
                        </Badge>
                        {endpoint.deprecated && (
                          <Badge variant="destructive">Deprecated</Badge>
                        )}
                      </div>
                      <h4 className="font-medium text-sm">{endpoint.name}</h4>
                      <code className="text-xs text-muted-foreground">{endpoint.path}</code>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {selectedEndpointData ? (
            <div className="space-y-6">
              {/* Endpoint Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <Badge className={getMethodColor(selectedEndpointData.method)}>
                          {selectedEndpointData.method}
                        </Badge>
                        <h1 className="text-2xl font-bold">{selectedEndpointData.name}</h1>
                        {selectedEndpointData.deprecated && (
                          <Badge variant="destructive">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Deprecated
                          </Badge>
                        )}
                      </div>
                      <code className="text-lg bg-gray-100 px-3 py-1 rounded">
                        {selectedEndpointData.path}
                      </code>
                      <CardDescription className="text-base">
                        {selectedEndpointData.description}
                      </CardDescription>
                    </div>
                    {selectedEndpointData.rateLimit && (
                      <div className="text-right">
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Info className="w-4 h-4" />
                          <span>Rate Limit</span>
                        </div>
                        <div className="font-medium">
                          {selectedEndpointData.rateLimit.requests} requests/{selectedEndpointData.rateLimit.window}
                        </div>
                      </div>
                    )}
                  </div>
                </CardHeader>
              </Card>

              {/* Deprecation Warning */}
              {selectedEndpointData.deprecated && (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-orange-800">Deprecated Endpoint</h4>
                        <p className="text-sm text-orange-700">
                          {selectedEndpointData.deprecationMessage || 'This endpoint is deprecated and will be removed in a future version.'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Documentation Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="parameters">Parameters</TabsTrigger>
                  <TabsTrigger value="examples">Examples</TabsTrigger>
                  <TabsTrigger value="responses">Responses</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Endpoint Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">HTTP Method</Label>
                          <Badge className={getMethodColor(selectedEndpointData.method)}>
                            {selectedEndpointData.method}
                          </Badge>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Category</Label>
                          <Badge variant="outline">{selectedEndpointData.category}</Badge>
                        </div>
                      </div>
                      
                      {selectedEndpointData.parameters.length > 0 && (
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">Path Parameters</Label>
                          <div className="mt-1 space-y-1">
                            {selectedEndpointData.parameters
                              .filter(p => selectedEndpointData.path.includes(`{${p.name}}`))
                              .map((param) => (
                                <div key={param.name} className="flex items-center space-x-2 text-sm">
                                  <code className="bg-gray-100 px-2 py-1 rounded">{param.name}</code>
                                  <Badge variant={param.required ? 'default' : 'secondary'}>
                                    {param.type}
                                  </Badge>
                                  {param.required && <span className="text-red-500">*</span>}
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Parameters Tab */}
                <TabsContent value="parameters" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Query Parameters</CardTitle>
                      <CardDescription>
                        Parameters to be sent in the URL query string
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedEndpointData.parameters.length === 0 ? (
                        <p className="text-muted-foreground">No parameters required for this endpoint.</p>
                      ) : (
                        <div className="space-y-4">
                          {selectedEndpointData.parameters.map((param) => (
                            <div key={param.name} className="p-4 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  <code className="font-mono">{param.name}</code>
                                  <Badge variant={param.required ? 'default' : 'secondary'}>
                                    {param.type}
                                  </Badge>
                                  {param.required && (
                                    <Badge variant="destructive">Required</Badge>
                                  )}
                                </div>
                                {param.example && (
                                  <Badge variant="outline">Example: {param.example}</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{param.description}</p>
                              {param.defaultValue && (
                                <p className="text-sm mt-1">
                                  <strong>Default:</strong> <code>{param.defaultValue}</code>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Request Body */}
                  {selectedEndpointData.requestBody && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Request Body</CardTitle>
                        <CardDescription>{selectedEndpointData.requestBody.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <pre className="text-xs overflow-auto">
                              {JSON.stringify(selectedEndpointData.requestBody.schema, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Examples Tab */}
                <TabsContent value="examples" className="space-y-6">
                  <div className="space-y-6">
                    {selectedEndpointData.examples.map((example, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle>{example.title}</CardTitle>
                              <CardDescription>{example.description}</CardDescription>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{example.language}</Badge>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(example.code, `example-${index}`)}
                              >
                                {copiedCode === `example-${index}` ? (
                                  <CheckCircle className="w-4 h-4" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="relative">
                              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-auto">
                                <code>{example.code}</code>
                              </pre>
                            </div>
                            {example.curl && (
                              <div>
                                <Label className="text-sm font-medium">cURL</Label>
                                <div className="relative mt-1">
                                  <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-auto">
                                    <code>{example.curl}</code>
                                  </pre>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="absolute top-2 right-2"
                                    onClick={() => copyToClipboard(example.curl!, `curl-${index}`)}
                                  >
                                    {copiedCode === `curl-${index}` ? (
                                      <CheckCircle className="w-4 h-4" />
                                    ) : (
                                      <Copy className="w-4 h-4" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                {/* Responses Tab */}
                <TabsContent value="responses" className="space-y-6">
                  <div className="space-y-4">
                    {selectedEndpointData.responses.map((response, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Badge className={getStatusColor(response.statusCode)}>
                                {response.statusCode}
                              </Badge>
                              <CardTitle className="text-base">{response.description}</CardTitle>
                            </div>
                            {response.example && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(
                                  JSON.stringify(response.example, null, 2),
                                  `response-${index}`
                                )}
                              >
                                {copiedCode === `response-${index}` ? (
                                  <CheckCircle className="w-4 h-4" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </Button>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <pre className="text-xs overflow-auto">
                                {JSON.stringify(response.schema, null, 2)}
                              </pre>
                            </div>
                            {response.example && (
                              <div>
                                <Label className="text-sm font-medium">Example Response</Label>
                                <div className="mt-1 p-4 bg-gray-900 text-gray-100 rounded-lg">
                                  <pre className="text-xs overflow-auto">
                                    {JSON.stringify(response.example, null, 2)}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Book className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Select an Endpoint</h3>
                <p className="text-muted-foreground text-center">
                  Choose an endpoint from the sidebar to view its documentation
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentationViewer;

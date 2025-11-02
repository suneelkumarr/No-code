/**
 * SDK Generator Component
 * Generate SDKs for popular programming languages
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Code, 
  Download, 
  ExternalLink,
  CheckCircle,
  Clock,
  AlertCircle,
  Copy,
  Play,
  Book,
  Github
} from 'lucide-react';

interface SdkLanguage {
  id: string;
  name: string;
  version: string;
  description: string;
  packageManager: string;
  installationCommand: string;
  exampleCode: string;
  icon: string;
  status: 'available' | 'generating' | 'ready' | 'failed';
  downloadUrl?: string;
  size?: string;
  generatedAt?: string;
}

interface SdkGenerationJob {
  id: string;
  language: string;
  version: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl?: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

interface SdkGeneratorProps {
  developerAccountId: string;
}

const AVAILABLE_SDKS: SdkLanguage[] = [
  {
    id: 'javascript',
    name: 'JavaScript',
    version: '1.0.0',
    description: 'Node.js and browser compatible SDK',
    packageManager: 'npm',
    installationCommand: 'npm install @marketplace/sdk',
    exampleCode: `import { MarketplaceSDK } from '@marketplace/sdk';

const sdk = new MarketplaceSDK({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.marketplace.com'
});

// List models
const models = await sdk.models.list();
console.log(models);`,
    icon: '🟨',
    status: 'ready',
    downloadUrl: 'https://api.marketplace.com/sdks/javascript_1.0.0.zip',
    size: '2.1 MB',
    generatedAt: '2025-01-20'
  },
  {
    id: 'python',
    name: 'Python',
    version: '1.0.0',
    description: 'Python SDK with async support',
    packageManager: 'pip',
    installationCommand: 'pip install marketplace-sdk',
    exampleCode: `from marketplace_sdk import MarketplaceSDK

sdk = MarketplaceSDK(
    api_key='your-api-key',
    base_url='https://api.marketplace.com'
)

# List models
models = sdk.models.list()
print(models)`,
    icon: '🐍',
    status: 'ready',
    downloadUrl: 'https://api.marketplace.com/sdks/python_1.0.0.zip',
    size: '1.8 MB',
    generatedAt: '2025-01-20'
  },
  {
    id: 'go',
    name: 'Go',
    version: '1.0.0',
    description: 'High-performance Go SDK',
    packageManager: 'go get',
    installationCommand: 'go get github.com/marketplace/sdk-go',
    exampleCode: `package main

import (
    "github.com/marketplace/sdk-go"
)

func main() {
    client := marketplace_sdk.NewClient("your-api-key")
    
    // List models
    models, err := client.Models.List()
    if err != nil {
        log.Fatal(err)
    }
    
    fmt.Println(models)
}`,
    icon: '🔷',
    status: 'ready',
    downloadUrl: 'https://api.marketplace.com/sdks/go_1.0.0.zip',
    size: '1.2 MB',
    generatedAt: '2025-01-20'
  },
  {
    id: 'java',
    name: 'Java',
    version: '1.0.0',
    description: 'Enterprise Java SDK',
    packageManager: 'maven',
    installationCommand: 'maven dependency:copy -Dartifact=com.marketplace:sdk:1.0.0:jar',
    exampleCode: `import com.marketplace.sdk.MarketplaceSDK;

public class Example {
    public static void main(String[] args) {
        MarketplaceSDK sdk = new MarketplaceSDK.Builder()
            .withApiKey("your-api-key")
            .withBaseUrl("https://api.marketplace.com")
            .build();
            
        // List models
        List<Model> models = sdk.models().list();
        System.out.println(models);
    }
}`,
    icon: '☕',
    status: 'generating'
  },
  {
    id: 'csharp',
    name: 'C#',
    version: '1.0.0',
    description: '.NET SDK for Windows and cross-platform',
    packageManager: 'nuget',
    installationCommand: 'dotnet add package Marketplace.SDK',
    exampleCode: `using MarketplaceSDK;

var client = new MarketplaceClient("your-api-key");

// List models
var models = await client.Models.ListAsync();
Console.WriteLine(models);`,
    icon: '🔷',
    status: 'generating'
  },
  {
    id: 'rust',
    name: 'Rust',
    version: '1.0.0',
    description: 'Memory-safe Rust SDK',
    packageManager: 'cargo',
    installationCommand: 'cargo add marketplace-sdk',
    exampleCode: `use marketplace_sdk::MarketplaceSDK;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let sdk = MarketplaceSDK::new("your-api-key");
    
    // List models
    let models = sdk.models().list().await?;
    println!("{:#?}", models);
    
    Ok(())
}`,
    icon: '🦀',
    status: 'generating'
  }
];

const QUICK_START_STEPS = [
  {
    title: 'Install the SDK',
    description: 'Use your preferred package manager to install the SDK',
    code: 'npm install @marketplace/sdk'
  },
  {
    title: 'Initialize the client',
    description: 'Create a client instance with your API key',
    code: 'const sdk = new MarketplaceSDK({ apiKey: "your-api-key" });'
  },
  {
    title: 'Make your first API call',
    description: 'Start by listing available models',
    code: 'const models = await sdk.models.list();'
  }
];

export const SdkGenerator: React.FC<SdkGeneratorProps> = ({ developerAccountId }) => {
  const [sdks, setSdks] = useState<SdkLanguage[]>(AVAILABLE_SDKS);
  const [generationJobs, setGenerationJobs] = useState<SdkGenerationJob[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSdk, setSelectedSdk] = useState<SdkLanguage | null>(null);
  const [activeTab, setActiveTab] = useState('available');

  const generateSdk = async (sdkId: string) => {
    const sdk = sdks.find(s => s.id === sdkId);
    if (!sdk) return;

    setIsGenerating(true);
    
    // Create generation job
    const job: SdkGenerationJob = {
      id: 'job-' + Date.now(),
      language: sdk.id,
      version: sdk.version,
      status: 'processing',
      createdAt: new Date().toISOString()
    };
    
    setGenerationJobs(prev => [job, ...prev]);

    // Update SDK status
    setSdks(prev => prev.map(s => 
      s.id === sdkId ? { ...s, status: 'generating' as const } : s
    ));

    // Simulate SDK generation (in real implementation, this would call the backend)
    setTimeout(() => {
      const downloadUrl = `https://api.marketplace.com/sdks/${sdkId}_${sdk.version}.zip`;
      const size = Math.floor(Math.random() * 3 + 1) + ' MB';
      
      setSdks(prev => prev.map(s => 
        s.id === sdkId ? { 
          ...s, 
          status: 'ready' as const, 
          downloadUrl,
          size,
          generatedAt: new Date().toISOString()
        } : s
      ));

      setGenerationJobs(prev => prev.map(j => 
        j.id === job.id ? { 
          ...j, 
          status: 'completed' as const,
          downloadUrl,
          completedAt: new Date().toISOString()
        } : j
      ));

      setIsGenerating(false);
    }, 5000);
  };

  const downloadSdk = (sdk: SdkLanguage) => {
    if (sdk.downloadUrl) {
      window.open(sdk.downloadUrl, '_blank');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      available: { variant: 'secondary' as const, icon: Download, color: 'text-gray-600' },
      generating: { variant: 'default' as const, icon: Clock, color: 'text-blue-600' },
      ready: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      failed: { variant: 'destructive' as const, icon: AlertCircle, color: 'text-red-600' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.available;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">SDK Generator</h2>
          <p className="text-muted-foreground">
            Generate and download SDKs for popular programming languages
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href="https://github.com/marketplace/sdk" target="_blank" rel="noopener noreferrer">
            <Github className="w-4 h-4 mr-2" />
            View on GitHub
          </a>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="available">Available SDKs</TabsTrigger>
          <TabsTrigger value="generation">Generation Jobs</TabsTrigger>
          <TabsTrigger value="docs">Documentation</TabsTrigger>
        </TabsList>

        {/* Available SDKs Tab */}
        <TabsContent value="available" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sdks.map((sdk) => (
              <Card key={sdk.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{sdk.icon}</span>
                      <div>
                        <CardTitle className="text-lg">{sdk.name}</CardTitle>
                        <CardDescription>{sdk.description}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(sdk.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">Installation</Label>
                    <div className="flex items-center space-x-2">
                      <code className="flex-1 text-xs p-2 bg-gray-50 rounded border">
                        {sdk.installationCommand}
                      </code>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(sdk.installationCommand)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  {sdk.status === 'generating' && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground">Generation Progress</Label>
                      <Progress value={65} className="h-2" />
                      <p className="text-xs text-muted-foreground">Generating SDK... 65%</p>
                    </div>
                  )}

                  {sdk.status === 'ready' && sdk.downloadUrl && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Generated {sdk.generatedAt && new Date(sdk.generatedAt).toLocaleDateString()}
                        </span>
                        {sdk.size && <span className="font-medium">{sdk.size}</span>}
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    {sdk.status === 'ready' && sdk.downloadUrl && (
                      <Button 
                        className="flex-1" 
                        onClick={() => downloadSdk(sdk)}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    )}
                    {sdk.status === 'available' && (
                      <Button 
                        className="flex-1" 
                        onClick={() => generateSdk(sdk.id)}
                        disabled={isGenerating}
                      >
                        <Code className="w-4 h-4 mr-2" />
                        Generate
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedSdk(sdk)}
                    >
                      <Book className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Generation Jobs Tab */}
        <TabsContent value="generation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Generation History</CardTitle>
              <CardDescription>
                Track the status of your SDK generation requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {generationJobs.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No generation jobs yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {generationJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">
                          {AVAILABLE_SDKS.find(s => s.id === job.language)?.icon}
                        </div>
                        <div>
                          <h4 className="font-medium">
                            {AVAILABLE_SDKS.find(s => s.id === job.language)?.name} SDK v{job.version}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            Created: {new Date(job.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {job.status === 'completed' && job.downloadUrl && (
                          <Button size="sm" onClick={() => window.open(job.downloadUrl, '_blank')}>
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        )}
                        {getStatusBadge(job.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documentation Tab */}
        <TabsContent value="docs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Start */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Start</CardTitle>
                <CardDescription>
                  Get started with the JavaScript SDK in 3 simple steps
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {QUICK_START_STEPS.map((step, index) => (
                    <div key={index} className="flex space-x-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1 space-y-2">
                        <h4 className="font-medium">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        <div className="flex items-center space-x-2">
                          <code className="flex-1 text-xs p-2 bg-gray-50 rounded border">
                            {step.code}
                          </code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(step.code)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* API Reference */}
            <Card>
              <CardHeader>
                <CardTitle>API Reference</CardTitle>
                <CardDescription>
                  Comprehensive API documentation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" asChild>
                      <a href="/docs/api/models" target="_blank">
                        <Book className="w-4 h-4 mr-2" />
                        Models API
                      </a>
                    </Button>
                    <Button variant="outline" asChild>
                      <a href="/docs/api/inference" target="_blank">
                        <Play className="w-4 h-4 mr-2" />
                        Inference API
                      </a>
                    </Button>
                    <Button variant="outline" asChild>
                      <a href="/docs/api/datasets" target="_blank">
                        <Code className="w-4 h-4 mr-2" />
                        Datasets API
                      </a>
                    </Button>
                    <Button variant="outline" asChild>
                      <a href="/docs/api/analytics" target="_blank">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Analytics API
                      </a>
                    </Button>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Code Examples</h4>
                    <div className="space-y-3">
                      {AVAILABLE_SDKS.filter(s => s.status === 'ready').slice(0, 2).map((sdk) => (
                        <div key={sdk.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{sdk.icon}</span>
                            <span className="text-sm font-medium">{sdk.name}</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedSdk(sdk)}
                          >
                            <Code className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* SDK Detail Dialog */}
      {selectedSdk && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{selectedSdk.icon}</span>
                  <div>
                    <CardTitle>{selectedSdk.name} SDK</CardTitle>
                    <CardDescription>
                      {selectedSdk.description} v{selectedSdk.version}
                    </CardDescription>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => setSelectedSdk(null)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="example" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="example">Code Example</TabsTrigger>
                  <TabsTrigger value="installation">Installation</TabsTrigger>
                  <TabsTrigger value="docs">Documentation</TabsTrigger>
                </TabsList>
                
                <TabsContent value="example" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Example Usage</Label>
                    <pre className="p-4 bg-gray-50 rounded-lg text-sm overflow-x-auto">
                      <code>{selectedSdk.exampleCode}</code>
                    </pre>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => copyToClipboard(selectedSdk.exampleCode)}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Code
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="installation" className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Installation Command</Label>
                      <div className="flex items-center space-x-2">
                        <code className="flex-1 p-2 bg-gray-50 rounded border text-sm">
                          {selectedSdk.installationCommand}
                        </code>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(selectedSdk.installationCommand)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {selectedSdk.status === 'ready' && selectedSdk.downloadUrl && (
                      <div className="pt-4">
                        <Button onClick={() => downloadSdk(selectedSdk)}>
                          <Download className="w-4 h-4 mr-2" />
                          Download SDK
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="docs" className="space-y-4">
                  <div className="text-center py-8">
                    <Book className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Complete documentation for {selectedSdk.name} SDK
                    </p>
                    <Button asChild>
                      <a href={`/docs/sdk/${selectedSdk.id}`} target="_blank">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Documentation
                      </a>
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SdkGenerator;

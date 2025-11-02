import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Settings, 
  Key, 
  Shield, 
  Apple, 
  PlayCircle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Download,
  Upload,
  Smartphone,
  Globe,
  Clock,
  Lock,
  Unlock,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';

interface StoreCredential {
  id: string;
  appId: string;
  appName: string;
  storeType: 'apple_app_store' | 'google_play_store';
  credentialType: 'api_key' | 'service_account' | 'certificates' | 'private_key';
  isActive: boolean;
  expiresAt?: string;
  lastUsedAt?: string;
  description: string;
  createdAt: string;
  status: 'active' | 'expired' | 'revoked' | 'pending';
}

interface StoreConfiguration {
  autoSubmission: boolean;
  autoApproval: boolean;
  complianceChecks: boolean;
  reviewNotifications: boolean;
  performanceAlerts: boolean;
  webhookUrl: string;
  retryAttempts: number;
  timeoutSeconds: number;
}

interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  category: 'privacy' | 'content' | 'technical' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  isEnabled: boolean;
  checkType: 'automatic' | 'manual' | 'api';
}

const StoreSettings: React.FC = () => {
  const [credentials, setCredentials] = useState<StoreCredential[]>([]);
  const [configurations, setConfigurations] = useState<Record<string, StoreConfiguration>>({});
  const [complianceRules, setComplianceRules] = useState<ComplianceRule[]>([]);
  const [showAddCredentialDialog, setShowAddCredentialDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [selectedStore, setSelectedStore] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const [newCredential, setNewCredential] = useState({
    storeType: '' as 'apple_app_store' | 'google_play_store',
    credentialType: '' as 'api_key' | 'service_account' | 'certificates' | 'private_key',
    appId: '',
    description: '',
    keyId: '',
    issuerId: '',
    privateKey: '',
    serviceAccountEmail: '',
    privateKeyContent: ''
  });

  const [storeConfig, setStoreConfig] = useState<StoreConfiguration>({
    autoSubmission: false,
    autoApproval: false,
    complianceChecks: true,
    reviewNotifications: true,
    performanceAlerts: false,
    webhookUrl: '',
    retryAttempts: 3,
    timeoutSeconds: 30
  });

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      // Simulate API call
      setTimeout(() => {
        setCredentials([
          {
            id: '1',
            appId: 'taskmaster-pro',
            appName: 'TaskMaster Pro',
            storeType: 'apple_app_store',
            credentialType: 'api_key',
            isActive: true,
            expiresAt: '2025-12-31',
            lastUsedAt: '2025-10-20',
            description: 'App Store Connect API Key for iOS submissions',
            createdAt: '2025-01-15',
            status: 'active'
          },
          {
            id: '2',
            appId: 'taskmaster-pro',
            appName: 'TaskMaster Pro',
            storeType: 'google_play_store',
            credentialType: 'service_account',
            isActive: true,
            lastUsedAt: '2025-10-19',
            description: 'Google Play Console Service Account',
            createdAt: '2025-01-20',
            status: 'active'
          },
          {
            id: '3',
            appId: 'budget-tracker',
            appName: 'BudgetTracker',
            storeType: 'apple_app_store',
            credentialType: 'certificates',
            isActive: false,
            expiresAt: '2025-08-15',
            lastUsedAt: '2025-08-10',
            description: 'iOS Distribution Certificate',
            createdAt: '2024-08-15',
            status: 'expired'
          }
        ]);

        setConfigurations({
          apple_app_store: {
            autoSubmission: false,
            autoApproval: false,
            complianceChecks: true,
            reviewNotifications: true,
            performanceAlerts: true,
            webhookUrl: 'https://api.taskmaster.com/webhooks/appstore',
            retryAttempts: 3,
            timeoutSeconds: 30
          },
          google_play_store: {
            autoSubmission: true,
            autoApproval: false,
            complianceChecks: true,
            reviewNotifications: true,
            performanceAlerts: false,
            webhookUrl: 'https://api.taskmaster.com/webhooks/playstore',
            retryAttempts: 5,
            timeoutSeconds: 45
          }
        });

        setComplianceRules([
          {
            id: '1',
            name: 'Privacy Policy Check',
            description: 'Verify privacy policy is present and compliant',
            category: 'privacy',
            severity: 'critical',
            isEnabled: true,
            checkType: 'automatic'
          },
          {
            id: '2',
            name: 'Content Rating Verification',
            description: 'Ensure appropriate content rating is assigned',
            category: 'content',
            severity: 'high',
            isEnabled: true,
            checkType: 'automatic'
          },
          {
            id: '3',
            name: 'Target API Level',
            description: 'App must target minimum required API level',
            category: 'technical',
            severity: 'high',
            isEnabled: true,
            checkType: 'automatic'
          },
          {
            id: '4',
            name: 'Security Vulnerability Scan',
            description: 'Scan for known security vulnerabilities',
            category: 'security',
            severity: 'critical',
            isEnabled: false,
            checkType: 'api'
          }
        ]);

        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to fetch store data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'revoked': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-5 h-5" />;
      case 'google_play_store': return <PlayCircle className="w-5 h-5" />;
      default: return <Smartphone className="w-5 h-5" />;
    }
  };

  const getCredentialIcon = (credentialType: string) => {
    switch (credentialType) {
      case 'api_key': return <Key className="w-4 h-4" />;
      case 'service_account': return <Shield className="w-4 h-4" />;
      case 'certificates': return <Lock className="w-4 h-4" />;
      case 'private_key': return <Key className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  const handleAddCredential = async () => {
    try {
      const credential: StoreCredential = {
        id: Date.now().toString(),
        appId: newCredential.appId,
        appName: 'TaskMaster Pro', // This would be fetched based on appId
        storeType: newCredential.storeType,
        credentialType: newCredential.credentialType,
        isActive: true,
        description: newCredential.description,
        createdAt: new Date().toISOString().split('T')[0],
        status: 'pending'
      };

      setCredentials(prev => [...prev, credential]);
      setShowAddCredentialDialog(false);
      setNewCredential({
        storeType: '' as any,
        credentialType: '' as any,
        appId: '',
        description: '',
        keyId: '',
        issuerId: '',
        privateKey: '',
        serviceAccountEmail: '',
        privateKeyContent: ''
      });
    } catch (error) {
      console.error('Failed to add credential:', error);
    }
  };

  const handleUpdateConfiguration = (storeType: string) => {
    setConfigurations(prev => ({
      ...prev,
      [storeType]: storeConfig
    }));
    setShowConfigDialog(false);
  };

  const handleToggleCredential = (credentialId: string) => {
    setCredentials(prev => prev.map(cred =>
      cred.id === credentialId 
        ? { ...cred, isActive: !cred.isActive }
        : cred
    ));
  };

  const handleDeleteCredential = (credentialId: string) => {
    setCredentials(prev => prev.filter(cred => cred.id !== credentialId));
  };

  const getComplianceSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Store Settings</h2>
          <p className="text-gray-600 mt-1">
            Configure app store integrations, credentials, and compliance rules
          </p>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="credentials" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="credentials">Credentials</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
        </TabsList>

        <TabsContent value="credentials" className="space-y-4">
          {/* Store Credentials */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Store Credentials</CardTitle>
                  <CardDescription>
                    Manage API keys and authentication for app store integrations
                  </CardDescription>
                </div>
                <Dialog open={showAddCredentialDialog} onOpenChange={setShowAddCredentialDialog}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Credential
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Add New Credential</DialogTitle>
                      <DialogDescription>
                        Add authentication credentials for app store integration
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="storeType" className="text-right">
                          Store
                        </Label>
                        <Select value={newCredential.storeType} onValueChange={(value: any) => 
                          setNewCredential(prev => ({ ...prev, storeType: value }))
                        }>
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select store" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="apple_app_store">Apple App Store</SelectItem>
                            <SelectItem value="google_play_store">Google Play Store</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="credentialType" className="text-right">
                          Type
                        </Label>
                        <Select value={newCredential.credentialType} onValueChange={(value: any) => 
                          setNewCredential(prev => ({ ...prev, credentialType: value }))
                        }>
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select credential type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="api_key">API Key</SelectItem>
                            <SelectItem value="service_account">Service Account</SelectItem>
                            <SelectItem value="certificates">Certificates</SelectItem>
                            <SelectItem value="private_key">Private Key</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="appId" className="text-right">
                          App ID
                        </Label>
                        <Input
                          id="appId"
                          value={newCredential.appId}
                          onChange={(e) => setNewCredential(prev => ({ ...prev, appId: e.target.value }))}
                          className="col-span-3"
                          placeholder="com.company.app"
                        />
                      </div>

                      <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="description" className="text-right pt-2">
                          Description
                        </Label>
                        <Textarea
                          id="description"
                          value={newCredential.description}
                          onChange={(e) => setNewCredential(prev => ({ ...prev, description: e.target.value }))}
                          className="col-span-3"
                          placeholder="Describe the purpose of this credential..."
                          rows={2}
                        />
                      </div>

                      {newCredential.credentialType === 'api_key' && newCredential.storeType === 'apple_app_store' && (
                        <>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="keyId" className="text-right">
                              Key ID
                            </Label>
                            <Input
                              id="keyId"
                              value={newCredential.keyId}
                              onChange={(e) => setNewCredential(prev => ({ ...prev, keyId: e.target.value }))}
                              className="col-span-3"
                              placeholder="Your App Store Connect Key ID"
                            />
                          </div>

                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="issuerId" className="text-right">
                              Issuer ID
                            </Label>
                            <Input
                              id="issuerId"
                              value={newCredential.issuerId}
                              onChange={(e) => setNewCredential(prev => ({ ...prev, issuerId: e.target.value }))}
                              className="col-span-3"
                              placeholder="Your App Store Connect Issuer ID"
                            />
                          </div>
                        </>
                      )}

                      {newCredential.credentialType === 'service_account' && newCredential.storeType === 'google_play_store' && (
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="serviceAccountEmail" className="text-right">
                            Service Account Email
                          </Label>
                          <Input
                            id="serviceAccountEmail"
                            value={newCredential.serviceAccountEmail}
                            onChange={(e) => setNewCredential(prev => ({ ...prev, serviceAccountEmail: e.target.value }))}
                            className="col-span-3"
                            placeholder="service-account@project.iam.gserviceaccount.com"
                          />
                        </div>
                      )}
                    </div>

                    <DialogFooter>
                      <Button type="submit" onClick={handleAddCredential}>
                        Add Credential
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {credentials.map((credential) => (
                  <div key={credential.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {getStoreIcon(credential.storeType)}
                          {getCredentialIcon(credential.credentialType)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium">{credential.appName}</h3>
                            <Badge className={getStatusColor(credential.status)}>
                              {credential.status}
                            </Badge>
                            {!credential.isActive && (
                              <Badge variant="outline">Inactive</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{credential.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                            <span>Type: {credential.credentialType}</span>
                            <span>Created: {credential.createdAt}</span>
                            {credential.expiresAt && (
                              <span>Expires: {credential.expiresAt}</span>
                            )}
                            {credential.lastUsedAt && (
                              <span>Last used: {credential.lastUsedAt}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleCredential(credential.id)}
                        >
                          {credential.isActive ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        </Button>
                        
                        <Button variant="outline" size="sm">
                          <Edit className="w-3 h-3" />
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteCredential(credential.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="configuration" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(configurations).map(([storeType, config]) => (
              <Card key={storeType}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getStoreIcon(storeType)}
                      <CardTitle>
                        {storeType === 'apple_app_store' ? 'Apple App Store' : 'Google Play Store'}
                      </CardTitle>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedStore(storeType);
                        setStoreConfig(config);
                        setShowConfigDialog(true);
                      }}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Configure
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Auto Submission</span>
                      {config.autoSubmission ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>Compliance Checks</span>
                      {config.complianceChecks ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>Review Notifications</span>
                      {config.reviewNotifications ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>Performance Alerts</span>
                      {config.performanceAlerts ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-sm text-gray-600 mb-2">Webhook URL</p>
                    <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                      {config.webhookUrl || 'Not configured'}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Retry Attempts</span>
                      <p className="font-medium">{config.retryAttempts}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Timeout</span>
                      <p className="font-medium">{config.timeoutSeconds}s</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Rules</CardTitle>
              <CardDescription>
                Configure automated compliance checks for app store submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceRules.map((rule) => (
                  <div key={rule.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-5 h-5 text-blue-600" />
                          <div>
                            <h3 className="font-medium">{rule.name}</h3>
                            <p className="text-sm text-gray-600">{rule.description}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <Badge className={getComplianceSeverityColor(rule.severity)}>
                          {rule.severity}
                        </Badge>
                        <Badge variant="outline">
                          {rule.category}
                        </Badge>
                        <Badge variant="outline">
                          {rule.checkType}
                        </Badge>
                        
                        <Button
                          variant={rule.isEnabled ? "default" : "outline"}
                          size="sm"
                          onClick={() => setComplianceRules(prev => 
                            prev.map(r => r.id === rule.id ? { ...r, isEnabled: !r.isEnabled } : r)
                          )}
                        >
                          {rule.isEnabled ? 'Enabled' : 'Disabled'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>
                Configure webhooks to receive real-time notifications from app stores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2">Available Webhook Events</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span>App Review Status Changed</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span>New App Review Posted</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span>App Approved/Rejected</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span>App Update Available</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Webhook Security</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">HMAC Signature Verification</p>
                        <p className="text-sm text-gray-600">Verify webhook authenticity using shared secrets</p>
                      </div>
                      <Badge variant="outline">Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">IP Whitelisting</p>
                        <p className="text-sm text-gray-600">Restrict webhook delivery to trusted IP addresses</p>
                      </div>
                      <Badge variant="outline">Disabled</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Download className="w-4 h-4 mr-2" />
                    Download Webhook Examples
                  </Button>
                  <Button variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Test Webhooks
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Configuration Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              Configure {selectedStore === 'apple_app_store' ? 'Apple App Store' : 'Google Play Store'}
            </DialogTitle>
            <DialogDescription>
              Configure integration settings for this app store
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="autoSubmission">Auto Submission</Label>
                <input
                  id="autoSubmission"
                  type="checkbox"
                  checked={storeConfig.autoSubmission}
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, autoSubmission: e.target.checked }))}
                  className="rounded"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="complianceChecks">Compliance Checks</Label>
                <input
                  id="complianceChecks"
                  type="checkbox"
                  checked={storeConfig.complianceChecks}
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, complianceChecks: e.target.checked }))}
                  className="rounded"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="reviewNotifications">Review Notifications</Label>
                <input
                  id="reviewNotifications"
                  type="checkbox"
                  checked={storeConfig.reviewNotifications}
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, reviewNotifications: e.target.checked }))}
                  className="rounded"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="performanceAlerts">Performance Alerts</Label>
                <input
                  id="performanceAlerts"
                  type="checkbox"
                  checked={storeConfig.performanceAlerts}
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, performanceAlerts: e.target.checked }))}
                  className="rounded"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="webhookUrl">Webhook URL</Label>
                <Input
                  id="webhookUrl"
                  value={storeConfig.webhookUrl}
                  onChange={(e) => setStoreConfig(prev => ({ ...prev, webhookUrl: e.target.value }))}
                  placeholder="https://your-domain.com/webhooks/appstore"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="retryAttempts">Retry Attempts</Label>
                  <Input
                    id="retryAttempts"
                    type="number"
                    value={storeConfig.retryAttempts}
                    onChange={(e) => setStoreConfig(prev => ({ ...prev, retryAttempts: parseInt(e.target.value) || 3 }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="timeoutSeconds">Timeout (seconds)</Label>
                  <Input
                    id="timeoutSeconds"
                    type="number"
                    value={storeConfig.timeoutSeconds}
                    onChange={(e) => setStoreConfig(prev => ({ ...prev, timeoutSeconds: parseInt(e.target.value) || 30 }))}
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => selectedStore && handleUpdateConfiguration(selectedStore)}>
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StoreSettings;
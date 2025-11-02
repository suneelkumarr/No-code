import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Shield,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Globe,
  Settings,
  Eye,
  Download,
  Filter,
  Search,
  MoreVertical,
  UserCheck,
  UserX,
  AlertTriangle
} from 'lucide-react';

interface ConsentRecord {
  id?: number;
  user_id: number;
  user_email?: string;
  platform_id: number;
  platform_name: string;
  consent_type: 'tracking' | 'analytics' | 'marketing' | 'personalization';
  consent_given: boolean;
  consent_scope: Record<string, any>;
  consent_timestamp: string;
  consent_source: string;
  is_active: boolean;
  expires_at?: string;
}

interface ConsentStats {
  total_users: number;
  consenting_users: number;
  declining_users: number;
  pending_users: number;
  platform_breakdown: Array<{
    platform_name: string;
    consenting: number;
    declining: number;
  }>;
  consent_type_breakdown: Array<{
    consent_type: string;
    consenting: number;
    declining: number;
  }>;
}

export function ConsentManagement() {
  const [consents, setConsents] = useState<ConsentRecord[]>([
    {
      id: 1,
      user_id: 101,
      user_email: 'user1@example.com',
      platform_id: 1,
      platform_name: 'Google Analytics',
      consent_type: 'analytics',
      consent_given: true,
      consent_scope: { data_types: ['page_views', 'user_behavior'], anonymized: true },
      consent_timestamp: '2025-11-01T10:00:00Z',
      consent_source: 'banner',
      is_active: true,
      expires_at: '2026-11-01T10:00:00Z'
    },
    {
      id: 2,
      user_id: 102,
      user_email: 'user2@example.com',
      platform_id: 2,
      platform_name: 'Mixpanel',
      consent_type: 'tracking',
      consent_given: false,
      consent_scope: {},
      consent_timestamp: '2025-11-01T10:30:00Z',
      consent_source: 'manual',
      is_active: true
    },
    {
      id: 3,
      user_id: 103,
      user_email: 'user3@example.com',
      platform_id: 3,
      platform_name: 'Amplitude',
      consent_type: 'marketing',
      consent_given: true,
      consent_scope: { email_campaigns: true, push_notifications: false },
      consent_timestamp: '2025-11-01T11:00:00Z',
      consent_source: 'form',
      is_active: true
    }
  ]);

  const [stats] = useState<ConsentStats>({
    total_users: 1250,
    consenting_users: 890,
    declining_users: 180,
    pending_users: 180,
    platform_breakdown: [
      { platform_name: 'Google Analytics', consenting: 850, declining: 150 },
      { platform_name: 'Mixpanel', consenting: 720, declining: 200 },
      { platform_name: 'Amplitude', consenting: 680, declining: 180 }
    ],
    consent_type_breakdown: [
      { consent_type: 'analytics', consenting: 820, declining: 150 },
      { consent_type: 'tracking', consenting: 750, declining: 200 },
      { consent_type: 'marketing', consenting: 620, declining: 280 },
      { consent_type: 'personalization', consenting: 580, declining: 320 }
    ]
  });

  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConsents = consents.filter(consent => {
    if (filterPlatform !== 'all' && consent.platform_name !== filterPlatform) return false;
    if (filterType !== 'all' && consent.consent_type !== filterType) return false;
    if (filterStatus !== 'all') {
      if (filterStatus === 'given' && !consent.consent_given) return false;
      if (filterStatus === 'declined' && consent.consent_given) return false;
      if (filterStatus === 'expired' && (!consent.expires_at || new Date(consent.expires_at) > new Date())) return false;
    }
    if (searchTerm && !consent.user_email?.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleExportConsents = () => {
    const csvContent = [
      ['User Email', 'Platform', 'Consent Type', 'Status', 'Granted At', 'Expires At'],
      ...filteredConsents.map(consent => [
        consent.user_email || 'N/A',
        consent.platform_name,
        consent.consent_type,
        consent.consent_given ? 'Given' : 'Declined',
        consent.consent_timestamp,
        consent.expires_at || 'Never'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `consent-records-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const renderConsentBanner = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="h-5 w-5" />
          <span>Privacy Consent Banner</span>
        </CardTitle>
        <CardDescription>
          Configure and customize the consent banner for your website
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Banner Title</Label>
            <Input defaultValue="Your Privacy Choices" />
          </div>
          <div className="space-y-2">
            <Label>Banner Message</Label>
            <Input defaultValue="We use cookies and similar technologies to enhance your experience." />
          </div>
        </div>
        
        <div className="space-y-4">
          <Label>Consent Options</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>Analytics Tracking</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>Marketing Communications</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>Personalization</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <Label>Third-party Integrations</Label>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline">Preview Banner</Button>
          <Button>Update Banner</Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderConsentStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total_users.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Across all platforms</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Consenting Users</CardTitle>
          <UserCheck className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.consenting_users.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {Math.round((stats.consenting_users / stats.total_users) * 100)}% acceptance rate
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Declining Users</CardTitle>
          <UserX className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{stats.declining_users.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {Math.round((stats.declining_users / stats.total_users) * 100)}% declined
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Users</CardTitle>
          <Clock className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{stats.pending_users.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {Math.round((stats.pending_users / stats.total_users) * 100)}% haven't decided
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const renderConsentTable = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Consent Records</CardTitle>
            <CardDescription>Manage user consent across all platforms</CardDescription>
          </div>
          <Button onClick={handleExportConsents} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
          
          <Select value={filterPlatform} onValueChange={setFilterPlatform}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="Google Analytics">Google Analytics</SelectItem>
              <SelectItem value="Mixpanel">Mixpanel</SelectItem>
              <SelectItem value="Amplitude">Amplitude</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="analytics">Analytics</SelectItem>
              <SelectItem value="tracking">Tracking</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="personalization">Personalization</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="given">Given</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Consent Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Granted</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredConsents.map((consent) => (
              <TableRow key={consent.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{consent.user_email}</div>
                    <div className="text-sm text-muted-foreground">ID: {consent.user_id}</div>
                  </div>
                </TableCell>
                <TableCell>{consent.platform_name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{consent.consent_type}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {consent.consent_given ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <Badge variant={consent.consent_given ? "default" : "destructive"}>
                      {consent.consent_given ? 'Given' : 'Declined'}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  {new Date(consent.consent_timestamp).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {consent.expires_at ? (
                    new Date(consent.expires_at) < new Date() ? (
                      <Badge variant="destructive">Expired</Badge>
                    ) : (
                      new Date(consent.expires_at).toLocaleDateString()
                    )
                  ) : (
                    <Badge variant="outline">Never</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{consent.consent_source}</Badge>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {filteredConsents.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No consent records found
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderPrivacyControls = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Privacy Settings</span>
        </CardTitle>
        <CardDescription>
          Configure data retention, anonymization, and compliance settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Data Retention */}
        <div className="space-y-2">
          <Label>Data Retention Period</Label>
          <Select defaultValue="365">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="180">6 months</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
              <SelectItem value="730">2 years</SelectItem>
              <SelectItem value="forever">Forever</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Anonymization */}
        <div className="space-y-4">
          <Label>Data Anonymization</Label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">IP Address Anonymization</span>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">User ID Pseudonymization</span>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Location Data Truncation</span>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Consent Expiration */}
        <div className="space-y-2">
          <Label>Consent Expiration</Label>
          <Select defaultValue="365">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="180">6 months</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
              <SelectItem value="never">Never expire</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Compliance Settings */}
        <div className="space-y-4">
          <Label>Compliance Standards</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <span className="text-sm">GDPR Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <Switch defaultChecked />
              <span className="text-sm">CCPA Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <Switch />
              <span className="text-sm">PIPEDA Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <Switch />
              <span className="text-sm">LGPD Compliant</span>
            </div>
          </div>
        </div>

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Changes to privacy settings will affect all new data collection. Existing data must be reprocessed separately.
          </AlertDescription>
        </Alert>

        <div className="flex justify-end space-x-2">
          <Button variant="outline">Reset to Defaults</Button>
          <Button>Save Settings</Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Consent Management</h2>
          <p className="text-muted-foreground">
            Manage user consent across all external analytics platforms
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="banner">Consent Banner</TabsTrigger>
          <TabsTrigger value="records">Consent Records</TabsTrigger>
          <TabsTrigger value="privacy">Privacy Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {renderConsentStats()}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Platform Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.platform_breakdown.map((platform, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span>{platform.platform_name}</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="default">{platform.consenting}</Badge>
                        <Badge variant="destructive">{platform.declining}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Consent Type Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.consent_type_breakdown.map((type, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="capitalize">{type.consent_type}</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="default">{type.consenting}</Badge>
                        <Badge variant="destructive">{type.declining}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="banner" className="space-y-4">
          {renderConsentBanner()}
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          {renderConsentTable()}
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          {renderPrivacyControls()}
        </TabsContent>
      </Tabs>
    </div>
  );
}
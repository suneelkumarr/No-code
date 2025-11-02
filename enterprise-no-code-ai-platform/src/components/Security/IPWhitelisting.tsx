import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Shield, 
  Plus, 
  Trash2, 
  Edit,
  Globe,
  MapPin,
  Users,
  Settings
} from 'lucide-react';

interface IPWhitelistEntry {
  id: string;
  name: string;
  ipAddress: string;
  description?: string;
  appliesTo: 'all' | 'admin' | 'api' | 'web';
  isActive: boolean;
  country?: string;
  city?: string;
  createdAt: Date;
  lastUsed?: Date;
  hitCount: number;
}

const IPWhitelisting: React.FC = () => {
  const [whitelistEntries, setWhitelistEntries] = useState<IPWhitelistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newEntry, setNewEntry] = useState({
    name: '',
    ipAddress: '',
    description: '',
    appliesTo: 'all' as IPWhitelistEntry['appliesTo']
  });

  useEffect(() => {
    loadWhitelistEntries();
  }, []);

  const loadWhitelistEntries = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockEntries: IPWhitelistEntry[] = [
        {
          id: '1',
          name: 'Office Network',
          ipAddress: '192.168.1.0/24',
          description: 'Main office network range',
          appliesTo: 'all',
          isActive: true,
          country: 'United States',
          city: 'San Francisco',
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          lastUsed: new Date(Date.now() - 5 * 60 * 1000),
          hitCount: 1247
        },
        {
          id: '2',
          name: 'Admin VPN',
          ipAddress: '10.0.0.0/24',
          description: 'Administrative VPN access',
          appliesTo: 'admin',
          isActive: true,
          country: 'United States',
          city: 'New York',
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          lastUsed: new Date(Date.now() - 15 * 60 * 1000),
          hitCount: 89
        },
        {
          id: '3',
          name: 'Partner API',
          ipAddress: '203.0.113.45',
          description: 'Third-party API access',
          appliesTo: 'api',
          isActive: true,
          country: 'United Kingdom',
          city: 'London',
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000),
          hitCount: 156
        },
        {
          id: '4',
          name: 'Development Team',
          ipAddress: '172.16.0.0/16',
          description: 'Development team IPs',
          appliesTo: 'web',
          isActive: false,
          createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          hitCount: 0
        }
      ];

      setWhitelistEntries(mockEntries);
    } catch (error) {
      console.error('Failed to load whitelist entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const addWhitelistEntry = () => {
    if (!newEntry.name || !newEntry.ipAddress) {
      alert('Please fill in all required fields');
      return;
    }

    const entry: IPWhitelistEntry = {
      id: Date.now().toString(),
      name: newEntry.name,
      ipAddress: newEntry.ipAddress,
      description: newEntry.description,
      appliesTo: newEntry.appliesTo,
      isActive: true,
      createdAt: new Date(),
      hitCount: 0
    };

    setWhitelistEntries(prev => [...prev, entry]);
    setNewEntry({ name: '', ipAddress: '', description: '', appliesTo: 'all' });
    setShowAddDialog(false);
  };

  const deleteWhitelistEntry = (id: string) => {
    if (window.confirm('Are you sure you want to delete this IP whitelist entry?')) {
      setWhitelistEntries(prev => prev.filter(entry => entry.id !== id));
    }
  };

  const toggleWhitelistEntry = (id: string) => {
    setWhitelistEntries(prev => prev.map(entry => 
      entry.id === id ? { ...entry, isActive: !entry.isActive } : entry
    ));
  };

  const getAppliesToColor = (appliesTo: IPWhitelistEntry['appliesTo']) => {
    switch (appliesTo) {
      case 'admin': return 'bg-red-100 text-red-700';
      case 'api': return 'bg-blue-100 text-blue-700';
      case 'web': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const validateIPAddress = (ip: string): boolean => {
    // Basic IPv4 and CIDR validation
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const cidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/(?:[0-9]|[1-2][0-9]|3[0-2])$/;
    
    return ipv4Regex.test(ip) || cidrRegex.test(ip);
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
  }

  const activeEntries = whitelistEntries.filter(e => e.isActive);
  const totalHits = whitelistEntries.reduce((sum, e) => sum + e.hitCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">IP Whitelisting</h2>
          <p className="text-gray-600">Control access based on IP addresses</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add IP Range
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add IP Whitelist Entry</DialogTitle>
              <DialogDescription>
                Add an IP address or range to the whitelist
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={newEntry.name}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Office Network"
                />
              </div>
              
              <div>
                <Label htmlFor="ipAddress">IP Address/Range *</Label>
                <Input
                  id="ipAddress"
                  value={newEntry.ipAddress}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, ipAddress: e.target.value }))}
                  placeholder="e.g., 192.168.1.0/24 or 203.0.113.45"
                />
                <p className="text-sm text-gray-600 mt-1">
                  Use CIDR notation for ranges (e.g., 192.168.1.0/24)
                </p>
              </div>
              
              <div>
                <Label htmlFor="appliesTo">Applies To</Label>
                <Select 
                  value={newEntry.appliesTo} 
                  onValueChange={(value) => setNewEntry(prev => ({ ...prev, appliesTo: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Access</SelectItem>
                    <SelectItem value="admin">Admin Only</SelectItem>
                    <SelectItem value="api">API Only</SelectItem>
                    <SelectItem value="web">Web Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={newEntry.description}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={addWhitelistEntry}>
                Add Entry
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{activeEntries.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{totalHits.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">100%</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {whitelistEntries.map(entry => (
          <Card key={entry.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{entry.name}</CardTitle>
                    <CardDescription className="font-mono">{entry.ipAddress}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getAppliesToColor(entry.appliesTo)}>
                    {entry.appliesTo}
                  </Badge>
                  <Badge variant={entry.isActive ? 'default' : 'secondary'}>
                    {entry.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Country</div>
                  <div className="font-medium">{entry.country || 'Unknown'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">City</div>
                  <div className="font-medium">{entry.city || 'Unknown'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Requests</div>
                  <div className="font-medium">{entry.hitCount.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Last Used</div>
                  <div className="font-medium">
                    {entry.lastUsed ? entry.lastUsed.toLocaleDateString() : 'Never'}
                  </div>
                </div>
              </div>

              {entry.description && (
                <p className="text-sm text-gray-600 mb-4">{entry.description}</p>
              )}
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={entry.isActive}
                    onCheckedChange={() => toggleWhitelistEntry(entry.id)}
                  />
                  <Label className="text-sm">
                    {entry.isActive ? 'Whitelisted' : 'Blocked'}
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => deleteWhitelistEntry(entry.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Security Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• IP whitelisting provides an additional layer of security by restricting access to specific IP addresses or ranges</p>
            <p>• Use CIDR notation (e.g., 192.168.1.0/24) to whitelist IP ranges</p>
            <p>• Regularly review and update whitelist entries to maintain security</p>
            <p>• Consider using VPN access for remote workers instead of broad IP ranges</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IPWhitelisting;
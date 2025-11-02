import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Lock, 
  Key, 
  Shield, 
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings
} from 'lucide-react';

interface EncryptionKey {
  id: string;
  name: string;
  type: 'database' | 'file_storage' | 'api_communication' | 'user_passwords';
  algorithm: string;
  status: 'active' | 'rotating' | 'inactive';
  lastRotated: Date;
  expiresAt: Date;
  usage: number; // percentage
  strength: 'weak' | 'medium' | 'strong';
}

const EncryptionManagement: React.FC = () => {
  const [keys, setKeys] = useState<EncryptionKey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEncryptionData();
  }, []);

  const loadEncryptionData = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockKeys: EncryptionKey[] = [
        {
          id: '1',
          name: 'Database Encryption Key',
          type: 'database',
          algorithm: 'AES-256-GCM',
          status: 'active',
          lastRotated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          usage: 75,
          strength: 'strong'
        },
        {
          id: '2',
          name: 'File Storage Key',
          type: 'file_storage',
          algorithm: 'AES-256-CBC',
          status: 'active',
          lastRotated: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000),
          usage: 45,
          strength: 'strong'
        },
        {
          id: '3',
          name: 'API Communication Key',
          type: 'api_communication',
          algorithm: 'RSA-4096',
          status: 'active',
          lastRotated: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          usage: 90,
          strength: 'strong'
        }
      ];

      setKeys(mockKeys);
    } catch (error) {
      console.error('Failed to load encryption data:', error);
    } finally {
      setLoading(false);
    }
  };

  const rotateKey = (keyId: string) => {
    if (window.confirm('Are you sure you want to rotate this encryption key?')) {
      setKeys(prev => prev.map(key => 
        key.id === keyId 
          ? { ...key, status: 'rotating' as const }
          : key
      ));
      
      // Simulate rotation process
      setTimeout(() => {
        setKeys(prev => prev.map(key => 
          key.id === keyId 
            ? { ...key, status: 'active' as const, lastRotated: new Date() }
            : key
        ));
      }, 2000);
    }
  };

  const getTypeIcon = (type: EncryptionKey['type']) => {
    switch (type) {
      case 'database': return <Shield className="h-5 w-5" />;
      case 'file_storage': return <Lock className="h-5 w-5" />;
      case 'api_communication': return <Key className="h-5 w-5" />;
      case 'user_passwords': return <Lock className="h-5 w-5" />;
      default: return <Key className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: EncryptionKey['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'rotating': return 'bg-yellow-100 text-yellow-700';
      case 'inactive': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStrengthColor = (strength: EncryptionKey['strength']) => {
    switch (strength) {
      case 'strong': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'weak': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const isExpiringSoon = (expiresAt: Date) => {
    const daysUntilExpiry = Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30;
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
  }

  const overallEncryption = Math.round(keys.reduce((sum, key) => sum + key.usage, 0) / keys.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Encryption Management</h2>
          <p className="text-gray-600">Manage encryption keys and data protection</p>
        </div>
        <Button onClick={loadEncryptionData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Overall Encryption</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{overallEncryption}%</div>
            <Progress value={overallEncryption} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Keys</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{keys.filter(k => k.status === 'active').length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expiring Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {keys.filter(k => isExpiringSoon(k.expiresAt)).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {keys.map(key => (
          <Card key={key.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    {getTypeIcon(key.type)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{key.name}</CardTitle>
                    <CardDescription>{key.algorithm} • {key.type.replace('_', ' ')}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(key.status)}>
                    {key.status}
                  </Badge>
                  <Badge variant="outline" className={getStrengthColor(key.strength)}>
                    {key.strength} strength
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Usage</div>
                  <div className="text-lg font-semibold">{key.usage}%</div>
                  <Progress value={key.usage} className="mt-1" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Last Rotated</div>
                  <div className="text-lg font-semibold">{key.lastRotated.toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Expires</div>
                  <div className={`text-lg font-semibold ${isExpiringSoon(key.expiresAt) ? 'text-yellow-600' : ''}`}>
                    {key.expiresAt.toLocaleDateString()}
                    {isExpiringSoon(key.expiresAt) && (
                      <AlertTriangle className="h-4 w-4 inline ml-2" />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isExpiringSoon(key.expiresAt) && (
                    <Badge variant="outline" className="text-yellow-600">
                      <Clock className="h-3 w-3 mr-1" />
                      Expires Soon
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => rotateKey(key.id)}
                    disabled={key.status === 'rotating'}
                  >
                    {key.status === 'rotating' ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    Rotate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default EncryptionManagement;
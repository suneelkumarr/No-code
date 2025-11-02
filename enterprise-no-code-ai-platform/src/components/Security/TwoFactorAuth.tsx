import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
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
  Alert,
  AlertDescription,
} from '../ui/alert';
import { 
  Shield, 
  Smartphone, 
  Mail, 
  Key, 
  QrCode, 
  Plus, 
  Trash2, 
  Edit,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Copy,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';

interface TwoFactorMethod {
  id: string;
  type: 'totp' | 'sms' | 'email' | 'hardware' | 'biometric';
  name: string;
  description: string;
  isEnabled: boolean;
  isPrimary: boolean;
  lastUsed?: Date;
  setupDate: Date;
  icon: React.ReactNode;
  status: 'active' | 'inactive' | 'pending_verification';
}

interface TwoFactorBackup {
  id: string;
  code: string;
  used: boolean;
  usedDate?: Date;
}

const TwoFactorAuth: React.FC = () => {
  const [methods, setMethods] = useState<TwoFactorMethod[]>([]);
  const [backupCodes, setBackupCodes] = useState<TwoFactorBackupCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [selectedMethodType, setSelectedMethodType] = useState<TwoFactorMethod['type'] | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [qrCodeData, setQrCodeData] = useState('');
  const [secret, setSecret] = useState('');

  useEffect(() => {
    loadTwoFactorData();
  }, []);

  const loadTwoFactorData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockMethods: TwoFactorMethod[] = [
        {
          id: '1',
          type: 'totp',
          name: 'Authenticator App',
          description: 'Use Google Authenticator, Authy, or similar apps',
          isEnabled: true,
          isPrimary: true,
          lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000),
          setupDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          icon: <Smartphone className="h-5 w-5" />,
          status: 'active'
        },
        {
          id: '2',
          type: 'sms',
          name: 'SMS',
          description: 'Receive codes via text message',
          isEnabled: false,
          isPrimary: false,
          setupDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          icon: <Key className="h-5 w-5" />,
          status: 'inactive'
        },
        {
          id: '3',
          type: 'email',
          name: 'Email',
          description: 'Receive codes via email',
          isEnabled: false,
          isPrimary: false,
          setupDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          icon: <Mail className="h-5 w-5" />,
          status: 'inactive'
        }
      ];

      const mockBackupCodes: TwoFactorBackupCode[] = Array.from({ length: 10 }, (_, i) => ({
        id: `code-${i + 1}`,
        code: generateBackupCode(),
        used: i < 2, // First 2 codes used
        usedDate: i < 2 ? new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000) : undefined
      }));

      setMethods(mockMethods);
      setBackupCodes(mockBackupCodes);
    } catch (error) {
      console.error('Failed to load 2FA data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateBackupCode = (): string => {
    return Math.random().toString(36).substr(2, 4).toUpperCase() + '-' + 
           Math.random().toString(36).substr(2, 4).toUpperCase();
  };

  const setupTwoFactorMethod = async (type: TwoFactorMethod['type']) => {
    try {
      // Simulate API call to setup 2FA
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (type === 'totp') {
        // Generate QR code and secret for TOTP
        const mockSecret = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        const mockQrCode = `otpauth://totp/SecureApp:user@example.com?secret=${mockSecret}&issuer=SecureApp`;
        
        setSecret(mockSecret);
        setQrCodeData(mockQrCode);
      }
      
      setSelectedMethodType(type);
      setShowSetupDialog(true);
    } catch (error) {
      console.error('Failed to setup 2FA method:', error);
    }
  };

  const verifyAndEnableMethod = async () => {
    try {
      // Simulate verification API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (selectedMethodType) {
        const newMethod: TwoFactorMethod = {
          id: Date.now().toString(),
          type: selectedMethodType,
          name: getMethodName(selectedMethodType),
          description: getMethodDescription(selectedMethodType),
          isEnabled: true,
          isPrimary: methods.filter(m => m.isEnabled).length === 0,
          setupDate: new Date(),
          icon: getMethodIcon(selectedMethodType),
          status: 'active'
        };

        setMethods(prev => [...prev, newMethod]);
        
        // Generate new backup codes if this is the first method
        if (methods.filter(m => m.isEnabled).length === 0) {
          const newBackupCodes = Array.from({ length: 10 }, (_, i) => ({
            id: `code-${i + 1}`,
            code: generateBackupCode(),
            used: false
          }));
          setBackupCodes(newBackupCodes);
        }
      }
      
      setShowSetupDialog(false);
      setSelectedMethodType(null);
      setVerificationCode('');
      setQrCodeData('');
      setSecret('');
    } catch (error) {
      console.error('Failed to verify 2FA method:', error);
    }
  };

  const disableMethod = async (methodId: string) => {
    try {
      if (window.confirm('Are you sure you want to disable this 2FA method?')) {
        setMethods(prev => prev.map(method => 
          method.id === methodId ? { ...method, isEnabled: false } : method
        ));
      }
    } catch (error) {
      console.error('Failed to disable 2FA method:', error);
    }
  };

  const deleteMethod = async (methodId: string) => {
    try {
      if (window.confirm('Are you sure you want to delete this 2FA method?')) {
        setMethods(prev => prev.filter(method => method.id !== methodId));
      }
    } catch (error) {
      console.error('Failed to delete 2FA method:', error);
    }
  };

  const setPrimaryMethod = async (methodId: string) => {
    try {
      setMethods(prev => prev.map(method => ({
        ...method,
        isPrimary: method.id === methodId
      })));
    } catch (error) {
      console.error('Failed to set primary method:', error);
    }
  };

  const generateNewBackupCodes = async () => {
    try {
      if (window.confirm('This will invalidate all existing backup codes. Continue?')) {
        const newBackupCodes = Array.from({ length: 10 }, (_, i) => ({
          id: `code-${i + 1}`,
          code: generateBackupCode(),
          used: false
        }));
        setBackupCodes(newBackupCodes);
        setShowBackupCodes(true);
      }
    } catch (error) {
      console.error('Failed to generate new backup codes:', error);
    }
  };

  const getMethodName = (type: TwoFactorMethod['type']): string => {
    const names = {
      totp: 'Authenticator App',
      sms: 'SMS',
      email: 'Email',
      hardware: 'Hardware Token',
      biometric: 'Biometric'
    };
    return names[type];
  };

  const getMethodDescription = (type: TwoFactorMethod['type']): string => {
    const descriptions = {
      totp: 'Use Google Authenticator, Authy, or similar apps',
      sms: 'Receive codes via text message',
      email: 'Receive codes via email',
      hardware: 'Use a physical security key',
      biometric: 'Use biometric authentication'
    };
    return descriptions[type];
  };

  const getMethodIcon = (type: TwoFactorMethod['type']) => {
    const icons = {
      totp: <Smartphone className="h-5 w-5" />,
      sms: <Key className="h-5 w-5" />,
      email: <Mail className="h-5 w-5" />,
      hardware: <Key className="h-5 w-5" />,
      biometric: <Shield className="h-5 w-5" />
    };
    return icons[type];
  };

  const getStatusColor = (status: TwoFactorMethod['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'pending_verification': return 'bg-yellow-100 text-yellow-700';
      case 'inactive': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Show toast notification
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const enabledMethods = methods.filter(m => m.isEnabled);
  const disabledMethods = methods.filter(m => !m.isEnabled);
  const activePrimaryMethod = methods.find(m => m.isPrimary && m.isEnabled);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Two-Factor Authentication</h2>
        <p className="text-gray-600">
          Secure your account with multiple authentication methods
        </p>
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Security Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold text-green-700">2FA Enabled</h3>
              <p className="text-sm text-green-600">
                {enabledMethods.length} method{enabledMethods.length !== 1 ? 's' : ''} active
              </p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Key className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold text-blue-700">Primary Method</h3>
              <p className="text-sm text-blue-600">
                {activePrimaryMethod?.name || 'None set'}
              </p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <h3 className="font-semibold text-yellow-700">Backup Codes</h3>
              <p className="text-sm text-yellow-600">
                {backupCodes.filter(c => !c.used).length} unused
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Methods */}
      {enabledMethods.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Methods</CardTitle>
            <CardDescription>
              Currently enabled two-factor authentication methods
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {enabledMethods.map(method => (
                <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      {method.icon}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{method.name}</h3>
                        {method.isPrimary && (
                          <Badge variant="default">Primary</Badge>
                        )}
                        <Badge className={getStatusColor(method.status)}>
                          {method.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{method.description}</p>
                      <p className="text-xs text-gray-500">
                        Setup on {method.setupDate.toLocaleDateString()}
                        {method.lastUsed && (
                          <span> • Last used {method.lastUsed.toLocaleDateString()}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {!method.isPrimary && enabledMethods.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPrimaryMethod(method.id)}
                      >
                        Set as Primary
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => disableMethod(method.id)}
                    >
                      Disable
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteMethod(method.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Add Authentication Method</CardTitle>
          <CardDescription>
            Choose a method to add to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { type: 'totp' as const, name: 'Authenticator App', icon: <Smartphone className="h-6 w-6" />, description: 'Most secure option' },
              { type: 'sms' as const, name: 'SMS', icon: <Key className="h-6 w-6" />, description: 'Quick and easy' },
              { type: 'email' as const, name: 'Email', icon: <Mail className="h-6 w-6" />, description: 'Always accessible' },
              { type: 'hardware' as const, name: 'Hardware Token', icon: <Key className="h-6 w-6" />, description: 'Physical security key' },
              { type: 'biometric' as const, name: 'Biometric', icon: <Shield className="h-6 w-6" />, description: 'Fingerprint or face' }
            ].map(method => (
              <Card 
                key={method.type} 
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setupTwoFactorMethod(method.type)}
              >
                <CardHeader className="text-center">
                  <div className="p-3 bg-blue-100 rounded-full w-fit mx-auto mb-2">
                    {method.icon}
                  </div>
                  <CardTitle className="text-lg">{method.name}</CardTitle>
                  <CardDescription>{method.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add {method.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Backup Codes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Backup Codes
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowBackupCodes(true)}
                disabled={backupCodes.length === 0}
              >
                <Eye className="h-4 w-4 mr-2" />
                View Codes
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={generateNewBackupCodes}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate New
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Use backup codes to access your account if other methods are unavailable
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Store these backup codes in a safe place. Each code can only be used once.
            </AlertDescription>
          </Alert>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
            {backupCodes.slice(0, 10).map(code => (
              <div 
                key={code.id} 
                className={`p-2 text-center text-sm border rounded ${
                  code.used ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-700'
                }`}
              >
                {code.used ? 'USED' : 'AVAILABLE'}
              </div>
            ))}
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>
              Available codes: {backupCodes.filter(c => !c.used).length} / {backupCodes.length}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Setup Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Setup Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              {selectedMethodType === 'totp' && 'Scan the QR code with your authenticator app or enter the secret key manually.'}
              {selectedMethodType === 'sms' && 'Enter your phone number to receive verification codes via SMS.'}
              {selectedMethodType === 'email' && 'Enter your email address to receive verification codes.'}
            </DialogDescription>
          </DialogHeader>

          {selectedMethodType === 'totp' && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="p-4 bg-gray-100 rounded-lg mx-auto w-48 h-48 flex items-center justify-center">
                  <QrCode className="h-24 w-24 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  QR Code would appear here
                </p>
              </div>
              
              {secret && (
                <div>
                  <Label>Secret Key</Label>
                  <div className="flex items-center space-x-2">
                    <Input value={secret} readOnly />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(secret)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedMethodType && selectedMethodType !== 'totp' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="contact">
                  {selectedMethodType === 'sms' ? 'Phone Number' : 'Email Address'}
                </Label>
                <Input 
                  id="contact"
                  placeholder={
                    selectedMethodType === 'sms' 
                      ? '+1 (555) 123-4567' 
                      : 'user@example.com'
                  }
                />
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="verification">Verification Code</Label>
            <Input
              id="verification"
              placeholder="Enter 6-digit code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength={6}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSetupDialog(false)}>
              Cancel
            </Button>
            <Button onClick={verifyAndEnableMethod}>
              Verify & Enable
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Backup Codes Dialog */}
      <Dialog open={showBackupCodes} onOpenChange={setShowBackupCodes}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Backup Codes</DialogTitle>
            <DialogDescription>
              Save these backup codes in a secure location. Each code can only be used once.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            {backupCodes.map(code => (
              <div 
                key={code.id} 
                className={`p-3 border rounded-lg flex items-center justify-between ${
                  code.used ? 'bg-gray-50' : 'bg-yellow-50'
                }`}
              >
                <span className="font-mono text-lg">{code.code}</span>
                <div className="flex items-center space-x-2">
                  {code.used && (
                    <Badge variant="secondary">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Used
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(code.code)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              These backup codes are sensitive. Do not share them with anyone and store them securely.
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button onClick={() => setShowBackupCodes(false)}>
              I've Saved These Codes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TwoFactorAuth;
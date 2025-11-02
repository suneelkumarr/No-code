import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Wallet, 
  Plus, 
  Trash2, 
  Check,
  AlertTriangle,
  Shield,
  Clock
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'wallet';
  last4?: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  bankName?: string;
  walletType?: string;
  isDefault: boolean;
  isVerified: boolean;
}

interface PaymentMethodType {
  type: string;
  enabled: boolean;
  description: string;
  icon: React.ReactNode;
  availableMethods: string[];
}

const PaymentMethods: React.FC = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [availableTypes, setAvailableTypes] = useState<PaymentMethodType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('card');

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      
      // Mock API data
      const mockTypes: PaymentMethodType[] = [
        {
          type: 'card',
          enabled: true,
          description: 'Credit and debit cards',
          icon: <CreditCard className="h-5 w-5" />,
          availableMethods: ['Visa', 'Mastercard', 'American Express', 'Discover']
        },
        {
          type: 'wallet',
          enabled: true,
          description: 'Digital wallets',
          icon: <Smartphone className="h-5 w-5" />,
          availableMethods: ['Apple Pay', 'Google Pay', 'Samsung Pay', 'PayPal']
        },
        {
          type: 'bank_account',
          enabled: true,
          description: 'Bank transfers',
          icon: <Building2 className="h-5 w-5" />,
          availableMethods: ['ACH Direct Debit', 'SEPA Direct Debit', 'Wire Transfer']
        }
      ];

      const mockMethods: PaymentMethod[] = [
        {
          id: 'pm_1234567890',
          type: 'card',
          last4: '4242',
          brand: 'Visa',
          expMonth: 12,
          expYear: 2026,
          isDefault: true,
          isVerified: true
        },
        {
          id: 'pm_0987654321',
          type: 'wallet',
          walletType: 'Apple Pay',
          isDefault: false,
          isVerified: true
        },
        {
          id: 'pm_1122334455',
          type: 'bank_account',
          bankName: 'Chase Bank',
          isDefault: false,
          isVerified: false
        }
      ];

      setAvailableTypes(mockTypes);
      setPaymentMethods(mockMethods);
    } catch (error) {
      console.error('Failed to fetch payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCardIcon = (brand?: string) => {
    // In a real implementation, you'd use actual card brand icons
    return <CreditCard className="h-4 w-4" />;
  };

  const getWalletIcon = (walletType?: string) => {
    switch (walletType) {
      case 'Apple Pay':
        return <Smartphone className="h-4 w-4" />;
      case 'Google Pay':
        return <Smartphone className="h-4 w-4" />;
      case 'PayPal':
        return <Wallet className="h-4 w-4" />;
      default:
        return <Smartphone className="h-4 w-4" />;
    }
  };

  const getBankIcon = () => {
    return <Building2 className="h-4 w-4" />;
  };

  const handleSetDefault = async (paymentMethodId: string) => {
    try {
      // Mock API call
      setPaymentMethods(prev => prev.map(pm => ({
        ...pm,
        isDefault: pm.id === paymentMethodId
      })));
    } catch (error) {
      console.error('Failed to set default payment method:', error);
    }
  };

  const handleDelete = async (paymentMethodId: string) => {
    try {
      // Mock API call
      setPaymentMethods(prev => prev.filter(pm => pm.id !== paymentMethodId));
    } catch (error) {
      console.error('Failed to delete payment method:', error);
    }
  };

  const handleAddPaymentMethod = async (type: string, details: any) => {
    try {
      // Mock API call to add payment method
      console.log('Adding payment method:', type, details);
      
      const newMethod: PaymentMethod = {
        id: `pm_${Date.now()}`,
        type: type as any,
        last4: details.last4,
        brand: details.brand,
        expMonth: details.expMonth,
        expYear: details.expYear,
        bankName: details.bankName,
        walletType: details.walletType,
        isDefault: paymentMethods.length === 0,
        isVerified: type !== 'bank_account' // Cards and wallets are instant, bank transfers need verification
      };

      setPaymentMethods(prev => [...prev, newMethod]);
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Failed to add payment method:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Payment Methods</h2>
          <p className="text-muted-foreground">Manage your payment methods and billing preferences</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Payment Method
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Payment Method</DialogTitle>
              <DialogDescription>
                Choose your preferred payment method type
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {availableTypes.filter(type => type.enabled).map((type) => (
                <div
                  key={type.type}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedType === type.type ? 'border-primary bg-primary/5' : 'hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedType(type.type)}
                >
                  <div className="flex items-center space-x-3">
                    {type.icon}
                    <div className="flex-1">
                      <h4 className="font-medium">{type.type.replace('_', ' ').toUpperCase()}</h4>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {type.availableMethods.map((method) => (
                          <Badge key={method} variant="outline" className="text-xs">
                            {method}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {selectedType === type.type && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => handleAddPaymentMethod(selectedType, {})}
                >
                  Add {selectedType.replace('_', ' ').toUpperCase()}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Payment Methods List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Your Payment Methods</h3>
        
        {paymentMethods.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No payment methods</h3>
              <p className="text-muted-foreground text-center mb-4">
                Add a payment method to start using our services
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Payment Method
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <Card key={method.id} className="relative">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {method.type === 'card' && getCardIcon(method.brand)}
                        {method.type === 'wallet' && getWalletIcon(method.walletType)}
                        {method.type === 'bank_account' && getBankIcon()}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          {method.type === 'card' && (
                            <>
                              <span className="font-medium">
                                {method.brand} •••• {method.last4}
                              </span>
                              {method.expMonth && method.expYear && (
                                <span className="text-sm text-muted-foreground">
                                  {method.expMonth}/{method.expYear}
                                </span>
                              )}
                            </>
                          )}
                          {method.type === 'wallet' && (
                            <span className="font-medium">{method.walletType}</span>
                          )}
                          {method.type === 'bank_account' && (
                            <span className="font-medium">{method.bankName}</span>
                          )}
                          
                          {method.isDefault && (
                            <Badge variant="secondary" className="text-xs">
                              Default
                            </Badge>
                          )}
                          
                          {!method.isVerified && method.type === 'bank_account' && (
                            <Badge variant="outline" className="text-xs">
                              <Clock className="mr-1 h-3 w-3" />
                              Pending Verification
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-muted-foreground capitalize">
                            {method.type.replace('_', ' ')}
                          </span>
                          {method.isVerified ? (
                            <span className="flex items-center text-sm text-green-600">
                              <Shield className="mr-1 h-3 w-3" />
                              Verified
                            </span>
                          ) : (
                            <span className="flex items-center text-sm text-yellow-600">
                              <AlertTriangle className="mr-1 h-3 w-3" />
                              Unverified
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!method.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSetDefault(method.id)}
                        >
                          Set as Default
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(method.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Payment Method Types Information */}
      <Card>
        <CardHeader>
          <CardTitle>Accepted Payment Methods</CardTitle>
          <CardDescription>
            We support various payment methods to make billing convenient for you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableTypes.filter(type => type.enabled).map((type) => (
              <div key={type.type} className="flex items-start space-x-3 p-3 border rounded-lg">
                <div className="flex-shrink-0">
                  {type.icon}
                </div>
                <div>
                  <h4 className="font-medium capitalize">{type.type.replace('_', ' ')}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{type.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {type.availableMethods.map((method) => (
                      <Badge key={method} variant="outline" className="text-xs">
                        {method}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security & Privacy
          </CardTitle>
          <CardDescription>
            Your payment information is protected with industry-standard security
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span className="text-sm">256-bit SSL encryption for all transactions</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span className="text-sm">PCI DSS compliance for payment processing</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span className="text-sm">Your card details are never stored on our servers</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span className="text-sm">Powered by Stripe for secure payment processing</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentMethods;
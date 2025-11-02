import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  CreditCard, 
  Smartphone, 
  Shield, 
  CheckCircle,
  AlertCircle,
  Loader2,
  Lock,
  Wallet
} from 'lucide-react';

interface PaymentFormProps {
  amount: number;
  currency?: string;
  description?: string;
  onSuccess?: (paymentIntentId: string) => void;
  onError?: (error: string) => void;
  isSubscription?: boolean;
  customerId?: string;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet';
  brand?: string;
  last4?: string;
  expMonth?: number;
  expYear?: number;
  walletType?: string;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  currency = 'usd',
  description = 'Payment',
  onSuccess,
  onError,
  isSubscription = false,
  customerId
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'new' | 'saved'>('new');
  const [selectedSavedMethod, setSelectedSavedMethod] = useState<string>('');
  const [savedMethods, setSavedMethods] = useState<PaymentMethod[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState(false);
  
  // Card form fields
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [billingAddress, setBillingAddress] = useState({
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US'
  });

  // Wallet form fields
  const [selectedWallet, setSelectedWallet] = useState<string>('');

  useEffect(() => {
    if (customerId) {
      fetchSavedPaymentMethods();
    }
  }, [customerId]);

  const fetchSavedPaymentMethods = async () => {
    try {
      // Mock API call to fetch saved payment methods
      const mockMethods: PaymentMethod[] = [
        {
          id: 'pm_1234567890',
          type: 'card',
          brand: 'Visa',
          last4: '4242',
          expMonth: 12,
          expYear: 2026
        },
        {
          id: 'pm_0987654321',
          type: 'wallet',
          walletType: 'Apple Pay'
        }
      ];
      setSavedMethods(mockMethods);
    } catch (error) {
      console.error('Failed to fetch saved payment methods:', error);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validateForm = () => {
    if (paymentMethod === 'saved' && !selectedSavedMethod) {
      setError('Please select a saved payment method');
      return false;
    }

    if (paymentMethod === 'new' && selectedWallet === 'card') {
      if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
        setError('Please enter a valid card number');
        return false;
      }
      if (!expiryDate || expiryDate.length < 5) {
        setError('Please enter a valid expiry date');
        return false;
      }
      if (!cvv || cvv.length < 3) {
        setError('Please enter a valid CVV');
        return false;
      }
      if (!cardholderName) {
        setError('Please enter the cardholder name');
        return false;
      }
    }

    if (paymentMethod === 'new' && selectedWallet && selectedWallet !== 'card') {
      if (!selectedWallet) {
        setError('Please select a payment method');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }

    setProcessing(true);

    try {
      // Mock payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate payment success/failure
      const paymentSuccess = Math.random() > 0.1; // 90% success rate
      
      if (paymentSuccess) {
        const mockPaymentIntentId = `pi_${Date.now()}`;
        setSuccess(true);
        if (onSuccess) {
          onSuccess(mockPaymentIntentId);
        }
      } else {
        throw new Error('Payment failed. Please check your payment method and try again.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment processing failed';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.replace(/\s/g, '').length <= 16) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value);
    if (formatted.length <= 5) {
      setExpiryDate(formatted);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length <= 4) {
      setCvv(value);
    }
  };

  if (success) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Payment Successful!</h3>
            <p className="text-muted-foreground mb-4">
              Your payment of ${amount.toFixed(2)} has been processed successfully.
            </p>
            {isSubscription && (
              <p className="text-sm text-muted-foreground">
                Your subscription is now active.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          Payment Details
        </CardTitle>
        <CardDescription>
          Secure payment powered by Stripe
        </CardDescription>
        <div className="flex items-center justify-between pt-2">
          <span className="text-lg font-semibold">
            {currency.toUpperCase()} ${amount.toFixed(2)}
          </span>
          <Badge variant="secondary">Secure</Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Saved Payment Methods */}
          {savedMethods.length > 0 && (
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={paymentMethod === 'new' ? 'default' : 'outline'}
                  onClick={() => setPaymentMethod('new')}
                  className="w-full"
                >
                  New Card
                </Button>
                <Button
                  type="button"
                  variant={paymentMethod === 'saved' ? 'default' : 'outline'}
                  onClick={() => setPaymentMethod('saved')}
                  className="w-full"
                >
                  Saved ({savedMethods.length})
                </Button>
              </div>
            </div>
          )}

          {paymentMethod === 'saved' && (
            <div className="space-y-3">
              <Label>Select Payment Method</Label>
              {savedMethods.map((method) => (
                <div
                  key={method.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedSavedMethod === method.id ? 'border-primary bg-primary/5' : 'hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedSavedMethod(method.id)}
                >
                  <div className="flex items-center space-x-3">
                    {method.type === 'card' ? (
                      <CreditCard className="h-5 w-5" />
                    ) : (
                      <Smartphone className="h-5 w-5" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {method.type === 'card' 
                          ? `${method.brand} •••• ${method.last4}`
                          : method.walletType
                        }
                      </p>
                      {method.type === 'card' && method.expMonth && method.expYear && (
                        <p className="text-xs text-muted-foreground">
                          Expires {method.expMonth}/{method.expYear}
                        </p>
                      )}
                    </div>
                    {selectedSavedMethod === method.id && (
                      <CheckCircle className="h-5 w-5 text-primary" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {paymentMethod === 'new' && (
            <Tabs value={selectedWallet || 'card'} onValueChange={setSelectedWallet}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="card">
                  <CreditCard className="h-4 w-4 mr-1" />
                  Card
                </TabsTrigger>
                <TabsTrigger value="apple_pay">
                  <Smartphone className="h-4 w-4 mr-1" />
                  Apple Pay
                </TabsTrigger>
                <TabsTrigger value="google_pay">
                  <Wallet className="h-4 w-4 mr-1" />
                  Google Pay
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    className="font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChange={handleExpiryChange}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={cvv}
                      onChange={handleCvvChange}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardholderName">Cardholder Name</Label>
                  <Input
                    id="cardholderName"
                    placeholder="John Doe"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <Label>Billing Address</Label>
                  <Input
                    placeholder="Street address"
                    value={billingAddress.line1}
                    onChange={(e) => setBillingAddress(prev => ({ ...prev, line1: e.target.value }))}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="City"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, city: e.target.value }))}
                    />
                    <Input
                      placeholder="State/Province"
                      value={billingAddress.state}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, state: e.target.value }))}
                    />
                  </div>
                  <Input
                    placeholder="Postal Code"
                    value={billingAddress.postalCode}
                    onChange={(e) => setBillingAddress(prev => ({ ...prev, postalCode: e.target.value }))}
                  />
                </div>
              </TabsContent>

              <TabsContent value="apple_pay" className="space-y-4">
                <div className="text-center py-8 border rounded-lg">
                  <Smartphone className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h4 className="font-medium mb-2">Apple Pay</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Pay securely with Face ID or Touch ID
                  </p>
                  <Button type="button" variant="outline" className="w-full">
                    <Smartphone className="mr-2 h-4 w-4" />
                    Pay with Apple Pay
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="google_pay" className="space-y-4">
                <div className="text-center py-8 border rounded-lg">
                  <Wallet className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h4 className="font-medium mb-2">Google Pay</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Fast and secure payments
                  </p>
                  <Button type="button" variant="outline" className="w-full">
                    <Wallet className="mr-2 h-4 w-4" />
                    Pay with Google Pay
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          )}

          {error && (
            <div className="flex items-center space-x-2 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Security Notice */}
          <div className="flex items-center space-x-2 text-xs text-muted-foreground bg-gray-50 p-3 rounded-lg">
            <Shield className="h-4 w-4" />
            <span>
              Your payment information is encrypted and secure. We never store your card details.
            </span>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={processing}
          >
            {processing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              `Pay ${currency.toUpperCase()} $${amount.toFixed(2)}`
            )}
          </Button>

          {isSubscription && (
            <p className="text-xs text-center text-muted-foreground">
              You will be charged ${amount.toFixed(2)} {currency.toUpperCase()} and then on a recurring basis until you cancel.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default PaymentForm;
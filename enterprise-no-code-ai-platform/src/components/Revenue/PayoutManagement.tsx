import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
    DollarSign, 
    Clock, 
    CheckCircle, 
    XCircle,
    RefreshCw,
    Download,
    Plus,
    MoreHorizontal,
    AlertCircle,
    Calendar,
    CreditCard,
    Banknote
} from 'lucide-react';

interface PaymentMethod {
    id: string;
    type: 'bank_transfer' | 'paypal' | 'stripe' | 'crypto';
    displayName: string;
    isDefault: boolean;
    verificationStatus: 'pending' | 'verified' | 'failed';
    details: {
        accountName?: string;
        accountNumber?: string;
        routingNumber?: string;
        email?: string;
        address?: string;
    };
}

interface Payout {
    id: string;
    amount: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
    payoutMethod: PaymentMethod;
    scheduledFor: string;
    processedAt?: string;
    failureReason?: string;
    items: PayoutItem[];
    createdAt: string;
}

interface PayoutItem {
    id: string;
    transactionReference: string;
    amount: number;
    contentTitle: string;
    buyerName: string;
    transactionDate: string;
}

interface PayoutSchedule {
    availableBalance: number;
    pendingTransactions: number;
    nextPayoutDate: string;
    minimumPayoutAmount: number;
    processingFee: number;
}

const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
    {
        id: '1',
        type: 'bank_transfer',
        displayName: 'Bank Transfer - Chase Checking',
        isDefault: true,
        verificationStatus: 'verified',
        details: {
            accountName: 'John Creator',
            accountNumber: '****1234',
            routingNumber: '****5678',
            address: '123 Main St, City, ST 12345'
        }
    },
    {
        id: '2',
        type: 'paypal',
        displayName: 'PayPal',
        isDefault: false,
        verificationStatus: 'verified',
        details: {
            email: 'creator@email.com'
        }
    }
];

const MOCK_PAYOUTS: Payout[] = [
    {
        id: 'PAY-001',
        amount: 2500.00,
        currency: 'USD',
        status: 'pending',
        payoutMethod: MOCK_PAYMENT_METHODS[0],
        scheduledFor: '2025-11-03',
        items: [
            {
                id: '1',
                transactionReference: 'TXN-12345',
                amount: 1500.00,
                contentTitle: 'AI Model Bundle',
                buyerName: 'John Doe',
                transactionDate: '2025-10-25'
            },
            {
                id: '2',
                transactionReference: 'TXN-12346',
                amount: 1000.00,
                contentTitle: 'Analytics Dashboard',
                buyerName: 'Jane Smith',
                transactionDate: '2025-10-26'
            }
        ],
        createdAt: '2025-11-01'
    },
    {
        id: 'PAY-002',
        amount: 1800.50,
        currency: 'USD',
        status: 'completed',
        payoutMethod: MOCK_PAYMENT_METHODS[0],
        scheduledFor: '2025-10-27',
        processedAt: '2025-10-27',
        items: [
            {
                id: '3',
                transactionReference: 'TXN-12347',
                amount: 800.50,
                contentTitle: 'Data Processing Tool',
                buyerName: 'Bob Johnson',
                transactionDate: '2025-10-20'
            },
            {
                id: '4',
                transactionReference: 'TXN-12348',
                amount: 1000.00,
                contentTitle: 'ML Algorithm Suite',
                buyerName: 'Alice Brown',
                transactionDate: '2025-10-22'
            }
        ],
        createdAt: '2025-10-26'
    },
    {
        id: 'PAY-003',
        amount: 950.25,
        currency: 'USD',
        status: 'failed',
        payoutMethod: MOCK_PAYMENT_METHODS[1],
        scheduledFor: '2025-10-20',
        failureReason: 'Invalid payment method',
        items: [
            {
                id: '5',
                transactionReference: 'TXN-12349',
                amount: 950.25,
                contentTitle: 'Visualization Kit',
                buyerName: 'Charlie Wilson',
                transactionDate: '2025-10-15'
            }
        ],
        createdAt: '2025-10-19'
    }
];

const MOCK_SCHEDULE: PayoutSchedule = {
    availableBalance: 3250.75,
    pendingTransactions: 15,
    nextPayoutDate: '2025-11-03',
    minimumPayoutAmount: 100.00,
    processingFee: 0.50
};

export const PayoutManagement: React.FC = () => {
    const [payouts, setPayouts] = useState<Payout[]>(MOCK_PAYOUTS);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(MOCK_PAYMENT_METHODS);
    const [schedule, setSchedule] = useState<PayoutSchedule>(MOCK_SCHEDULE);
    const [loading, setLoading] = useState(false);
    const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showMethodDialog, setShowMethodDialog] = useState(false);
    const [newPayoutAmount, setNewPayoutAmount] = useState('');
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

    const handleCreatePayout = async () => {
        if (!newPayoutAmount || !selectedPaymentMethod) return;

        setLoading(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            const method = paymentMethods.find(m => m.id === selectedPaymentMethod);
            if (!method) return;

            const newPayout: Payout = {
                id: `PAY-${String(payouts.length + 1).padStart(3, '0')}`,
                amount: parseFloat(newPayoutAmount),
                currency: 'USD',
                status: 'pending',
                payoutMethod: method,
                scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                items: [],
                createdAt: new Date().toISOString().split('T')[0]
            };

            setPayouts([newPayout, ...payouts]);
            setShowCreateDialog(false);
            setNewPayoutAmount('');
            setSelectedPaymentMethod('');

        } catch (error) {
            console.error('Error creating payout:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="h-4 w-4 text-yellow-500" />;
            case 'processing':
                return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
            case 'completed':
                return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'failed':
                return <XCircle className="h-4 w-4 text-red-500" />;
            default:
                return <AlertCircle className="h-4 w-4 text-gray-500" />;
        }
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            pending: 'secondary',
            processing: 'default',
            completed: 'default',
            failed: 'destructive',
            cancelled: 'outline'
        } as const;

        return (
            <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
                {status}
            </Badge>
        );
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const getPaymentMethodIcon = (type: string) => {
        switch (type) {
            case 'bank_transfer':
                return <Banknote className="h-4 w-4" />;
            case 'paypal':
                return <CreditCard className="h-4 w-4" />;
            case 'stripe':
                return <CreditCard className="h-4 w-4" />;
            default:
                return <CreditCard className="h-4 w-4" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Payout Management</h2>
                    <p className="text-gray-600">
                        Manage your earnings and payment schedules
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" onClick={() => setShowMethodDialog(true)}>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Payment Methods
                    </Button>
                    <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Create Payout
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Payout</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="amount">Amount</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        placeholder="Enter amount"
                                        value={newPayoutAmount}
                                        onChange={(e) => setNewPayoutAmount(e.target.value)}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Available: {formatCurrency(schedule.availableBalance)}
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="method">Payment Method</Label>
                                    <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select payment method" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {paymentMethods.map((method) => (
                                                <SelectItem key={method.id} value={method.id}>
                                                    <div className="flex items-center">
                                                        {getPaymentMethodIcon(method.type)}
                                                        <span className="ml-2">{method.displayName}</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button 
                                        onClick={handleCreatePayout} 
                                        disabled={loading || !newPayoutAmount || !selectedPaymentMethod}
                                    >
                                        {loading ? 'Creating...' : 'Create Payout'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Payout Schedule Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(schedule.availableBalance)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Ready for withdrawal
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Transactions</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {schedule.pendingTransactions}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Awaiting clearance
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Next Payout</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {new Date(schedule.nextPayoutDate).toLocaleDateString()}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Automatic schedule
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Processing Fee</CardTitle>
                        <Banknote className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(schedule.processingFee)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Per transaction
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Payouts List */}
            <Tabs defaultValue="all" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="all">All Payouts</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="failed">Failed</TabsTrigger>
                </TabsList>

                <TabsContent value="all">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>All Payouts</CardTitle>
                                <Button variant="outline" size="sm">
                                    <Download className="h-4 w-4 mr-2" />
                                    Export
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Payout ID</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Scheduled</TableHead>
                                        <TableHead>Processed</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payouts.map((payout) => (
                                        <TableRow key={payout.id}>
                                            <TableCell className="font-medium">
                                                {payout.id}
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(payout.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    {getPaymentMethodIcon(payout.payoutMethod.type)}
                                                    <span>{payout.payoutMethod.displayName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    {getStatusIcon(payout.status)}
                                                    {getStatusBadge(payout.status)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(payout.scheduledFor).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                {payout.processedAt 
                                                    ? new Date(payout.processedAt).toLocaleDateString()
                                                    : '-'
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => setSelectedPayout(payout)}>
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem disabled={payout.status !== 'pending'}>
                                                            Cancel Payout
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="pending">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pending Payouts</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Payout ID</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Scheduled For</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payouts
                                        .filter(p => p.status === 'pending')
                                        .map((payout) => (
                                            <TableRow key={payout.id}>
                                                <TableCell className="font-medium">
                                                    {payout.id}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(payout.amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        {getPaymentMethodIcon(payout.payoutMethod.type)}
                                                        <span>{payout.payoutMethod.displayName}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(payout.scheduledFor).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" size="sm">
                                                        Cancel
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="completed">
                    <Card>
                        <CardHeader>
                            <CardTitle>Completed Payouts</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Payout ID</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Processed Date</TableHead>
                                        <TableHead className="text-right">Receipt</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payouts
                                        .filter(p => p.status === 'completed')
                                        .map((payout) => (
                                            <TableRow key={payout.id}>
                                                <TableCell className="font-medium">
                                                    {payout.id}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(payout.amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        {getPaymentMethodIcon(payout.payoutMethod.type)}
                                                        <span>{payout.payoutMethod.displayName}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {payout.processedAt 
                                                        ? new Date(payout.processedAt).toLocaleDateString()
                                                        : '-'
                                                    }
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" size="sm">
                                                        Download
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="failed">
                    <Card>
                        <CardHeader>
                            <CardTitle>Failed Payouts</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Payout ID</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Failure Reason</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payouts
                                        .filter(p => p.status === 'failed')
                                        .map((payout) => (
                                            <TableRow key={payout.id}>
                                                <TableCell className="font-medium">
                                                    {payout.id}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(payout.amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        {getPaymentMethodIcon(payout.payoutMethod.type)}
                                                        <span>{payout.payoutMethod.displayName}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-red-600">
                                                        {payout.failureReason}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button variant="outline" size="sm">
                                                        Retry
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Payout Details Dialog */}
            {selectedPayout && (
                <Dialog open={!!selectedPayout} onOpenChange={() => setSelectedPayout(null)}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>Payout Details - {selectedPayout.id}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Amount</Label>
                                    <p className="text-lg font-semibold">
                                        {formatCurrency(selectedPayout.amount)}
                                    </p>
                                </div>
                                <div>
                                    <Label>Status</Label>
                                    <div className="flex items-center space-x-2 mt-1">
                                        {getStatusIcon(selectedPayout.status)}
                                        {getStatusBadge(selectedPayout.status)}
                                    </div>
                                </div>
                                <div>
                                    <Label>Payment Method</Label>
                                    <div className="flex items-center space-x-2 mt-1">
                                        {getPaymentMethodIcon(selectedPayout.payoutMethod.type)}
                                        <span>{selectedPayout.payoutMethod.displayName}</span>
                                    </div>
                                </div>
                                <div>
                                    <Label>Scheduled Date</Label>
                                    <p className="mt-1">
                                        {new Date(selectedPayout.scheduledFor).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <Label className="text-base font-semibold">Payout Items</Label>
                                <Table className="mt-2">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Transaction</TableHead>
                                            <TableHead>Content</TableHead>
                                            <TableHead>Buyer</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {selectedPayout.items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">
                                                    {item.transactionReference}
                                                </TableCell>
                                                <TableCell>{item.contentTitle}</TableCell>
                                                <TableCell>{item.buyerName}</TableCell>
                                                <TableCell>
                                                    {new Date(item.transactionDate).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {formatCurrency(item.amount)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {selectedPayout.failureReason && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <Label className="text-red-800">Failure Reason</Label>
                                    <p className="text-red-700 mt-1">{selectedPayout.failureReason}</p>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import { Checkbox } from '../ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '../ui/alert-dialog';
import { 
    DollarSign, 
    Users, 
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Download,
    Upload,
    RefreshCw,
    Play,
    Pause,
    Settings,
    Calendar,
    Filter,
    Search,
    Plus,
    MoreHorizontal,
    FileText,
    Mail,
    Zap
} from 'lucide-react';

interface BulkPayoutBatch {
    id: string;
    batchName: string;
    description: string;
    totalCreators: number;
    totalAmount: number;
    currency: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
    scheduledFor: string;
    processedAt?: string;
    createdBy: string;
    createdAt: string;
    successCount: number;
    failureCount: number;
    totalFees: number;
    processingLog: ProcessingLogEntry[];
    filters: PayoutFilters;
}

interface CreatorPayout {
    id: string;
    creatorId: string;
    creatorName: string;
    email: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    accountDetails: string;
    status: 'pending' | 'included' | 'excluded' | 'processed' | 'failed';
    reason?: string;
    taxInfo?: {
        country: string;
        taxId?: string;
        withholdingRate: number;
    };
    verificationStatus: 'verified' | 'pending' | 'failed';
}

interface PayoutFilters {
    minAmount: number;
    maxAmount?: number;
    creatorTier: string[];
    categories: string[];
    joinDateAfter?: string;
    joinDateBefore?: string;
    minSales?: number;
    maxSales?: number;
    countries: string[];
    verificationStatus: string[];
}

interface ProcessingLogEntry {
    timestamp: string;
    level: 'info' | 'warning' | 'error' | 'success';
    message: string;
    creatorId?: string;
    details?: any;
}

interface AutomationRule {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    trigger: {
        type: 'schedule' | 'threshold' | 'balance' | 'manual';
        schedule?: string;
        threshold?: number;
        balanceThreshold?: number;
    };
    conditions: PayoutFilters;
    actions: {
        minAmount: number;
        maxAmount?: number;
        paymentMethods: string[];
        notifications: boolean;
    };
    lastTriggered?: string;
    nextExecution?: string;
    executionCount: number;
}

const MOCK_BULK_BATCHES: BulkPayoutBatch[] = [
    {
        id: 'BATCH-001',
        batchName: 'Monthly Payout - October 2025',
        description: 'Scheduled monthly payout for all eligible creators',
        totalCreators: 156,
        totalAmount: 125750.50,
        currency: 'USD',
        status: 'completed',
        scheduledFor: '2025-10-31',
        processedAt: '2025-10-31 14:30:00',
        createdBy: 'admin@platform.com',
        createdAt: '2025-10-30 09:00:00',
        successCount: 154,
        failureCount: 2,
        totalFees: 78.50,
        processingLog: [
            {
                timestamp: '2025-10-31 14:30:00',
                level: 'success',
                message: 'Bulk payout completed successfully',
                details: { totalCreators: 156, successful: 154, failed: 2 }
            }
        ],
        filters: {
            minAmount: 100,
            creatorTier: ['bronze', 'silver', 'gold', 'platinum'],
            categories: ['all'],
            countries: ['US', 'CA', 'GB'],
            verificationStatus: ['verified']
        }
    },
    {
        id: 'BATCH-002',
        batchName: 'High Performers Bonus',
        description: 'Bonus payout for top 25% performing creators',
        totalCreators: 39,
        totalAmount: 45000.00,
        currency: 'USD',
        status: 'processing',
        scheduledFor: '2025-11-02',
        createdBy: 'admin@platform.com',
        createdAt: '2025-11-01 16:45:00',
        successCount: 0,
        failureCount: 0,
        totalFees: 0,
        processingLog: [
            {
                timestamp: '2025-11-01 16:45:00',
                level: 'info',
                message: 'Bulk payout batch created',
                details: { totalCreators: 39 }
            },
            {
                timestamp: '2025-11-01 16:46:00',
                level: 'info',
                message: 'Starting payout processing',
                details: { totalCreators: 39 }
            }
        ],
        filters: {
            minAmount: 500,
            creatorTier: ['gold', 'platinum'],
            categories: ['all'],
            countries: ['US'],
            verificationStatus: ['verified']
        }
    },
    {
        id: 'BATCH-003',
        batchName: 'Weekly Payout Test',
        description: 'Test batch for weekly automated payouts',
        totalCreators: 25,
        totalAmount: 8750.25,
        currency: 'USD',
        status: 'failed',
        scheduledFor: '2025-10-28',
        createdBy: 'system@platform.com',
        createdAt: '2025-10-28 08:00:00',
        successCount: 0,
        failureCount: 25,
        totalFees: 0,
        processingLog: [
            {
                timestamp: '2025-10-28 08:00:00',
                level: 'info',
                message: 'Bulk payout batch created',
                details: { totalCreators: 25 }
            },
            {
                timestamp: '2025-10-28 08:05:00',
                level: 'error',
                message: 'Payment processor API failed',
                details: { error: 'API_RATE_LIMIT_EXCEEDED' }
            }
        ],
        filters: {
            minAmount: 50,
            creatorTier: ['bronze', 'silver'],
            categories: ['all'],
            countries: ['US', 'GB'],
            verificationStatus: ['verified', 'pending']
        }
    }
];

const MOCK_AUTOMATION_RULES: AutomationRule[] = [
    {
        id: 'RULE-001',
        name: 'Weekly Creator Payouts',
        description: 'Automatically process payouts for creators with minimum balance',
        isActive: true,
        trigger: {
            type: 'schedule',
            schedule: '0 9 * * 1' // Every Monday at 9 AM
        },
        conditions: {
            minAmount: 100,
            creatorTier: ['bronze', 'silver', 'gold', 'platinum'],
            categories: ['all'],
            countries: ['US', 'CA', 'GB'],
            verificationStatus: ['verified']
        },
        actions: {
            minAmount: 100,
            paymentMethods: ['bank_transfer', 'paypal'],
            notifications: true
        },
        lastTriggered: '2025-10-28 09:00:00',
        nextExecution: '2025-11-04 09:00:00',
        executionCount: 12
    },
    {
        id: 'RULE-002',
        name: 'High Tier Creator Bonuses',
        description: 'Monthly bonus payouts for platinum creators',
        isActive: true,
        trigger: {
            type: 'schedule',
            schedule: '0 10 1 * *' // First day of month at 10 AM
        },
        conditions: {
            minAmount: 1000,
            creatorTier: ['platinum'],
            categories: ['all'],
            countries: ['all'],
            verificationStatus: ['verified']
        },
        actions: {
            minAmount: 1000,
            paymentMethods: ['bank_transfer'],
            notifications: true
        },
        lastTriggered: '2025-10-01 10:00:00',
        nextExecution: '2025-11-01 10:00:00',
        executionCount: 8
    },
    {
        id: 'RULE-003',
        name: 'Emergency Threshold Payouts',
        description: 'Process payouts when creator balance exceeds threshold',
        isActive: false,
        trigger: {
            type: 'balance',
            balanceThreshold: 5000
        },
        conditions: {
            minAmount: 5000,
            creatorTier: ['gold', 'platinum'],
            categories: ['all'],
            countries: ['US'],
            verificationStatus: ['verified']
        },
        actions: {
            minAmount: 5000,
            paymentMethods: ['bank_transfer'],
            notifications: true
        },
        executionCount: 0
    }
];

export const BulkPaymentProcessing: React.FC = () => {
    const [batches, setBatches] = useState<BulkPayoutBatch[]>(MOCK_BULK_BATCHES);
    const [automationRules, setAutomationRules] = useState<AutomationRule[]>(MOCK_AUTOMATION_RULES);
    const [selectedBatch, setSelectedBatch] = useState<BulkPayoutBatch | null>(null);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showRuleDialog, setShowRuleDialog] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    
    // New batch form state
    const [newBatch, setNewBatch] = useState({
        batchName: '',
        description: '',
        scheduledFor: '',
        filters: {
            minAmount: 100,
            creatorTier: ['bronze', 'silver', 'gold', 'platinum'],
            categories: ['all'],
            countries: ['US', 'CA', 'GB'],
            verificationStatus: ['verified']
        } as PayoutFilters
    });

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
            case 'cancelled':
                return <XCircle className="h-4 w-4 text-gray-500" />;
            default:
                return <AlertTriangle className="h-4 w-4 text-gray-500" />;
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

        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            processing: 'bg-blue-100 text-blue-800',
            completed: 'bg-green-100 text-green-800',
            failed: 'bg-red-100 text-red-800',
            cancelled: 'bg-gray-100 text-gray-800'
        };

        return (
            <Badge className={colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
                {status}
            </Badge>
        );
    };

    const getLogLevelIcon = (level: string) => {
        switch (level) {
            case 'success':
                return <CheckCircle className="h-3 w-3 text-green-500" />;
            case 'error':
                return <XCircle className="h-3 w-3 text-red-500" />;
            case 'warning':
                return <AlertTriangle className="h-3 w-3 text-yellow-500" />;
            case 'info':
            default:
                return <FileText className="h-3 w-3 text-blue-500" />;
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const handleCreateBatch = async () => {
        setLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));

            const newBatchItem: BulkPayoutBatch = {
                id: `BATCH-${String(batches.length + 1).padStart(3, '0')}`,
                batchName: newBatch.batchName,
                description: newBatch.description,
                totalCreators: 0, // Will be calculated
                totalAmount: 0, // Will be calculated
                currency: 'USD',
                status: 'pending',
                scheduledFor: newBatch.scheduledFor,
                createdBy: 'current-user@platform.com',
                createdAt: new Date().toISOString(),
                successCount: 0,
                failureCount: 0,
                totalFees: 0,
                processingLog: [
                    {
                        timestamp: new Date().toISOString(),
                        level: 'info',
                        message: 'Bulk payout batch created',
                        details: { totalCreators: 0 }
                    }
                ],
                filters: newBatch.filters
            };

            setBatches([newBatchItem, ...batches]);
            setShowCreateDialog(false);
            setNewBatch({
                batchName: '',
                description: '',
                scheduledFor: '',
                filters: {
                    minAmount: 100,
                    creatorTier: ['bronze', 'silver', 'gold', 'platinum'],
                    categories: ['all'],
                    countries: ['US', 'CA', 'GB'],
                    verificationStatus: ['verified']
                }
            });

        } catch (error) {
            console.error('Error creating batch:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAutomation = (ruleId: string) => {
        setAutomationRules(automationRules.map(rule => 
            rule.id === ruleId 
                ? { ...rule, isActive: !rule.isActive }
                : rule
        ));
    };

    const filteredBatches = batches.filter(batch => {
        const matchesSearch = batch.batchName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             batch.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Bulk Payment Processing</h2>
                    <p className="text-gray-600">
                        Manage automated payouts and batch processing for multiple creators
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" onClick={() => setShowRuleDialog(true)}>
                        <Settings className="h-4 w-4 mr-2" />
                        Automation Rules
                    </Button>
                    <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Import CSV
                    </Button>
                    <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Create Batch
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Create Bulk Payout Batch</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="batchName">Batch Name</Label>
                                    <Input
                                        id="batchName"
                                        placeholder="e.g., Monthly Payout - November 2025"
                                        value={newBatch.batchName}
                                        onChange={(e) => setNewBatch({...newBatch, batchName: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="description">Description</Label>
                                    <Input
                                        id="description"
                                        placeholder="Brief description of the batch"
                                        value={newBatch.description}
                                        onChange={(e) => setNewBatch({...newBatch, description: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="scheduledFor">Scheduled Date</Label>
                                    <Input
                                        id="scheduledFor"
                                        type="datetime-local"
                                        value={newBatch.scheduledFor}
                                        onChange={(e) => setNewBatch({...newBatch, scheduledFor: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label>Minimum Amount</Label>
                                    <Input
                                        type="number"
                                        placeholder="100"
                                        value={newBatch.filters.minAmount}
                                        onChange={(e) => setNewBatch({
                                            ...newBatch,
                                            filters: {...newBatch.filters, minAmount: parseFloat(e.target.value)}
                                        })}
                                    />
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button 
                                        onClick={handleCreateBatch} 
                                        disabled={loading || !newBatch.batchName || !newBatch.scheduledFor}
                                    >
                                        {loading ? 'Creating...' : 'Create Batch'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Batches</CardTitle>
                        <Zap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {batches.filter(b => b.status === 'pending' || b.status === 'processing').length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Processing or scheduled
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Processed</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(batches.reduce((sum, b) => sum + b.totalAmount, 0))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All time processed
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Automation Rules</CardTitle>
                        <Settings className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {automationRules.filter(r => r.isActive).length}/{automationRules.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Active automation rules
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {batches.length > 0 
                                ? Math.round((batches.filter(b => b.status === 'completed').length / batches.length) * 100)
                                : 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Successful batches
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search batches..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-8"
                                />
                            </div>
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="processing">Processing</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="failed">Failed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Batches Table */}
            <Tabs defaultValue="batches" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="batches">Bulk Batches</TabsTrigger>
                    <TabsTrigger value="automation">Automation Rules</TabsTrigger>
                    <TabsTrigger value="history">Processing History</TabsTrigger>
                </TabsList>

                <TabsContent value="batches">
                    <Card>
                        <CardHeader>
                            <CardTitle>Bulk Payout Batches</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Batch Name</TableHead>
                                        <TableHead>Creators</TableHead>
                                        <TableHead>Total Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Scheduled</TableHead>
                                        <TableHead>Processed</TableHead>
                                        <TableHead>Success Rate</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBatches.map((batch) => (
                                        <TableRow key={batch.id}>
                                            <TableCell className="font-medium">
                                                <div>
                                                    <div className="font-medium">{batch.batchName}</div>
                                                    <div className="text-sm text-gray-500">{batch.description}</div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-1">
                                                    <Users className="h-3 w-3" />
                                                    <span>{batch.totalCreators}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(batch.totalAmount)}
                                                {batch.totalFees > 0 && (
                                                    <div className="text-xs text-gray-500">
                                                        +{formatCurrency(batch.totalFees)} fees
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    {getStatusIcon(batch.status)}
                                                    {getStatusBadge(batch.status)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(batch.scheduledFor).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                {batch.processedAt 
                                                    ? new Date(batch.processedAt).toLocaleDateString()
                                                    : '-'
                                                }
                                            </TableCell>
                                            <TableCell>
                                                {batch.totalCreators > 0 ? (
                                                    <div className="flex items-center space-x-2">
                                                        <Progress 
                                                            value={(batch.successCount / batch.totalCreators) * 100} 
                                                            className="w-16 h-2"
                                                        />
                                                        <span className="text-xs">
                                                            {Math.round((batch.successCount / batch.totalCreators) * 100)}%
                                                        </span>
                                                    </div>
                                                ) : (
                                                    '-'
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end space-x-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        onClick={() => setSelectedBatch(batch)}
                                                    >
                                                        <FileText className="h-4 w-4" />
                                                    </Button>
                                                    {batch.status === 'pending' && (
                                                        <Button variant="outline" size="sm">
                                                            <Play className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    {batch.status === 'processing' && (
                                                        <Button variant="outline" size="sm">
                                                            <Pause className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    <Button variant="outline" size="sm">
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="automation">
                    <Card>
                        <CardHeader>
                            <CardTitle>Automation Rules</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {automationRules.map((rule) => (
                                    <div key={rule.id} className="p-4 border rounded-lg">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-3">
                                                <Checkbox
                                                    checked={rule.isActive}
                                                    onCheckedChange={() => handleToggleAutomation(rule.id)}
                                                />
                                                <div>
                                                    <h4 className="font-medium">{rule.name}</h4>
                                                    <p className="text-sm text-gray-600">{rule.description}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Badge variant={rule.isActive ? 'default' : 'outline'}>
                                                    {rule.isActive ? 'Active' : 'Inactive'}
                                                </Badge>
                                                <Button variant="outline" size="sm">
                                                    <Settings className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="font-medium">Trigger:</span> {rule.trigger.type}
                                                {rule.trigger.schedule && (
                                                    <span className="text-gray-600"> ({rule.trigger.schedule})</span>
                                                )}
                                            </div>
                                            <div>
                                                <span className="font-medium">Executed:</span> {rule.executionCount} times
                                            </div>
                                            <div>
                                                <span className="font-medium">Last Run:</span> {rule.lastTriggered || 'Never'}
                                            </div>
                                            <div>
                                                <span className="font-medium">Next Run:</span> {rule.nextExecution || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="history">
                    <Card>
                        <CardHeader>
                            <CardTitle>Processing History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {batches
                                    .filter(b => b.status === 'completed' || b.status === 'failed')
                                    .map((batch) => (
                                        <div key={batch.id} className="p-4 border rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-medium">{batch.batchName}</h4>
                                                <div className="flex items-center space-x-2">
                                                    {getStatusIcon(batch.status)}
                                                    {getStatusBadge(batch.status)}
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-3">
                                                Processed on {batch.processedAt} | {batch.totalCreators} creators | {formatCurrency(batch.totalAmount)}
                                            </div>
                                            <div className="space-y-1">
                                                {batch.processingLog.map((log, index) => (
                                                    <div key={index} className="flex items-start space-x-2 text-sm">
                                                        {getLogLevelIcon(log.level)}
                                                        <span className="flex-1">{log.message}</span>
                                                        <span className="text-gray-500">
                                                            {new Date(log.timestamp).toLocaleTimeString()}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Batch Details Dialog */}
            {selectedBatch && (
                <Dialog open={!!selectedBatch} onOpenChange={() => setSelectedBatch(null)}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Batch Details - {selectedBatch.batchName}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                            {/* Overview */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <div className="flex items-center space-x-2 mt-1">
                                        {getStatusIcon(selectedBatch.status)}
                                        {getStatusBadge(selectedBatch.status)}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Total Creators</Label>
                                    <p className="text-lg font-semibold">{selectedBatch.totalCreators}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Total Amount</Label>
                                    <p className="text-lg font-semibold">{formatCurrency(selectedBatch.totalAmount)}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Processing Fees</Label>
                                    <p className="text-lg font-semibold">{formatCurrency(selectedBatch.totalFees)}</p>
                                </div>
                            </div>

                            {/* Processing Log */}
                            <div>
                                <Label className="text-sm font-medium">Processing Log</Label>
                                <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                                    {selectedBatch.processingLog.map((log, index) => (
                                        <div key={index} className="flex items-start space-x-3 p-2 border rounded">
                                            {getLogLevelIcon(log.level)}
                                            <div className="flex-1">
                                                <p className="text-sm">{log.message}</p>
                                                {log.details && (
                                                    <pre className="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded">
                                                        {JSON.stringify(log.details, null, 2)}
                                                    </pre>
                                                )}
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Filters */}
                            <div>
                                <Label className="text-sm font-medium">Applied Filters</Label>
                                <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm">
                                    <div>Minimum Amount: {formatCurrency(selectedBatch.filters.minAmount)}</div>
                                    <div>Tiers: {selectedBatch.filters.creatorTier.join(', ')}</div>
                                    <div>Countries: {selectedBatch.filters.countries.join(', ')}</div>
                                    <div>Verification: {selectedBatch.filters.verificationStatus.join(', ')}</div>
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};
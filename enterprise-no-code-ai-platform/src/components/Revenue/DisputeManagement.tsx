import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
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
    AlertTriangle, 
    MessageCircle, 
    Clock,
    CheckCircle,
    XCircle,
    RefreshCw,
    DollarSign,
    User,
    Calendar,
    FileText,
    MoreHorizontal,
    Send,
    Eye,
    Filter,
    Search,
    Plus
} from 'lucide-react';

interface Dispute {
    id: string;
    transactionId: string;
    transactionReference: string;
    disputeType: 'refund' | 'chargeback' | 'fraud' | 'quality_issue' | 'service_not_received' | 'duplicate_charge';
    reason: string;
    amount: number;
    currency: string;
    status: 'open' | 'investigating' | 'resolved' | 'closed' | 'escalated';
    openedBy: {
        id: string;
        name: string;
        email: string;
        role: 'customer' | 'creator' | 'admin';
    };
    assignedTo?: {
        id: string;
        name: string;
        email: string;
    };
    resolution?: string;
    refundAmount?: number;
    resolutionDate?: string;
    createdAt: string;
    updatedAt: string;
    evidence: DisputeEvidence[];
    communications: DisputeCommunication[];
    timeline: DisputeEvent[];
    priority: 'low' | 'medium' | 'high' | 'urgent';
    metadata: {
        paymentMethod?: string;
        contentTitle?: string;
        buyerInfo?: {
            name: string;
            email: string;
        };
        creatorInfo?: {
            name: string;
            email: string;
        };
    };
}

interface DisputeEvidence {
    id: string;
    type: 'screenshot' | 'document' | 'email' | 'chat_log' | 'video';
    title: string;
    description: string;
    fileUrl?: string;
    uploadedBy: string;
    uploadedAt: string;
}

interface DisputeCommunication {
    id: string;
    author: {
        id: string;
        name: string;
        role: 'customer' | 'creator' | 'support' | 'admin';
    };
    message: string;
    type: 'comment' | 'resolution' | 'evidence' | 'status_update';
    createdAt: string;
    attachments?: string[];
}

interface DisputeEvent {
    id: string;
    type: 'created' | 'assigned' | 'status_change' | 'evidence_added' | 'communication' | 'resolved';
    description: string;
    timestamp: string;
    user?: {
        id: string;
        name: string;
    };
}

interface DisputeStats {
    total: number;
    open: number;
    investigating: number;
    resolved: number;
    closed: number;
    escalated: number;
    averageResolutionTime: number; // in hours
    totalRefundAmount: number;
    resolutionRate: number; // percentage
}

const MOCK_DISPUTES: Dispute[] = [
    {
        id: 'DSP-001',
        transactionId: 'TXN-12345',
        transactionReference: 'TXN-12345',
        disputeType: 'quality_issue',
        reason: 'The AI model provided does not match the description. The quality is significantly lower than advertised.',
        amount: 1500.00,
        currency: 'USD',
        status: 'investigating',
        openedBy: {
            id: 'user-123',
            name: 'John Customer',
            email: 'customer@example.com',
            role: 'customer'
        },
        assignedTo: {
            id: 'admin-456',
            name: 'Sarah Support',
            email: 'support@platform.com'
        },
        createdAt: '2025-10-28',
        updatedAt: '2025-10-30',
        priority: 'high',
        metadata: {
            paymentMethod: 'Credit Card',
            contentTitle: 'Advanced AI Model Bundle',
            buyerInfo: {
                name: 'John Customer',
                email: 'customer@example.com'
            },
            creatorInfo: {
                name: 'AI Creator',
                email: 'creator@platform.com'
            }
        },
        evidence: [
            {
                id: 'evidence-1',
                type: 'screenshot',
                title: 'Product Description Screenshot',
                description: 'Screenshot showing the advertised features',
                uploadedBy: 'John Customer',
                uploadedAt: '2025-10-28'
            }
        ],
        communications: [
            {
                id: 'comm-1',
                author: {
                    id: 'user-123',
                    name: 'John Customer',
                    role: 'customer'
                },
                message: 'I received the model but it doesn\'t work as described. The accuracy is much lower than promised.',
                type: 'comment',
                createdAt: '2025-10-28 14:30'
            }
        ],
        timeline: [
            {
                id: 'event-1',
                type: 'created',
                description: 'Dispute opened by customer',
                timestamp: '2025-10-28 14:30',
                user: {
                    id: 'user-123',
                    name: 'John Customer'
                }
            },
            {
                id: 'event-2',
                type: 'assigned',
                description: 'Dispute assigned to Sarah Support',
                timestamp: '2025-10-28 15:00',
                user: {
                    id: 'admin-456',
                    name: 'Sarah Support'
                }
            }
        ]
    },
    {
        id: 'DSP-002',
        transactionId: 'TXN-12346',
        transactionReference: 'TXN-12346',
        disputeType: 'refund',
        reason: 'I accidentally purchased the wrong model and need a refund.',
        amount: 800.50,
        currency: 'USD',
        status: 'resolved',
        openedBy: {
            id: 'user-124',
            name: 'Jane Smith',
            email: 'jane@example.com',
            role: 'customer'
        },
        assignedTo: {
            id: 'admin-457',
            name: 'Mike Support',
            email: 'mike@platform.com'
        },
        resolution: 'Refund processed successfully to original payment method.',
        refundAmount: 800.50,
        resolutionDate: '2025-10-29',
        createdAt: '2025-10-27',
        updatedAt: '2025-10-29',
        priority: 'medium',
        metadata: {
            paymentMethod: 'PayPal',
            contentTitle: 'Data Analytics Dashboard',
            buyerInfo: {
                name: 'Jane Smith',
                email: 'jane@example.com'
            }
        },
        evidence: [],
        communications: [
            {
                id: 'comm-2',
                author: {
                    id: 'admin-457',
                    name: 'Mike Support',
                    role: 'support'
                },
                message: 'Refund processed. Amount will appear in your PayPal account within 3-5 business days.',
                type: 'resolution',
                createdAt: '2025-10-29 10:00'
            }
        ],
        timeline: [
            {
                id: 'event-3',
                type: 'created',
                description: 'Dispute opened by customer',
                timestamp: '2025-10-27 09:15',
                user: {
                    id: 'user-124',
                    name: 'Jane Smith'
                }
            },
            {
                id: 'event-4',
                type: 'resolved',
                description: 'Dispute resolved with full refund',
                timestamp: '2025-10-29 10:00',
                user: {
                    id: 'admin-457',
                    name: 'Mike Support'
                }
            }
        ]
    },
    {
        id: 'DSP-003',
        transactionId: 'TXN-12347',
        transactionReference: 'TXN-12347',
        disputeType: 'fraud',
        reason: 'Unauthorized transaction on my credit card.',
        amount: 2500.00,
        currency: 'USD',
        status: 'escalated',
        openedBy: {
            id: 'user-125',
            name: 'Bob Johnson',
            email: 'bob@example.com',
            role: 'customer'
        },
        assignedTo: {
            id: 'admin-458',
            name: 'Lisa Admin',
            email: 'lisa@platform.com'
        },
        createdAt: '2025-10-26',
        updatedAt: '2025-10-31',
        priority: 'urgent',
        metadata: {
            paymentMethod: 'Credit Card',
            contentTitle: 'Enterprise AI Suite',
            buyerInfo: {
                name: 'Bob Johnson',
                email: 'bob@example.com'
            }
        },
        evidence: [],
        communications: [],
        timeline: [
            {
                id: 'event-5',
                type: 'created',
                description: 'Dispute opened - potential fraud case',
                timestamp: '2025-10-26 16:45',
                user: {
                    id: 'user-125',
                    name: 'Bob Johnson'
                }
            },
            {
                id: 'event-6',
                type: 'escalated',
                description: 'Case escalated to senior management',
                timestamp: '2025-10-31 11:30',
                user: {
                    id: 'admin-458',
                    name: 'Lisa Admin'
                }
            }
        ]
    }
];

const MOCK_STATS: DisputeStats = {
    total: 15,
    open: 3,
    investigating: 5,
    resolved: 6,
    closed: 1,
    escalated: 0,
    averageResolutionTime: 36.5,
    totalRefundAmount: 2850.25,
    resolutionRate: 85.7
};

export const DisputeManagement: React.FC = () => {
    const [disputes, setDisputes] = useState<Dispute[]>(MOCK_DISPUTES);
    const [stats, setStats] = useState<DisputeStats>(MOCK_STATS);
    const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    
    // New dispute form state
    const [newDispute, setNewDispute] = useState({
        transactionId: '',
        disputeType: 'refund' as Dispute['disputeType'],
        reason: '',
        amount: 0
    });

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'open':
                return <AlertTriangle className="h-4 w-4 text-orange-500" />;
            case 'investigating':
                return <Clock className="h-4 w-4 text-blue-500" />;
            case 'resolved':
                return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'closed':
                return <XCircle className="h-4 w-4 text-gray-500" />;
            case 'escalated':
                return <AlertTriangle className="h-4 w-4 text-red-500" />;
            default:
                return <Clock className="h-4 w-4 text-gray-500" />;
        }
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            open: 'secondary',
            investigating: 'default',
            resolved: 'default',
            closed: 'outline',
            escalated: 'destructive'
        } as const;

        const colors = {
            open: 'bg-orange-100 text-orange-800',
            investigating: 'bg-blue-100 text-blue-800',
            resolved: 'bg-green-100 text-green-800',
            closed: 'bg-gray-100 text-gray-800',
            escalated: 'bg-red-100 text-red-800'
        };

        return (
            <Badge className={colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
                {status}
            </Badge>
        );
    };

    const getPriorityBadge = (priority: string) => {
        const colors = {
            low: 'bg-green-100 text-green-800',
            medium: 'bg-yellow-100 text-yellow-800',
            high: 'bg-orange-100 text-orange-800',
            urgent: 'bg-red-100 text-red-800'
        };

        return (
            <Badge className={colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
                {priority.toUpperCase()}
            </Badge>
        );
    };

    const getDisputeTypeLabel = (type: string) => {
        const labels = {
            refund: 'Refund Request',
            chargeback: 'Chargeback',
            fraud: 'Fraud Investigation',
            quality_issue: 'Quality Issue',
            service_not_received: 'Service Not Received',
            duplicate_charge: 'Duplicate Charge'
        };
        return labels[type as keyof typeof labels] || type;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const filteredDisputes = disputes.filter(dispute => {
        const matchesSearch = 
            dispute.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dispute.transactionReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dispute.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dispute.openedBy.name.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || dispute.status === statusFilter;
        const matchesType = typeFilter === 'all' || dispute.disputeType === typeFilter;
        
        return matchesSearch && matchesStatus && matchesType;
    });

    const handleCreateDispute = async () => {
        setLoading(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            const newDisputeItem: Dispute = {
                id: `DSP-${String(disputes.length + 1).padStart(3, '0')}`,
                transactionId: newDispute.transactionId,
                transactionReference: newDispute.transactionId,
                disputeType: newDispute.disputeType,
                reason: newDispute.reason,
                amount: newDispute.amount,
                currency: 'USD',
                status: 'open',
                openedBy: {
                    id: 'current-user',
                    name: 'Current User',
                    email: 'user@platform.com',
                    role: 'customer'
                },
                createdAt: new Date().toISOString().split('T')[0],
                updatedAt: new Date().toISOString().split('T')[0],
                priority: 'medium',
                metadata: {},
                evidence: [],
                communications: [],
                timeline: [
                    {
                        id: `event-${Date.now()}`,
                        type: 'created',
                        description: 'Dispute opened',
                        timestamp: new Date().toISOString(),
                        user: {
                            id: 'current-user',
                            name: 'Current User'
                        }
                    }
                ]
            };

            setDisputes([newDisputeItem, ...disputes]);
            setShowCreateDialog(false);
            setNewDispute({
                transactionId: '',
                disputeType: 'refund',
                reason: '',
                amount: 0
            });

        } catch (error) {
            console.error('Error creating dispute:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateDisputeStatus = (disputeId: string, newStatus: Dispute['status']) => {
        setDisputes(disputes.map(dispute => 
            dispute.id === disputeId 
                ? { 
                    ...dispute, 
                    status: newStatus,
                    updatedAt: new Date().toISOString().split('T')[0]
                  }
                : dispute
        ));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Dispute Management</h2>
                    <p className="text-gray-600">
                        Handle refunds, chargebacks, and customer disputes
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                New Dispute
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Dispute</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="transactionId">Transaction ID</Label>
                                    <Input
                                        id="transactionId"
                                        placeholder="Enter transaction ID"
                                        value={newDispute.transactionId}
                                        onChange={(e) => setNewDispute({...newDispute, transactionId: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="disputeType">Dispute Type</Label>
                                    <Select value={newDispute.disputeType} onValueChange={(value: any) => setNewDispute({...newDispute, disputeType: value})}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="refund">Refund Request</SelectItem>
                                            <SelectItem value="chargeback">Chargeback</SelectItem>
                                            <SelectItem value="fraud">Fraud Investigation</SelectItem>
                                            <SelectItem value="quality_issue">Quality Issue</SelectItem>
                                            <SelectItem value="service_not_received">Service Not Received</SelectItem>
                                            <SelectItem value="duplicate_charge">Duplicate Charge</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="amount">Disputed Amount</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        placeholder="Enter amount"
                                        value={newDispute.amount || ''}
                                        onChange={(e) => setNewDispute({...newDispute, amount: parseFloat(e.target.value) || 0})}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="reason">Reason</Label>
                                    <Textarea
                                        id="reason"
                                        placeholder="Describe the issue in detail"
                                        value={newDispute.reason}
                                        onChange={(e) => setNewDispute({...newDispute, reason: e.target.value})}
                                    />
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button 
                                        onClick={handleCreateDispute} 
                                        disabled={loading || !newDispute.transactionId || !newDispute.reason}
                                    >
                                        {loading ? 'Creating...' : 'Create Dispute'}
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
                        <CardTitle className="text-sm font-medium">Total Disputes</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.resolutionRate.toFixed(1)}% resolution rate
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.open + stats.investigating}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.escalated} escalated
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
                        <RefreshCw className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.averageResolutionTime}h</div>
                        <p className="text-xs text-muted-foreground">
                            Average handling time
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Refunds</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats.totalRefundAmount)}</div>
                        <p className="text-xs text-muted-foreground">
                            Refunded amount
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search disputes..."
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
                                <SelectItem value="open">Open</SelectItem>
                                <SelectItem value="investigating">Investigating</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                                <SelectItem value="escalated">Escalated</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="refund">Refund</SelectItem>
                                <SelectItem value="chargeback">Chargeback</SelectItem>
                                <SelectItem value="fraud">Fraud</SelectItem>
                                <SelectItem value="quality_issue">Quality Issue</SelectItem>
                                <SelectItem value="service_not_received">Service Not Received</SelectItem>
                                <SelectItem value="duplicate_charge">Duplicate Charge</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Disputes Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Disputes ({filteredDisputes.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Dispute ID</TableHead>
                                <TableHead>Transaction</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredDisputes.map((dispute) => (
                                <TableRow key={dispute.id}>
                                    <TableCell className="font-medium">
                                        {dispute.id}
                                    </TableCell>
                                    <TableCell>
                                        {dispute.transactionReference}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {getDisputeTypeLabel(dispute.disputeType)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {formatCurrency(dispute.amount)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center space-x-2">
                                            {getStatusIcon(dispute.status)}
                                            {getStatusBadge(dispute.status)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {getPriorityBadge(dispute.priority)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center space-x-2">
                                            <User className="h-4 w-4 text-gray-500" />
                                            <span>{dispute.openedBy.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {new Date(dispute.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => setSelectedDispute(dispute)}>
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    View Details
                                                </DropdownMenuItem>
                                                {dispute.status === 'open' && (
                                                    <DropdownMenuItem onClick={() => handleUpdateDisputeStatus(dispute.id, 'investigating')}>
                                                        <MessageCircle className="h-4 w-4 mr-2" />
                                                        Start Investigation
                                                    </DropdownMenuItem>
                                                )}
                                                {dispute.status === 'investigating' && (
                                                    <DropdownMenuItem onClick={() => handleUpdateDisputeStatus(dispute.id, 'resolved')}>
                                                        <CheckCircle className="h-4 w-4 mr-2" />
                                                        Mark Resolved
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem disabled={dispute.status !== 'open'}>
                                                    <Send className="h-4 w-4 mr-2" />
                                                    Escalate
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

            {/* Dispute Details Dialog */}
            {selectedDispute && (
                <Dialog open={!!selectedDispute} onOpenChange={() => setSelectedDispute(null)}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Dispute Details - {selectedDispute.id}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                            {/* Basic Information */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Transaction Reference</Label>
                                    <p className="text-lg">{selectedDispute.transactionReference}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Amount</Label>
                                    <p className="text-lg font-semibold">
                                        {formatCurrency(selectedDispute.amount)}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Dispute Type</Label>
                                    <Badge variant="outline" className="mt-1">
                                        {getDisputeTypeLabel(selectedDispute.disputeType)}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <div className="flex items-center space-x-2 mt-1">
                                        {getStatusIcon(selectedDispute.status)}
                                        {getStatusBadge(selectedDispute.status)}
                                    </div>
                                </div>
                            </div>

                            {/* Reason */}
                            <div>
                                <Label className="text-sm font-medium">Reason</Label>
                                <p className="mt-1 p-3 bg-gray-50 rounded-lg">
                                    {selectedDispute.reason}
                                </p>
                            </div>

                            {/* Customer and Assignment Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Customer</Label>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <User className="h-4 w-4" />
                                        <span>{selectedDispute.openedBy.name}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 ml-6">
                                        {selectedDispute.openedBy.email}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Assigned To</Label>
                                    {selectedDispute.assignedTo ? (
                                        <div className="flex items-center space-x-2 mt-1">
                                            <User className="h-4 w-4" />
                                            <span>{selectedDispute.assignedTo.name}</span>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 mt-1">Not assigned</p>
                                    )}
                                </div>
                            </div>

                            {/* Timeline */}
                            <div>
                                <Label className="text-sm font-medium">Timeline</Label>
                                <div className="mt-2 space-y-2">
                                    {selectedDispute.timeline.map((event) => (
                                        <div key={event.id} className="flex items-start space-x-3">
                                            <div className="flex-shrink-0">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">{event.description}</p>
                                                <p className="text-xs text-gray-500">
                                                    {event.timestamp}
                                                    {event.user && ` by ${event.user.name}`}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Evidence */}
                            {selectedDispute.evidence.length > 0 && (
                                <div>
                                    <Label className="text-sm font-medium">Evidence</Label>
                                    <div className="mt-2 space-y-2">
                                        {selectedDispute.evidence.map((evidence) => (
                                            <div key={evidence.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">{evidence.title}</span>
                                                    <Badge variant="outline">{evidence.type}</Badge>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {evidence.description}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Uploaded by {evidence.uploadedBy} on {evidence.uploadedAt}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Communications */}
                            {selectedDispute.communications.length > 0 && (
                                <div>
                                    <Label className="text-sm font-medium">Communications</Label>
                                    <div className="mt-2 space-y-3">
                                        {selectedDispute.communications.map((comm) => (
                                            <div key={comm.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="font-medium">{comm.author.name}</span>
                                                    <Badge variant="outline">{comm.author.role}</Badge>
                                                </div>
                                                <p className="text-sm">{comm.message}</p>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    {comm.createdAt}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Resolution */}
                            {selectedDispute.resolution && (
                                <div>
                                    <Label className="text-sm font-medium">Resolution</Label>
                                    <div className="mt-1 p-3 bg-green-50 border border-green-200 rounded-lg">
                                        <p>{selectedDispute.resolution}</p>
                                        {selectedDispute.refundAmount && (
                                            <p className="text-sm font-medium mt-2">
                                                Refund Amount: {formatCurrency(selectedDispute.refundAmount)}
                                            </p>
                                        )}
                                        {selectedDispute.resolutionDate && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Resolved on {new Date(selectedDispute.resolutionDate).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-end space-x-2 pt-4 border-t">
                                {selectedDispute.status === 'open' && (
                                    <Button onClick={() => handleUpdateDisputeStatus(selectedDispute.id, 'investigating')}>
                                        Start Investigation
                                    </Button>
                                )}
                                {selectedDispute.status === 'investigating' && (
                                    <Button onClick={() => handleUpdateDisputeStatus(selectedDispute.id, 'resolved')}>
                                        Mark Resolved
                                    </Button>
                                )}
                                <Button variant="outline">
                                    Add Note
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { 
    FileText, 
    Download, 
    Calendar,
    DollarSign,
    TrendingUp,
    AlertCircle,
    CheckCircle,
    Clock,
    Calculator,
    FileSpreadsheet,
    FileX,
    Upload,
    Eye,
    Send,
    RefreshCw
} from 'lucide-react';

interface TaxReport {
    id: string;
    reportType: 'annual' | 'quarterly' | 'monthly';
    taxYear: number;
    taxQuarter?: number;
    period: {
        startDate: string;
        endDate: string;
    };
    totalRevenue: number;
    totalCommission: number;
    totalProcessingFees: number;
    netRevenue: number;
    taxWithholding: number;
    status: 'draft' | 'finalized' | 'filed';
    createdAt: string;
    updatedAt: string;
    downloadUrl?: string;
    filingDeadline: string;
    taxJurisdiction: string;
}

interface TaxSummary {
    grossIncome: number;
    businessExpenses: number;
    taxableIncome: number;
    estimatedTaxOwed: number;
    quarterlyPayments: number;
    refundsDue: number;
    netTaxLiability: number;
}

interface TaxCategory {
    name: string;
    amount: number;
    percentage: number;
    description: string;
}

const MOCK_TAX_REPORTS: TaxReport[] = [
    {
        id: 'TAX-2024-Q4',
        reportType: 'quarterly',
        taxYear: 2024,
        taxQuarter: 4,
        period: {
            startDate: '2024-10-01',
            endDate: '2024-12-31'
        },
        totalRevenue: 47500.00,
        totalCommission: 7125.00,
        totalProcessingFees: 1425.00,
        netRevenue: 38950.00,
        taxWithholding: 1950.00,
        status: 'draft',
        createdAt: '2025-01-15',
        updatedAt: '2025-01-15',
        filingDeadline: '2025-01-31',
        taxJurisdiction: 'United States'
    },
    {
        id: 'TAX-2024-Q3',
        reportType: 'quarterly',
        taxYear: 2024,
        taxQuarter: 3,
        period: {
            startDate: '2024-07-01',
            endDate: '2024-09-30'
        },
        totalRevenue: 52100.50,
        totalCommission: 7815.08,
        totalProcessingFees: 1563.02,
        netRevenue: 42722.40,
        taxWithholding: 2136.12,
        status: 'filed',
        createdAt: '2024-10-15',
        updatedAt: '2024-10-28',
        downloadUrl: '/downloads/TAX-2024-Q3.pdf',
        filingDeadline: '2024-10-31',
        taxJurisdiction: 'United States'
    },
    {
        id: 'TAX-2024-ANNUAL',
        reportType: 'annual',
        taxYear: 2024,
        period: {
            startDate: '2024-01-01',
            endDate: '2024-12-31'
        },
        totalRevenue: 195750.25,
        totalCommission: 29362.54,
        totalProcessingFees: 5872.51,
        netRevenue: 160515.20,
        taxWithholding: 8025.76,
        status: 'draft',
        createdAt: '2025-01-15',
        updatedAt: '2025-01-15',
        filingDeadline: '2025-04-15',
        taxJurisdiction: 'United States'
    }
];

const MOCK_TAX_SUMMARY: TaxSummary = {
    grossIncome: 195750.25,
    businessExpenses: 5000.00,
    taxableIncome: 190750.25,
    estimatedTaxOwed: 38150.05,
    quarterlyPayments: 32450.00,
    refundsDue: 5700.05,
    netTaxLiability: 0
};

const MOCK_TAX_CATEGORIES: TaxCategory[] = [
    {
        name: 'Business Income',
        amount: 195750.25,
        percentage: 100,
        description: 'Total platform revenue'
    },
    {
        name: 'Platform Commission',
        amount: -29362.54,
        percentage: -15,
        description: 'Platform fees and commissions'
    },
    {
        name: 'Processing Fees',
        amount: -5872.51,
        percentage: -3,
        description: 'Payment processing fees'
    },
    {
        name: 'Tax Withholding',
        amount: -8025.76,
        percentage: -4.1,
        description: 'Estimated tax withholding'
    },
    {
        name: 'Business Expenses',
        amount: -5000.00,
        percentage: -2.6,
        description: 'Deductible business expenses'
    }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

export const TaxReporting: React.FC = () => {
    const [reports, setReports] = useState<TaxReport[]>(MOCK_TAX_REPORTS);
    const [selectedReport, setSelectedReport] = useState<TaxReport | null>(null);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [newReportType, setNewReportType] = useState<'annual' | 'quarterly' | 'monthly'>('quarterly');
    const [newReportYear, setNewReportYear] = useState(2024);
    const [newReportQuarter, setNewReportQuarter] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleGenerateReport = async () => {
        setLoading(true);
        try {
            // Simulate API call to generate report
            await new Promise(resolve => setTimeout(resolve, 3000));

            const reportId = `TAX-${newReportYear}-${newReportType === 'quarterly' ? `Q${newReportQuarter}` : newReportType === 'monthly' ? `M${new Date().getMonth() + 1}` : 'ANNUAL'}`;
            
            const newReport: TaxReport = {
                id: reportId,
                reportType: newReportType,
                taxYear: newReportYear,
                taxQuarter: newReportType === 'quarterly' ? newReportQuarter : undefined,
                period: {
                    startDate: getPeriodStartDate(newReportType, newReportYear, newReportQuarter),
                    endDate: getPeriodEndDate(newReportType, newReportYear, newReportQuarter)
                },
                totalRevenue: 0,
                totalCommission: 0,
                totalProcessingFees: 0,
                netRevenue: 0,
                taxWithholding: 0,
                status: 'draft',
                createdAt: new Date().toISOString().split('T')[0],
                updatedAt: new Date().toISOString().split('T')[0],
                filingDeadline: getFilingDeadline(newReportType, newReportYear, newReportQuarter),
                taxJurisdiction: 'United States'
            };

            setReports([newReport, ...reports]);
            setShowCreateDialog(false);
        } catch (error) {
            console.error('Error generating report:', error);
        } finally {
            setLoading(false);
        }
    };

    const getPeriodStartDate = (type: string, year: number, quarter?: number): string => {
        if (type === 'annual') return `${year}-01-01`;
        if (type === 'quarterly' && quarter) {
            const month = (quarter - 1) * 3;
            return `${year}-${String(month + 1).padStart(2, '0')}-01`;
        }
        return `${year}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`;
    };

    const getPeriodEndDate = (type: string, year: number, quarter?: number): string => {
        if (type === 'annual') return `${year}-12-31`;
        if (type === 'quarterly' && quarter) {
            const month = quarter * 3;
            const lastDay = new Date(year, month, 0).getDate();
            return `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        }
        const lastDay = new Date(year, new Date().getMonth() + 1, 0).getDate();
        return `${year}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    };

    const getFilingDeadline = (type: string, year: number, quarter?: number): string => {
        if (type === 'annual') return `${year + 1}-04-15`;
        if (type === 'quarterly' && quarter) {
            return `${year + 1}-01-31`; // Q4 deadline is Jan 31 of following year
        }
        return `${year}-04-15`;
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'draft':
                return <Clock className="h-4 w-4 text-yellow-500" />;
            case 'finalized':
                return <CheckCircle className="h-4 w-4 text-blue-500" />;
            case 'filed':
                return <FileText className="h-4 w-4 text-green-500" />;
            default:
                return <AlertCircle className="h-4 w-4 text-gray-500" />;
        }
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            draft: 'secondary',
            finalized: 'default',
            filed: 'default'
        } as const;

        const colors = {
            draft: 'bg-yellow-100 text-yellow-800',
            finalized: 'bg-blue-100 text-blue-800',
            filed: 'bg-green-100 text-green-800'
        };

        return (
            <Badge className={colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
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

    const formatPercentage = (value: number) => {
        return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
    };

    const getQuarterLabel = (quarter: number) => {
        const quarters = {
            1: 'Q1 (Jan-Mar)',
            2: 'Q2 (Apr-Jun)',
            3: 'Q3 (Jul-Sep)',
            4: 'Q4 (Oct-Dec)'
        };
        return quarters[quarter as keyof typeof quarters] || '';
    };

    const daysUntilDeadline = (deadline: string) => {
        const today = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">Tax Reporting & Compliance</h2>
                    <p className="text-gray-600">
                        Generate tax reports and manage compliance documentation
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Import Data
                    </Button>
                    <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                        <DialogTrigger asChild>
                            <Button>
                                <FileText className="h-4 w-4 mr-2" />
                                Generate Report
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Generate New Tax Report</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="reportType">Report Type</Label>
                                    <Select value={newReportType} onValueChange={(value: any) => setNewReportType(value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="annual">Annual Report</SelectItem>
                                            <SelectItem value="quarterly">Quarterly Report</SelectItem>
                                            <SelectItem value="monthly">Monthly Report</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="taxYear">Tax Year</Label>
                                    <Input
                                        id="taxYear"
                                        type="number"
                                        value={newReportYear}
                                        onChange={(e) => setNewReportYear(parseInt(e.target.value))}
                                    />
                                </div>
                                {newReportType === 'quarterly' && (
                                    <div>
                                        <Label htmlFor="taxQuarter">Quarter</Label>
                                        <Select value={newReportQuarter.toString()} onValueChange={(value) => setNewReportQuarter(parseInt(value))}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Q1 (Jan-Mar)</SelectItem>
                                                <SelectItem value="2">Q2 (Apr-Jun)</SelectItem>
                                                <SelectItem value="3">Q3 (Jul-Sep)</SelectItem>
                                                <SelectItem value="4">Q4 (Oct-Dec)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleGenerateReport} disabled={loading}>
                                        {loading ? 'Generating...' : 'Generate Report'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Tax Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Gross Income</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(MOCK_TAX_SUMMARY.grossIncome)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Total platform revenue
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Taxable Income</CardTitle>
                        <Calculator className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(MOCK_TAX_SUMMARY.taxableIncome)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            After deductions
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Estimated Tax Owed</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(MOCK_TAX_SUMMARY.estimatedTaxOwed)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {formatCurrency(MOCK_TAX_SUMMARY.quarterlyPayments)} paid
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Refunds Due</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {formatCurrency(MOCK_TAX_SUMMARY.refundsDue)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            From overpayment
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Tax Reports */}
            <Tabs defaultValue="reports" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="reports">Tax Reports</TabsTrigger>
                    <TabsTrigger value="summary">Tax Summary</TabsTrigger>
                    <TabsTrigger value="compliance">Compliance</TabsTrigger>
                </TabsList>

                <TabsContent value="reports">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>Tax Reports</CardTitle>
                                <Button variant="outline" size="sm">
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Refresh
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Report ID</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Period</TableHead>
                                        <TableHead>Total Revenue</TableHead>
                                        <TableHead>Net Revenue</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Deadline</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reports.map((report) => (
                                        <TableRow key={report.id}>
                                            <TableCell className="font-medium">
                                                {report.id}
                                            </TableCell>
                                            <TableCell>
                                                <div className="capitalize">
                                                    {report.reportType}
                                                    {report.taxQuarter && ` ${getQuarterLabel(report.taxQuarter)}`}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    {new Date(report.period.startDate).toLocaleDateString()} - 
                                                    {new Date(report.period.endDate).toLocaleDateString()}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(report.totalRevenue)}
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(report.netRevenue)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    {getStatusIcon(report.status)}
                                                    {getStatusBadge(report.status)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className={`text-sm ${daysUntilDeadline(report.filingDeadline) < 30 ? 'text-red-600' : 'text-gray-600'}`}>
                                                    {new Date(report.filingDeadline).toLocaleDateString()}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {daysUntilDeadline(report.filingDeadline)} days left
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end space-x-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        onClick={() => setSelectedReport(report)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {report.status === 'draft' && (
                                                        <Button variant="outline" size="sm">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    {report.downloadUrl && (
                                                        <Button variant="outline" size="sm">
                                                            <FileSpreadsheet className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="summary">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Tax Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={MOCK_TAX_CATEGORIES}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                        <YAxis />
                                        <Tooltip formatter={(value: any) => formatCurrency(value)} />
                                        <Bar dataKey="amount" fill="#8884d8" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Tax Categories</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {MOCK_TAX_CATEGORIES.map((category, index) => (
                                        <div key={index} className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-2">
                                                    <div 
                                                        className="w-3 h-3 rounded-full" 
                                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                                    />
                                                    <span className="font-medium">{category.name}</span>
                                                </div>
                                                <p className="text-xs text-gray-600 ml-5">
                                                    {category.description}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-semibold">
                                                    {formatCurrency(category.amount)}
                                                </div>
                                                <div className="text-xs text-gray-600">
                                                    {formatPercentage(category.percentage)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Tax Liability Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Gross Income</p>
                                    <p className="text-2xl font-bold">
                                        {formatCurrency(MOCK_TAX_SUMMARY.grossIncome)}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Deductions</p>
                                    <p className="text-2xl font-bold text-red-600">
                                        -{formatCurrency(MOCK_TAX_SUMMARY.businessExpenses)}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm text-gray-600">Taxable Income</p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {formatCurrency(MOCK_TAX_SUMMARY.taxableIncome)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="compliance">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Filing Deadlines</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <Calendar className="h-5 w-5 text-blue-500" />
                                            <div>
                                                <p className="font-medium">Annual Tax Return</p>
                                                <p className="text-sm text-gray-600">Due: April 15, 2025</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium">
                                                {daysUntilDeadline('2025-04-15')} days remaining
                                            </p>
                                            <Progress value={75} className="w-24 mt-1" />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <FileText className="h-5 w-5 text-yellow-500" />
                                            <div>
                                                <p className="font-medium">Q4 2024 Quarterly Report</p>
                                                <p className="text-sm text-gray-600">Due: January 31, 2025</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <Badge className="bg-red-100 text-red-800">
                                                {daysUntilDeadline('2025-01-31')} days remaining
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Compliance Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span>Tax Identification Verified</span>
                                        <div className="flex items-center space-x-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <Badge className="bg-green-100 text-green-800">Complete</Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>1099 Form Submission</span>
                                        <div className="flex items-center space-x-2">
                                            <Clock className="h-4 w-4 text-yellow-500" />
                                            <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Quarterly Estimated Payments</span>
                                        <div className="flex items-center space-x-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <Badge className="bg-green-100 text-green-800">Up to Date</Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>International Tax Compliance</span>
                                        <div className="flex items-center space-x-2">
                                            <AlertCircle className="h-4 w-4 text-blue-500" />
                                            <Badge className="bg-blue-100 text-blue-800">Not Required</Badge>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Report Details Dialog */}
            {selectedReport && (
                <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle>Tax Report Details - {selectedReport.id}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Report Type</Label>
                                    <p className="text-lg font-semibold capitalize">
                                        {selectedReport.reportType}
                                        {selectedReport.taxQuarter && ` ${getQuarterLabel(selectedReport.taxQuarter)}`}
                                    </p>
                                </div>
                                <div>
                                    <Label>Tax Year</Label>
                                    <p className="text-lg font-semibold">{selectedReport.taxYear}</p>
                                </div>
                                <div>
                                    <Label>Period</Label>
                                    <p>
                                        {new Date(selectedReport.period.startDate).toLocaleDateString()} - 
                                        {new Date(selectedReport.period.endDate).toLocaleDateString()}
                                    </p>
                                </div>
                                <div>
                                    <Label>Filing Deadline</Label>
                                    <p>{new Date(selectedReport.filingDeadline).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <Label className="text-sm text-gray-600">Total Revenue</Label>
                                    <p className="text-xl font-bold">
                                        {formatCurrency(selectedReport.totalRevenue)}
                                    </p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <Label className="text-sm text-gray-600">Platform Commission</Label>
                                    <p className="text-xl font-bold">
                                        {formatCurrency(selectedReport.totalCommission)}
                                    </p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <Label className="text-sm text-gray-600">Net Revenue</Label>
                                    <p className="text-xl font-bold text-green-600">
                                        {formatCurrency(selectedReport.netRevenue)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-between pt-4 border-t">
                                <div className="flex space-x-2">
                                    <Button variant="outline" size="sm">
                                        <Download className="h-4 w-4 mr-2" />
                                        Download PDF
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                                        Export CSV
                                    </Button>
                                </div>
                                <div className="flex space-x-2">
                                    {selectedReport.status === 'draft' && (
                                        <Button>
                                            <Send className="h-4 w-4 mr-2" />
                                            Submit for Filing
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};
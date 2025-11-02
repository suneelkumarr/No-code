import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { 
  Smartphone, 
  Apple, 
  PlayCircle, 
  Plus, 
  Upload, 
  Edit, 
  Trash2, 
  Eye,
  Search,
  Filter,
  Calendar,
  TrendingUp,
  Users,
  Download
} from 'lucide-react';

interface App {
  id: string;
  name: string;
  bundleId: string;
  packageName?: string;
  version: string;
  buildNumber: number;
  status: 'draft' | 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'live' | 'suspended';
  stores: string[];
  lastUpdate: string;
  downloads: number;
  rating: number;
  category: string;
  icon?: string;
  description?: string;
}

interface AppSubmission {
  appId: string;
  storeType: string;
  version: string;
  buildNumber: number;
  releaseNotes: string;
  isMandatoryUpdate: boolean;
  rolloutPercentage: number;
}

const AppManagement: React.FC = () => {
  const [apps, setApps] = useState<App[]>([]);
  const [filteredApps, setFilteredApps] = useState<App[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showSubmissionDialog, setShowSubmissionDialog] = useState(false);
  const [selectedApp, setSelectedApp] = useState<App | null>(null);

  const [submissionForm, setSubmissionForm] = useState({
    storeType: '',
    version: '',
    buildNumber: '',
    releaseNotes: '',
    isMandatoryUpdate: false,
    rolloutPercentage: 100
  });

  useEffect(() => {
    fetchApps();
  }, []);

  useEffect(() => {
    filterApps();
  }, [apps, searchTerm, statusFilter, storeFilter]);

  const fetchApps = async () => {
    try {
      // Simulate API call
      setTimeout(() => {
        const mockApps: App[] = [
          {
            id: '1',
            name: 'TaskMaster Pro',
            bundleId: 'com.taskmaster.pro',
            version: '2.1.0',
            buildNumber: 42,
            status: 'live',
            stores: ['apple_app_store', 'google_play_store'],
            lastUpdate: '2025-10-15',
            downloads: 54230,
            rating: 4.5,
            category: 'Productivity',
            description: 'Advanced task management app with team collaboration features'
          },
          {
            id: '2',
            name: 'BudgetTracker',
            bundleId: 'com.budgettracker.app',
            packageName: 'com.budgettracker.app',
            version: '1.5.2',
            buildNumber: 28,
            status: 'pending_review',
            stores: ['google_play_store'],
            lastUpdate: '2025-10-14',
            downloads: 12450,
            rating: 4.2,
            category: 'Finance',
            description: 'Personal finance tracking and budgeting application'
          },
          {
            id: '3',
            name: 'HealthMonitor',
            bundleId: 'com.healthmonitor.app',
            version: '3.0.1',
            buildNumber: 15,
            status: 'under_review',
            stores: ['apple_app_store'],
            lastUpdate: '2025-10-13',
            downloads: 32100,
            rating: 4.7,
            category: 'Health & Fitness',
            description: 'Health tracking and monitoring application'
          },
          {
            id: '4',
            name: 'NoteTaker Plus',
            bundleId: 'com.notetaker.plus',
            version: '1.2.5',
            buildNumber: 33,
            status: 'rejected',
            stores: ['apple_app_store', 'google_play_store'],
            lastUpdate: '2025-10-10',
            downloads: 0,
            rating: 0,
            category: 'Productivity',
            description: 'Advanced note-taking application with cloud sync'
          }
        ];

        setApps(mockApps);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to fetch apps:', error);
      setLoading(false);
    }
  };

  const filterApps = () => {
    let filtered = apps;

    if (searchTerm) {
      filtered = filtered.filter(app => 
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.bundleId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    if (storeFilter !== 'all') {
      filtered = filtered.filter(app => app.stores.includes(storeFilter));
    }

    setFilteredApps(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-100 text-green-800';
      case 'pending_review': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-purple-100 text-purple-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-gray-100 text-gray-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStoreIcon = (storeType: string) => {
    switch (storeType) {
      case 'apple_app_store': return <Apple className="w-4 h-4" />;
      case 'google_play_store': return <PlayCircle className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  const handleSubmission = async () => {
    if (!selectedApp) return;

    try {
      // Simulate API call
      console.log('Submitting app:', {
        ...submissionForm,
        appId: selectedApp.id
      });

      // Update app status
      setApps(prev => prev.map(app => 
        app.id === selectedApp.id 
          ? { ...app, status: 'pending_review' as const }
          : app
      ));

      setShowSubmissionDialog(false);
      setSubmissionForm({
        storeType: '',
        version: '',
        buildNumber: '',
        releaseNotes: '',
        isMandatoryUpdate: false,
        rolloutPercentage: 100
      });
      setSelectedApp(null);
    } catch (error) {
      console.error('Submission failed:', error);
    }
  };

  const openSubmissionDialog = (app: App) => {
    setSelectedApp(app);
    setSubmissionForm({
      storeType: '',
      version: app.version,
      buildNumber: app.buildNumber.toString(),
      releaseNotes: '',
      isMandatoryUpdate: false,
      rolloutPercentage: 100
    });
    setShowSubmissionDialog(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">App Management</h2>
          <p className="text-gray-600 mt-1">
            Manage your app submissions and track their status across all stores
          </p>
        </div>
        <Dialog open={showSubmissionDialog} onOpenChange={setShowSubmissionDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New App
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Submit New Version</DialogTitle>
              <DialogDescription>
                Submit {selectedApp?.name} to app stores
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="storeType" className="text-right">
                  Store
                </Label>
                <Select value={submissionForm.storeType} onValueChange={(value) => 
                  setSubmissionForm(prev => ({ ...prev, storeType: value }))
                }>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select store" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apple_app_store">Apple App Store</SelectItem>
                    <SelectItem value="google_play_store">Google Play Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="version" className="text-right">
                  Version
                </Label>
                <Input
                  id="version"
                  value={submissionForm.version}
                  onChange={(e) => setSubmissionForm(prev => ({ ...prev, version: e.target.value }))}
                  className="col-span-3"
                  placeholder="1.0.0"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="buildNumber" className="text-right">
                  Build Number
                </Label>
                <Input
                  id="buildNumber"
                  type="number"
                  value={submissionForm.buildNumber}
                  onChange={(e) => setSubmissionForm(prev => ({ ...prev, buildNumber: e.target.value }))}
                  className="col-span-3"
                  placeholder="1"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rolloutPercentage" className="text-right">
                  Rollout %
                </Label>
                <Input
                  id="rolloutPercentage"
                  type="number"
                  min="0"
                  max="100"
                  value={submissionForm.rolloutPercentage}
                  onChange={(e) => setSubmissionForm(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) || 100 }))}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="releaseNotes" className="text-right">
                  Release Notes
                </Label>
                <Textarea
                  id="releaseNotes"
                  value={submissionForm.releaseNotes}
                  onChange={(e) => setSubmissionForm(prev => ({ ...prev, releaseNotes: e.target.value }))}
                  className="col-span-3"
                  placeholder="What's new in this version..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" onClick={handleSubmission} disabled={!submissionForm.storeType}>
                Submit for Review
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search apps..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>

            <Select value={storeFilter} onValueChange={setStoreFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by store" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stores</SelectItem>
                <SelectItem value="apple_app_store">Apple App Store</SelectItem>
                <SelectItem value="google_play_store">Google Play Store</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApps.map((app) => (
          <Card key={app.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {app.name.charAt(0)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{app.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {app.bundleId}
                    </CardDescription>
                  </div>
                </div>
                <Badge className={getStatusColor(app.status)}>
                  {app.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Version</span>
                <span className="font-medium">v{app.version}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Build</span>
                <span className="font-medium">#{app.buildNumber}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Category</span>
                <span className="font-medium">{app.category}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Stores</span>
                <div className="flex space-x-1">
                  {app.stores.map((store) => (
                    <div key={store} className="text-gray-600">
                      {getStoreIcon(store)}
                    </div>
                  ))}
                </div>
              </div>

              {app.status === 'live' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Downloads</span>
                    <span className="font-medium flex items-center">
                      <Download className="w-3 h-3 mr-1" />
                      {app.downloads.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Rating</span>
                    <span className="font-medium flex items-center">
                      <span className="text-yellow-500 mr-1">★</span>
                      {app.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500">
                <span className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {app.lastUpdate}
                </span>
              </div>

              <div className="flex space-x-2 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => openSubmissionDialog(app)}
                  disabled={app.status === 'under_review'}
                >
                  <Upload className="w-3 h-3 mr-1" />
                  Submit
                </Button>
                
                <Button variant="outline" size="sm">
                  <Eye className="w-3 h-3 mr-1" />
                  View
                </Button>
                
                <Button variant="outline" size="sm">
                  <Edit className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredApps.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Smartphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No apps found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || statusFilter !== 'all' || storeFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Create your first app to get started'
              }
            </p>
            {(!searchTerm && statusFilter === 'all' && storeFilter === 'all') && (
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Create App
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AppManagement;
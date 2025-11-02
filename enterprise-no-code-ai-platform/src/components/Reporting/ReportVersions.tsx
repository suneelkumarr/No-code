/**
 * Report Versions Component
 * Version control and change tracking for reports
 */

import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Clock,
  User,
  FileText,
  Eye,
  Download,
  Trash2,
  Compare,
  RotateCcw,
  Plus,
  Tag,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  History,
  BarChart3
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../../../ui/avatar';
import { Separator } from '../../../ui/separator';
import { Textarea } from '../../../ui/textarea';

interface ReportVersion {
  id: string;
  reportId: string;
  version: number;
  title: string;
  description: string;
  config: {
    query: string;
    visualizations: any[];
    filters: any[];
    schedule?: any;
    permissions: any;
    metadata: {
      tags: string[];
      category: string;
      refreshRate: number;
      cacheEnabled: boolean;
    };
  };
  changes: string[];
  changeDescription?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  size: number;
  isActive: boolean;
  parentVersion?: number;
  status: 'draft' | 'published' | 'archived';
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  comments?: Comment[];
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
  type: 'comment' | 'approval' | 'rejection';
}

interface VersionComparison {
  version1: ReportVersion;
  version2: ReportVersion;
  differences: {
    field: string;
    oldValue: any;
    newValue: any;
    changeType: 'added' | 'removed' | 'modified';
  }[];
}

interface ReportVersionsProps {
  reportId: string;
  reportName: string;
  onRestoreVersion?: (version: ReportVersion) => void;
  onCompareVersions?: (version1: ReportVersion, version2: ReportVersion) => void;
}

export const ReportVersions: React.FC<ReportVersionsProps> = ({
  reportId,
  reportName,
  onRestoreVersion,
  onCompareVersions
}) => {
  const [versions, setVersions] = useState<ReportVersion[]>([]);
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showComparisonDialog, setShowComparisonDialog] = useState(false);
  const [comparison, setComparison] = useState<VersionComparison | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReportVersions();
  }, [reportId]);

  const loadReportVersions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/reports/${reportId}/versions`);
      
      if (response.ok) {
        const data = await response.json();
        setVersions(data.versions || []);
      }
    } catch (error) {
      console.error('Failed to load report versions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateVersion = async (versionData: {
    title: string;
    description: string;
    changeDescription: string;
    changes: string[];
  }) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(versionData)
      });

      if (response.ok) {
        await loadReportVersions();
        setShowCreateDialog(false);
      }
    } catch (error) {
      console.error('Failed to create version:', error);
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    if (!confirm('Are you sure you want to restore this version? This will create a new version based on the selected one.')) return;

    try {
      const response = await fetch(`/api/reports/${reportId}/versions/${versionId}/restore`, {
        method: 'POST'
      });

      if (response.ok) {
        await loadReportVersions();
        onRestoreVersion?.(versions.find(v => v.id === versionId)!);
      }
    } catch (error) {
      console.error('Failed to restore version:', error);
    }
  };

  const handleDeleteVersion = async (versionId: string) => {
    if (!confirm('Are you sure you want to delete this version? This action cannot be undone.')) return;

    try {
      const response = await fetch(`/api/reports/${reportId}/versions/${versionId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadReportVersions();
      }
    } catch (error) {
      console.error('Failed to delete version:', error);
    }
  };

  const handleCompareVersions = async (version1Id: string, version2Id: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/versions/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version1Id,
          version2Id
        })
      });

      if (response.ok) {
        const comparisonData = await response.json();
        setComparison(comparisonData);
        setShowComparisonDialog(true);
        onCompareVersions?.(
          versions.find(v => v.id === version1Id)!,
          versions.find(v => v.id === version2Id)!
        );
      }
    } catch (error) {
      console.error('Failed to compare versions:', error);
    }
  };

  const handleApproveVersion = async (versionId: string, approved: boolean) => {
    try {
      const response = await fetch(`/api/reports/${reportId}/versions/${versionId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved })
      });

      if (response.ok) {
        await loadReportVersions();
      }
    } catch (error) {
      console.error('Failed to approve version:', error);
    }
  };

  const getStatusColor = (status: ReportVersion['status']) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusColor = (status: ReportVersion['approvalStatus']) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredVersions = versions.filter(version => {
    const matchesSearch = version.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         version.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         version.changeDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         version.createdByName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || version.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="report-versions space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Report Versions</h1>
          <p className="text-gray-600 mt-1">
            Version history and change tracking for "{reportName}"
          </p>
        </div>
        
        <div className="flex gap-3">
          <Dialog open={showComparisonDialog} onOpenChange={setShowComparisonDialog}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                disabled={selectedVersions.length !== 2}
              >
                <Compare className="h-4 w-4 mr-2" />
                Compare Selected
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl">
              {comparison && (
                <VersionComparisonView 
                  comparison={comparison}
                  onClose={() => setShowComparisonDialog(false)}
                />
              )}
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Version
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <CreateVersionForm
                onSave={handleCreateVersion}
                onClose={() => setShowCreateDialog(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Versions</p>
              <p className="text-3xl font-bold text-gray-900">{versions.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <GitBranch className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Published</p>
              <p className="text-3xl font-bold text-gray-900">
                {versions.filter(v => v.status === 'published').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Draft</p>
              <p className="text-3xl font-bold text-gray-900">
                {versions.filter(v => v.status === 'draft').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Approval</p>
              <p className="text-3xl font-bold text-gray-900">
                {versions.filter(v => v.approvalStatus === 'pending').length}
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <History className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search versions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Versions</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Version Timeline */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Version History</h3>
        
        <div className="space-y-6">
          {filteredVersions.map((version, index) => (
            <div key={version.id} className="relative">
              {/* Timeline line */}
              {index < filteredVersions.length - 1 && (
                <div className="absolute left-4 top-12 w-0.5 h-16 bg-gray-200"></div>
              )}
              
              <div className="flex items-start space-x-4">
                {/* Version indicator */}
                <div className={`relative flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  version.isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  <span className="text-sm font-bold">v{version.version}</span>
                  {version.isActive && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>

                {/* Version content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <h4 className="text-lg font-semibold text-gray-900">{version.title}</h4>
                      <Badge className={getStatusColor(version.status)}>
                        {version.status}
                      </Badge>
                      {version.approvalStatus && (
                        <Badge className={getApprovalStatusColor(version.approvalStatus)}>
                          {version.approvalStatus}
                        </Badge>
                      )}
                      {version.isActive && (
                        <Badge variant="outline">Active</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedVersions.includes(version.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            if (selectedVersions.length < 2) {
                              setSelectedVersions([...selectedVersions, version.id]);
                            }
                          } else {
                            setSelectedVersions(selectedVersions.filter(id => id !== version.id));
                          }
                        }}
                        disabled={!selectedVersions.includes(version.id) && selectedVersions.length >= 2}
                        className="rounded"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                    <div className="lg:col-span-2">
                      <p className="text-gray-600 mb-2">{version.description}</p>
                      {version.changeDescription && (
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <p className="text-sm text-blue-800">
                            <strong>Changes:</strong> {version.changeDescription}
                          </p>
                        </div>
                      )}
                      
                      {version.changes.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-700 mb-1">Change Summary:</p>
                          <div className="flex flex-wrap gap-1">
                            {version.changes.map((change, changeIndex) => (
                              <Badge key={changeIndex} variant="outline" className="text-xs">
                                {change}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <User className="h-4 w-4" />
                        <span>{version.createdByName}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{new Date(version.createdAt).toLocaleString()}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <BarChart3 className="h-4 w-4" />
                        <span>{formatFileSize(version.size)}</span>
                      </div>

                      {version.approvedBy && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4" />
                          <span>Approved by {version.approvedBy}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      {version.metadata.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                      
                      {!version.isActive && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRestoreVersion(version.id)}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Restore
                        </Button>
                      )}
                      
                      {version.approvalStatus === 'pending' && (
                        <>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleApproveVersion(version.id, true)}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleApproveVersion(version.id, false)}
                          >
                            <AlertCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </>
                      )}
                      
                      {version.status !== 'published' && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteVersion(version.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Comments */}
                  {version.comments && version.comments.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <h5 className="font-medium text-gray-900 mb-2">Comments</h5>
                      <div className="space-y-3">
                        {version.comments.map((comment) => (
                          <div key={comment.id} className="flex space-x-3">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={comment.userAvatar} />
                              <AvatarFallback className="text-xs">
                                {comment.userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="text-sm font-medium text-gray-900">{comment.userName}</span>
                                <span className="text-xs text-gray-500">
                                  {new Date(comment.createdAt).toLocaleString()}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {comment.type}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-700">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredVersions.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <GitBranch className="h-12 w-12 mx-auto mb-4" />
            <p>No versions found for the selected criteria</p>
          </div>
        )}
      </Card>
    </div>
  );
};

// Create Version Form Component
interface CreateVersionFormProps {
  onSave: (data: any) => void;
  onClose: () => void;
}

const CreateVersionForm: React.FC<CreateVersionFormProps> = ({ onSave, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    changeDescription: '',
    changes: ['']
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const versionData = {
      ...formData,
      changes: formData.changes.filter(change => change.trim() !== '')
    };
    
    onSave(versionData);
  };

  const addChange = () => {
    setFormData(prev => ({
      ...prev,
      changes: [...prev.changes, '']
    }));
  };

  const updateChange = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      changes: prev.changes.map((change, i) => i === index ? value : change)
    }));
  };

  const removeChange = (index: number) => {
    setFormData(prev => ({
      ...prev,
      changes: prev.changes.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DialogHeader>
        <DialogTitle>Create New Version</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Version Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Enter version title"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Enter version description"
            rows={3}
            required
          />
        </div>

        <div>
          <Label htmlFor="changeDescription">Change Description</Label>
          <Textarea
            id="changeDescription"
            value={formData.changeDescription}
            onChange={(e) => setFormData(prev => ({ ...prev, changeDescription: e.target.value }))}
            placeholder="Describe what changed in this version"
            rows={2}
            required
          />
        </div>

        <div>
          <Label>Change Details</Label>
          <div className="space-y-2 mt-2">
            {formData.changes.map((change, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={change}
                  onChange={(e) => updateChange(index, e.target.value)}
                  placeholder={`Change ${index + 1}`}
                  required
                />
                {formData.changes.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeChange(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addChange}>
              <Plus className="h-4 w-4 mr-2" />
              Add Change
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          Create Version
        </Button>
      </div>
    </form>
  );
};

// Version Comparison View Component
interface VersionComparisonViewProps {
  comparison: VersionComparison;
  onClose: () => void;
}

const VersionComparisonView: React.FC<VersionComparisonViewProps> = ({ comparison, onClose }) => {
  const getChangeIcon = (changeType: 'added' | 'removed' | 'modified') => {
    switch (changeType) {
      case 'added': return <Plus className="h-4 w-4 text-green-600" />;
      case 'removed': return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'modified': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <DialogHeader>
        <DialogTitle>
          Compare Versions v{comparison.version1.version} ↔ v{comparison.version2.version}
        </DialogTitle>
      </DialogHeader>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Version {comparison.version1.version}</h4>
          <div className="p-4 border rounded-lg">
            <p className="font-medium">{comparison.version1.title}</p>
            <p className="text-sm text-gray-600 mt-1">{comparison.version1.description}</p>
            <p className="text-xs text-gray-500 mt-2">
              {new Date(comparison.version1.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Version {comparison.version2.version}</h4>
          <div className="p-4 border rounded-lg">
            <p className="font-medium">{comparison.version2.title}</p>
            <p className="text-sm text-gray-600 mt-1">{comparison.version2.description}</p>
            <p className="text-xs text-gray-500 mt-2">
              {new Date(comparison.version2.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Changes</h4>
        <div className="space-y-3">
          {comparison.differences.map((diff, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg">
              {getChangeIcon(diff.changeType)}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{diff.field}</p>
                {diff.changeType === 'modified' ? (
                  <div className="mt-1">
                    <p className="text-sm text-red-600 line-through">
                      Old: {JSON.stringify(diff.oldValue)}
                    </p>
                    <p className="text-sm text-green-600">
                      New: {JSON.stringify(diff.newValue)}
                    </p>
                  </div>
                ) : diff.changeType === 'added' ? (
                  <p className="text-sm text-green-600">
                    Added: {JSON.stringify(diff.newValue)}
                  </p>
                ) : (
                  <p className="text-sm text-red-600">
                    Removed: {JSON.stringify(diff.oldValue)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={onClose}>Close</Button>
      </div>
    </div>
  );
};
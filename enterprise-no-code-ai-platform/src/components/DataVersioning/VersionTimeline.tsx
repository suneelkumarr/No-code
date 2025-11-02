import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Clock, 
  GitCommit, 
  GitBranch, 
  Filter, 
  Search,
  Calendar,
  Tag,
  User,
  GitMerge,
  RotateCcw,
  MoreHorizontal,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import { format } from 'date-fns';

interface VersionTimelineProps {
  entityType: string;
  entityId?: string;
  onVersionSelect?: (version: DataVersion) => void;
}

interface DataVersion {
  id: string;
  version: string;
  timestamp: string;
  branch: string;
  changes: number;
  metadata: Record<string, any>;
  author: string;
  message?: string;
  tags: string[];
  isRollbackPoint: boolean;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE' | 'MERGE' | 'ROLLBACK';
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

interface TimelineFilter {
  branch?: string;
  author?: string;
  changeType?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  searchQuery?: string;
}

const VersionTimeline: React.FC<VersionTimelineProps> = ({
  entityType,
  entityId,
  onVersionSelect
}) => {
  const [versions, setVersions] = useState<DataVersion[]>([]);
  const [filteredVersions, setFilteredVersions] = useState<DataVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<TimelineFilter>({});
  const [selectedView, setSelectedView] = useState<'list' | 'timeline'>('timeline');
  const [branches, setBranches] = useState<string[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);

  useEffect(() => {
    loadVersionTimeline();
  }, [entityType, entityId]);

  useEffect(() => {
    applyFilters();
  }, [versions, filter]);

  const loadVersionTimeline = async () => {
    try {
      setIsLoading(true);
      
      // Mock data - in production, this would call the backend API
      const mockVersions: DataVersion[] = [
        {
          id: '1',
          version: 'v2.1.0',
          timestamp: '2025-10-30T15:30:00Z',
          branch: 'main',
          changes: 15,
          metadata: { description: 'Major feature release' },
          author: 'john.doe',
          message: 'Added new analytics dashboard',
          tags: ['release', 'analytics'],
          isRollbackPoint: false,
          changeType: 'UPDATE',
          riskLevel: 'MEDIUM'
        },
        {
          id: '2',
          version: 'v2.0.5',
          timestamp: '2025-10-29T10:15:00Z',
          branch: 'main',
          changes: 8,
          metadata: { description: 'Bug fixes and improvements' },
          author: 'jane.smith',
          message: 'Fixed data validation issues',
          tags: ['bugfix'],
          isRollbackPoint: false,
          changeType: 'UPDATE',
          riskLevel: 'LOW'
        },
        {
          id: '3',
          version: 'v2.0.4-feature',
          timestamp: '2025-10-28T14:22:00Z',
          branch: 'feature/new-ui',
          changes: 25,
          metadata: { description: 'UI overhaul implementation' },
          author: 'bob.wilson',
          message: 'Implemented new user interface components',
          tags: ['feature', 'ui'],
          isRollbackPoint: false,
          changeType: 'CREATE',
          riskLevel: 'HIGH'
        },
        {
          id: '4',
          version: 'v2.0.3',
          timestamp: '2025-10-27T09:45:00Z',
          branch: 'main',
          changes: 3,
          metadata: { description: 'Emergency rollback' },
          author: 'system',
          message: 'Rolled back to previous stable version',
          tags: ['rollback'],
          isRollbackPoint: true,
          changeType: 'ROLLBACK',
          riskLevel: 'CRITICAL'
        },
        {
          id: '5',
          version: 'v2.0.2',
          timestamp: '2025-10-26T16:10:00Z',
          branch: 'main',
          changes: 12,
          metadata: { description: 'Database schema update' },
          author: 'alice.brown',
          message: 'Updated database schema for performance',
          tags: ['database', 'performance'],
          isRollbackPoint: false,
          changeType: 'UPDATE',
          riskLevel: 'HIGH'
        }
      ];

      setVersions(mockVersions);
      
      // Extract unique values for filters
      const uniqueBranches = [...new Set(mockVersions.map(v => v.branch))];
      const uniqueAuthors = [...new Set(mockVersions.map(v => v.author))];
      const uniqueTags = [...new Set(mockVersions.flatMap(v => v.tags))];
      
      setBranches(uniqueBranches);
      setAuthors(uniqueAuthors);
      setAllTags(uniqueTags);
      
    } catch (error) {
      console.error('Failed to load version timeline:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...versions];

    if (filter.branch) {
      filtered = filtered.filter(v => v.branch === filter.branch);
    }

    if (filter.author) {
      filtered = filtered.filter(v => v.author === filter.author);
    }

    if (filter.changeType) {
      filtered = filtered.filter(v => v.changeType === filter.changeType);
    }

    if (filter.tags && filter.tags.length > 0) {
      filtered = filtered.filter(v => 
        filter.tags!.some(tag => v.tags.includes(tag))
      );
    }

    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      filtered = filtered.filter(v => 
        v.version.toLowerCase().includes(query) ||
        v.message?.toLowerCase().includes(query) ||
        v.author.toLowerCase().includes(query)
      );
    }

    if (filter.dateRange) {
      filtered = filtered.filter(v => {
        const versionDate = new Date(v.timestamp);
        return versionDate >= filter.dateRange!.start && versionDate <= filter.dateRange!.end;
      });
    }

    setFilteredVersions(filtered);
  };

  const getChangeTypeIcon = (changeType: string) => {
    switch (changeType) {
      case 'CREATE': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'UPDATE': return <GitMerge className="h-4 w-4 text-blue-500" />;
      case 'DELETE': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'ROLLBACK': return <RotateCcw className="h-4 w-4 text-orange-500" />;
      case 'MERGE': return <GitMerge className="h-4 w-4 text-purple-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRiskBadgeColor = (riskLevel?: string) => {
    switch (riskLevel) {
      case 'LOW': return 'bg-green-100 text-green-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleVersionClick = (version: DataVersion) => {
    onVersionSelect?.(version);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2">Loading version timeline...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Version Timeline</span>
            <Badge variant="secondary">{filteredVersions.length} versions</Badge>
          </CardTitle>
          <CardDescription>
            Complete history of changes with visual timeline and filtering options
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filter Controls */}
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search versions, authors, or messages..."
                  value={filter.searchQuery || ''}
                  onChange={(e) => setFilter(prev => ({ ...prev, searchQuery: e.target.value }))}
                  className="pl-8"
                />
              </div>
            </div>
            
            <select
              value={filter.branch || ''}
              onChange={(e) => setFilter(prev => ({ ...prev, branch: e.target.value || undefined }))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Branches</option>
              {branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>

            <select
              value={filter.changeType || ''}
              onChange={(e) => setFilter(prev => ({ ...prev, changeType: e.target.value || undefined }))}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Change Types</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="MERGE">Merge</option>
              <option value="ROLLBACK">Rollback</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilter({})}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>

          {/* View Toggle */}
          <div className="flex items-center justify-between mb-4">
            <Tabs value={selectedView} onValueChange={(v) => setSelectedView(v as any)}>
              <TabsList>
                <TabsTrigger value="timeline">Timeline View</TabsTrigger>
                <TabsTrigger value="list">List View</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Timeline/ List Content */}
          {selectedView === 'timeline' ? (
            <ScrollArea className="h-96">
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                
                {/* Version items */}
                <div className="space-y-4">
                  {filteredVersions.map((version, index) => (
                    <div key={version.id} className="relative flex items-start space-x-4">
                      {/* Timeline dot */}
                      <div className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 border-white ${
                        version.isRollbackPoint ? 'bg-orange-100' :
                        version.changeType === 'CREATE' ? 'bg-green-100' :
                        version.changeType === 'UPDATE' ? 'bg-blue-100' :
                        version.changeType === 'DELETE' ? 'bg-red-100' :
                        'bg-purple-100'
                      }`}>
                        {getChangeTypeIcon(version.changeType)}
                      </div>

                      {/* Version content */}
                      <div 
                        className="flex-1 cursor-pointer hover:bg-gray-50 p-4 rounded-lg border"
                        onClick={() => handleVersionClick(version)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge variant="outline" className="font-mono">
                                {version.version}
                              </Badge>
                              <Badge variant="secondary" className="flex items-center space-x-1">
                                <GitBranch className="h-3 w-3" />
                                <span>{version.branch}</span>
                              </Badge>
                              {version.riskLevel && (
                                <Badge className={getRiskBadgeColor(version.riskLevel)}>
                                  {version.riskLevel}
                                </Badge>
                              )}
                              {version.isRollbackPoint && (
                                <Badge variant="destructive" className="flex items-center space-x-1">
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Rollback Point</span>
                                </Badge>
                              )}
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-2">
                              {version.message || 'No description provided'}
                            </p>
                            
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span className="flex items-center space-x-1">
                                <User className="h-3 w-3" />
                                <span>{version.author}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Calendar className="h-3 w-3" />
                                <span>{format(new Date(version.timestamp), 'MMM d, yyyy HH:mm')}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <GitCommit className="h-3 w-3" />
                                <span>{version.changes} changes</span>
                              </span>
                            </div>

                            {/* Tags */}
                            {version.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {version.tags.map(tag => (
                                  <Badge key={tag} variant="outline" className="text-xs">
                                    <Tag className="h-3 w-3 mr-1" />
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          ) : (
            <ScrollArea className="h-96">
              <div className="space-y-2">
                {filteredVersions.map((version) => (
                  <div 
                    key={version.id}
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                    onClick={() => handleVersionClick(version)}
                  >
                    <div className="flex items-center space-x-4">
                      {getChangeTypeIcon(version.changeType)}
                      <div>
                        <div className="font-mono font-medium">{version.version}</div>
                        <div className="text-sm text-gray-500">{version.message}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{version.branch}</Badge>
                      {version.riskLevel && (
                        <Badge className={getRiskBadgeColor(version.riskLevel)}>
                          {version.riskLevel}
                        </Badge>
                      )}
                      <span className="text-sm text-gray-500">
                        {format(new Date(version.timestamp), 'MM/dd/yyyy')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VersionTimeline;
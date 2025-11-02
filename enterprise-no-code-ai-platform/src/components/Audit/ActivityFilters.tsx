import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Filter, 
  X, 
  Calendar, 
  User, 
  MapPin, 
  Monitor, 
  AlertTriangle,
  Clock,
  Search,
  RotateCcw,
  Save,
  ChevronDown
} from 'lucide-react';

interface ActivityFiltersProps {
  filters: {
    startDate?: string;
    endDate?: string;
    actionType?: string;
    category?: string;
    severity?: string;
    status?: string;
    userId?: string;
    ipAddress?: string;
    country?: string;
    riskScore?: { min: number; max: number };
    tags?: string[];
  };
  onFiltersChange: (filters: any) => void;
  teamId: string;
}

export const ActivityFilters: React.FC<ActivityFiltersProps> = ({ 
  filters, 
  onFiltersChange, 
  teamId 
}) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [isExpanded, setIsExpanded] = useState(false);
  const [savedFilterSets, setSavedFilterSets] = useState<any[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveFilterName, setSaveFilterName] = useState('');
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const actionTypes = [
    'create', 'read', 'update', 'delete', 'login', 'logout', 
    'deploy', 'export', 'import', 'share', 'collaborate'
  ];

  const categories = [
    'authentication', 'project', 'ai_model', 'collaboration', 
    'billing', 'security', 'system', 'data'
  ];

  const severities = ['critical', 'error', 'warning', 'info', 'debug'];
  const statuses = ['success', 'failure', 'pending', 'blocked'];
  
  const countries = [
    'United States', 'United Kingdom', 'Canada', 'Germany', 
    'France', 'Australia', 'Japan', 'India', 'Brazil'
  ];

  const riskScoreRanges = [
    { label: 'All Risk Levels', value: [0, 100] },
    { label: 'High Risk (70-100)', value: [70, 100] },
    { label: 'Medium Risk (40-69)', value: [40, 69] },
    { label: 'Low Risk (0-39)', value: [0, 39] }
  ];

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleRiskScoreChange = (range: number[]) => {
    const newFilters = { 
      ...localFilters, 
      riskScore: { min: range[0], max: range[1] }
    };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleQuickFilter = (type: string, value: any) => {
    const newFilters = { ...localFilters };
    
    switch (type) {
      case 'last_hour':
        newFilters.startDate = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        newFilters.endDate = new Date().toISOString();
        break;
      case 'last_day':
        newFilters.startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        newFilters.endDate = new Date().toISOString();
        break;
      case 'last_week':
        newFilters.startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        newFilters.endDate = new Date().toISOString();
        break;
      case 'last_month':
        newFilters.startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        newFilters.endDate = new Date().toISOString();
        break;
      case 'errors_only':
        newFilters.status = 'failure';
        newFilters.severity = 'error';
        break;
      case 'security_only':
        newFilters.category = 'security';
        newFilters.severity = 'critical';
        break;
      case 'high_risk_only':
        newFilters.riskScore = { min: 70, max: 100 };
        break;
    }
    
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleResetFilters = () => {
    const resetFilters = {};
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  const handleSaveFilter = async () => {
    try {
      const response = await fetch('/api/audit/filters/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          name: saveFilterName,
          filters: localFilters
        })
      });

      if (response.ok) {
        const savedFilter = await response.json();
        setSavedFilterSets(prev => [...prev, savedFilter]);
        setShowSaveDialog(false);
        setSaveFilterName('');
      }
    } catch (error) {
      console.error('Failed to save filter:', error);
    }
  };

  const handleLoadFilter = (savedFilters: any) => {
    setLocalFilters(savedFilters.filters);
    onFiltersChange(savedFilters.filters);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (localFilters.startDate || localFilters.endDate) count++;
    if (localFilters.actionType) count++;
    if (localFilters.category) count++;
    if (localFilters.severity) count++;
    if (localFilters.status) count++;
    if (localFilters.userId) count++;
    if (localFilters.ipAddress) count++;
    if (localFilters.country) count++;
    if (localFilters.riskScore && (localFilters.riskScore.min > 0 || localFilters.riskScore.max < 100)) count++;
    if (localFilters.tags && localFilters.tags.length > 0) count++;
    return count;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Activity Filters
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary">{getActiveFiltersCount()}</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Filter and search through activity logs
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <ChevronDown className={`h-4 w-4 mr-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Quick Filters */}
        <div>
          <Label className="text-sm font-medium mb-2 block">Quick Filters</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('last_hour')}
            >
              <Clock className="h-4 w-4 mr-1" />
              Last Hour
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('last_day')}
            >
              Last 24 Hours
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('last_week')}
            >
              Last Week
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('last_month')}
            >
              Last Month
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('errors_only')}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <AlertTriangle className="h-4 w-4 mr-1" />
              Errors Only
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('security_only')}
              className="border-orange-200 text-orange-700 hover:bg-orange-50"
            >
              <AlertTriangle className="h-4 w-4 mr-1" />
              Security Events
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickFilter('high_risk_only')}
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              High Risk Only
            </Button>
          </div>
        </div>

        {/* Saved Filter Sets */}
        {savedFilterSets.length > 0 && (
          <div>
            <Label className="text-sm font-medium mb-2 block">Saved Filters</Label>
            <div className="flex flex-wrap gap-2">
              {savedFilterSets.map((savedFilter) => (
                <Button
                  key={savedFilter.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleLoadFilter(savedFilter)}
                >
                  {savedFilter.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Expandable Filters */}
        {isExpanded && (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
              <TabsTrigger value="risk">Risk & Security</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={localFilters.startDate?.split('T')[0] || ''}
                    onChange={(e) => handleFilterChange('startDate', e.target.value ? new Date(e.target.value).toISOString() : '')}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={localFilters.endDate?.split('T')[0] || ''}
                    onChange={(e) => handleFilterChange('endDate', e.target.value ? new Date(e.target.value).toISOString() : '')}
                  />
                </div>
              </div>

              {/* Basic Filters */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Action Type</Label>
                  <Select 
                    value={localFilters.actionType || ''} 
                    onValueChange={(value) => handleFilterChange('actionType', value || '')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All actions" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All actions</SelectItem>
                      {actionTypes.map(type => (
                        <SelectItem key={type} value={type} className="capitalize">
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Category</Label>
                  <Select 
                    value={localFilters.category || ''} 
                    onValueChange={(value) => handleFilterChange('category', value || '')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category} className="capitalize">
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Severity</Label>
                  <Select 
                    value={localFilters.severity || ''} 
                    onValueChange={(value) => handleFilterChange('severity', value || '')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All severities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All severities</SelectItem>
                      {severities.map(severity => (
                        <SelectItem key={severity} value={severity} className="capitalize">
                          {severity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Status</Label>
                  <Select 
                    value={localFilters.status || ''} 
                    onValueChange={(value) => handleFilterChange('status', value || '')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All statuses</SelectItem>
                      {statuses.map(status => (
                        <SelectItem key={status} value={status} className="capitalize">
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="userId">User ID</Label>
                  <Input
                    id="userId"
                    value={localFilters.userId || ''}
                    onChange={(e) => handleFilterChange('userId', e.target.value)}
                    placeholder="Filter by user ID"
                  />
                </div>

                <div>
                  <Label htmlFor="ipAddress">IP Address</Label>
                  <Input
                    id="ipAddress"
                    value={localFilters.ipAddress || ''}
                    onChange={(e) => handleFilterChange('ipAddress', e.target.value)}
                    placeholder="Filter by IP address"
                  />
                </div>

                <div>
                  <Label>Country</Label>
                  <Select 
                    value={localFilters.country || ''} 
                    onValueChange={(value) => handleFilterChange('country', value || '')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All countries" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All countries</SelectItem>
                      {countries.map(country => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Tags</Label>
                  <Input
                    value={localFilters.tags?.join(', ') || ''}
                    onChange={(e) => {
                      const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
                      handleFilterChange('tags', tags);
                    }}
                    placeholder="Filter by tags (comma-separated)"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="risk" className="space-y-4">
              <div>
                <Label>Risk Score Range</Label>
                <div className="mt-4 space-y-4">
                  {riskScoreRanges.map((range) => (
                    <div key={range.label} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id={`range-${range.label}`}
                        name="riskRange"
                        checked={localFilters.riskScore?.min === range.value[0] && localFilters.riskScore?.max === range.value[1]}
                        onChange={() => handleRiskScoreChange(range.value)}
                      />
                      <Label htmlFor={`range-${range.label}`} className="text-sm">
                        {range.label}
                      </Label>
                    </div>
                  ))}
                  
                  <div className="mt-4">
                    <Label>Custom Range</Label>
                    <div className="mt-2 px-4">
                      <Slider
                        value={[
                          localFilters.riskScore?.min || 0,
                          localFilters.riskScore?.max || 100
                        ]}
                        onValueChange={handleRiskScoreChange}
                        max={100}
                        min={0}
                        step={5}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-gray-600 mt-1">
                        <span>{localFilters.riskScore?.min || 0}</span>
                        <span>{localFilters.riskScore?.max || 100}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Active Filters Summary */}
        {getActiveFiltersCount() > 0 && (
          <div className="p-3 bg-blue-50 rounded border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">
                  {getActiveFiltersCount()} filter{getActiveFiltersCount() === 1 ? '' : 's'} active
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowSaveDialog(true)}
                >
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleResetFilters}
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-2">
              {localFilters.startDate && (
                <Badge variant="secondary" className="text-xs">
                  From: {formatDate(localFilters.startDate)}
                </Badge>
              )}
              {localFilters.endDate && (
                <Badge variant="secondary" className="text-xs">
                  To: {formatDate(localFilters.endDate)}
                </Badge>
              )}
              {localFilters.actionType && (
                <Badge variant="secondary" className="text-xs">
                  Action: {localFilters.actionType}
                </Badge>
              )}
              {localFilters.category && (
                <Badge variant="secondary" className="text-xs">
                  Category: {localFilters.category}
                </Badge>
              )}
              {localFilters.severity && (
                <Badge variant="secondary" className="text-xs">
                  Severity: {localFilters.severity}
                </Badge>
              )}
              {localFilters.status && (
                <Badge variant="secondary" className="text-xs">
                  Status: {localFilters.status}
                </Badge>
              )}
              {localFilters.country && (
                <Badge variant="secondary" className="text-xs">
                  Country: {localFilters.country}
                </Badge>
              )}
              {localFilters.riskScore && (localFilters.riskScore.min > 0 || localFilters.riskScore.max < 100) && (
                <Badge variant="secondary" className="text-xs">
                  Risk: {localFilters.riskScore.min}-{localFilters.riskScore.max}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Save Filter Dialog */}
        {showSaveDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-96">
              <CardHeader>
                <CardTitle>Save Filter Set</CardTitle>
                <CardDescription>
                  Save these filters for quick access later
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="filterName">Filter Name</Label>
                  <Input
                    id="filterName"
                    value={saveFilterName}
                    onChange={(e) => setSaveFilterName(e.target.value)}
                    placeholder="My Security Filter"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowSaveDialog(false);
                      setSaveFilterName('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSaveFilter}
                    disabled={!saveFilterName.trim()}
                  >
                    Save Filter
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
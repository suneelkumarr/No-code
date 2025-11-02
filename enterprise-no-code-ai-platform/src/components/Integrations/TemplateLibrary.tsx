import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Search,
  Filter,
  Star,
  Clock,
  Users,
  Zap,
  TrendingUp,
  Download,
  Eye,
  ExternalLink,
  RefreshCw,
  Heart,
  Bookmark,
  Calendar,
  MessageSquare,
  Mail,
  Database,
  FileText,
  BarChart,
  Share2,
  Smartphone
} from 'lucide-react';
import { TemplateCard } from './TemplateCard';
import { SalesforceTemplates } from './services/SalesforceTemplates';
import { GoogleWorkspaceTemplates } from './services/GoogleWorkspaceTemplates';
import { SlackTemplates } from './services/SlackTemplates';
import { Microsoft365Templates } from './services/Microsoft365Templates';
import { SocialMediaTemplates } from './services/SocialMediaTemplates';
import { EcommerceTemplates } from './services/EcommerceTemplates';
import { MarketingTemplates } from './services/MarketingTemplates';
import { CustomApiTemplates } from './services/CustomApiTemplates';

interface TemplateLibraryProps {
  searchTerm: string;
  selectedCategory: string;
  categories: Array<{
    id: number;
    name: string;
    description: string;
    icon: string;
    color: string;
    sort_order: number;
  }>;
}

interface IntegrationTemplate {
  id: number;
  service_id: number;
  name: string;
  description: string;
  category: string;
  template_data: any;
  input_schema: any;
  output_schema: any;
  tags: string[];
  complexity_level: string;
  use_cases: string[];
  estimated_setup_time: number;
  popularity_score: number;
  is_official: boolean;
  is_featured: boolean;
  created_by: string;
  version: string;
  created_at: string;
  updated_at: string;
  service_name?: string;
  service_logo?: string;
}

const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  searchTerm,
  selectedCategory,
  categories
}) => {
  const [templates, setTemplates] = useState<IntegrationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredTemplates, setFilteredTemplates] = useState<IntegrationTemplate[]>([]);
  const [sortBy, setSortBy] = useState('popularity');
  const [complexityFilter, setComplexityFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadTemplates();
  }, [selectedCategory, searchTerm, sortBy, complexityFilter, serviceFilter]);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchTerm, complexityFilter, serviceFilter, sortBy]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      const response = await fetch(`/api/v1/integration/templates?${params}`);
      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (error) {
      console.error('Failed to load templates:', error);
      // Mock data for demonstration
      setTemplates(generateMockTemplates());
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply complexity filter
    if (complexityFilter !== 'all') {
      filtered = filtered.filter(template => template.complexity_level === complexityFilter);
    }

    // Apply service filter
    if (serviceFilter !== 'all') {
      filtered = filtered.filter(template => template.service_name?.toLowerCase().includes(serviceFilter.toLowerCase()));
    }

    // Apply sorting
    switch (sortBy) {
      case 'popularity':
        filtered.sort((a, b) => b.popularity_score - a.popularity_score);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'recent':
        filtered.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        break;
      case 'setup_time':
        filtered.sort((a, b) => a.estimated_setup_time - b.estimated_setup_time);
        break;
    }

    setFilteredTemplates(filtered);
  };

  const generateMockTemplates = (): IntegrationTemplate[] => {
    return [
      {
        id: 1,
        service_id: 1,
        name: 'Salesforce Lead Sync',
        description: 'Automatically sync leads between Salesforce and your CRM system',
        category: 'crm',
        template_data: {},
        input_schema: {},
        output_schema: {},
        tags: ['sales', 'crm', 'sync', 'automation'],
        complexity_level: 'intermediate',
        use_cases: ['Lead Management', 'Sales Automation'],
        estimated_setup_time: 15,
        popularity_score: 95,
        is_official: true,
        is_featured: true,
        created_by: 'system',
        version: '1.2.0',
        created_at: '2024-01-15T00:00:00Z',
        updated_at: '2024-02-01T00:00:00Z',
        service_name: 'Salesforce',
        service_logo: '/logos/salesforce.png'
      },
      {
        id: 2,
        service_id: 2,
        name: 'Google Sheets Sync',
        description: 'Sync data between your database and Google Sheets in real-time',
        category: 'productivity',
        template_data: {},
        input_schema: {},
        output_schema: {},
        tags: ['sheets', 'sync', 'spreadsheet', 'data'],
        complexity_level: 'beginner',
        use_cases: ['Data Analysis', 'Reporting', 'Collaboration'],
        estimated_setup_time: 5,
        popularity_score: 88,
        is_official: true,
        is_featured: false,
        created_by: 'system',
        version: '1.1.0',
        created_at: '2024-01-10T00:00:00Z',
        updated_at: '2024-01-25T00:00:00Z',
        service_name: 'Google Sheets',
        service_logo: '/logos/google-sheets.png'
      },
      {
        id: 3,
        service_id: 3,
        name: 'Slack Notifications',
        description: 'Send automated notifications to Slack channels',
        category: 'communication',
        template_data: {},
        input_schema: {},
        output_schema: {},
        tags: ['slack', 'notifications', 'messaging', 'alerts'],
        complexity_level: 'beginner',
        use_cases: ['Team Communication', 'Alerts', 'Updates'],
        estimated_setup_time: 3,
        popularity_score: 92,
        is_official: true,
        is_featured: true,
        created_by: 'system',
        version: '1.0.0',
        created_at: '2024-01-05T00:00:00Z',
        updated_at: '2024-01-20T00:00:00Z',
        service_name: 'Slack',
        service_logo: '/logos/slack.png'
      },
      {
        id: 4,
        service_id: 4,
        name: 'Email Marketing Automation',
        description: 'Automate email campaigns based on user behavior',
        category: 'marketing',
        template_data: {},
        input_schema: {},
        output_schema: {},
        tags: ['email', 'marketing', 'automation', 'campaigns'],
        complexity_level: 'advanced',
        use_cases: ['Email Marketing', 'Customer Engagement'],
        estimated_setup_time: 25,
        popularity_score: 85,
        is_official: false,
        is_featured: false,
        created_by: 'user123',
        version: '1.3.0',
        created_at: '2024-01-12T00:00:00Z',
        updated_at: '2024-02-05T00:00:00Z',
        service_name: 'Mailchimp',
        service_logo: '/logos/mailchimp.png'
      }
    ];
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      crm: Users,
      productivity: FileText,
      communication: MessageSquare,
      'cloud-storage': Database,
      'social-media': Share2,
      'e-commerce': BarChart,
      marketing: Mail,
      analytics: BarChart,
      development: Database,
      'custom-api': ExternalLink
    };
    return icons[category as keyof typeof icons] || Zap;
  };

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const uniqueServices = Array.from(new Set(templates.map(t => t.service_name).filter(Boolean)));

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Template Library</span>
          </CardTitle>
          <CardDescription>
            Browse and configure integration templates for your workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => {/* Parent component handles search */}}
                className="w-full"
              />
            </div>
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {uniqueServices.map(service => (
                  <SelectItem key={service} value={service || ''}>
                    {service}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={complexityFilter} onValueChange={setComplexityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by complexity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popularity</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="recent">Recently Updated</SelectItem>
                <SelectItem value="setup_time">Setup Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="crm">CRM</TabsTrigger>
          <TabsTrigger value="productivity">Productivity</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
          <TabsTrigger value="custom">Custom API</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="crm" className="space-y-4">
          <SalesforceTemplates />
        </TabsContent>

        <TabsContent value="productivity" className="space-y-4">
          <GoogleWorkspaceTemplates />
        </TabsContent>

        <TabsContent value="communication" className="space-y-4">
          <SlackTemplates />
        </TabsContent>

        <TabsContent value="marketing" className="space-y-4">
          <MarketingTemplates />
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <CustomApiTemplates />
        </TabsContent>
      </Tabs>

      {/* Popular Templates Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Popular Templates</span>
          </CardTitle>
          <CardDescription>Most used integration templates by our community</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates
              .filter(t => t.is_featured)
              .slice(0, 4)
              .map((template) => (
                <div key={template.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{template.name}</h4>
                    <Badge variant="secondary" className="text-xs">
                      {template.service_name}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mb-3">{template.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Star className="h-3 w-3 text-yellow-400" />
                      <span className="text-xs">{template.popularity_score}</span>
                    </div>
                    <Badge className={getComplexityColor(template.complexity_level)}>
                      {template.complexity_level}
                    </Badge>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TemplateLibrary;
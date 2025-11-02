import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Layers, 
  Plus, 
  Eye, 
  Copy, 
  Star, 
  Download,
  Search,
  Filter,
  Clock
} from 'lucide-react';
import { DashboardTemplate } from './types';

interface DashboardTemplatesProps {
  templates: DashboardTemplate[];
  onTemplateApply: (template: DashboardTemplate) => void;
  onTemplateCreate: (template: DashboardTemplate) => void;
  userId: number;
}

const DashboardTemplates: React.FC<DashboardTemplatesProps> = ({
  templates,
  onTemplateApply,
  onTemplateCreate,
  userId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', 'Business Intelligence', 'Marketing', 'Finance', 'Operations', 'Sales', 'Custom'];

  const defaultTemplates = [
    {
      name: 'Sales Performance Dashboard',
      description: 'Comprehensive sales analytics with KPIs, trends, and forecasts',
      category: 'Sales',
      template_data: {
        widgets: [
          { id: 'revenue-kpi', type: 'kpi', config: { title: 'Total Revenue', value: '$125,000' } },
          { id: 'orders-kpi', type: 'kpi', config: { title: 'Total Orders', value: '1,247' } },
          { id: 'sales-trend', type: 'chart', config: { type: 'line', title: 'Sales Trend' } }
        ]
      },
      is_public: true
    },
    {
      name: 'Marketing Analytics Dashboard',
      description: 'Digital marketing performance and ROI tracking',
      category: 'Marketing',
      template_data: {
        widgets: [
          { id: 'impressions-kpi', type: 'kpi', config: { title: 'Total Impressions', value: '2.4M' } },
          { id: 'conversion-rate', type: 'kpi', config: { title: 'Conversion Rate', value: '3.4%' } },
          { id: 'campaign-performance', type: 'chart', config: { type: 'bar', title: 'Campaign Performance' } }
        ]
      },
      is_public: true
    },
    {
      name: 'Financial Dashboard',
      description: 'Revenue, expenses, and financial KPIs',
      category: 'Finance',
      template_data: {
        widgets: [
          { id: 'monthly-revenue', type: 'chart', config: { type: 'area', title: 'Monthly Revenue' } },
          { id: 'expenses-kpi', type: 'kpi', config: { title: 'Monthly Expenses', value: '$45,000' } },
          { id: 'profit-margin', type: 'kpi', config: { title: 'Profit Margin', value: '23.5%' } }
        ]
      },
      is_public: true
    },
    {
      name: 'Customer Analytics Dashboard',
      description: 'Customer behavior and segmentation insights',
      category: 'Business Intelligence',
      template_data: {
        widgets: [
          { id: 'total-customers', type: 'kpi', config: { title: 'Total Customers', value: '8,942' } },
          { id: 'acquisition-rate', type: 'kpi', config: { title: 'Acquisition Rate', value: '12.3%' } },
          { id: 'customer-segmentation', type: 'chart', config: { type: 'pie', title: 'Customer Segments' } }
        ]
      },
      is_public: true
    }
  ];

  const allTemplates = [...defaultTemplates, ...templates];

  const filteredTemplates = allTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Templates</h2>
          <p className="text-gray-600">Start with pre-built templates or create your own</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Template
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="flex items-center space-x-1"
            >
              <span>{category === 'all' ? 'All' : category}</span>
              <Badge variant="secondary" className="ml-1">
                {category === 'all' 
                  ? allTemplates.length 
                  : allTemplates.filter(t => t.category === category).length
                }
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1">{template.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {template.description}
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-1">
                  {template.is_public && (
                    <Badge variant="secondary" className="text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      Public
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Template Preview */}
              <div className="bg-gray-100 rounded-lg p-4 h-32 flex items-center justify-center">
                <div className="text-center">
                  <Layers className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <div className="text-xs text-gray-600">
                    {template.template_data.widgets?.length || 0} widgets
                  </div>
                </div>
              </div>

              {/* Template Info */}
              <div className="flex items-center justify-between text-sm">
                <Badge variant="outline">{template.category}</Badge>
                <div className="flex items-center space-x-1 text-gray-500">
                  <Clock className="h-3 w-3" />
                  <span>Recently updated</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  className="flex-1"
                  onClick={() => onTemplateApply(template)}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  Use Template
                </Button>
                <Button size="sm" variant="outline">
                  <Copy className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredTemplates.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Layers className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Featured Templates Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Star className="h-5 w-5" />
            <span>Featured Templates</span>
          </CardTitle>
          <CardDescription>Popular templates from the community</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allTemplates
              .filter(template => template.is_public)
              .slice(0, 4)
              .map((template, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 border rounded-lg hover:bg-gray-50">
                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                    <Layers className="h-6 w-6 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{template.name}</h4>
                    <p className="text-sm text-gray-600">{template.description}</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Try Now
                  </Button>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardTemplates;
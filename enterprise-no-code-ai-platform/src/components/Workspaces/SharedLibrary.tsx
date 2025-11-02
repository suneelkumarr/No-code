import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Library,
  FileText,
  Database,
  Zap,
  Image,
  Video,
  Code,
  Download,
  Star,
  Tag,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Share2,
  MoreVertical,
  Upload,
  FolderOpen,
  Archive,
  Users,
  Clock,
  TrendingUp
} from 'lucide-react';

interface SharedLibraryProps {
  workspaceId: string;
}

interface Library {
  id: string;
  name: string;
  description: string;
  library_type: 'components' | 'models' | 'datasets' | 'templates' | 'assets';
  thumbnail_url?: string;
  download_count: number;
  usage_count: number;
  rating: number;
  rating_count: number;
  version: string;
  is_featured: boolean;
  is_public: boolean;
  tags: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
  item_count?: number;
}

interface LibraryItem {
  id: string;
  name: string;
  description: string;
  resource_type: string;
  file_path?: string;
  file_size?: number;
  preview_url?: string;
  download_url?: string;
  download_count: number;
  usage_count: number;
  tags: string[];
  created_at: string;
}

export const SharedLibrary: React.FC<SharedLibraryProps> = ({ workspaceId }) => {
  const [libraries, setLibraries] = useState<Library[]>([]);
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(null);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Create library form state
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    library_type: 'components' as 'components' | 'models' | 'datasets' | 'templates' | 'assets',
    is_public: false,
    tags: ''
  });

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    name: '',
    description: '',
    resource_type: 'file',
    tags: '',
    file: null as File | null
  });

  useEffect(() => {
    loadLibraries();
  }, [workspaceId]);

  useEffect(() => {
    if (selectedLibrary) {
      loadLibraryItems(selectedLibrary.id);
    }
  }, [selectedLibrary]);

  const loadLibraries = async () => {
    try {
      // Mock data - replace with actual API call
      const mockLibraries: Library[] = [
        {
          id: '1',
          name: 'UI Components Library',
          description: 'Reusable React components and design system elements',
          library_type: 'components',
          thumbnail_url: '/api/placeholder/400/300',
          download_count: 1247,
          usage_count: 3421,
          rating: 4.8,
          rating_count: 89,
          version: '2.1.0',
          is_featured: true,
          is_public: true,
          tags: ['react', 'ui', 'design-system', 'components'],
          created_by: 'Design Team',
          created_at: '2024-08-15T10:00:00Z',
          updated_at: '2024-10-28T15:30:00Z',
          item_count: 156
        },
        {
          id: '2',
          name: 'ML Models Collection',
          description: 'Pre-trained machine learning models for common use cases',
          library_type: 'models',
          download_count: 856,
          usage_count: 1892,
          rating: 4.6,
          rating_count: 45,
          version: '1.3.2',
          is_featured: true,
          is_public: false,
          tags: ['machine-learning', 'models', 'ai', 'tensorflow'],
          created_by: 'AI Team',
          created_at: '2024-07-20T08:00:00Z',
          updated_at: '2024-10-25T12:45:00Z',
          item_count: 23
        },
        {
          id: '3',
          name: 'Dataset Templates',
          description: 'Standardized dataset structures and schemas',
          library_type: 'datasets',
          download_count: 432,
          usage_count: 1087,
          rating: 4.4,
          rating_count: 32,
          version: '1.0.5',
          is_featured: false,
          is_public: true,
          tags: ['datasets', 'templates', 'schemas', 'data'],
          created_by: 'Data Team',
          created_at: '2024-09-10T14:00:00Z',
          updated_at: '2024-10-20T09:15:00Z',
          item_count: 67
        },
        {
          id: '4',
          name: 'Project Templates',
          description: 'Pre-configured project templates for rapid development',
          library_type: 'templates',
          download_count: 734,
          usage_count: 2156,
          rating: 4.7,
          rating_count: 67,
          version: '1.2.1',
          is_featured: true,
          is_public: true,
          tags: ['templates', 'projects', 'boilerplate', 'development'],
          created_by: 'Engineering Team',
          created_at: '2024-06-30T11:30:00Z',
          updated_at: '2024-10-30T16:20:00Z',
          item_count: 34
        },
        {
          id: '5',
          name: 'Brand Assets',
          description: 'Logos, icons, and brand resources',
          library_type: 'assets',
          download_count: 2156,
          usage_count: 4567,
          rating: 4.9,
          rating_count: 156,
          version: '3.0.1',
          is_featured: false,
          is_public: true,
          tags: ['branding', 'logos', 'icons', 'assets'],
          created_by: 'Marketing Team',
          created_at: '2024-05-15T09:45:00Z',
          updated_at: '2024-10-15T13:30:00Z',
          item_count: 89
        }
      ];

      setLibraries(mockLibraries);
    } catch (error) {
      console.error('Error loading libraries:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLibraryItems = async (libraryId: string) => {
    try {
      // Mock data - replace with actual API call
      const mockItems: LibraryItem[] = [
        {
          id: '1',
          name: 'Button Component',
          description: 'Customizable button component with multiple variants',
          resource_type: 'component',
          file_path: '/components/Button.tsx',
          file_size: 2048,
          preview_url: '/previews/button.png',
          download_count: 234,
          usage_count: 567,
          tags: ['button', 'react', 'component'],
          created_at: '2024-08-15T10:00:00Z'
        },
        {
          id: '2',
          name: 'Data Table',
          description: 'Advanced data table with sorting and filtering',
          resource_type: 'component',
          file_path: '/components/DataTable.tsx',
          file_size: 4096,
          preview_url: '/previews/datatable.png',
          download_count: 189,
          usage_count: 423,
          tags: ['table', 'data', 'react'],
          created_at: '2024-08-20T14:30:00Z'
        },
        {
          id: '3',
          name: 'Modal Dialog',
          description: 'Reusable modal dialog component',
          resource_type: 'component',
          file_path: '/components/Modal.tsx',
          file_size: 1536,
          preview_url: '/previews/modal.png',
          download_count: 312,
          usage_count: 789,
          tags: ['modal', 'dialog', 'react'],
          created_at: '2024-09-05T16:15:00Z'
        },
        {
          id: '4',
          name: 'Form Validation',
          description: 'Form validation hooks and utilities',
          resource_type: 'utility',
          file_path: '/utils/validation.ts',
          file_size: 1024,
          download_count: 156,
          usage_count: 345,
          tags: ['validation', 'forms', 'hooks'],
          created_at: '2024-09-12T11:45:00Z'
        }
      ];

      setLibraryItems(mockItems);
    } catch (error) {
      console.error('Error loading library items:', error);
    }
  };

  const getLibraryTypeIcon = (type: string) => {
    switch (type) {
      case 'components': return <Code className="h-5 w-5" />;
      case 'models': return <Zap className="h-5 w-5" />;
      case 'datasets': return <Database className="h-5 w-5" />;
      case 'templates': return <FileText className="h-5 w-5" />;
      case 'assets': return <Image className="h-5 w-5" />;
      default: return <Library className="h-5 w-5" />;
    }
  };

  const getResourceTypeIcon = (type: string) => {
    switch (type) {
      case 'component': return <Code className="h-4 w-4" />;
      case 'template': return <FileText className="h-4 w-4" />;
      case 'dataset': return <Database className="h-4 w-4" />;
      case 'model': return <Zap className="h-4 w-4" />;
      case 'image': return <Image className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
      case 'file': return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const filteredLibraries = libraries.filter(library => {
    const matchesSearch = library.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         library.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         library.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || library.library_type === filterType;
    return matchesSearch && matchesType;
  });

  const handleCreateLibrary = async () => {
    try {
      // Create library API call
      const library = {
        name: createForm.name,
        description: createForm.description,
        library_type: createForm.library_type,
        is_public: createForm.is_public,
        tags: createForm.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      };

      console.log('Creating library:', library);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Add to local state
      const newLibrary: Library = {
        id: Math.random().toString(36).substr(2, 9),
        ...library,
        download_count: 0,
        usage_count: 0,
        rating: 0,
        rating_count: 0,
        version: '1.0.0',
        is_featured: false,
        created_by: 'Current User',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        item_count: 0
      };

      setLibraries([...libraries, newLibrary]);
      setShowCreateDialog(false);
      setCreateForm({
        name: '',
        description: '',
        library_type: 'components',
        is_public: false,
        tags: ''
      });
    } catch (error) {
      console.error('Error creating library:', error);
    }
  };

  const handleDownload = async (library: Library) => {
    try {
      // Download library API call
      console.log('Downloading library:', library.id);
      
      // Update download count locally
      setLibraries(prev => prev.map(lib => 
        lib.id === library.id 
          ? { ...lib, download_count: lib.download_count + 1 }
          : lib
      ));
    } catch (error) {
      console.error('Error downloading library:', error);
    }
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
          <h2 className="text-2xl font-bold text-gray-900">Shared Library</h2>
          <p className="text-gray-600 mt-1">Manage reusable assets, templates, and components</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowUploadDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Asset
          </Button>
          <Button onClick={() => setShowCreateDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Library
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search libraries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Library Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="components">Components</SelectItem>
              <SelectItem value="models">Models</SelectItem>
              <SelectItem value="datasets">Datasets</SelectItem>
              <SelectItem value="templates">Templates</SelectItem>
              <SelectItem value="assets">Assets</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={selectedLibrary ? 'items' : 'libraries'} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="libraries">Libraries</TabsTrigger>
          <TabsTrigger value="items" disabled={!selectedLibrary}>
            {selectedLibrary ? `${selectedLibrary.name} Items` : 'Select a library'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="libraries" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLibraries.map((library) => (
              <Card key={library.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getLibraryTypeIcon(library.library_type)}
                      <CardTitle className="text-lg">{library.name}</CardTitle>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setSelectedLibrary(library)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Items
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(library)}>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share Library
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {library.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Type:</span>
                    <Badge variant="outline" className="capitalize">
                      {library.library_type}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Version:</span>
                    <span className="font-medium">{library.version}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Items:</span>
                    <div className="flex items-center gap-1">
                      <FolderOpen className="h-3 w-3 text-gray-400" />
                      <span>{library.item_count}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Downloads:</span>
                    <div className="flex items-center gap-1">
                      <Download className="h-3 w-3 text-gray-400" />
                      <span>{library.download_count.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Rating:</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-yellow-400" />
                      <span>{library.rating.toFixed(1)} ({library.rating_count})</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {library.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {library.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{library.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-1">
                      {library.is_featured && (
                        <Badge className="text-xs bg-yellow-100 text-yellow-800">
                          Featured
                        </Badge>
                      )}
                      {library.is_public ? (
                        <Badge variant="outline" className="text-xs text-green-600">
                          Public
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          Private
                        </Badge>
                      )}
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => handleDownload(library)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                  </div>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => setSelectedLibrary(library)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View Items
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredLibraries.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Library className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No libraries found</h3>
                <p className="text-gray-500 text-center mb-4">
                  {searchTerm || filterType !== 'all'
                    ? 'Try adjusting your search criteria or filters.'
                    : 'Create your first shared library to get started.'}
                </p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Library
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="items" className="space-y-6">
          {selectedLibrary && (
            <div className="space-y-6">
              {/* Library Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{selectedLibrary.name}</h3>
                  <p className="text-gray-600">{selectedLibrary.description}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowUploadDialog(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                  <Button 
                    onClick={() => handleDownload(selectedLibrary)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download All
                  </Button>
                </div>
              </div>

              {/* Library Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {libraryItems.map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getResourceTypeIcon(item.resource_type)}
                          <span className="font-medium text-sm">{item.name}</span>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Preview
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      <div className="space-y-2 text-xs text-gray-500">
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="capitalize">{item.resource_type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Size:</span>
                          <span>{formatFileSize(item.file_size)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Downloads:</span>
                          <span>{item.download_count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Usage:</span>
                          <span>{item.usage_count}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {item.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {item.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{item.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Library Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Library</DialogTitle>
            <DialogDescription>
              Create a new shared library to organize and share resources
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Library Name</label>
              <Input
                placeholder="Enter library name"
                value={createForm.name}
                onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Describe what this library contains"
                value={createForm.description}
                onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Library Type</label>
                <Select 
                  value={createForm.library_type} 
                  onValueChange={(value: any) => setCreateForm(prev => ({ ...prev, library_type: value }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="components">Components</SelectItem>
                    <SelectItem value="models">Models</SelectItem>
                    <SelectItem value="datasets">Datasets</SelectItem>
                    <SelectItem value="templates">Templates</SelectItem>
                    <SelectItem value="assets">Assets</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Tags</label>
                <Input
                  placeholder="Enter tags separated by commas"
                  value={createForm.tags}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, tags: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_public"
                checked={createForm.is_public}
                onChange={(e) => setCreateForm(prev => ({ ...prev, is_public: e.target.checked }))}
                className="rounded"
              />
              <label htmlFor="is_public" className="text-sm">
                Make this library public (visible to other workspaces)
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateLibrary} className="bg-blue-600 hover:bg-blue-700">
              Create Library
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Asset Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Asset</DialogTitle>
            <DialogDescription>
              Upload a new asset to the selected library
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Target Library</label>
              <Select defaultValue={selectedLibrary?.id}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a library" />
                </SelectTrigger>
                <SelectContent>
                  {libraries.map((library) => (
                    <SelectItem key={library.id} value={library.id}>
                      {library.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Asset Name</label>
              <Input
                placeholder="Enter asset name"
                value={uploadForm.name}
                onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                placeholder="Describe this asset"
                value={uploadForm.description}
                onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Asset Type</label>
                <Select 
                  value={uploadForm.resource_type} 
                  onValueChange={(value) => setUploadForm(prev => ({ ...prev, resource_type: value }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="component">Component</SelectItem>
                    <SelectItem value="template">Template</SelectItem>
                    <SelectItem value="dataset">Dataset</SelectItem>
                    <SelectItem value="model">Model</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="file">File</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Tags</label>
                <Input
                  placeholder="Enter tags"
                  value={uploadForm.tags}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, tags: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">File</label>
              <Input
                type="file"
                onChange={(e) => setUploadForm(prev => ({ ...prev, file: e.target.files?.[0] || null }))}
                className="mt-1"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
              Cancel
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Upload className="h-4 w-4 mr-2" />
              Upload Asset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
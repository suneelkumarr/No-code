import { ComponentDefinition } from '../types';

export const componentLibrary: ComponentDefinition[] = [
  // UI Components (20+ items)
  {
    id: 'button',
    name: 'Button',
    category: 'UI Components',
    description: 'Interactive button with multiple variants',
    icon: 'Square',
    defaultProps: {
      label: 'Click me',
      variant: 'primary',
      size: 'medium',
    },
    properties: [
      { name: 'label', label: 'Label', type: 'text', defaultValue: 'Click me' },
      { name: 'variant', label: 'Variant', type: 'select', defaultValue: 'primary', options: [
        { label: 'Primary', value: 'primary' },
        { label: 'Secondary', value: 'secondary' },
        { label: 'Ghost', value: 'ghost' },
      ]},
      { name: 'size', label: 'Size', type: 'select', defaultValue: 'medium', options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ]},
    ],
  },
  {
    id: 'input',
    name: 'Text Input',
    category: 'UI Components',
    description: 'Text input field with validation',
    icon: 'Type',
    defaultProps: {
      placeholder: 'Enter text...',
      label: 'Input Field',
      type: 'text',
    },
    properties: [
      { name: 'label', label: 'Label', type: 'text', defaultValue: 'Input Field' },
      { name: 'placeholder', label: 'Placeholder', type: 'text', defaultValue: 'Enter text...' },
      { name: 'type', label: 'Type', type: 'select', defaultValue: 'text', options: [
        { label: 'Text', value: 'text' },
        { label: 'Email', value: 'email' },
        { label: 'Password', value: 'password' },
        { label: 'Number', value: 'number' },
      ]},
    ],
  },
  {
    id: 'card',
    name: 'Card',
    category: 'UI Components',
    description: 'Container card with shadow',
    icon: 'LayoutPanelTop',
    defaultProps: {
      title: 'Card Title',
      content: 'Card content goes here',
      padding: '32',
    },
    properties: [
      { name: 'title', label: 'Title', type: 'text', defaultValue: 'Card Title' },
      { name: 'content', label: 'Content', type: 'text', defaultValue: 'Card content goes here' },
      { name: 'padding', label: 'Padding (px)', type: 'number', defaultValue: 32 },
    ],
  },
  {
    id: 'table',
    name: 'Data Table',
    category: 'UI Components',
    description: 'Sortable and filterable data table',
    icon: 'Table',
    defaultProps: {
      columns: ['Name', 'Email', 'Status'],
      sortable: true,
      filterable: true,
    },
    properties: [
      { name: 'sortable', label: 'Sortable', type: 'boolean', defaultValue: true },
      { name: 'filterable', label: 'Filterable', type: 'boolean', defaultValue: true },
    ],
  },
  {
    id: 'chart',
    name: 'Chart',
    category: 'UI Components',
    description: 'Data visualization chart',
    icon: 'BarChart3',
    defaultProps: {
      chartType: 'bar',
      data: [],
    },
    properties: [
      { name: 'chartType', label: 'Chart Type', type: 'select', defaultValue: 'bar', options: [
        { label: 'Bar', value: 'bar' },
        { label: 'Line', value: 'line' },
        { label: 'Pie', value: 'pie' },
        { label: 'Area', value: 'area' },
      ]},
    ],
  },
  {
    id: 'modal',
    name: 'Modal',
    category: 'UI Components',
    description: 'Overlay modal dialog',
    icon: 'PanelTop',
    defaultProps: {
      title: 'Modal Title',
      size: 'medium',
    },
    properties: [
      { name: 'title', label: 'Title', type: 'text', defaultValue: 'Modal Title' },
      { name: 'size', label: 'Size', type: 'select', defaultValue: 'medium', options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ]},
    ],
  },
  {
    id: 'navigation',
    name: 'Navigation Bar',
    category: 'UI Components',
    description: 'Horizontal navigation menu',
    icon: 'Menu',
    defaultProps: {
      items: ['Home', 'About', 'Contact'],
      position: 'top',
    },
    properties: [
      { name: 'position', label: 'Position', type: 'select', defaultValue: 'top', options: [
        { label: 'Top', value: 'top' },
        { label: 'Bottom', value: 'bottom' },
      ]},
    ],
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    category: 'UI Components',
    description: 'Collapsible sidebar panel',
    icon: 'PanelLeft',
    defaultProps: {
      width: 280,
      position: 'left',
    },
    properties: [
      { name: 'width', label: 'Width (px)', type: 'number', defaultValue: 280 },
      { name: 'position', label: 'Position', type: 'select', defaultValue: 'left', options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ]},
    ],
  },
  {
    id: 'form',
    name: 'Form',
    category: 'UI Components',
    description: 'Form container with validation',
    icon: 'FileInput',
    defaultProps: {
      method: 'POST',
      validation: true,
    },
    properties: [
      { name: 'method', label: 'Method', type: 'select', defaultValue: 'POST', options: [
        { label: 'POST', value: 'POST' },
        { label: 'GET', value: 'GET' },
      ]},
      { name: 'validation', label: 'Enable Validation', type: 'boolean', defaultValue: true },
    ],
  },
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'UI Components',
    description: 'Tabbed interface component',
    icon: 'Tabs',
    defaultProps: {
      tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
    },
    properties: [
      { name: 'orientation', label: 'Orientation', type: 'select', defaultValue: 'horizontal', options: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Vertical', value: 'vertical' },
      ]},
    ],
  },
  {
    id: 'dropdown',
    name: 'Dropdown',
    category: 'UI Components',
    description: 'Dropdown select menu',
    icon: 'ChevronDown',
    defaultProps: {
      options: ['Option 1', 'Option 2', 'Option 3'],
      placeholder: 'Select an option',
    },
    properties: [
      { name: 'placeholder', label: 'Placeholder', type: 'text', defaultValue: 'Select an option' },
      { name: 'multiple', label: 'Multiple Selection', type: 'boolean', defaultValue: false },
    ],
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'UI Components',
    description: 'Checkbox input',
    icon: 'CheckSquare',
    defaultProps: {
      label: 'Checkbox label',
      checked: false,
    },
    properties: [
      { name: 'label', label: 'Label', type: 'text', defaultValue: 'Checkbox label' },
      { name: 'checked', label: 'Default Checked', type: 'boolean', defaultValue: false },
    ],
  },
  {
    id: 'radio',
    name: 'Radio Group',
    category: 'UI Components',
    description: 'Radio button group',
    icon: 'CircleDot',
    defaultProps: {
      options: ['Option 1', 'Option 2'],
    },
    properties: [
      { name: 'orientation', label: 'Orientation', type: 'select', defaultValue: 'vertical', options: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Vertical', value: 'vertical' },
      ]},
    ],
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'UI Components',
    description: 'Range slider input',
    icon: 'SlidersHorizontal',
    defaultProps: {
      min: 0,
      max: 100,
      step: 1,
    },
    properties: [
      { name: 'min', label: 'Minimum', type: 'number', defaultValue: 0 },
      { name: 'max', label: 'Maximum', type: 'number', defaultValue: 100 },
      { name: 'step', label: 'Step', type: 'number', defaultValue: 1 },
    ],
  },
  {
    id: 'textarea',
    name: 'Text Area',
    category: 'UI Components',
    description: 'Multi-line text input',
    icon: 'AlignLeft',
    defaultProps: {
      placeholder: 'Enter text...',
      rows: 4,
    },
    properties: [
      { name: 'placeholder', label: 'Placeholder', type: 'text', defaultValue: 'Enter text...' },
      { name: 'rows', label: 'Rows', type: 'number', defaultValue: 4 },
    ],
  },
  {
    id: 'image',
    name: 'Image',
    category: 'UI Components',
    description: 'Responsive image component',
    icon: 'Image',
    defaultProps: {
      src: 'https://via.placeholder.com/300',
      alt: 'Image description',
    },
    properties: [
      { name: 'src', label: 'Source URL', type: 'text', defaultValue: 'https://via.placeholder.com/300' },
      { name: 'alt', label: 'Alt Text', type: 'text', defaultValue: 'Image description' },
    ],
  },
  {
    id: 'badge',
    name: 'Badge',
    category: 'UI Components',
    description: 'Small status badge',
    icon: 'Tag',
    defaultProps: {
      label: 'New',
      variant: 'primary',
    },
    properties: [
      { name: 'label', label: 'Label', type: 'text', defaultValue: 'New' },
      { name: 'variant', label: 'Variant', type: 'select', defaultValue: 'primary', options: [
        { label: 'Primary', value: 'primary' },
        { label: 'Success', value: 'success' },
        { label: 'Warning', value: 'warning' },
        { label: 'Error', value: 'error' },
      ]},
    ],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'UI Components',
    description: 'User avatar image',
    icon: 'User',
    defaultProps: {
      src: '',
      initials: 'JD',
      size: 'medium',
    },
    properties: [
      { name: 'src', label: 'Image URL', type: 'text', defaultValue: '' },
      { name: 'initials', label: 'Initials', type: 'text', defaultValue: 'JD' },
      { name: 'size', label: 'Size', type: 'select', defaultValue: 'medium', options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ]},
    ],
  },
  {
    id: 'progress',
    name: 'Progress Bar',
    category: 'UI Components',
    description: 'Progress indicator',
    icon: 'Loader',
    defaultProps: {
      value: 50,
      max: 100,
    },
    properties: [
      { name: 'value', label: 'Value', type: 'number', defaultValue: 50 },
      { name: 'max', label: 'Maximum', type: 'number', defaultValue: 100 },
    ],
  },
  {
    id: 'spinner',
    name: 'Spinner',
    category: 'UI Components',
    description: 'Loading spinner',
    icon: 'LoaderCircle',
    defaultProps: {
      size: 'medium',
    },
    properties: [
      { name: 'size', label: 'Size', type: 'select', defaultValue: 'medium', options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
      ]},
    ],
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'UI Components',
    description: 'Hover tooltip',
    icon: 'MessageSquare',
    defaultProps: {
      content: 'Tooltip text',
      position: 'top',
    },
    properties: [
      { name: 'content', label: 'Content', type: 'text', defaultValue: 'Tooltip text' },
      { name: 'position', label: 'Position', type: 'select', defaultValue: 'top', options: [
        { label: 'Top', value: 'top' },
        { label: 'Bottom', value: 'bottom' },
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ]},
    ],
  },

  // AI Components (15+ items)
  {
    id: 'text-generation',
    name: 'Text Generation',
    category: 'AI Components',
    description: 'AI-powered text generation',
    icon: 'Sparkles',
    defaultProps: {
      model: 'gpt-4',
      maxTokens: 500,
    },
    properties: [
      { name: 'model', label: 'Model', type: 'select', defaultValue: 'gpt-4', options: [
        { label: 'GPT-4', value: 'gpt-4' },
        { label: 'GPT-3.5', value: 'gpt-3.5' },
        { label: 'Claude', value: 'claude' },
      ]},
      { name: 'maxTokens', label: 'Max Tokens', type: 'number', defaultValue: 500 },
    ],
  },
  {
    id: 'image-analysis',
    name: 'Image Analysis',
    category: 'AI Components',
    description: 'AI image recognition and analysis',
    icon: 'Scan',
    defaultProps: {
      mode: 'object-detection',
    },
    properties: [
      { name: 'mode', label: 'Analysis Mode', type: 'select', defaultValue: 'object-detection', options: [
        { label: 'Object Detection', value: 'object-detection' },
        { label: 'Image Classification', value: 'classification' },
        { label: 'OCR', value: 'ocr' },
      ]},
    ],
  },
  {
    id: 'sentiment-analysis',
    name: 'Sentiment Analysis',
    category: 'AI Components',
    description: 'Analyze text sentiment',
    icon: 'SmilePlus',
    defaultProps: {
      language: 'en',
    },
    properties: [
      { name: 'language', label: 'Language', type: 'select', defaultValue: 'en', options: [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' },
        { label: 'French', value: 'fr' },
      ]},
    ],
  },
  {
    id: 'chatbot',
    name: 'AI Chatbot',
    category: 'AI Components',
    description: 'Conversational AI interface',
    icon: 'Bot',
    defaultProps: {
      systemPrompt: 'You are a helpful assistant',
      temperature: 0.7,
    },
    properties: [
      { name: 'systemPrompt', label: 'System Prompt', type: 'text', defaultValue: 'You are a helpful assistant' },
      { name: 'temperature', label: 'Temperature', type: 'number', defaultValue: 0.7 },
    ],
  },
  {
    id: 'recommendation',
    name: 'Recommendation Engine',
    category: 'AI Components',
    description: 'ML-powered recommendations',
    icon: 'Target',
    defaultProps: {
      algorithm: 'collaborative-filtering',
    },
    properties: [
      { name: 'algorithm', label: 'Algorithm', type: 'select', defaultValue: 'collaborative-filtering', options: [
        { label: 'Collaborative Filtering', value: 'collaborative-filtering' },
        { label: 'Content-Based', value: 'content-based' },
        { label: 'Hybrid', value: 'hybrid' },
      ]},
    ],
  },
  {
    id: 'translation',
    name: 'Translation',
    category: 'AI Components',
    description: 'AI-powered translation',
    icon: 'Languages',
    defaultProps: {
      sourceLang: 'en',
      targetLang: 'es',
    },
    properties: [
      { name: 'sourceLang', label: 'Source Language', type: 'text', defaultValue: 'en' },
      { name: 'targetLang', label: 'Target Language', type: 'text', defaultValue: 'es' },
    ],
  },
  {
    id: 'speech-to-text',
    name: 'Speech to Text',
    category: 'AI Components',
    description: 'Voice transcription',
    icon: 'Mic',
    defaultProps: {
      language: 'en-US',
    },
    properties: [
      { name: 'language', label: 'Language', type: 'text', defaultValue: 'en-US' },
    ],
  },
  {
    id: 'text-to-speech',
    name: 'Text to Speech',
    category: 'AI Components',
    description: 'Voice synthesis',
    icon: 'Volume2',
    defaultProps: {
      voice: 'default',
      speed: 1.0,
    },
    properties: [
      { name: 'voice', label: 'Voice', type: 'text', defaultValue: 'default' },
      { name: 'speed', label: 'Speed', type: 'number', defaultValue: 1.0 },
    ],
  },
  {
    id: 'summarization',
    name: 'Text Summarization',
    category: 'AI Components',
    description: 'Automatic text summarization',
    icon: 'FileText',
    defaultProps: {
      length: 'medium',
    },
    properties: [
      { name: 'length', label: 'Summary Length', type: 'select', defaultValue: 'medium', options: [
        { label: 'Short', value: 'short' },
        { label: 'Medium', value: 'medium' },
        { label: 'Long', value: 'long' },
      ]},
    ],
  },
  {
    id: 'entity-extraction',
    name: 'Entity Extraction',
    category: 'AI Components',
    description: 'Named entity recognition',
    icon: 'Search',
    defaultProps: {
      types: ['person', 'organization', 'location'],
    },
    properties: [],
  },
  {
    id: 'classification',
    name: 'Text Classification',
    category: 'AI Components',
    description: 'Categorize text content',
    icon: 'FolderTree',
    defaultProps: {
      categories: ['Category A', 'Category B'],
    },
    properties: [],
  },
  {
    id: 'anomaly-detection',
    name: 'Anomaly Detection',
    category: 'AI Components',
    description: 'Detect unusual patterns',
    icon: 'AlertTriangle',
    defaultProps: {
      threshold: 0.95,
    },
    properties: [
      { name: 'threshold', label: 'Confidence Threshold', type: 'number', defaultValue: 0.95 },
    ],
  },
  {
    id: 'forecasting',
    name: 'Time Series Forecasting',
    category: 'AI Components',
    description: 'Predict future values',
    icon: 'TrendingUp',
    defaultProps: {
      horizon: 30,
    },
    properties: [
      { name: 'horizon', label: 'Forecast Horizon (days)', type: 'number', defaultValue: 30 },
    ],
  },
  {
    id: 'clustering',
    name: 'Data Clustering',
    category: 'AI Components',
    description: 'Group similar data points',
    icon: 'GitMerge',
    defaultProps: {
      clusters: 3,
      algorithm: 'k-means',
    },
    properties: [
      { name: 'clusters', label: 'Number of Clusters', type: 'number', defaultValue: 3 },
    ],
  },
  {
    id: 'embedding',
    name: 'Text Embedding',
    category: 'AI Components',
    description: 'Convert text to vectors',
    icon: 'Binary',
    defaultProps: {
      model: 'text-embedding-ada-002',
    },
    properties: [
      { name: 'model', label: 'Embedding Model', type: 'text', defaultValue: 'text-embedding-ada-002' },
    ],
  },
  {
    id: 'image-generation',
    name: 'Image Generation',
    category: 'AI Components',
    description: 'AI-powered image creation',
    icon: 'Wand2',
    defaultProps: {
      model: 'dall-e-3',
      size: '1024x1024',
    },
    properties: [
      { name: 'size', label: 'Image Size', type: 'select', defaultValue: '1024x1024', options: [
        { label: '256x256', value: '256x256' },
        { label: '512x512', value: '512x512' },
        { label: '1024x1024', value: '1024x1024' },
      ]},
    ],
  },

  // Data Components (10+ items)
  {
    id: 'database-query',
    name: 'Database Query',
    category: 'Data Components',
    description: 'Execute SQL queries',
    icon: 'Database',
    defaultProps: {
      database: 'postgres',
      query: 'SELECT * FROM users',
    },
    properties: [
      { name: 'database', label: 'Database Type', type: 'select', defaultValue: 'postgres', options: [
        { label: 'PostgreSQL', value: 'postgres' },
        { label: 'MySQL', value: 'mysql' },
        { label: 'MongoDB', value: 'mongodb' },
      ]},
      { name: 'query', label: 'Query', type: 'text', defaultValue: 'SELECT * FROM users' },
    ],
  },
  {
    id: 'api-connector',
    name: 'API Connector',
    category: 'Data Components',
    description: 'Connect to REST APIs',
    icon: 'Plug',
    defaultProps: {
      method: 'GET',
      url: 'https://api.example.com',
    },
    properties: [
      { name: 'method', label: 'HTTP Method', type: 'select', defaultValue: 'GET', options: [
        { label: 'GET', value: 'GET' },
        { label: 'POST', value: 'POST' },
        { label: 'PUT', value: 'PUT' },
        { label: 'DELETE', value: 'DELETE' },
      ]},
      { name: 'url', label: 'URL', type: 'text', defaultValue: 'https://api.example.com' },
    ],
  },
  {
    id: 'file-upload',
    name: 'File Upload',
    category: 'Data Components',
    description: 'Upload files to storage',
    icon: 'Upload',
    defaultProps: {
      maxSize: 10,
      acceptedTypes: ['image/*', 'application/pdf'],
    },
    properties: [
      { name: 'maxSize', label: 'Max Size (MB)', type: 'number', defaultValue: 10 },
    ],
  },
  {
    id: 'data-transformer',
    name: 'Data Transformer',
    category: 'Data Components',
    description: 'Transform and map data',
    icon: 'Workflow',
    defaultProps: {
      transformation: 'JSON to CSV',
    },
    properties: [
      { name: 'transformation', label: 'Transformation Type', type: 'select', defaultValue: 'JSON to CSV', options: [
        { label: 'JSON to CSV', value: 'JSON to CSV' },
        { label: 'CSV to JSON', value: 'CSV to JSON' },
        { label: 'XML to JSON', value: 'XML to JSON' },
      ]},
    ],
  },
  {
    id: 'csv-parser',
    name: 'CSV Parser',
    category: 'Data Components',
    description: 'Parse CSV files',
    icon: 'Sheet',
    defaultProps: {
      delimiter: ',',
      hasHeader: true,
    },
    properties: [
      { name: 'delimiter', label: 'Delimiter', type: 'text', defaultValue: ',' },
      { name: 'hasHeader', label: 'Has Header', type: 'boolean', defaultValue: true },
    ],
  },
  {
    id: 'json-parser',
    name: 'JSON Parser',
    category: 'Data Components',
    description: 'Parse JSON data',
    icon: 'Braces',
    defaultProps: {
      schema: {},
    },
    properties: [],
  },
  {
    id: 'data-filter',
    name: 'Data Filter',
    category: 'Data Components',
    description: 'Filter data by conditions',
    icon: 'Filter',
    defaultProps: {
      condition: 'equals',
    },
    properties: [
      { name: 'condition', label: 'Filter Condition', type: 'select', defaultValue: 'equals', options: [
        { label: 'Equals', value: 'equals' },
        { label: 'Contains', value: 'contains' },
        { label: 'Greater Than', value: 'gt' },
        { label: 'Less Than', value: 'lt' },
      ]},
    ],
  },
  {
    id: 'data-sorter',
    name: 'Data Sorter',
    category: 'Data Components',
    description: 'Sort data by field',
    icon: 'ArrowUpDown',
    defaultProps: {
      field: 'name',
      order: 'asc',
    },
    properties: [
      { name: 'field', label: 'Sort Field', type: 'text', defaultValue: 'name' },
      { name: 'order', label: 'Order', type: 'select', defaultValue: 'asc', options: [
        { label: 'Ascending', value: 'asc' },
        { label: 'Descending', value: 'desc' },
      ]},
    ],
  },
  {
    id: 'data-aggregator',
    name: 'Data Aggregator',
    category: 'Data Components',
    description: 'Aggregate data values',
    icon: 'Sigma',
    defaultProps: {
      operation: 'sum',
    },
    properties: [
      { name: 'operation', label: 'Operation', type: 'select', defaultValue: 'sum', options: [
        { label: 'Sum', value: 'sum' },
        { label: 'Average', value: 'avg' },
        { label: 'Count', value: 'count' },
        { label: 'Min', value: 'min' },
        { label: 'Max', value: 'max' },
      ]},
    ],
  },
  {
    id: 'cache',
    name: 'Data Cache',
    category: 'Data Components',
    description: 'Cache data for performance',
    icon: 'HardDrive',
    defaultProps: {
      ttl: 3600,
    },
    properties: [
      { name: 'ttl', label: 'TTL (seconds)', type: 'number', defaultValue: 3600 },
    ],
  },
  {
    id: 'webhook-receiver',
    name: 'Webhook Receiver',
    category: 'Data Components',
    description: 'Receive webhook events',
    icon: 'Webhook',
    defaultProps: {
      secret: '',
    },
    properties: [
      { name: 'secret', label: 'Webhook Secret', type: 'text', defaultValue: '' },
    ],
  },

  // Logic Components (5+ items)
  {
    id: 'conditional',
    name: 'Conditional Logic',
    category: 'Logic Components',
    description: 'If-then-else logic',
    icon: 'GitBranch',
    defaultProps: {
      condition: 'value > 10',
    },
    properties: [
      { name: 'condition', label: 'Condition', type: 'text', defaultValue: 'value > 10' },
    ],
  },
  {
    id: 'loop',
    name: 'Loop',
    category: 'Logic Components',
    description: 'Iterate over data',
    icon: 'Repeat',
    defaultProps: {
      iterations: 10,
    },
    properties: [
      { name: 'iterations', label: 'Iterations', type: 'number', defaultValue: 10 },
    ],
  },
  {
    id: 'scheduler',
    name: 'Scheduler',
    category: 'Logic Components',
    description: 'Schedule task execution',
    icon: 'Clock',
    defaultProps: {
      schedule: '0 9 * * *',
    },
    properties: [
      { name: 'schedule', label: 'Cron Expression', type: 'text', defaultValue: '0 9 * * *' },
    ],
  },
  {
    id: 'delay',
    name: 'Delay',
    category: 'Logic Components',
    description: 'Add time delay',
    icon: 'Timer',
    defaultProps: {
      duration: 5000,
    },
    properties: [
      { name: 'duration', label: 'Duration (ms)', type: 'number', defaultValue: 5000 },
    ],
  },
  {
    id: 'error-handler',
    name: 'Error Handler',
    category: 'Logic Components',
    description: 'Handle errors gracefully',
    icon: 'ShieldAlert',
    defaultProps: {
      fallback: 'log',
    },
    properties: [
      { name: 'fallback', label: 'Fallback Action', type: 'select', defaultValue: 'log', options: [
        { label: 'Log Error', value: 'log' },
        { label: 'Retry', value: 'retry' },
        { label: 'Abort', value: 'abort' },
      ]},
    ],
  },
  {
    id: 'variable',
    name: 'Variable',
    category: 'Logic Components',
    description: 'Store and retrieve values',
    icon: 'Variable',
    defaultProps: {
      name: 'myVariable',
      value: '',
    },
    properties: [
      { name: 'name', label: 'Variable Name', type: 'text', defaultValue: 'myVariable' },
      { name: 'value', label: 'Default Value', type: 'text', defaultValue: '' },
    ],
  },

  // Integration Components (5+ items)
  {
    id: 'stripe',
    name: 'Stripe Payment',
    category: 'Integration Components',
    description: 'Process payments with Stripe',
    icon: 'CreditCard',
    defaultProps: {
      currency: 'USD',
      amount: 1000,
    },
    properties: [
      { name: 'currency', label: 'Currency', type: 'text', defaultValue: 'USD' },
      { name: 'amount', label: 'Amount (cents)', type: 'number', defaultValue: 1000 },
    ],
  },
  {
    id: 'salesforce',
    name: 'Salesforce Connector',
    category: 'Integration Components',
    description: 'Connect to Salesforce CRM',
    icon: 'Cloud',
    defaultProps: {
      object: 'Account',
    },
    properties: [
      { name: 'object', label: 'Salesforce Object', type: 'text', defaultValue: 'Account' },
    ],
  },
  {
    id: 'slack',
    name: 'Slack Notification',
    category: 'Integration Components',
    description: 'Send Slack messages',
    icon: 'MessageCircle',
    defaultProps: {
      channel: '#general',
      message: 'Hello from your app!',
    },
    properties: [
      { name: 'channel', label: 'Channel', type: 'text', defaultValue: '#general' },
      { name: 'message', label: 'Message', type: 'text', defaultValue: 'Hello from your app!' },
    ],
  },
  {
    id: 'email',
    name: 'Email Sender',
    category: 'Integration Components',
    description: 'Send emails via SMTP',
    icon: 'Mail',
    defaultProps: {
      to: '',
      subject: '',
      body: '',
    },
    properties: [
      { name: 'to', label: 'To', type: 'text', defaultValue: '' },
      { name: 'subject', label: 'Subject', type: 'text', defaultValue: '' },
      { name: 'body', label: 'Body', type: 'text', defaultValue: '' },
    ],
  },
  {
    id: 'sms',
    name: 'SMS Sender',
    category: 'Integration Components',
    description: 'Send SMS messages',
    icon: 'Smartphone',
    defaultProps: {
      to: '',
      message: '',
    },
    properties: [
      { name: 'to', label: 'Phone Number', type: 'text', defaultValue: '' },
      { name: 'message', label: 'Message', type: 'text', defaultValue: '' },
    ],
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    category: 'Integration Components',
    description: 'Read/write Google Sheets',
    icon: 'Sheet',
    defaultProps: {
      spreadsheetId: '',
      range: 'A1:Z100',
    },
    properties: [
      { name: 'spreadsheetId', label: 'Spreadsheet ID', type: 'text', defaultValue: '' },
      { name: 'range', label: 'Range', type: 'text', defaultValue: 'A1:Z100' },
    ],
  },
];

export const getComponentsByCategory = (category: string) => {
  return componentLibrary.filter(c => c.category === category);
};

export const getComponentById = (id: string) => {
  return componentLibrary.find(c => c.id === id);
};

export const categories = [
  'UI Components',
  'AI Components',
  'Data Components',
  'Logic Components',
  'Integration Components',
];

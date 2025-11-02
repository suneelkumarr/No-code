import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileSpreadsheet, 
  Cloud, 
  Mail, 
  Users, 
  Calendar,
  Download,
  Upload,
  RefreshCw,
  Plus,
  Settings,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface Microsoft365Template {
  id: string;
  name: string;
  description: string;
  category: string;
  service: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  tags: string[];
  icon: React.ReactNode;
  triggers: string[];
  actions: string[];
  parameters: {
    name: string;
    label: string;
    type: 'text' | 'email' | 'select' | 'number' | 'boolean' | 'datetime';
    required: boolean;
    description: string;
    options?: string[];
    defaultValue?: string;
  }[];
  example: string;
  useCases: string[];
}

// Excel Templates
const excelTemplates: Microsoft365Template[] = [
  {
    id: 'excel-data-sync',
    name: 'Excel Data Synchronization',
    description: 'Automatically sync data between Excel spreadsheets and external systems',
    category: 'Data Management',
    service: 'Excel',
    difficulty: 'Intermediate',
    estimatedTime: '15 minutes',
    tags: ['sync', 'data', 'excel', 'automation'],
    icon: <FileSpreadsheet className="w-5 h-5" />,
    triggers: ['File modified', 'Scheduled time', 'Manual trigger'],
    actions: ['Read Excel data', 'Update worksheet', 'Create new workbook', 'Format cells'],
    parameters: [
      {
        name: 'workbookPath',
        label: 'Workbook Path',
        type: 'text',
        required: true,
        description: 'Path to the Excel workbook in OneDrive',
        defaultValue: '/Documents/Data/SyncSheet.xlsx'
      },
      {
        name: 'worksheetName',
        label: 'Worksheet Name',
        type: 'text',
        required: true,
        description: 'Name of the worksheet to work with',
        defaultValue: 'Sheet1'
      },
      {
        name: 'syncDirection',
        label: 'Sync Direction',
        type: 'select',
        required: true,
        description: 'Direction of data synchronization',
        options: ['Excel to External', 'External to Excel', 'Bi-directional'],
        defaultValue: 'Bi-directional'
      },
      {
        name: 'keyColumn',
        label: 'Key Column',
        type: 'text',
        required: true,
        description: 'Column name to use as unique identifier',
        defaultValue: 'ID'
      },
      {
        name: 'dateFormat',
        label: 'Date Format',
        type: 'text',
        required: false,
        description: 'Format for date columns',
        defaultValue: 'YYYY-MM-DD'
      }
    ],
    example: 'Sync customer data from Salesforce to Excel every hour',
    useCases: [
      'Real-time inventory tracking',
      'Sales performance dashboards',
      'Financial reporting automation',
      'Customer database management'
    ]
  },
  {
    id: 'excel-report-generator',
    name: 'Automated Excel Reports',
    description: 'Generate comprehensive Excel reports with charts and formatting',
    category: 'Reporting',
    service: 'Excel',
    difficulty: 'Advanced',
    estimatedTime: '25 minutes',
    tags: ['reports', 'charts', 'automation', 'formatting'],
    icon: <FileSpreadsheet className="w-5 h-5" />,
    triggers: ['Scheduled time', 'File upload', 'Email received'],
    actions: ['Create report', 'Add charts', 'Apply formatting', 'Generate summary', 'Email report'],
    parameters: [
      {
        name: 'reportTemplate',
        label: 'Report Template',
        type: 'text',
        required: true,
        description: 'Path to Excel template file',
        defaultValue: '/Documents/Templates/SalesReport.xlsx'
      },
      {
        name: 'dataSource',
        label: 'Data Source',
        type: 'select',
        required: true,
        description: 'Source of data for the report',
        options: ['SQL Database', 'API Endpoint', 'CSV File', 'SharePoint List', 'Another Excel File'],
        defaultValue: 'SQL Database'
      },
      {
        name: 'chartTypes',
        label: 'Chart Types',
        type: 'text',
        required: false,
        description: 'Types of charts to include (comma-separated)',
        defaultValue: 'Column,Line,Pie'
      },
      {
        name: 'emailRecipients',
        label: 'Email Recipients',
        type: 'email',
        required: false,
        description: 'Email addresses to send report to',
        defaultValue: 'manager@company.com'
      },
      {
        name: 'reportFrequency',
        label: 'Report Frequency',
        type: 'select',
        required: true,
        description: 'How often to generate the report',
        options: ['Daily', 'Weekly', 'Monthly', 'Quarterly'],
        defaultValue: 'Weekly'
      }
    ],
    example: 'Generate weekly sales report every Monday at 9 AM',
    useCases: [
      'Sales performance tracking',
      'Financial reporting',
      'KPI dashboards',
      'Marketing analytics reports'
    ]
  }
];

// OneDrive Templates
const oneDriveTemplates: Microsoft365Template[] = [
  {
    id: 'onedrive-file-backup',
    name: 'Automated File Backup',
    description: 'Automatically backup files from multiple sources to OneDrive',
    category: 'Backup',
    service: 'OneDrive',
    difficulty: 'Beginner',
    estimatedTime: '10 minutes',
    tags: ['backup', 'files', 'sync', 'automation'],
    icon: <Cloud className="w-5 h-5" />,
    triggers: ['File change', 'Scheduled time', 'Manual trigger'],
    actions: ['Copy files', 'Sync folder', 'Create backup', 'Organize files'],
    parameters: [
      {
        name: 'sourceFolders',
        label: 'Source Folders',
        type: 'text',
        required: true,
        description: 'Paths to folders to backup (comma-separated)',
        defaultValue: '/Documents,/Desktop,/Pictures'
      },
      {
        name: 'destinationPath',
        label: 'Destination Path',
        type: 'text',
        required: true,
        description: 'OneDrive path for backup storage',
        defaultValue: '/Backups'
      },
      {
        name: 'backupFrequency',
        label: 'Backup Frequency',
        type: 'select',
        required: true,
        description: 'How often to run the backup',
        options: ['Hourly', 'Daily', 'Weekly', 'Monthly'],
        defaultValue: 'Daily'
      },
      {
        name: 'maxVersions',
        label: 'Max Versions',
        type: 'number',
        required: false,
        description: 'Maximum number of backup versions to keep',
        defaultValue: '10'
      },
      {
        name: 'compression',
        label: 'Compress Files',
        type: 'boolean',
        required: false,
        description: 'Compress files to save space',
        defaultValue: 'false'
      }
    ],
    example: 'Backup desktop files to OneDrive every night at 2 AM',
    useCases: [
      'Personal file backup',
      'Document version control',
      'Remote access to files',
      'Disaster recovery'
    ]
  },
  {
    id: 'onedrive-file-sharing',
    name: 'Smart File Sharing',
    description: 'Automatically share files based on rules and permissions',
    category: 'Collaboration',
    service: 'OneDrive',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['sharing', 'collaboration', 'permissions', 'automation'],
    icon: <Cloud className="w-5 h-5" />,
    triggers: ['File upload', 'File modification', 'User action', 'Scheduled time'],
    actions: ['Share file', 'Set permissions', 'Send notification', 'Create sharing link'],
    parameters: [
      {
        name: 'filePatterns',
        label: 'File Patterns',
        type: 'text',
        required: true,
        description: 'File name patterns to apply sharing rules to',
        defaultValue: '*.xlsx,*.docx,*.pptx'
      },
      {
        name: 'shareWith',
        label: 'Share With',
        type: 'email',
        required: true,
        description: 'Email addresses to share files with',
        defaultValue: 'team@company.com'
      },
      {
        name: 'permissionLevel',
        label: 'Permission Level',
        type: 'select',
        required: true,
        description: 'Permission level for shared files',
        options: ['View only', 'Can edit', 'Can comment', 'Full control'],
        defaultValue: 'Can edit'
      },
      {
        name: 'expirationDays',
        label: 'Expiration (Days)',
        type: 'number',
        required: false,
        description: 'Number of days before sharing expires (0 = no expiration)',
        defaultValue: '30'
      },
      {
        name: 'notifyUsers',
        label: 'Notify Users',
        type: 'boolean',
        required: false,
        description: 'Send email notification when files are shared',
        defaultValue: 'true'
      }
    ],
    example: 'Automatically share project files with team members when uploaded',
    useCases: [
      'Team collaboration',
      'Client file sharing',
      'Project file distribution',
      'Document access management'
    ]
  }
];

// Outlook Templates
const outlookTemplates: Microsoft365Template[] = [
  {
    id: 'outlook-email-automation',
    name: 'Email Workflow Automation',
    description: 'Automate email responses, forwarding, and organization',
    category: 'Communication',
    service: 'Outlook',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['email', 'automation', 'responses', 'forwarding'],
    icon: <Mail className="w-5 h-5" />,
    triggers: ['Email received', 'Scheduled time', 'Manual trigger'],
    actions: ['Send email', 'Forward email', 'Apply label', 'Create task', 'Move to folder'],
    parameters: [
      {
        name: 'triggerConditions',
        label: 'Trigger Conditions',
        type: 'text',
        required: true,
        description: 'Conditions to trigger the automation (JSON format)',
        defaultValue: '{"subjectContains": "urgent", "senderDomain": "client.com"}'
      },
      {
        name: 'actionType',
        label: 'Action Type',
        type: 'select',
        required: true,
        description: 'Type of action to perform',
        options: ['Auto-reply', 'Forward', 'Label', 'Create task', 'Move folder'],
        defaultValue: 'Auto-reply'
      },
      {
        name: 'responseTemplate',
        label: 'Response Template',
        type: 'text',
        required: false,
        description: 'Template for automated responses',
        defaultValue: 'Thank you for your email. We will respond within 24 hours.'
      },
      {
        name: 'forwardTo',
        label: 'Forward To',
        type: 'email',
        required: false,
        description: 'Email address to forward messages to',
        defaultValue: 'manager@company.com'
      },
      {
        name: 'officeHours',
        label: 'Office Hours Only',
        type: 'boolean',
        required: false,
        description: 'Only run during business hours',
        defaultValue: 'true'
      }
    ],
    example: 'Auto-reply to customer emails outside business hours',
    useCases: [
      'Customer service automation',
      'Email triage',
      'Lead qualification',
      'Support ticket creation'
    ]
  },
  {
    id: 'outlook-meeting-scheduler',
    name: 'Smart Meeting Scheduler',
    description: 'Automatically schedule meetings based on availability and preferences',
    category: 'Productivity',
    service: 'Outlook',
    difficulty: 'Advanced',
    estimatedTime: '25 minutes',
    tags: ['meetings', 'scheduling', 'calendar', 'automation'],
    icon: <Calendar className="w-5 h-5" />,
    triggers: ['Meeting request', 'Email with meeting topic', 'Scheduled check'],
    actions: ['Find availability', 'Schedule meeting', 'Send invites', 'Set reminder'],
    parameters: [
      {
        name: 'attendees',
        label: 'Attendees',
        type: 'email',
        required: true,
        description: 'Email addresses of meeting attendees',
        defaultValue: 'team@company.com'
      },
      {
        name: 'duration',
        label: 'Duration (minutes)',
        type: 'number',
        required: true,
        description: 'Meeting duration in minutes',
        defaultValue: '60'
      },
      {
        name: 'timePreferences',
        label: 'Time Preferences',
        type: 'select',
        required: true,
        description: 'Preferred time slots',
        options: ['Morning', 'Afternoon', 'Evening', 'Flexible'],
        defaultValue: 'Flexible'
      },
      {
        name: 'location',
        label: 'Location',
        type: 'text',
        required: false,
        description: 'Meeting location or Teams link',
        defaultValue: 'Microsoft Teams'
      },
      {
        name: 'agendaTemplate',
        label: 'Agenda Template',
        type: 'text',
        required: false,
        description: 'Template for meeting agenda',
        defaultValue: '1. Status Updates\\n2. Discussion Items\\n3. Action Items'
      }
    ],
    example: 'Automatically schedule weekly team meetings based on team availability',
    useCases: [
      'Regular team meetings',
      'Client consultation scheduling',
      'Project kickoff meetings',
      'Training session scheduling'
    ]
  }
];

// Teams Templates
const teamsTemplates: Microsoft365Template[] = [
  {
    id: 'teams-channel-automation',
    name: 'Teams Channel Automation',
    description: 'Automate Teams channel management and notifications',
    category: 'Collaboration',
    service: 'Teams',
    difficulty: 'Intermediate',
    estimatedTime: '15 minutes',
    tags: ['channels', 'notifications', 'automation', 'teams'],
    icon: <Users className="w-5 h-5" />,
    triggers: ['Message posted', 'File uploaded', 'Member added', 'Scheduled time'],
    actions: ['Post message', 'Create channel', 'Add members', 'Send notification', 'Create task'],
    parameters: [
      {
        name: 'teamId',
        label: 'Team ID',
        type: 'text',
        required: true,
        description: 'ID of the Microsoft Team',
        defaultValue: 'your-team-id'
      },
      {
        name: 'channelId',
        label: 'Channel ID',
        type: 'text',
        required: true,
        description: 'ID of the Teams channel',
        defaultValue: 'general'
      },
      {
        name: 'triggerEvent',
        label: 'Trigger Event',
        type: 'select',
        required: true,
        description: 'Event that triggers the automation',
        options: ['File upload', 'Message posted', 'Member added', 'Channel created', 'Scheduled'],
        defaultValue: 'File upload'
      },
      {
        name: 'notificationMessage',
        label: 'Notification Message',
        type: 'text',
        required: true,
        description: 'Message to post in the channel',
        defaultValue: 'New file uploaded: {fileName} by {userName}'
      },
      {
        name: 'mentionUsers',
        label: 'Mention Users',
        type: 'text',
        required: false,
        description: 'User emails to mention (comma-separated)',
        defaultValue: 'manager@company.com'
      }
    ],
    example: 'Notify team when new files are uploaded to the project channel',
    useCases: [
      'Project updates',
      'File sharing notifications',
      'Team communication',
      'Workflow automation'
    ]
  },
  {
    id: 'teams-meeting-notes',
    name: 'Automated Meeting Notes',
    description: 'Automatically capture and organize Teams meeting notes',
    category: 'Documentation',
    service: 'Teams',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['meetings', 'notes', 'documentation', 'transcription'],
    icon: <FileSpreadsheet className="w-5 h-5" />,
    triggers: ['Meeting started', 'Meeting ended', 'Recording available'],
    actions: ['Capture transcript', 'Create notes', 'Share summary', 'Export to OneDrive'],
    parameters: [
      {
        name: 'meetingTypes',
        label: 'Meeting Types',
        type: 'text',
        required: true,
        description: 'Types of meetings to capture notes for',
        defaultValue: 'team-meeting,client-call,project-review'
      },
      {
        name: 'captureMode',
        label: 'Capture Mode',
        type: 'select',
        required: true,
        description: 'What to capture during meetings',
        options: ['Transcript only', 'Key points', 'Decisions', 'Action items', 'Full summary'],
        defaultValue: 'Full summary'
      },
      {
        name: 'exportFormat',
        label: 'Export Format',
        type: 'select',
        required: true,
        description: 'Format to export meeting notes',
        options: ['Word document', 'PDF', 'OneNote page', 'SharePoint list', 'Excel sheet'],
        defaultValue: 'Word document'
      },
      {
        name: 'saveLocation',
        label: 'Save Location',
        type: 'text',
        required: true,
        description: 'OneDrive path to save meeting notes',
        defaultValue: '/Meeting Notes'
      },
      {
        name: 'autoShare',
        label: 'Auto Share',
        type: 'boolean',
        required: false,
        description: 'Automatically share notes with attendees',
        defaultValue: 'true'
      }
    ],
    example: 'Automatically create meeting notes and share with attendees after Teams meetings',
    useCases: [
      'Meeting documentation',
      'Action item tracking',
      'Project meeting summaries',
      'Client call records'
    ]
  }
];

const allTemplates = [
  ...excelTemplates,
  ...oneDriveTemplates,
  ...outlookTemplates,
  ...teamsTemplates
];

interface TemplateCardProps {
  template: Microsoft365Template;
  onSelect: (template: Microsoft365Template) => void;
}

function TemplateCard({ template, onSelect }: TemplateCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(template)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {template.icon}
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {template.service}
              </CardDescription>
            </div>
          </div>
          <Badge className={getDifficultyColor(template.difficulty)}>
            {template.difficulty}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{template.description}</p>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <RefreshCw className="w-3 h-3" />
          <span>{template.estimatedTime}</span>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground">Triggers:</div>
          <div className="text-xs text-muted-foreground">
            {template.triggers.slice(0, 2).join(', ')}
            {template.triggers.length > 2 && '...'}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground">Actions:</div>
          <div className="text-xs text-muted-foreground">
            {template.actions.slice(0, 2).join(', ')}
            {template.actions.length > 2 && '...'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface Microsoft365TemplatesProps {
  onTemplateSelect?: (template: Microsoft365Template) => void;
}

export function Microsoft365Templates({ onTemplateSelect }: Microsoft365TemplatesProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = React.useState<Microsoft365Template | null>(null);

  const categories = ['All', ...new Set(allTemplates.map(t => t.category))];
  
  const filteredTemplates = selectedCategory === 'All' 
    ? allTemplates 
    : allTemplates.filter(t => t.category === selectedCategory);

  const handleTemplateSelect = (template: Microsoft365Template) => {
    setSelectedTemplate(template);
    onTemplateSelect?.(template);
  };

  if (selectedTemplate) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => setSelectedTemplate(null)}
            >
              ← Back to Templates
            </Button>
            <div className="flex items-center gap-2">
              {selectedTemplate.icon}
              <h2 className="text-2xl font-bold">{selectedTemplate.name}</h2>
            </div>
          </div>
          <Button>
            <Settings className="w-4 h-4 mr-2" />
            Configure Template
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Service</div>
                    <div className="flex items-center gap-2">
                      {selectedTemplate.icon}
                      <span>{selectedTemplate.service}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Difficulty</div>
                    <Badge className={
                      selectedTemplate.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                      selectedTemplate.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {selectedTemplate.difficulty}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Estimated Time</div>
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" />
                      <span>{selectedTemplate.estimatedTime}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Category</div>
                    <span>{selectedTemplate.category}</span>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Description</div>
                  <p>{selectedTemplate.description}</p>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Example Use Case</div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <span className="text-sm">{selectedTemplate.example}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration Parameters</CardTitle>
                <CardDescription>
                  Configure the template parameters to customize its behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedTemplate.parameters.map((param, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label className="font-medium">
                        {param.label}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        {param.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{param.description}</p>
                    <Input 
                      placeholder={param.defaultValue} 
                      defaultValue={param.defaultValue}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Triggers</div>
                  <div className="space-y-1">
                    {selectedTemplate.triggers.map((trigger, index) => (
                      <div key={index} className="text-sm bg-blue-50 px-2 py-1 rounded">
                        {trigger}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Actions</div>
                  <div className="space-y-1">
                    {selectedTemplate.actions.map((action, index) => (
                      <div key={index} className="text-sm bg-green-50 px-2 py-1 rounded">
                        {action}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Tags</div>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplate.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Use Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {selectedTemplate.useCases.map((useCase, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <span className="text-sm">{useCase}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Microsoft 365 Templates</h1>
          <p className="text-muted-foreground">
            Pre-built integration templates for Excel, OneDrive, Outlook, and Teams
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Import Custom Template
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter by category:</span>
          <div className="flex gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={handleTemplateSelect}
          />
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No templates found</h3>
          <p className="text-muted-foreground">
            No templates match the selected category. Try selecting a different category.
          </p>
        </div>
      )}
    </div>
  );
}

export default Microsoft365Templates;
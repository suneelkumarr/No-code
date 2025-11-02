import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Settings,
  Key,
  TestTube,
  Save,
  Play,
  Eye,
  Info,
  ExternalLink,
  Zap,
  Globe,
  Shield,
  Database,
  Mail,
  Webhook
} from 'lucide-react';

interface IntegrationTemplate {
  id: number;
  name: string;
  description: string;
  service_name?: string;
  service_logo?: string;
}

interface TemplateParametersProps {
  template: IntegrationTemplate;
  parameters: any[];
  onParameterChange: (name: string, value: any) => void;
  validationErrors?: Record<string, string>;
}

const TemplateParameters: React.FC<TemplateParametersProps> = ({
  template,
  parameters,
  onParameterChange,
  validationErrors = {}
}) => {
  const [expandedParam, setExpandedParam] = useState<string | null>(null);

  const renderParameterInput = (param: any) => {
    const value = param.value || param.default_value || '';
    const error = validationErrors[param.name];

    switch (param.type) {
      case 'string':
        if (param.ui_config?.multiline) {
          return (
            <Textarea
              value={value}
              onChange={(e) => onParameterChange(param.name, e.target.value)}
              placeholder={param.description}
              className={error ? 'border-red-500' : ''}
              rows={3}
            />
          );
        }
        return (
          <Input
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'boolean':
        return (
          <Switch
            checked={Boolean(value)}
            onCheckedChange={(checked) => onParameterChange(param.name, checked)}
          />
        );

      case 'enum':
        return (
          <Select value={value} onValueChange={(val) => onParameterChange(param.name, val)}>
            <SelectTrigger className={error ? 'border-red-500' : ''}>
              <SelectValue placeholder={`Select ${param.display_name}`} />
            </SelectTrigger>
            <SelectContent>
              {param.options?.options?.map((option: any) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'email':
        return (
          <Input
            type="email"
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'url':
        return (
          <Input
            type="url"
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            className={error ? 'border-red-500' : ''}
          />
        );

      case 'date':
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        );

      default:
        return (
          <Input
            value={value}
            onChange={(e) => onParameterChange(param.name, e.target.value)}
            placeholder={param.description}
            className={error ? 'border-red-500' : ''}
          />
        );
    }
  };

  const getParameterIcon = (type: string) => {
    switch (type) {
      case 'email':
        return Mail;
      case 'url':
        return ExternalLink;
      case 'number':
        return Database;
      case 'boolean':
        return Settings;
      case 'enum':
        return Globe;
      default:
        return Settings;
    }
  };

  const mockParameters = [
    {
      id: 1,
      name: 'api_key',
      display_name: 'API Key',
      description: 'Your service API key for authentication',
      type: 'string',
      required: true,
      default_value: '',
      validation_rules: { minLength: 10 },
      ui_config: {},
      sort_order: 1
    },
    {
      id: 2,
      name: 'webhook_url',
      display_name: 'Webhook URL',
      description: 'URL to receive webhook notifications',
      type: 'url',
      required: false,
      default_value: '',
      validation_rules: {},
      ui_config: {},
      sort_order: 2
    },
    {
      id: 3,
      name: 'sync_interval',
      display_name: 'Sync Interval',
      description: 'How often to sync data (in minutes)',
      type: 'number',
      required: true,
      default_value: '15',
      validation_rules: { min: 1, max: 1440 },
      ui_config: {},
      sort_order: 3
    },
    {
      id: 4,
      name: 'enable_notifications',
      display_name: 'Enable Notifications',
      description: 'Send notifications for important events',
      type: 'boolean',
      required: false,
      default_value: 'true',
      validation_rules: {},
      ui_config: {},
      sort_order: 4
    }
  ];

  const templateParameters = parameters.length > 0 ? parameters : mockParameters;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Template Parameters</span>
        </CardTitle>
        <CardDescription>
          Configure the parameters required by this integration template
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {templateParameters.map((param) => {
          const IconComponent = getParameterIcon(param.type);
          const isExpanded = expandedParam === param.name;
          
          return (
            <div key={param.id} className="space-y-2">
              <div className="flex items-center space-x-2">
                <IconComponent className="h-4 w-4 text-gray-500" />
                <Label htmlFor={param.name} className="flex items-center space-x-2 cursor-pointer" onClick={() => setExpandedParam(isExpanded ? null : param.name)}>
                  <span>{param.display_name}</span>
                  {param.required && (
                    <Badge variant="destructive" className="text-xs px-1 py-0">
                      Required
                    </Badge>
                  )}
                  <span className="text-gray-400">({param.type})</span>
                </Label>
              </div>
              
              {param.description && (
                <p className="text-sm text-gray-600 flex items-center space-x-1">
                  <Info className="h-3 w-3" />
                  <span>{param.description}</span>
                </p>
              )}
              
              {isExpanded && renderParameterInput(param)}
              
              {validationErrors[param.name] && (
                <p className="text-sm text-red-500 flex items-center space-x-1">
                  <Info className="h-3 w-3" />
                  <span>{validationErrors[param.name]}</span>
                </p>
              )}
              
              <hr className="border-gray-200" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default TemplateParameters;
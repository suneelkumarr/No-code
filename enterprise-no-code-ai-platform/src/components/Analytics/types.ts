// Analytics Types

export interface AnalyticsConfiguration {
  id?: number;
  name: string;
  description?: string;
  config_data: Record<string, any>;
  is_active?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ReportDefinition {
  id?: number;
  name: string;
  description?: string;
  query_sql: string;
  report_type: 'dashboard' | 'custom' | 'template';
  config_data: Record<string, any>;
  parameters?: Record<string, any>;
  is_scheduled?: boolean;
  schedule_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ReportExecution {
  id?: number;
  report_id: number;
  execution_status: 'pending' | 'running' | 'completed' | 'failed';
  execution_params?: Record<string, any>;
  result_data?: any;
  error_message?: string;
  execution_time_ms?: number;
  created_at?: Date;
  completed_at?: Date;
}

export interface DashboardTemplate {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  template_data: Record<string, any>;
  preview_image_url?: string;
  is_public?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface CalculationField {
  id?: number;
  name: string;
  formula: string;
  field_type: 'numeric' | 'percentage' | 'currency' | 'date' | 'text';
  input_fields: string[];
  output_format?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'heatmap' | 'geographic';
  title?: string;
  x_axis?: string;
  y_axis?: string;
  data_source?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  filters?: Record<string, any>;
  colors?: string[];
  theme?: Record<string, any>;
}

export interface WidgetConfig {
  id: string;
  type: 'kpi' | 'chart' | 'table' | 'text' | 'image';
  position: { x: number; y: number; w: number; h: number };
  config: Record<string, any>;
  data_binding?: Record<string, any>;
  interactions?: Record<string, any>;
}

export interface DashboardLayout {
  id?: number;
  dashboard_id?: number;
  layout_data: Record<string, any>;
  widget_config: Record<string, any>;
  filters_config?: Record<string, any>;
  theme_config?: Record<string, any>;
  is_template?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface SQLBuilder {
  select: string[];
  from: string;
  joins?: string[];
  where?: string[];
  group_by?: string[];
  order_by?: string[];
  limit?: number;
}

export interface RealtimeSubscription {
  id?: number;
  dashboard_id?: number;
  report_id?: number;
  subscription_type: 'dashboard' | 'report' | 'data';
  refresh_interval?: number;
  is_active?: boolean;
  connection_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export interface ExportConfig {
  id?: number;
  name: string;
  export_format: 'pdf' | 'excel' | 'csv' | 'image';
  template_config?: Record<string, any>;
  branding_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export interface FilterConfig {
  field: string;
  type: 'text' | 'number' | 'date' | 'date_range' | 'select' | 'multiselect' | 'boolean';
  label?: string;
  options?: string[];
  default_value?: any;
  placeholder?: string;
  required?: boolean;
}

export interface DataSource {
  id?: number;
  name: string;
  source_type: 'database' | 'api' | 'file' | 'stream';
  connection_config: Record<string, any>;
  schema_info?: Record<string, any>;
  is_active?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ChartDataPoint {
  x?: any;
  y?: any;
  value?: any;
  label?: string;
  series?: string;
  category?: string;
  [key: string]: any;
}

export interface ChartSeries {
  name: string;
  data: ChartDataPoint[];
  color?: string;
  type?: string;
}

export interface ChartProps {
  data: ChartDataPoint[] | ChartSeries[];
  config: ChartConfig;
  width?: number;
  height?: number;
  interactive?: boolean;
  onDataPointClick?: (dataPoint: ChartDataPoint) => void;
  onDataPointHover?: (dataPoint: ChartDataPoint) => void;
}

export interface WidgetProps {
  widget: WidgetConfig;
  data?: any;
  onConfigChange?: (config: WidgetConfig) => void;
  onDataPointClick?: (dataPoint: ChartDataPoint) => void;
  editable?: boolean;
}

export interface DragDropItem {
  id: string;
  type: 'widget' | 'chart' | 'filter' | 'calculation';
  data: WidgetConfig | ChartConfig | FilterConfig | CalculationField;
}

export interface DragDropZone {
  id: string;
  type: 'dashboard' | 'canvas' | 'sidebar';
  position?: { x: number; y: number };
  children?: string[];
}

export interface AnalyticsDashboardState {
  dashboard_id?: number;
  layout: DashboardLayout;
  widgets: Map<string, WidgetConfig>;
  filters: FilterConfig[];
  realtime_enabled: boolean;
  last_updated?: Date;
  is_loading: boolean;
  error?: string;
}
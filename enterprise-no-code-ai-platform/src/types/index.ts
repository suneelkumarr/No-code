// Core application types for the enterprise no-code AI platform

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'editor' | 'viewer';
  color: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  owner: User;
  collaborators: User[];
  components: CanvasComponent[];
  settings: ProjectSettings;
}

export interface ProjectSettings {
  theme: 'light' | 'dark';
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  canvasSize: { width: number; height: number };
}

export interface CanvasComponent {
  id: string;
  type: ComponentType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  props: ComponentProps;
  children?: CanvasComponent[];
  parentId?: string;
  visible: boolean;
  locked: boolean;
}

export type ComponentType = 
  // UI Components
  | 'button'
  | 'input'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'switch'
  | 'slider'
  | 'card'
  | 'modal'
  | 'table'
  | 'chart'
  | 'image'
  | 'text'
  | 'heading'
  | 'divider'
  | 'spacer'
  | 'container'
  | 'flex'
  | 'grid'
  | 'navigation'
  | 'sidebar'
  | 'breadcrumb'
  | 'tabs'
  | 'accordion'
  | 'progress'
  | 'badge'
  | 'tooltip'
  | 'alert'
  | 'drawer'
  | 'avatar'
  | 'list'
  | 'pagination'
  | 'search'
  | 'filter'
  | 'date-picker'
  | 'time-picker'
  | 'form'
  | 'upload'
  | 'rating'
  | 'carousel'
  | 'timeline'
  | 'calendar'
  | 'map'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'qr-code'
  | 'barcode'
  | 'signature'
  | 'emoji'
  | 'icon'
  | 'logo'
  | 'brand'
  
  // AI Components
  | 'text-generator'
  | 'chatbot'
  | 'sentiment-analysis'
  | 'image-classifier'
  | 'object-detection'
  | 'text-summarizer'
  | 'translation'
  | 'ocr'
  | 'voice-to-text'
  | 'text-to-speech'
  | 'face-recognition'
  | 'recommendation-engine'
  | 'predictive-model'
  | 'anomaly-detection'
  | 'sentiment-tracker'
  | 'content-moderator'
  | 'auto-complete'
  | 'search-assistant'
  | 'code-generator'
  | 'data-analyzer'
  | 'trend-detector'
  | 'pattern-recognizer'
  | 'anomaly-alerter'
  | 'smart-filter'
  | 'intelligent-routing'
  | 'auto-categorizer'
  | 'smart-reply'
  | 'content-optimizer'
  | 'quality-scorer'
  | 'intent-classifier'
  | 'entity-extractor'
  | 'keyword-extractor'
  | 'summarization'
  | 'question-answering'
  | 'dialogue-system'
  | 'personality-profiler'
  | 'behavior-analyzer'
  | 'risk-calculator'
  | 'compliance-checker'
  | 'efficiency-optimizer'
  | 'resource-allocator'
  | 'demand-forecaster'
  | 'churn-predictor'
  | 'fraud-detector'
  | 'transfer-learning'
  
  // Data Components
  | 'database-connector'
  | 'api-connector'
  | 'rest-api'
  | 'graphql'
  | 'webhook'
  | 'data-source'
  | 'data-transform'
  | 'data-validator'
  | 'data-filter'
  | 'data-sort'
  | 'data-group'
  | 'data-aggregate'
  | 'data-join'
  | 'data-pivot'
  | 'data-export'
  | 'data-import'
  | 'data-sync'
  | 'data-cache'
  | 'data-stream'
  | 'data-batch'
  | 'file-reader'
  | 'csv-parser'
  | 'json-parser'
  | 'xml-parser'
  | 'excel-processor'
  | 'database-query'
  | 'sql-query'
  | 'mongodb-query'
  | 'redis-cache'
  | 'search-index'
  | 'data-visualizer'
  | 'report-generator'
  | 'dashboard-widget'
  | 'kpi-metric'
  | 'data-alert'
  | 'data-backup'
  | 'data-migration'
  | 'data-comparison'
  | 'data-profiling'
  | 'data-quality-check'
  | 'data-lineage'
  | 'data-catalog'
  | 'metadata-extractor'
  | 'schema-mapper'
  | 'data-normalizer'
  | 'data-anonymizer'
  | 'data-encryptor'
  | 'data-decryptor'
  | 'compression-tool'
  | 'encryption-tool'
  
  // Logic Components
  | 'if-condition'
  | 'loop'
  | 'foreach'
  | 'while'
  | 'switch'
  | 'try-catch'
  | 'timeout'
  | 'interval'
  | 'debounce'
  | 'throttle'
  | 'scheduler'
  | 'event-listener'
  | 'custom-hook'
  | 'function'
  | 'variable'
  | 'constant'
  | 'calculation'
  | 'filter-condition'
  | 'sort-order'
  | 'group-by'
  | 'aggregate'
  | 'transform'
  | 'map-function'
  | 'reduce-function'
  | 'pipe-function'
  | 'compose-function'
  | 'predicate'
  | 'comparator'
  | 'validator'
  | 'sanitizer'
  | 'formatter'
  | 'parser'
  | 'serializer'
  | 'deserializer'
  | 'encoder'
  | 'decoder'
  | 'hasher'
  | 'random-generator'
  | 'timer'
  | 'counter'
  | 'flag'
  | 'toggle'
  | 'state-manager'
  | 'context-provider'
  | 'effect-hook'
  | 'memo-hook'
  | 'callback-hook'
  | 'reducer'
  | 'selector'
  | 'action-creator'
  | 'dispatcher'
  
  // Integration Components
  | 'stripe-payment'
  | 'paypal-payment'
  | 'salesforce-crm'
  | 'hubspot-crm'
  | 'mailchimp'
  | 'sendgrid'
  | 'twilio-sms'
  | 'slack'
  | 'discord'
  | 'teams'
  | 'zoom'
  | 'calendar-integration'
  | 'google-drive'
  | 'dropbox'
  | 'aws-s3'
  | 'github'
  | 'gitlab'
  | 'jira'
  | 'notion'
  | 'airtable'
  | 'google-sheets'
  | 'microsoft-excel'
  | 'zapier'
  | 'make'
  | 'ifttt'
  | 'google-analytics'
  | 'facebook-ads'
  | 'google-ads'
  | 'linkedin-ads'
  | 'twitter-api'
  | 'instagram-api'
  | 'youtube-api'
  | 'tiktok-api'
  | 'shopify'
  | 'woocommerce'
  | 'magento'
  | 'bigcommerce'
  | 'squarespace'
  | 'wordpress'
  | 'drupal'
  | 'contentful'
  | 'strapi'
  | 'ghost'
  | 'medium'
  | 'substack'
  | 'blogger'
  | 'wordpress-com'
  | 'custom-cms';

export interface ComponentProps {
  // Common props
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  
  // Content props
  text?: string;
  title?: string;
  subtitle?: string;
  placeholder?: string;
  value?: string | number | boolean;
  checked?: boolean;
  
  // Visual props
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number | string;
  padding?: number | string;
  margin?: number | string;
  width?: number | string;
  height?: number | string;
  fontSize?: number | string;
  fontWeight?: string;
  border?: string;
  boxShadow?: string;
  opacity?: number;
  
  // Layout props
  display?: string;
  flexDirection?: 'row' | 'column';
  justifyContent?: string;
  alignItems?: string;
  gap?: number;
  
  // Behavior props
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  interactive?: boolean;
  locked?: boolean;
  
  // AI props
  aiProvider?: string;
  aiModel?: string;
  aiPrompt?: string;
  aiTemperature?: number;
  aiMaxTokens?: number;
  
  // Button props
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  
  // Input props
  type?: string;
  inputRows?: number;
  
  // Heading props
  level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  lineHeight?: string;
  
  // Image props
  src?: string;
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  rounded?: boolean;
  
  // Text Generator props
  prompt?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  isProcessing?: boolean;
  result?: string;
  
  // Chatbot props
  messages?: { role: string; content: string }[];
  isTyping?: boolean;
  
  // Select props
  options?: string[];
  
  // Checkbox/Radio props
  label?: string;
  
  // Radio props
  name?: string;
  selected?: string;
  
  // Switch props
  
  // Slider props
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  
  // Modal props
  isOpen?: boolean;
  
  // Table props
  headers?: string[];
  rows?: string[][];
  
  // Chart props
  chartType?: 'bar' | 'line' | 'pie' | 'area';
  data?: number[];
  labels?: string[];
  
  // Badge props
  
  // Progress props
  showLabel?: boolean;
}

// State interfaces for stores
export interface BuilderState {
  // Canvas state
  canvas: CanvasState;
  
  // Selected component
  selectedComponent: CanvasComponent | null;
  
  // UI state
  showDebugConsole: boolean;
  isPropertiesPanelCollapsed: boolean;
  isComponentLibraryCollapsed: boolean;
  
  // Actions
  addComponent: (componentType: string, x: number, y: number) => void;
  updateComponent: (id: string, updates: Partial<CanvasComponent>) => void;
  deleteComponent: (id: string) => void;
  selectComponent: (component: CanvasComponent | null) => void;
  toggleDebugConsole: () => void;
  togglePropertiesPanel: () => void;
  toggleComponentLibrary: () => void;
}

export interface CanvasState {
  components: CanvasComponent[];
  selectedComponentId: string | null;
  selectedComponents: string[];
  zoom: number;
  panX: number;
  panY: number;
  showGrid: boolean;
  gridVisible: boolean;
  gridSize: number;
  snapToGrid: boolean;
  showRulers: boolean;
  showMinimap: boolean;
  gridColor?: string;
  history: CanvasState[];
  historyIndex: number;
}

export interface CollaborationState {
  activeUsers: User[];
  cursors: Map<string, { x: number; y: number; color: string }>;
  selections: Map<string, string[]>; // userId -> selected componentIds
  isConnected: boolean;
  lastActivity: Date;
  users: User[];
  comments: Comment[];
}

export interface AIState {
  providers: AIProvider[];
  selectedProvider: string | null;
  isProcessing: boolean;
  models: AIModel[];
  usage: AIUsage;
  suggestions: AISuggestion[];
}

export interface DeploymentState {
  isDeployed: boolean;
  deploymentId: string | null;
  status: 'idle' | 'building' | 'deploying' | 'success' | 'error';
  logs: DeploymentLog[];
  url: string | null;
  lastDeployedAt: Date | null;
}

export interface DebugState {
  isOpen: boolean;
  logs: DebugLog[];
  errors: DebugError[];
  performance: PerformanceMetrics;
  networkRequests: NetworkRequest[];
  network: {
    requests: NetworkRequest[];
    averageResponseTime: number;
    totalSize: number;
    failedRequests: number;
  };
}

export interface AnalyticsState {
  isTracking: boolean;
  events: AnalyticsEvent[];
  metrics: PageMetrics;
  userId: string | null;
  sessionId: string | null;
}
// Additional type definitions for missing interfaces

export interface AIProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'huggingface' | 'custom';
  models: string[];
  pricing: {
    inputCostPerToken: number;
    outputCostPerToken: number;
  };
  capabilities: string[];
}

export interface AIModel {
  id: string;
  name: string;
  providerId: string;
  maxTokens: number;
  costPerToken: number;
  capabilities: string[];
}

export interface AIUsage {
  totalTokens: number;
  cost: number;
  lastReset: Date;
  requests: number;
  totalCost: number;
}

export interface AISuggestion {
  id: string;
  type: 'component' | 'style' | 'content' | 'layout' | 'error-fix' | 'improvement' | 'optimization';
  componentId?: string;
  title: string;
  description: string;
  preview?: string;
  confidence: number;
  timestamp: Date;
}

export interface DeploymentLog {
  id: string;
  timestamp: Date;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  details?: string;
}

export interface DebugLog {
  id: string;
  timestamp: Date;
  level: 'log' | 'info' | 'warn' | 'error';
  message: string;
  source: string;
  metadata?: Record<string, any>;
}

export interface DebugError {
  id: string;
  timestamp: Date;
  message: string;
  stack?: string;
  source: string;
  componentId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  gpuMemory?: number;
  cpuUsage: number;
  frameRate: number;
  bundleSize: number;
  networkRequests: NetworkRequest[];
}

export interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  status: number;
  startTime: number;
  endTime: number;
  size: number;
  duration: number;
  headers?: Record<string, string>;
}

export interface AnalyticsEvent {
  id: string;
  timestamp: Date;
  type: 'click' | 'hover' | 'scroll' | 'zoom' | 'component_add' | 'component_delete' | 'component_select';
  userId: string;
  componentId?: string;
  properties?: Record<string, any>;
}

export interface PageMetrics {
  loadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  timeToInteractive: number;
}

export interface Comment {
  id: string;
  userId: string;
  componentId: string;
  text: string;
  timestamp: Date;
  resolved: boolean;
}

export interface ComponentLibrary {
  components: ComponentType[];
  categories: {
    name: string;
    components: ComponentType[];
    icon: string;
    description: string;
  }[];
}

// Transfer Learning specific types
export interface TransferLearningConfig {
  baseModel: string;
  modelType: 'text' | 'image' | 'audio' | 'multimodal';
  task: 'classification' | 'regression' | 'generation' | 'embedding' | 'detection' | 'segmentation';
  datasetConfig: DatasetConfig;
  trainingConfig: TrainingConfig;
  freezeStrategy: FreezeStrategy;
  progressiveLearning: ProgressiveLearningConfig;
  knowledgeDistillation: KnowledgeDistillationConfig;
  multitaskConfig?: MultitaskConfig;
}

export interface DatasetConfig {
  name: string;
  trainSplit: number;
  validationSplit: number;
  testSplit: number;
  preprocessing: PreprocessingConfig;
  augmentation: AugmentationConfig;
  format: 'json' | 'csv' | 'image-folder' | 'custom';
  uploadUrl?: string;
  fileCount?: number;
  fileSize?: number;
}

export interface PreprocessingConfig {
  image?: {
    resize?: { width: number; height: number };
    normalize?: boolean;
    augment?: boolean;
  };
  text?: {
    tokenizer: string;
    maxLength?: number;
    lowerCase?: boolean;
    removePunctuation?: boolean;
  };
  audio?: {
    sampleRate?: number;
    duration?: number;
    normalize?: boolean;
  };
  normalization?: 'minmax' | 'standard' | 'robust' | 'none';
  encoding?: 'utf8' | 'ascii' | 'base64';
}

export interface AugmentationConfig {
  image?: {
    rotation?: { max: number; probability: number };
    flip?: { horizontal: boolean; vertical: boolean; probability: number };
    colorJitter?: { brightness: number; contrast: number; saturation: number; hue: number };
    gaussianBlur?: { kernel: number; probability: number };
    noise?: { mean: number; std: number; probability: number };
    crop?: { scale: [number, number]; probability: number };
  };
  text?: {
    synonymReplacement?: { probability: number };
    randomInsertion?: { probability: number };
    randomSwap?: { probability: number };
    randomDeletion?: { probability: number };
  };
  audio?: {
    timeStretch?: { factor: number; probability: number };
    pitchShift?: { semitones: number; probability: number };
    addNoise?: { snr: number; probability: number };
    speedPerturbation?: { factors: number[]; probability: number };
  };
  mixup?: { alpha: number; probability: number };
  cutmix?: { alpha: number; probability: number };
}

export interface TrainingConfig {
  epochs: number;
  batchSize: number;
  learningRate: number;
  optimizer: 'adam' | 'sgd' | 'adamw' | 'rmsprop';
  scheduler: 'step' | 'exponential' | 'cosine' | 'plateau' | 'none';
  lossFunction: string;
  metrics: string[];
  earlyStopping: {
    patience: number;
    minDelta: number;
    restoreBestWeights: boolean;
  };
  gradientClipping?: number;
  weightDecay?: number;
}

export interface FreezeStrategy {
  strategy: 'none' | 'all' | 'partial' | 'progressive';
  layers: {
    pattern: string;
    freeze: boolean;
  }[];
  unfreezeSchedule?: {
    epoch: number;
    layerPattern: string;
  }[];
}

export interface ProgressiveLearningConfig {
  enabled: boolean;
  stages: {
    name: string;
    epochs: number;
    unfreezePercentage: number;
    learningRate: number;
    trainableLayers: string[];
  }[];
  automaticScheduling: boolean;
}

export interface KnowledgeDistillationConfig {
  enabled: boolean;
  teacherModel: string;
  temperature: number;
  alpha: number;
  hardLabelWeight: number;
  softLabelWeight: number;
  attentionTransfer?: {
    enabled: boolean;
    layers: string[];
    weight: number;
  };
}

export interface MultitaskConfig {
  tasks: {
    name: string;
    type: 'classification' | 'regression' | 'generation';
    weight: number;
    metrics: string[];
  }[];
  sharedLayers: string[];
  taskSpecificLayers: string[];
}

export interface ModelMetrics {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  metrics: Record<string, number>;
  learningRate: number;
  gradNorm: number;
  timeElapsed: number;
}

export interface TrainingProgress {
  status: 'initializing' | 'preprocessing' | 'training' | 'validating' | 'complete' | 'error' | 'paused';
  currentEpoch: number;
  totalEpochs: number;
  currentBatch: number;
  totalBatches: number;
  metrics: ModelMetrics[];
  bestMetrics: ModelMetrics;
  timeElapsed: number;
  estimatedTimeRemaining: number;
  memoryUsage: number;
  gpuMemoryUsage?: number;
}

export interface PerformanceComparison {
  baseline: ModelMetrics;
  transferLearning: ModelMetrics;
  improvements: {
    metric: string;
    improvement: number;
    percentage: number;
  }[];
  significance: {
    test: string;
    pValue: number;
    significant: boolean;
  };
}

export interface TransferLearningResponse {
  success: boolean;
  data?: {
    trainingId: string;
    modelPath: string;
    metrics: ModelMetrics[];
    comparison?: PerformanceComparison;
    modelSize: number;
    inferenceTime: number;
  };
  error?: string;
  progress?: TrainingProgress;
  usage?: {
    trainingTime: number;
    computeCost: number;
    dataProcessed: number;
  };
}

export interface TransferLearningState {
  configs: TransferLearningConfig[];
  activeTraining: string | null;
  progress: Map<string, TrainingProgress>;
  models: TransferLearningModel[];
  comparisons: PerformanceComparison[];
  isLoading: boolean;
  error: string | null;
}

export interface TransferLearningModel {
  id: string;
  name: string;
  baseModel: string;
  task: string;
  config: TransferLearningConfig;
  metrics: ModelMetrics[];
  size: number;
  createdAt: Date;
  performanceScore: number;
}

export interface DatasetUpload {
  id: string;
  name: string;
  type: 'text' | 'image' | 'audio' | 'tabular';
  format: string;
  size: number;
  fileCount: number;
  uploadUrl?: string;
  preview?: string;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  error?: string;
}

// Model Monitoring and Analytics Types
export interface ModelPerformanceMetrics {
  id: string;
  modelId: string;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
  auc?: number;
  loss?: number;
  customMetrics?: Record<string, number>;
  predictionCount: number;
  measurementWindow: number;
  recordedAt: Date;
}

export interface DataDriftMetrics {
  id: string;
  modelId: string;
  pValue: number;
  isDrift: boolean;
  driftScore: number;
  featureImportance?: Record<string, number>;
  distributionChanges?: Record<string, { old: any; new: any }>;
  sampleSize: number;
  baselineSize: number;
  detectedAt: Date;
}

export interface ModelAlert {
  id: string;
  modelId: string;
  alertType: 'performance_degradation' | 'data_drift' | 'high_error_rate' | 'cost_threshold' | 'retraining_needed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  details: Record<string, any>;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  createdAt: Date;
}

export interface CostMetrics {
  totalCost: number;
  costPerRequest: number;
  costPerToken: number;
  monthlyBudget?: number;
  budgetUtilization?: number;
  costTrends: { date: Date; cost: number }[];
  optimizationSuggestions: string[];
}

export interface UserInteractionMetrics {
  totalInteractions: number;
  successRate: number;
  averageResponseTime: number;
  userSatisfaction: number;
  feedback: {
    positive: number;
    neutral: number;
    negative: number;
  };
  commonIssues: string[];
}

export interface ExplainabilityMetrics {
  featureImportance: Record<string, number>;
  modelBias: Record<string, number>;
  transparencyScore: number;
  fairnessMetrics: Record<string, number>;
  interpretation: {
    humanReadable: string;
    confidence: number;
  };
}

export interface ModelTrainingData {
  id: string;
  modelId: string;
  dataPoints: number;
  features: string[];
  labels: string[];
  trainAccuracy: number;
  validationAccuracy: number;
  testAccuracy: number;
  trainingDuration: number;
  hyperparameters: Record<string, any>;
  performanceHistory: { timestamp: Date; accuracy: number }[];
  createdAt: Date;
}

export interface MonitoringDashboard {
  id: string;
  name: string;
  teamId: string;
  widgets: DashboardWidget[];
  layout: 'grid' | 'list';
  refreshInterval: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'metric' | 'alert' | 'table' | 'gauge';
  title: string;
  position: { x: number; y: number; width: number; height: number };
  config: Record<string, any>;
  dataSource: string;
  refreshInterval: number;
}

export interface RetrainingTrigger {
  id: string;
  modelId: string;
  reason: string;
  priority: 'low' | 'medium' | 'high';
  triggeredAt: Date;
  processed: boolean;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: Record<string, any>;
}

export interface ModelPerformanceHistory {
  timestamp: Date;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  predictionCount: number;
}

export interface CostTrend {
  period: string;
  cost: number;
  requests: number;
  tokens: number;
  efficiency: number;
}

export interface UserBehaviorPattern {
  sessionId: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  interactions: AnalyticsEvent[];
  sessionDuration: number;
  successRate: number;
  painPoints: string[];
}

export interface ModelComparison {
  model1: string;
  model2: string;
  metric: string;
  model1Score: number;
  model2Score: number;
  improvement: number;
  significance: 'high' | 'medium' | 'low';
}

export interface MonitoringState {
  dashboards: MonitoringDashboard[];
  selectedDashboard: string | null;
  alerts: ModelAlert[];
  metrics: ModelPerformanceMetrics[];
  driftMetrics: DataDriftMetrics[];
  costMetrics: CostMetrics | null;
  interactionMetrics: UserInteractionMetrics | null;
  isLoading: boolean;
  error: string | null;
  realTimeEnabled: boolean;
  lastUpdate: Date | null;
}
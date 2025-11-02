import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { 
  Project, 
  CanvasComponent, 
  CanvasState, 
  CollaborationState, 
  AIState, 
  DeploymentState, 
  DebugState,
  AnalyticsState,
  User
} from '../types';

interface BuilderState {
  // Current project
  currentProject: Project | null;
  setCurrentProject: (project: Project) => void;
  
  // Canvas state
  canvasState: CanvasState;
  setCanvasState: (updates: Partial<CanvasState>) => void;
  selectComponent: (componentId: string) => void;
  selectMultipleComponents: (componentIds: string[]) => void;
  clearSelection: () => void;
  
  // Component management
  components: CanvasComponent[];
  addComponent: (component: CanvasComponent) => void;
  updateComponent: (id: string, updates: Partial<CanvasComponent>) => void;
  deleteComponent: (id: string) => void;
  duplicateComponent: (id: string) => void;
  selectedComponent: CanvasComponent | null;
  setSelectedComponent: (component: CanvasComponent | null) => void;
  
  // Component library
  componentLibrary: any; // Will be set externally
  setComponentLibrary: (library: any) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addToFavorites: (componentType: string) => void;
  removeFromFavorites: (componentType: string) => void;
  
  // Collaboration
  collaboration: CollaborationState;
  setCollaboration: (collaboration: CollaborationState) => void;
  updateUserCursor: (userId: string, x: number, y: number) => void;
  addComment: (comment: any) => void;
  
  // AI integration
  ai: AIState;
  setAI: (ai: AIState) => void;
  configureAIProvider: (providerId: string, config: any) => void;
  requestSuggestion: (context: string) => void;
  
  // Deployment
  deployment: DeploymentState;
  setDeployment: (deployment: DeploymentState) => void;
  startDeployment: (environment: string) => void;
  updateDeploymentProgress: (progress: number, step?: string) => void;
  
  // Debug/Console
  debug: DebugState;
  setDebug: (debug: DebugState) => void;
  addLog: (log: any) => void;
  addError: (error: any) => void;
  
  // Analytics
  analytics: AnalyticsState;
  setAnalytics: (analytics: AnalyticsState) => void;
  
  // UI state
  showDebugConsole: boolean;
  setShowDebugConsole: (show: boolean) => void;
  
  isPropertiesPanelCollapsed: boolean;
  setPropertiesPanelCollapsed: (collapsed: boolean) => void;
  
  isComponentLibraryCollapsed: boolean;
  setComponentLibraryCollapsed: (collapsed: boolean) => void;
  
  // Current user
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

export const useBuilderState = create<BuilderState>()(
  devtools(
    (set, get) => ({
      // Initial state
      currentProject: null,
      
      canvasState: {
        zoom: 1,
        panX: 0,
        panY: 0,
        selectedComponents: [],
        clipboard: [],
        history: [],
        historyIndex: -1,
        gridVisible: true,
        snapToGrid: true,
        gridSize: 16,
      },
      
      components: [],
      selectedComponent: null,
      
      componentLibrary: {
        categories: [],
        searchQuery: '',
        selectedCategory: '',
        favorites: [],
      },
      
      collaboration: {
        users: [],
        cursors: [],
        selections: [],
        comments: [],
        isConnected: false,
        lastActivity: new Date(),
      },
      
      ai: {
        providers: [],
        isProcessing: false,
        suggestions: [],
      },
      
      deployment: {
        isDeploying: false,
        progress: 0,
        logs: [],
        environments: [],
      },
      
      debug: {
        logs: [],
        errors: [],
        performance: {
          renderTime: 0,
          memoryUsage: 0,
          cpuUsage: 0,
          networkRequests: 0,
        },
        network: {
          requests: [],
          totalSize: 0,
          averageResponseTime: 0,
          failedRequests: 0,
        },
        console: [],
        isEnabled: false,
      },
      
      analytics: {
        metrics: {
          totalProjects: 0,
          totalComponents: 0,
          totalDeployments: 0,
          aiUsage: {
            totalTokens: 0,
            totalCost: 0,
            requests: 0,
            period: 'month',
            startDate: new Date(),
            endDate: new Date(),
          },
          performance: {
            averageLoadTime: 0,
            errorRate: 0,
            availability: 0,
            responseTime: 0,
          },
          errors: {
            total: 0,
            byType: {},
            byComponent: {},
            trend: [],
          },
          userActivity: {
            activeUsers: 0,
            sessions: 0,
            actions: 0,
            timeSpent: 0,
          },
        },
        charts: [],
        realTimeData: {
          usersOnline: 0,
          requestsPerSecond: 0,
          averageResponseTime: 0,
          errorRate: 0,
          timestamp: new Date(),
        },
        timeRange: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
          end: new Date(),
          preset: '30d',
        },
      },
      
      showDebugConsole: false,
      isPropertiesPanelCollapsed: false,
      isComponentLibraryCollapsed: false,
      currentUser: null,
      
      // Actions
      setCurrentProject: (project) => set({ currentProject: project }),
      
      setCanvasState: (updates) => 
        set((state) => ({ 
          canvasState: { ...state.canvasState, ...updates } 
        })),
      
      selectComponent: (componentId) =>
        set((state) => ({
          canvasState: {
            ...state.canvasState,
            selectedComponents: [componentId],
          },
        })),
      
      selectMultipleComponents: (componentIds) =>
        set((state) => ({
          canvasState: {
            ...state.canvasState,
            selectedComponents: componentIds,
          },
        })),
      
      clearSelection: () =>
        set((state) => ({
          canvasState: {
            ...state.canvasState,
            selectedComponents: [],
          },
        })),
      
      addComponent: (component) =>
        set((state) => ({ 
          components: [...state.components, component] 
        })),
      
      updateComponent: (id, updates) =>
        set((state) => ({
          components: state.components.map((comp) =>
            comp.id === id ? { ...comp, ...updates } : comp
          ),
        })),
      
      deleteComponent: (id) =>
        set((state) => ({
          components: state.components.filter((comp) => comp.id !== id),
        })),
      
      duplicateComponent: (id) => {
        const component = get().components.find((comp) => comp.id === id);
        if (component) {
          const newComponent: CanvasComponent = {
            ...component,
            id: `${component.id}-copy-${Date.now()}`,
            x: component.x + 20,
            y: component.y + 20,
          };
          get().addComponent(newComponent);
        }
      },
      
      setSelectedComponent: (component) => set({ selectedComponent: component }),
      
      setComponentLibrary: (library) => set({ componentLibrary: library }),
      setSearchQuery: (query) =>
        set((state) => ({
          componentLibrary: { ...state.componentLibrary, searchQuery: query },
        })),
      setSelectedCategory: (category) =>
        set((state) => ({
          componentLibrary: { ...state.componentLibrary, selectedCategory: category },
        })),
      addToFavorites: (componentType) =>
        set((state) => ({
          componentLibrary: {
            ...state.componentLibrary,
            favorites: [...state.componentLibrary.favorites, componentType],
          },
        })),
      removeFromFavorites: (componentType) =>
        set((state) => ({
          componentLibrary: {
            ...state.componentLibrary,
            favorites: state.componentLibrary.favorites.filter((fav) => fav !== componentType),
          },
        })),
      
      setCollaboration: (collaboration) => set({ collaboration }),
      updateUserCursor: (userId, x, y) =>
        set((state) => {
          const newCursors = new Map(state.collaboration.cursors);
          newCursors.delete(userId);
          return {
            collaboration: {
              ...state.collaboration,
              cursors: newCursors,
            },
          };
        }),
      addComment: (comment) =>
        set((state) => ({
          collaboration: {
            ...state.collaboration,
            comments: [...state.collaboration.comments, comment],
          },
        })),
      
      setAI: (ai) => set({ ai }),
      configureAIProvider: (providerId, config) =>
        set((state) => ({
          ai: {
            ...state.ai,
            providers: state.ai.providers.map((provider) =>
              provider.id === providerId ? { ...provider, ...config } : provider
            ),
          },
        })),
      requestSuggestion: (context) => {
        // Simulate AI suggestion request
        set((state) => ({ ai: { ...state.ai, isProcessing: true } }));
        
        // Simulate AI processing delay
        setTimeout(() => {
          set((state) => ({ ai: { ...state.ai, isProcessing: false } }));
        }, 1000);
      },
      
      setDeployment: (deployment) => set({ deployment }),
      startDeployment: (environment) =>
        set((state) => ({
          deployment: { ...state.deployment, isDeploying: true, currentEnvironment: environment },
        })),
      updateDeploymentProgress: (progress, step) =>
        set((state) => ({
          deployment: { ...state.deployment, progress, currentStep: step },
        })),
      
      setDebug: (debug) => set({ debug }),
      addLog: (log) =>
        set((state) => ({
          debug: {
            ...state.debug,
            logs: [...state.debug.logs, log],
          },
        })),
      addError: (error) =>
        set((state) => ({
          debug: {
            ...state.debug,
            errors: [...state.debug.errors, error],
          },
        })),
      
      setAnalytics: (analytics) => set({ analytics }),
      
      setShowDebugConsole: (show) => set({ showDebugConsole: show }),
      setPropertiesPanelCollapsed: (collapsed) => set({ isPropertiesPanelCollapsed: collapsed }),
      setComponentLibraryCollapsed: (collapsed) => set({ isComponentLibraryCollapsed: collapsed }),
      
      setCurrentUser: (user) => set({ currentUser: user }),
    }),
    {
      name: 'builder-store',
    }
  )
);

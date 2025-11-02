import { create } from 'zustand';
import { User, Project, CanvasComponent, CollaborationUser } from '../types';

interface AppState {
  // Authentication
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  
  // Project management
  currentProject: Project | null;
  projects: Project[];
  setCurrentProject: (project: Project) => void;
  updateProject: (updates: Partial<Project>) => void;
  
  // Canvas state
  selectedComponentId: string | null;
  zoom: number;
  panOffset: { x: number; y: number };
  setSelectedComponent: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  setPanOffset: (offset: { x: number; y: number }) => void;
  
  // Component management
  addComponent: (component: CanvasComponent) => void;
  updateComponent: (id: string, updates: Partial<CanvasComponent>) => void;
  deleteComponent: (id: string) => void;
  
  // UI state
  leftSidebarCollapsed: boolean;
  rightSidebarCollapsed: boolean;
  debugConsoleExpanded: boolean;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  toggleDebugConsole: () => void;
  
  // Collaboration (mock)
  collaborators: CollaborationUser[];
}

export const useAppStore = create<AppState>((set, get) => ({
  // Authentication
  user: null,
  isAuthenticated: false,
  login: async (email: string, password: string) => {
    // Mock authentication
    await new Promise(resolve => setTimeout(resolve, 500));
    set({
      user: {
        id: '1',
        email,
        name: email.split('@')[0],
        role: 'admin',
      },
      isAuthenticated: true,
    });
  },
  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      currentProject: null,
    });
  },
  
  // Project management
  currentProject: null,
  projects: [],
  setCurrentProject: (project) => set({ currentProject: project }),
  updateProject: (updates) => {
    const current = get().currentProject;
    if (current) {
      set({ currentProject: { ...current, ...updates } });
    }
  },
  
  // Canvas state
  selectedComponentId: null,
  zoom: 100,
  panOffset: { x: 0, y: 0 },
  setSelectedComponent: (id) => set({ selectedComponentId: id }),
  setZoom: (zoom) => set({ zoom }),
  setPanOffset: (offset) => set({ panOffset: offset }),
  
  // Component management
  addComponent: (component) => {
    const current = get().currentProject;
    if (current) {
      set({
        currentProject: {
          ...current,
          components: [...current.components, component],
        },
      });
    }
  },
  updateComponent: (id, updates) => {
    const current = get().currentProject;
    if (current) {
      set({
        currentProject: {
          ...current,
          components: current.components.map(c =>
            c.id === id ? { ...c, ...updates } : c
          ),
        },
      });
    }
  },
  deleteComponent: (id) => {
    const current = get().currentProject;
    if (current) {
      set({
        currentProject: {
          ...current,
          components: current.components.filter(c => c.id !== id),
        },
      });
    }
  },
  
  // UI state
  leftSidebarCollapsed: false,
  rightSidebarCollapsed: false,
  debugConsoleExpanded: false,
  toggleLeftSidebar: () => set(state => ({ leftSidebarCollapsed: !state.leftSidebarCollapsed })),
  toggleRightSidebar: () => set(state => ({ rightSidebarCollapsed: !state.rightSidebarCollapsed })),
  toggleDebugConsole: () => set(state => ({ debugConsoleExpanded: !state.debugConsoleExpanded })),
  
  // Collaboration
  collaborators: [],
}));

// Core types for the no-code platform

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'editor' | 'viewer';
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  components: CanvasComponent[];
  settings: ProjectSettings;
}

export interface ProjectSettings {
  theme: 'light' | 'dark';
  gridSize: 8 | 16 | 32;
  snapToGrid: boolean;
}

export interface ComponentDefinition {
  id: string;
  name: string;
  category: ComponentCategory;
  description: string;
  icon: string;
  defaultProps: Record<string, any>;
  properties: PropertyDefinition[];
}

export type ComponentCategory = 
  | 'UI Components' 
  | 'AI Components' 
  | 'Data Components' 
  | 'Logic Components' 
  | 'Integration Components';

export interface PropertyDefinition {
  name: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'color' | 'select' | 'json';
  defaultValue: any;
  options?: { label: string; value: any }[];
  description?: string;
}

export interface CanvasComponent {
  id: string;
  definitionId: string;
  type: string;
  name: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  properties: Record<string, any>;
  children?: string[];
  parentId?: string;
}

export interface CollaborationUser {
  id: string;
  name: string;
  avatar: string;
  color: string;
  cursor?: { x: number; y: number };
}

export interface DeploymentConfig {
  domain?: string;
  environment: 'development' | 'staging' | 'production';
  region: string;
  scaling: {
    min: number;
    max: number;
  };
}

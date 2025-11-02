import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import { NavigationBar } from './components/layout/NavigationBar';
import { ComponentLibrary } from './components/layout/ComponentLibrary';
import { CanvasWorkspace } from './components/layout/CanvasWorkspace';
import { PropertiesPanel } from './components/layout/PropertiesPanel';
import { DebugConsole } from './components/layout/DebugConsole';
import { AutoMLDemo } from './components/builder/AutoMLDemo';

// Developer Portal Components
import DeveloperDashboard from './components/Developer/DeveloperDashboard';
import ApiKeyManager from './components/Developer/ApiKeyManager';
import AnalyticsDashboard from './components/Developer/AnalyticsDashboard';
import WebhookManager from './components/Developer/WebhookManager';
import SdkGenerator from './components/Developer/SdkGenerator';
import TestingTools from './components/Developer/TestingTools';
import DocumentationViewer from './components/Developer/DocumentationViewer';
import OnboardingWizard from './components/Developer/OnboardingWizard';

// UI Components
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';

// Icons
import { Code, Zap, Home, Settings, Users, Key, BarChart3, Webhook, Code2, TestTube, FileText, UserCheck, ExternalLink } from 'lucide-react';

// Hooks and Stores
import { useBuilderState } from './stores/builderStore';

// Developer Portal Layout Component
function DeveloperPortalLayout() {
  const location = useLocation();
  
  const navItems = [
    { path: '/developer', icon: BarChart3, label: 'Dashboard' },
    { path: '/developer/keys', icon: Key, label: 'API Keys' },
    { path: '/developer/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/developer/webhooks', icon: Webhook, label: 'Webhooks' },
    { path: '/developer/sdk', icon: Code2, label: 'SDK Generator' },
    { path: '/developer/testing', icon: TestTube, label: 'Testing Tools' },
    { path: '/developer/docs', icon: FileText, label: 'Documentation' },
    { path: '/developer/onboarding', icon: UserCheck, label: 'Onboarding' },
  ];

  return (
    <div className="min-h-screen bg-bg-page">
      {/* Developer Portal Navigation */}
      <div className="border-b border-neutral-200 bg-bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-green-600 to-blue-600 rounded-lg">
                <Code className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Developer Portal</h1>
                <p className="text-sm text-muted-foreground">
                  API Management & Developer Tools
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="outline" className="flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Back to Platform
                </Button>
              </Link>
              <Link to="/docs" target="_blank">
                <Button variant="outline" className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4" />
                  API Docs
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                      isActive
                        ? 'text-primary-600 border-primary-600 bg-primary-50'
                        : 'text-muted-foreground border-transparent hover:text-foreground hover:border-neutral-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      
      {/* Content Area */}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<DeveloperDashboard />} />
          <Route path="/keys" element={<ApiKeyManager />} />
          <Route path="/analytics" element={<AnalyticsDashboard />} />
          <Route path="/webhooks" element={<WebhookManager />} />
          <Route path="/sdk" element={<SdkGenerator />} />
          <Route path="/testing" element={<TestingTools />} />
          <Route path="/docs" element={<DocumentationViewer />} />
          <Route path="/onboarding" element={<OnboardingWizard />} />
        </Routes>
      </div>
    </div>
  );
}

// AutoML Component
function AutoMLMode() {
  return (
    <div className="min-h-screen bg-bg-page">
      {/* AutoML Navigation */}
      <div className="border-b border-neutral-200 bg-bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Enterprise AutoML Platform</h1>
                <p className="text-sm text-muted-foreground">
                  Automated Machine Learning Pipeline System
                </p>
              </div>
            </div>
            
            <Link to="/">
              <Button variant="outline" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Back to Builder
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      {/* AutoML Demo Content */}
      <AutoMLDemo />
    </div>
  );
}

// Builder Component
function BuilderMode() {
  const { 
    showDebugConsole, 
    isPropertiesPanelCollapsed,
    isComponentLibraryCollapsed
  } = useBuilderState();

  return (
    <div className="h-screen flex flex-col bg-bg-page text-text-primary font-primary">
      {/* Top Navigation Bar */}
      <NavigationBar />
      
      {/* Mode Switcher */}
      <div className="border-b border-neutral-200 bg-bg-surface px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="default">
              <Code className="h-3 w-3 mr-1" />
              No-Code Builder
            </Badge>
            <Link to="/automl">
              <Badge variant="secondary" className="cursor-pointer">
                <Zap className="h-3 w-3 mr-1" />
                AutoML Pipeline
              </Badge>
            </Link>
            <Link to="/developer">
              <Badge variant="secondary" className="cursor-pointer">
                <Users className="h-3 w-3 mr-1" />
                Developer Portal
              </Badge>
            </Link>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Settings className="h-4 w-4" />
            <span>Switch between Builder, AutoML, and Developer modes</span>
          </div>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal" className="h-full">
          {/* Component Library Sidebar */}
          <Panel 
            defaultSize={20} 
            minSize={15}
            maxSize={30}
            collapsedSize={isComponentLibraryCollapsed ? 4 : undefined}
            collapsible={true}
            className="bg-bg-surface border-r border-neutral-200"
          >
            <ComponentLibrary />
          </Panel>
          
          <PanelResizeHandle className="w-1 bg-neutral-200 hover:bg-primary-500 transition-colors" />
          
          {/* Canvas Workspace - Takes remaining space */}
          <Panel defaultSize={60} minSize={40}>
            <CanvasWorkspace />
          </Panel>
          
          <PanelResizeHandle className="w-1 bg-neutral-200 hover:bg-primary-500 transition-colors" />
          
          {/* Properties Panel */}
          <Panel 
            defaultSize={20} 
            minSize={15}
            maxSize={30}
            collapsedSize={isPropertiesPanelCollapsed ? 4 : undefined}
            collapsible={true}
            className="bg-bg-surface border-l border-neutral-200"
          >
            <PropertiesPanel />
          </Panel>
        </PanelGroup>
      </div>
      
      {/* Debug Console - Toggleable bottom panel */}
      {showDebugConsole && (
        <div className="h-40 border-t border-neutral-200 bg-bg-surface">
          <DebugConsole />
        </div>
      )}
    </div>
  );
}

// Main App Component
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<BuilderMode />} />
        <Route path="/automl" element={<AutoMLMode />} />
        <Route path="/developer/*" element={<DeveloperPortalLayout />} />
      </Routes>
    </Router>
  );
}

export default App;

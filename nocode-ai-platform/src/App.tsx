import React, { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TopNavigation } from './components/layout/TopNavigation';
import { ComponentLibrary } from './components/layout/ComponentLibrary';
import { BuilderCanvas } from './components/layout/BuilderCanvas';
import { PropertiesPanel } from './components/layout/PropertiesPanel';
import { DebugConsole } from './components/layout/DebugConsole';
import { useAppStore } from './stores/appStore';

function App() {
  const [isDebugConsoleVisible, setIsDebugConsoleVisible] = useState(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  
  // Get theme preference
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      // Toggle debug console with Ctrl/Cmd + `
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        setIsDebugConsoleVisible(prev => !prev);
      }
      
      // Toggle left sidebar with Ctrl/Cmd + B
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setLeftSidebarCollapsed(prev => !prev);
      }
      
      // Toggle right sidebar with Ctrl/Cmd + P
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        setRightSidebarCollapsed(prev => !prev);
      }
      
      // Toggle theme with Ctrl/Cmd + T
      if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        setIsDarkMode(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, []);

  const toggleDebugConsole = () => {
    setIsDebugConsoleVisible(prev => !prev);
  };

  const toggleLeftSidebar = () => {
    setLeftSidebarCollapsed(prev => !prev);
  };

  const toggleRightSidebar = () => {
    setRightSidebarCollapsed(prev => !prev);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-screen w-screen overflow-hidden bg-gray-50 dark:bg-gray-900 flex flex-col">
        {/* Top Navigation - Fixed height */}
        <TopNavigation 
          onToggleDebugConsole={toggleDebugConsole}
          onToggleLeftSidebar={toggleLeftSidebar}
          onToggleRightSidebar={toggleRightSidebar}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(prev => !prev)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Component Library */}
          <div 
            className={`${
              leftSidebarCollapsed ? 'w-12' : 'w-80'
            } flex-shrink-0 transition-all duration-300 ease-in-out`}
          >
            <ComponentLibrary 
              isCollapsed={leftSidebarCollapsed}
              onToggleCollapse={toggleLeftSidebar}
            />
          </div>

          {/* Center Canvas Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <BuilderCanvas />
          </div>

          {/* Right Sidebar - Properties Panel */}
          <div 
            className={`${
              rightSidebarCollapsed ? 'w-12' : 'w-96'
            } flex-shrink-0 transition-all duration-300 ease-in-out`}
          >
            <PropertiesPanel 
              isCollapsed={rightSidebarCollapsed}
              onToggleCollapse={toggleRightSidebar}
            />
          </div>
        </div>

        {/* Debug Console - Overlays at bottom */}
        <DebugConsole 
          isVisible={isDebugConsoleVisible}
          onToggle={toggleDebugConsole}
        />

        {/* Keyboard Shortcuts Help */}
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-black dark:bg-white bg-opacity-75 dark:bg-opacity-75 text-white dark:text-black text-xs px-3 py-2 rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-300">
            <div className="space-y-1">
              <div>⌘/Ctrl + ` : Toggle Debug Console</div>
              <div>⌘/Ctrl + B : Toggle Component Library</div>
              <div>⌘/Ctrl + P : Toggle Properties Panel</div>
              <div>⌘/Ctrl + T : Toggle Theme</div>
            </div>
          </div>
        </div>

        {/* Loading Overlay (when needed) */}
        {/* This can be conditionally rendered based on app state */}
        <LoadingOverlay />

        {/* Welcome Modal for first-time users */}
        <WelcomeModal />
      </div>
    </DndProvider>
  );
}

// Loading Overlay Component
const LoadingOverlay: React.FC = () => {
  const { deploymentStatus } = useAppStore();
  
  if (deploymentStatus !== 'deploying') return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md mx-4">
        <div className="flex items-center space-x-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Deploying Application</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Building and deploying your no-code application...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Welcome Modal Component
const WelcomeModal: React.FC = () => {
  const [isVisible, setIsVisible] = useState(() => {
    return !localStorage.getItem('hasSeenWelcome');
  });

  const handleClose = () => {
    localStorage.setItem('hasSeenWelcome', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-2xl mx-4 shadow-2xl">
        <div className="text-center">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 008 10.172V5L8 4z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome to NoCode AI Platform
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Build powerful applications without writing code
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Drag & Drop</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Simply drag components from the library to your canvas</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">AI Powered</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">AI assistant helps you build faster and smarter</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Deploy Fast</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">One-click deployment to multiple cloud providers</p>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={handleClose}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Get Started
            </button>
            <button
              onClick={handleClose}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Take a Tour
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App

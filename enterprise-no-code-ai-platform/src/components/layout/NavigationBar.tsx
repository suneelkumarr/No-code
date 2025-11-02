import React from 'react';
import { 
  Save, 
  Undo, 
  Redo, 
  Eye, 
  Upload, 
  Settings, 
  Users, 
  Bell,
  Search,
  Menu,
  X,
  Play,
  Download,
  Share2,
  ChevronDown
} from 'lucide-react';
import { useBuilderState } from '../../stores/builderStore';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';

export function NavigationBar() {
  const {
    currentProject,
    collaboration,
    currentUser,
    canvasState,
    setCanvasState,
    setShowDebugConsole,
    showDebugConsole,
    isComponentLibraryCollapsed,
    setComponentLibraryCollapsed,
    isPropertiesPanelCollapsed,
    setPropertiesPanelCollapsed,
  } = useBuilderState();

  const handleSave = () => {
    // Save project logic
    console.log('Saving project...');
  };

  const handleUndo = () => {
    if (canvasState.historyIndex > 0) {
      const previousState = canvasState.history[canvasState.historyIndex - 1];
      setCanvasState({
        historyIndex: canvasState.historyIndex - 1,
        // Restore other state from previousState
      });
    }
  };

  const handleRedo = () => {
    if (canvasState.historyIndex < canvasState.history.length - 1) {
      const nextState = canvasState.history[canvasState.historyIndex + 1];
      setCanvasState({
        historyIndex: canvasState.historyIndex + 1,
        // Restore other state from nextState
      });
    }
  };

  const handlePreview = () => {
    // Open preview mode
    console.log('Opening preview mode...');
  };

  const handleDeploy = () => {
    // Start deployment process
    console.log('Starting deployment...');
  };

  const handleToggleDebug = () => {
    setShowDebugConsole(!showDebugConsole);
  };

  const handleToggleLibrary = () => {
    setComponentLibraryCollapsed(!isComponentLibraryCollapsed);
  };

  const handleToggleProperties = () => {
    setPropertiesPanelCollapsed(!isPropertiesPanelCollapsed);
  };

  return (
    <nav className="h-16 bg-bg-elevated border-b border-neutral-200 flex items-center justify-between px-6 sticky top-0 z-50 backdrop-blur(12px)">
      {/* Left Section - Logo & Project */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">EN</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-lg font-semibold text-text-primary">Enterprise No-Code AI</h1>
          </div>
        </div>
        
        <div className="h-6 w-px bg-neutral-200" />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 h-10 px-3">
              <span className="font-medium text-text-primary">
                {currentProject?.name || 'Untitled Project'}
              </span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <div className="px-2 py-1.5">
              <p className="text-sm text-text-secondary">Recent Projects</p>
            </div>
            <DropdownMenuItem>
              <div className="flex flex-col">
                <span className="font-medium">E-commerce Dashboard</span>
                <span className="text-xs text-text-secondary">Updated 2 hours ago</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <div className="flex flex-col">
                <span className="font-medium">CRM Application</span>
                <span className="text-xs text-text-secondary">Updated yesterday</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <span>Create New Project</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Center Section - Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleUndo}
          disabled={canvasState.historyIndex <= 0}
          className="p-2"
        >
          <Undo className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRedo}
          disabled={canvasState.historyIndex >= canvasState.history.length - 1}
          className="p-2"
        >
          <Redo className="w-4 h-4" />
        </Button>
        
        <div className="h-6 w-px bg-neutral-200" />
        
        <Button variant="ghost" size="sm" onClick={handleToggleLibrary} className="p-2">
          {isComponentLibraryCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
        </Button>
        
        <Button variant="ghost" size="sm" onClick={handleToggleProperties} className="p-2">
          <Settings className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleToggleDebug}
          className="p-2 relative"
        >
          <Bell className="w-4 h-4" />
          {showDebugConsole && (
            <Badge className="absolute -top-1 -right-1 px-1 min-w-[1.25rem] h-5 text-xs">
              !
            </Badge>
          )}
        </Button>
      </div>

      {/* Right Section - Collaboration & Actions */}
      <div className="flex items-center gap-4">
        {/* Collaboration Indicators */}
        {collaboration.users.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {collaboration.users.slice(0, 3).map((user, index) => (
                <Avatar key={user.id} className="w-8 h-8 border-2 border-white">
                  <AvatarImage src={user.name === 'You' ? '/api/placeholder/32/32' : undefined} />
                  <AvatarFallback className="text-xs" style={{ backgroundColor: user.color }}>
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              ))}
              {collaboration.users.length > 3 && (
                <div className="w-8 h-8 rounded-full bg-neutral-100 border-2 border-white flex items-center justify-center text-xs font-medium text-text-secondary">
                  +{collaboration.users.length - 3}
                </div>
              )}
            </div>
            <span className="text-sm text-text-secondary hidden lg:block">
              {collaboration.users.length} online
            </span>
          </div>
        )}

        <div className="h-6 w-px bg-neutral-200" />

        {/* Action Buttons */}
        <Button variant="ghost" size="sm" onClick={handleSave} className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          <span className="hidden lg:inline">Save</span>
        </Button>
        
        <Button variant="ghost" size="sm" onClick={handlePreview} className="flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <span className="hidden lg:inline">Preview</span>
        </Button>
        
        <Button 
          variant="default" 
          size="sm" 
          onClick={handleDeploy}
          className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600"
        >
          <Upload className="w-4 h-4" />
          <span className="hidden lg:inline">Deploy</span>
        </Button>

        <div className="h-6 w-px bg-neutral-200" />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-1">
              <Avatar className="w-8 h-8">
                <AvatarImage src={currentUser?.avatar} />
                <AvatarFallback>
                  {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('') : 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="font-medium">{currentUser?.name || 'User'}</p>
              <p className="text-sm text-text-secondary">{currentUser?.email || 'user@example.com'}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Users className="w-4 h-4 mr-2" />
              Team Management
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download className="w-4 h-4 mr-2" />
              Export Project
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 className="w-4 h-4 mr-2" />
              Share Project
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

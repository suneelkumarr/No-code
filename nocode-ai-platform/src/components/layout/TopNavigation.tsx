import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { 
  Menu, X, Save, Undo, Redo, Play, Upload, 
  User, ChevronDown, Users, PanelLeft, PanelRight,
  Terminal, Sun, Moon
} from 'lucide-react';

interface TopNavigationProps {
  onToggleDebugConsole: () => void;
  onToggleLeftSidebar: () => void;
  onToggleRightSidebar: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  onToggleDebugConsole,
  onToggleLeftSidebar,
  onToggleRightSidebar,
  isDarkMode,
  onToggleTheme
}) => {
  const { currentProject, user, collaborators, logout } = useAppStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSave = () => {
    console.log('Saving project...');
    // Mock save functionality
  };

  const handlePreview = () => {
    console.log('Opening preview...');
  };

  const handleDeploy = () => {
    console.log('Deploying project...');
  };

  return (
    <nav className="h-16 bg-bg-elevated border-b border-neutral-200 sticky top-0 z-50 flex items-center justify-between px-6 shadow-sm">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">N</span>
          </div>
          <span className="font-semibold text-lg text-neutral-900">NoCodeAI</span>
        </div>

        {currentProject && (
          <>
            <div className="w-px h-6 bg-neutral-200" />
            <div className="flex items-center gap-2 cursor-pointer hover:bg-neutral-100 px-3 py-1.5 rounded-md transition-colors">
              <span className="text-sm font-medium text-neutral-900">
                {currentProject.name}
              </span>
              <ChevronDown className="w-4 h-4 text-neutral-500" />
            </div>
          </>
        )}
      </div>

      {/* Center Section - Actions */}
      {currentProject && (
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-md hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-card-hover transition-all duration-normal text-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            onClick={() => {}}
            className="p-2 hover:bg-neutral-100 rounded-md transition-colors"
            title="Undo"
          >
            <Undo className="w-5 h-5 text-neutral-700" />
          </button>
          <button
            onClick={() => {}}
            className="p-2 hover:bg-neutral-100 rounded-md transition-colors"
            title="Redo"
          >
            <Redo className="w-5 h-5 text-neutral-700" />
          </button>
          <div className="w-px h-6 bg-neutral-200" />
          <button
            onClick={handlePreview}
            className="flex items-center gap-2 px-4 py-2 border-2 border-neutral-200 rounded-md hover:bg-neutral-100 transition-colors text-sm font-semibold text-neutral-700"
          >
            <Play className="w-4 h-4" />
            Preview
          </button>
          <button
            onClick={handleDeploy}
            className="flex items-center gap-2 px-4 py-2 border-2 border-neutral-200 rounded-md hover:bg-neutral-100 transition-colors text-sm font-semibold text-neutral-700"
          >
            <Upload className="w-4 h-4" />
            Deploy
          </button>
        </div>
      )}

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* View Controls */}
        <div className="flex items-center gap-1 border-r border-neutral-200 pr-4">
          <button
            onClick={onToggleLeftSidebar}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
            title="Toggle Component Library (Ctrl+B)"
          >
            <PanelLeft className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
          </button>
          <button
            onClick={onToggleRightSidebar}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
            title="Toggle Properties Panel (Ctrl+P)"
          >
            <PanelRight className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
          </button>
          <button
            onClick={onToggleDebugConsole}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
            title="Toggle Debug Console (Ctrl+`)"
          >
            <Terminal className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
          </button>
          <button
            onClick={onToggleTheme}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
            title="Toggle Theme (Ctrl+T)"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
            )}
          </button>
        </div>

        {/* Collaboration Avatars */}
        {collaborators.length > 0 && (
          <div className="flex items-center -space-x-2">
            {collaborators.map((collab) => (
              <div
                key={collab.id}
                className="w-8 h-8 rounded-full border-2 border-white bg-neutral-200 flex items-center justify-center text-xs font-semibold"
                style={{ backgroundColor: collab.color }}
                title={collab.name}
              >
                {collab.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
        )}

        {/* User Menu */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-md transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <User className="w-4 h-4 text-primary-500" />
              </div>
              <ChevronDown className="w-4 h-4 text-neutral-500" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-modal border border-neutral-200 dark:border-gray-600 py-2">
                <div className="px-4 py-2 border-b border-neutral-200 dark:border-gray-600">
                  <div className="text-sm font-semibold text-neutral-900 dark:text-white">{user.name}</div>
                  <div className="text-xs text-neutral-500 dark:text-gray-400">{user.email}</div>
                </div>
                <button className="w-full text-left px-4 py-2 text-sm text-neutral-700 dark:text-gray-300 hover:bg-neutral-100 dark:hover:bg-gray-700 transition-colors">
                  Settings
                </button>
                <button className="w-full text-left px-4 py-2 text-sm text-neutral-700 dark:text-gray-300 hover:bg-neutral-100 dark:hover:bg-gray-700 transition-colors">
                  Team
                </button>
                <div className="border-t border-neutral-200 dark:border-gray-600 my-1" />
                <button
                  onClick={() => {
                    logout();
                    setUserMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-error-700 hover:bg-error-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

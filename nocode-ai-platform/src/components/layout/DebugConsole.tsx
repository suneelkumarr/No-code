import React, { useState } from 'react';
import { ChevronUpIcon, ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAppStore } from '../../stores/appStore';

interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  details?: any;
}

interface DebugConsoleProps {
  isVisible: boolean;
  onToggle: () => void;
}

export const DebugConsole: React.FC<DebugConsoleProps> = ({ isVisible, onToggle }) => {
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: new Date(),
      level: 'info',
      message: 'Application initialized successfully',
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 30000),
      level: 'success',
      message: 'Component library loaded (50+ components)',
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 60000),
      level: 'info',
      message: 'Canvas ready for component placement',
    },
  ]);

  const [activeTab, setActiveTab] = useState<'console' | 'network' | 'performance'>('console');

  const clearLogs = () => {
    setLogs([]);
  };

  const getLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'error':
        return 'text-red-600 dark:text-red-400';
      case 'warning':
        return 'text-amber-600 dark:text-amber-400';
      case 'success':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getLevelIcon = (level: LogEntry['level']) => {
    switch (level) {
      case 'error':
        return '●';
      case 'warning':
        return '⚠';
      case 'success':
        return '✓';
      default:
        return '○';
    }
  };

  if (!isVisible) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 h-8 flex items-center justify-between px-4 z-30">
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">Debug Console</span>
          <div className="flex items-center space-x-2">
            <span className="flex items-center space-x-1 text-xs text-gray-500">
              <span className="text-green-500">●</span>
              <span>{logs.filter(log => log.level === 'success').length}</span>
            </span>
            <span className="flex items-center space-x-1 text-xs text-gray-500">
              <span className="text-amber-500">●</span>
              <span>{logs.filter(log => log.level === 'warning').length}</span>
            </span>
            <span className="flex items-center space-x-1 text-xs text-gray-500">
              <span className="text-red-500">●</span>
              <span>{logs.filter(log => log.level === 'error').length}</span>
            </span>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
        >
          <ChevronUpIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 h-80 flex flex-col z-30">
      {/* Console Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <h3 className="font-medium text-gray-900 dark:text-white">Debug Console</h3>
          <div className="flex space-x-1">
            {(['console', 'network', 'performance'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  activeTab === tab
                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={clearLogs}
            className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Clear
          </button>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
          >
            <ChevronDownIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Console Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'console' && (
          <div className="p-4 space-y-2">
            {logs.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                No logs to display
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start space-x-3 text-sm font-mono hover:bg-gray-50 dark:hover:bg-gray-800/50 p-2 rounded"
                >
                  <span className={`${getLevelColor(log.level)} flex-shrink-0 mt-0.5`}>
                    {getLevelIcon(log.level)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 flex-shrink-0 text-xs">
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                  <span className="text-gray-900 dark:text-white flex-1">
                    {log.message}
                  </span>
                  {log.details && (
                    <button className="text-blue-600 dark:text-blue-400 hover:underline text-xs">
                      Details
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'network' && (
          <div className="p-4">
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <div className="space-y-2">
                <div className="text-lg">📡</div>
                <div>Network monitoring will be available once API connections are established</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="p-4">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">98ms</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Render Time</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">2.1MB</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Memory Usage</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">60fps</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Frame Rate</div>
              </div>
            </div>
            <div className="text-center text-gray-500 dark:text-gray-400">
              Advanced performance metrics will be available in production builds
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
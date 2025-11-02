import React from 'react';
import { cn } from '@/lib/utils';

interface PresenceIndicatorProps {
  status: 'online' | 'offline' | 'away' | 'busy';
  className?: string;
  showTooltip?: boolean;
}

export const PresenceIndicator: React.FC<PresenceIndicatorProps> = ({
  status,
  className,
  showTooltip = false
}) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'online':
        return {
          color: 'bg-green-500',
          label: 'Online',
          description: 'User is currently active'
        };
      case 'away':
        return {
          color: 'bg-yellow-500',
          label: 'Away',
          description: 'User is temporarily away'
        };
      case 'busy':
        return {
          color: 'bg-red-500',
          label: 'Do Not Disturb',
          description: 'User does not want to be disturbed'
        };
      case 'offline':
      default:
        return {
          color: 'bg-gray-400',
          label: 'Offline',
          description: 'User is not currently active'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <div
        className={cn(
          'w-3 h-3 rounded-full border-2 border-white shadow-sm',
          config.color
        )}
        title={showTooltip ? `${config.label} - ${config.description}` : undefined}
      />
      
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          {config.label}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UserPlus, 
  UserMinus, 
  Check, 
  Loader2,
  Users,
  UserCheck
} from 'lucide-react';

interface FollowButtonProps {
  targetUserId: string;
  targetUserName: string;
  initialFollowerCount?: number;
  onFollowChange?: (isFollowing: boolean, followerCount: number) => void;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'default' | 'lg';
  showCount?: boolean;
  compact?: boolean;
}

const FollowButton: React.FC<FollowButtonProps> = ({
  targetUserId,
  targetUserName,
  initialFollowerCount = 0,
  onFollowChange,
  variant = 'default',
  size = 'default',
  showCount = false,
  compact = false
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);

  useEffect(() => {
    checkFollowStatus();
  }, [targetUserId]);

  const checkFollowStatus = async () => {
    try {
      // Simulate API call to check if current user follows target user
      const mockIsFollowing = Math.random() > 0.7; // 30% chance of being followed for demo
      setIsFollowing(mockIsFollowing);
      if (mockIsFollowing) {
        setFollowerCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (isFollowing) {
        // Unfollow
        setIsFollowing(false);
        setFollowerCount(prev => Math.max(0, prev - 1));
        
        // Create notification for unfollow (optional)
        // You could trigger a notification here
        
      } else {
        // Follow
        setIsFollowing(true);
        setFollowerCount(prev => prev + 1);
        
        // Create follow notification
        // You could trigger a notification here
      }
      
      // Call parent callback
      onFollowChange?.(isFollowing ? false : true, isFollowing ? followerCount - 1 : followerCount + 1);
      
    } catch (error) {
      console.error('Error toggling follow status:', error);
      // Revert state on error
      setIsFollowing(!isFollowing);
      setFollowerCount(prev => isFollowing ? prev + 1 : prev - 1);
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonContent = () => {
    if (isLoading) {
      return (
        <>
          <Loader2 className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} mr-2 animate-spin`} />
          {isFollowing ? 'Unfollowing...' : 'Following...'}
        </>
      );
    }

    if (isFollowing) {
      return (
        <>
          <UserCheck className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} mr-2`} />
          Following
        </>
      );
    }

    return (
      <>
        <UserPlus className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} mr-2`} />
        Follow
      </>
    );
  };

  const getButtonVariant = (): 'default' | 'outline' | 'ghost' | 'destructive' => {
    if (variant === 'destructive') return 'destructive';
    if (isFollowing) return variant === 'default' ? 'outline' : variant;
    return variant;
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-2">
        <Button
          variant={getButtonVariant()}
          size="sm"
          onClick={handleFollowToggle}
          disabled={isLoading}
          className="text-xs"
        >
          {isLoading ? (
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
          ) : isFollowing ? (
            <UserCheck className="w-3 h-3 mr-1" />
          ) : (
            <UserPlus className="w-3 h-3 mr-1" />
          )}
          {isFollowing ? 'Following' : 'Follow'}
        </Button>
        
        {showCount && (
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Users className="w-3 h-3" />
            <span>{followerCount.toLocaleString()}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <Button
        variant={getButtonVariant()}
        size={size}
        onClick={handleFollowToggle}
        disabled={isLoading}
        className="relative"
      >
        {getButtonContent()}
        
        {/* Ripple effect for follow action */}
        {!isLoading && (
          <div className="absolute inset-0 rounded-md bg-white opacity-0 hover:opacity-10 transition-opacity" />
        )}
      </Button>
      
      {showCount && (
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Users className="w-4 h-4" />
          <span className="font-medium">{followerCount.toLocaleString()}</span>
          <span className="text-gray-400">followers</span>
        </div>
      )}
    </div>
  );
};

// Alternative compact version for inline use
export const CompactFollowButton: React.FC<{
  targetUserId: string;
  targetUserName: string;
  onFollowChange?: (isFollowing: boolean) => void;
}> = ({ targetUserId, targetUserName, onFollowChange }) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFollow = async () => {
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsFollowing(!isFollowing);
      onFollowChange?.(!isFollowing);
    } catch (error) {
      console.error('Follow toggle error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleFollow}
      disabled={isLoading}
      className={`text-xs px-2 py-1 h-auto ${isFollowing ? 'text-green-600 hover:text-green-700' : 'text-blue-600 hover:text-blue-700'}`}
    >
      {isLoading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : isFollowing ? (
        <>
          <Check className="w-3 h-3 mr-1" />
          Following
        </>
      ) : (
        <>
          <UserPlus className="w-3 h-3 mr-1" />
          Follow
        </>
      )}
    </Button>
  );
};

export default FollowButton;
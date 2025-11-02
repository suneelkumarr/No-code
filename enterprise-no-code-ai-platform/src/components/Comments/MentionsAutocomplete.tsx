import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Search,
  X,
  AtSign,
  Users,
  Clock,
  CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface User {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  email?: string;
  is_active?: boolean;
  is_admin?: boolean;
  last_seen?: string;
}

interface Mention {
  id: string;
  comment_id: string;
  mentioned_user_id: string;
  mention_position: number;
  is_read: boolean;
  created_at: string;
  comment?: {
    id: string;
    content: string;
    author: {
      username: string;
      first_name?: string;
      last_name?: string;
    };
  };
}

interface MentionsAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onMentionsChange?: (mentions: Array<{ user: User; position: number; length: number }>) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxMentions?: number;
  excludeUsers?: string[];
  users?: User[]; // Pre-fetched users for faster autocomplete
  onUserSelect?: (user: User) => void;
}

interface SuggestionItem {
  user: User;
  matchType: 'username' | 'first_name' | 'last_name' | 'email';
  matchText: string;
}

const MentionsAutocomplete: React.FC<MentionsAutocompleteProps> = ({
  value,
  onChange,
  onMentionsChange,
  placeholder = "Type @ to mention someone...",
  disabled = false,
  className = "",
  maxMentions = 10,
  excludeUsers = [],
  users = [],
  onUserSelect
}) => {
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [caretPosition, setCaretPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [mentionStart, setMentionStart] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(HTMLInputElement);
  const textareaRef = useRef<HTMLTextAreaElement>(HTMLTextAreaElement);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine if we're using textarea or input
  const isTextarea = maxMentions > 1;
  const currentRef = isTextarea ? textareaRef : inputRef;

  useEffect(() => {
    // Process mentions in the current text
    processMentions();
  }, [value, onMentionsChange]);

  const processMentions = () => {
    const mentionRegex = /@(\w+)/g;
    const mentions: Array<{ user: User; position: number; length: number }> = [];
    let match;
    let position = 0;

    while ((match = mentionRegex.exec(value)) !== null) {
      const username = match[1];
      const mentionPosition = match.index;
      const mentionLength = match[0].length;
      
      // Find user by username
      const mentionedUser = users.find(user => 
        user.username.toLowerCase() === username.toLowerCase() &&
        !excludeUsers.includes(user.id)
      );
      
      if (mentionedUser) {
        mentions.push({
          user: mentionedUser,
          position: mentionPosition,
          length: mentionLength
        });
      }
      
      position = match.index + match[0].length;
    }
    
    onMentionsChange?.(mentions);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const newCaretPosition = e.target.selectionStart || 0;
    
    onChange(newValue);
    setCaretPosition(newCaretPosition);
    
    // Check if we should show suggestions
    checkForMentionTrigger(newValue, newCaretPosition);
  };

  const checkForMentionTrigger = (text: string, position: number) => {
    // Look for @ symbol before the current caret position
    let searchPosition = position - 1;
    let searchText = '';
    
    // Get text before cursor
    const beforeCursor = text.substring(0, position);
    
    // Find the last @ before cursor
    const lastAtIndex = beforeCursor.lastIndexOf('@');
    
    if (lastAtIndex === -1) {
      hideSuggestions();
      return;
    }
    
    // Check if there's whitespace between @ and cursor
    const betweenAtAndCursor = text.substring(lastAtIndex, position);
    if (/\s/.test(betweenAtAndCursor)) {
      hideSuggestions();
      return;
    }
    
    // Extract query after @
    const queryAfterAt = betweenAtAndCursor.substring(1);
    
    if (queryAfterAt.length === 0) {
      // Show all available users
      showUserSuggestions('');
    } else if (queryAfterAt.length >= 1) {
      // Search for users
      searchUsers(queryAfterAt);
    }
    
    setMentionStart(lastAtIndex);
    setQuery(queryAfterAt);
  };

  const searchUsers = async (searchQuery: string) => {
    setIsLoading(true);
    
    try {
      // Filter users locally first for immediate response
      const localSuggestions = users
        .filter(user => 
          !excludeUsers.includes(user.id) &&
          user.is_active !== false &&
          (
            user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        )
        .map(user => {
          let matchType: 'username' | 'first_name' | 'last_name' | 'email' = 'username';
          let matchText = user.username;
          
          if (user.first_name?.toLowerCase().includes(searchQuery.toLowerCase())) {
            matchType = 'first_name';
            matchText = user.first_name;
          } else if (user.last_name?.toLowerCase().includes(searchQuery.toLowerCase())) {
            matchType = 'last_name';
            matchText = user.last_name;
          } else if (user.email?.toLowerCase().includes(searchQuery.toLowerCase())) {
            matchType = 'email';
            matchText = user.email;
          }
          
          return { user, matchType, matchText };
        })
        .sort((a, b) => {
          // Prioritize username matches
          if (a.matchType === 'username' && b.matchType !== 'username') return -1;
          if (b.matchType === 'username' && a.matchType !== 'username') return 1;
          
          // Then prioritize exact matches
          const aExact = a.matchText.toLowerCase() === searchQuery.toLowerCase();
          const bExact = b.matchText.toLowerCase() === searchQuery.toLowerCase();
          if (aExact && !bExact) return -1;
          if (!aExact && bExact) return 1;
          
          // Finally sort alphabetically
          return a.matchText.localeCompare(b.matchText);
        })
        .slice(0, maxMentions);
      
      setSuggestions(localSuggestions);
      setSelectedIndex(0);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Failed to search users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showUserSuggestions = (searchQuery: string) => {
    const availableUsers = users
      .filter(user => 
        !excludeUsers.includes(user.id) &&
        user.is_active !== false
      )
      .slice(0, maxMentions)
      .map(user => ({
        user,
        matchType: 'username' as const,
        matchText: user.username
      }));
    
    setSuggestions(availableUsers);
    setSelectedIndex(0);
    setShowSuggestions(true);
  };

  const hideSuggestions = () => {
    setShowSuggestions(false);
    setSuggestions([]);
    setSelectedIndex(0);
    setQuery('');
  };

  const selectUser = (selectedUser: User) => {
    if (!mentionStart) return;
    
    // Get current text and cursor position
    const text = value;
    const beforeMention = text.substring(0, mentionStart);
    const afterQuery = text.substring(mentionStart + query.length + 1, caretPosition);
    const afterCaret = text.substring(caretPosition);
    
    // Construct new text with mention
    const mentionText = `@${selectedUser.username}`;
    const newText = beforeMention + mentionText + afterQuery + afterCaret;
    
    onChange(newText);
    hideSuggestions();
    
    // Set cursor position after the mention
    setTimeout(() => {
      const newCaretPosition = beforeMention.length + mentionText.length + afterQuery.length;
      if (currentRef.current) {
        currentRef.current.setSelectionRange(newCaretPosition, newCaretPosition);
        currentRef.current.focus();
      }
    }, 0);
    
    onUserSelect?.(selectedUser);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
        break;
        
      case 'Enter':
      case 'Tab':
        e.preventDefault();
        if (suggestions[selectedIndex]) {
          selectUser(suggestions[selectedIndex].user);
        }
        break;
        
      case 'Escape':
        hideSuggestions();
        break;
        
      case '@':
        // Prevent adding @ if we already have one
        e.preventDefault();
        break;
    }
  };

  const getMatchHighlight = (text: string, query: string, matchType: string) => {
    if (!query) return text;
    
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerText.indexOf(lowerQuery);
    
    if (index === -1) return text;
    
    const before = text.substring(0, index);
    const match = text.substring(index, index + query.length);
    const after = text.substring(index + query.length);
    
    return (
      <>
        {before}
        <span className="font-semibold text-blue-600">{match}</span>
        {after}
      </>
    );
  };

  const currentMentions = value.match(/@(\w+)/g)?.length || 0;
  const canAddMoreMentions = currentMentions < maxMentions;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {isTextarea ? (
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="min-h-[100px] resize-none pr-10"
        />
      ) : (
        <Input
          ref={inputRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="pr-10"
        />
      )}
      
      {/* @ Symbol indicator */}
      <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
        <AtSign className="h-4 w-4 text-gray-400" />
      </div>
      
      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto"
          style={{
            top: '100%',
            marginTop: '4px'
          }}
        >
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Users className="h-3 w-3" />
              {query ? (
                <span>Users matching "{query}"</span>
              ) : (
                <span>Available users</span>
              )}
              <Badge variant="outline" className="ml-auto">
                {suggestions.length}
              </Badge>
            </div>
          </div>
          
          <div className="py-1">
            {suggestions.map((suggestion, index) => (
              <div
                key={suggestion.user.id}
                className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-gray-50 ${
                  index === selectedIndex ? 'bg-blue-50' : ''
                }`}
                onClick={() => selectUser(suggestion.user)}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={suggestion.user.avatar_url} />
                  <AvatarFallback>
                    {suggestion.user.first_name?.[0]}{suggestion.user.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {getMatchHighlight(
                        `${suggestion.user.first_name || ''} ${suggestion.user.last_name || ''}`.trim(),
                        query,
                        suggestion.matchType
                      )}
                    </span>
                    {suggestion.user.is_admin && (
                      <Badge variant="secondary" className="text-xs">Admin</Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <span>@{suggestion.user.username}</span>
                    {suggestion.user.email && (
                      <>
                        <span>•</span>
                        <span className="truncate">{suggestion.user.email}</span>
                      </>
                    )}
                  </div>
                </div>
                
                {suggestion.user.last_seen && (
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="h-3 w-3" />
                    <span>{format(new Date(suggestion.user.last_seen), 'MMM d')}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {suggestions.length === 0 && !isLoading && (
            <div className="p-4 text-center text-gray-500">
              <User className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No users found</p>
              {query && (
                <p className="text-xs mt-1">Try a different search term</p>
              )}
            </div>
          )}
          
          {isLoading && (
            <div className="p-4 text-center text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2" />
              <p className="text-sm">Searching users...</p>
            </div>
          )}
        </div>
      )}
      
      {/* Mentions counter */}
      {!showSuggestions && currentMentions > 0 && (
        <div className="absolute bottom-1 right-2 text-xs text-gray-400">
          {currentMentions}/{maxMentions}
        </div>
      )}
      
      {/* Mentions limit exceeded */}
      {!canAddMoreMentions && (
        <div className="absolute -top-8 left-0 bg-red-500 text-white text-xs px-2 py-1 rounded">
          Maximum {maxMentions} mentions allowed
        </div>
      )}
    </div>
  );
};

export default MentionsAutocomplete;

// Separate component for displaying mentions in existing comments
interface MentionsDisplayProps {
  content: string;
  mentions: Array<{
    user: User;
    position: number;
    length: number;
  }>;
  className?: string;
}

export const MentionsDisplay: React.FC<MentionsDisplayProps> = ({
  content,
  mentions,
  className = ""
}) => {
  const renderContent = () => {
    if (mentions.length === 0) {
      return <span>{content}</span>;
    }

    let result: JSX.Element[] = [];
    let currentIndex = 0;

    mentions.forEach((mention, mentionIndex) => {
      // Add text before mention
      if (mention.position > currentIndex) {
        result.push(
          <span key={`text-${mentionIndex}`}>
            {content.substring(currentIndex, mention.position)}
          </span>
        );
      }

      // Add mention highlight
      const mentionText = content.substring(mention.position, mention.position + mention.length);
      result.push(
        <span
          key={`mention-${mentionIndex}`}
          className="bg-blue-100 text-blue-800 px-1 py-0.5 rounded font-medium"
        >
          {mentionText}
          <span className="sr-only">
            Mentions {mention.user.first_name} {mention.user.last_name}
          </span>
        </span>
      );

      currentIndex = mention.position + mention.length;
    });

    // Add remaining text
    if (currentIndex < content.length) {
      result.push(
        <span key="text-end">
          {content.substring(currentIndex)}
        </span>
      );
    }

    return <span>{result}</span>;
  };

  return (
    <div className={className}>
      {renderContent()}
    </div>
  );
};

// Mentions notification component
interface MentionsNotificationProps {
  mentions: Mention[];
  onMarkAsRead?: (mentionId: string) => void;
  onViewComment?: (commentId: string) => void;
  onClearAll?: () => void;
}

export const MentionsNotification: React.FC<MentionsNotificationProps> = ({
  mentions,
  onMarkAsRead,
  onViewComment,
  onClearAll
}) => {
  const unreadMentions = mentions.filter(m => !m.is_read);
  const readMentions = mentions.filter(m => m.is_read);

  if (mentions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <AtSign className="h-12 w-12 mx-auto mb-3 text-gray-300" />
        <h3 className="font-medium mb-1">No mentions</h3>
        <p className="text-sm">When someone mentions you, they'll appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {unreadMentions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm text-gray-900">Unread Mentions</h3>
            <Badge variant="destructive" className="text-xs">
              {unreadMentions.length}
            </Badge>
          </div>
          
          <div className="space-y-2">
            {unreadMentions.map((mention) => (
              <div
                key={mention.id}
                className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                onClick={() => {
                  onMarkAsRead?.(mention.id);
                  onViewComment?.(mention.comment_id);
                }}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={mention.comment?.author.avatar_url} />
                  <AvatarFallback>
                    {mention.comment?.author.first_name?.[0]}{mention.comment?.author.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">
                      {mention.comment?.author.first_name} {mention.comment?.author.last_name}
                    </span>
                    <span className="text-xs text-gray-500">mentioned you</span>
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  </div>
                  
                  {mention.comment && (
                    <p className="text-sm text-gray-700 line-clamp-2">
                      "{mention.comment.content}"
                    </p>
                  )}
                  
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-500">
                      {format(new Date(mention.created_at), 'MMM d, h:mm a')}
                    </span>
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {readMentions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm text-gray-900">Read Mentions</h3>
            <Badge variant="outline" className="text-xs">
              {readMentions.length}
            </Badge>
          </div>
          
          <div className="space-y-2">
            {readMentions.slice(0, 5).map((mention) => (
              <div
                key={mention.id}
                className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onViewComment?.(mention.comment_id)}
              >
                <Avatar className="h-6 w-6 opacity-60">
                  <AvatarImage src={mention.comment?.author.avatar_url} />
                  <AvatarFallback className="text-xs">
                    {mention.comment?.author.first_name?.[0]}{mention.comment?.author.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-gray-600">
                      {mention.comment?.author.first_name} {mention.comment?.author.last_name}
                    </span>
                    <span className="text-xs text-gray-500">mentioned you</span>
                  </div>
                  
                  {mention.comment && (
                    <p className="text-sm text-gray-500 line-clamp-2">
                      "{mention.comment.content}"
                    </p>
                  )}
                  
                  <span className="text-xs text-gray-400">
                    {format(new Date(mention.created_at), 'MMM d, h:mm a')}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {readMentions.length > 5 && (
            <p className="text-xs text-gray-500 text-center mt-2">
              And {readMentions.length - 5} more mentions...
            </p>
          )}
        </div>
      )}

      {mentions.length > 0 && (
        <div className="pt-3 border-t border-gray-200">
          <Button
            variant="outline"
            size="sm"
            onClick={onClearAll}
            className="w-full"
          >
            Clear All Mentions
          </Button>
        </div>
      )}
    </div>
  );
};
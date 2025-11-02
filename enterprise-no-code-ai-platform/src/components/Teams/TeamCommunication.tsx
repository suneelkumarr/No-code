import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { 
  MessageSquare, 
  Hash, 
  Lock, 
  Plus,
  Send,
  Paperclip,
  Smile,
  Users,
  Settings,
  Search,
  MoreVertical,
  Phone,
  Video,
  Info
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface Channel {
  id: string;
  name: string;
  type: 'public' | 'private';
  description?: string;
  memberCount: number;
  unreadCount: number;
  isPrivate: boolean;
  createdAt: Date;
  createdBy: string;
}

interface Message {
  id: string;
  channelId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  messageType: 'text' | 'file' | 'system';
  timestamp: Date;
  edited?: boolean;
  reactions?: Array<{ emoji: string; users: string[] }>;
  attachments?: Array<{ name: string; url: string; type: string }>;
}

interface TeamCommunicationProps {
  team: Team;
  userId: string;
}

const CHANNEL_TYPES = [
  { value: 'general', label: 'General', icon: <Hash className="h-4 w-4" /> },
  { value: 'project', label: 'Projects', icon: <Hash className="h-4 w-4" /> },
  { value: 'announcements', label: 'Announcements', icon: <Hash className="h-4 w-4" /> },
  { value: 'random', label: 'Random', icon: <Hash className="h-4 w-4" /> },
];

const TeamCommunication: React.FC<TeamCommunicationProps> = ({ team, userId }) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChannels();
  }, [team.id]);

  useEffect(() => {
    if (selectedChannel) {
      loadMessages(selectedChannel.id);
      scrollToBottom();
    }
  }, [selectedChannel]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChannels = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockChannels: Channel[] = [
        {
          id: '1',
          name: 'general',
          type: 'public',
          description: 'General team discussions',
          memberCount: 8,
          unreadCount: 3,
          isPrivate: false,
          createdAt: new Date('2024-01-01'),
          createdBy: userId
        },
        {
          id: '2',
          name: 'projects',
          type: 'public',
          description: 'Project-related discussions',
          memberCount: 6,
          unreadCount: 0,
          isPrivate: false,
          createdAt: new Date('2024-01-02'),
          createdBy: userId
        },
        {
          id: '3',
          name: 'announcements',
          type: 'public',
          description: 'Important announcements',
          memberCount: 8,
          unreadCount: 1,
          isPrivate: false,
          createdAt: new Date('2024-01-01'),
          createdBy: userId
        },
        {
          id: '4',
          name: 'd聚餐团队',
          type: 'private',
          description: 'Private team discussions',
          memberCount: 3,
          unreadCount: 5,
          isPrivate: true,
          createdAt: new Date('2024-01-05'),
          createdBy: 'user2'
        }
      ];

      setTimeout(() => {
        setChannels(mockChannels);
        setSelectedChannel(mockChannels[0]);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load channels:', error);
      setLoading(false);
    }
  };

  const loadMessages = async (channelId: string) => {
    try {
      // Mock data - replace with actual API call
      const mockMessages: Message[] = [
        {
          id: '1',
          channelId,
          userId: '1',
          userName: 'John Doe',
          content: 'Welcome to the team channel! 🎉',
          messageType: 'text',
          timestamp: new Date('2024-01-15T10:30:00'),
          reactions: [{ emoji: '👍', users: ['user2', 'user3'] }]
        },
        {
          id: '2',
          channelId,
          userId: '2',
          userName: 'Alice Johnson',
          content: 'Thanks for setting this up! Looking forward to collaborating.',
          messageType: 'text',
          timestamp: new Date('2024-01-15T10:32:00')
        },
        {
          id: '3',
          channelId,
          userId: 'system',
          userName: 'System',
          content: 'Alice Johnson joined the channel',
          messageType: 'system',
          timestamp: new Date('2024-01-15T10:32:30')
        },
        {
          id: '4',
          channelId,
          userId: '3',
          userName: 'Bob Smith',
          content: 'Great! When is our next team sync?',
          messageType: 'text',
          timestamp: new Date('2024-01-15T10:45:00'),
          edited: true
        },
        {
          id: '5',
          channelId,
          userId: '1',
          userName: 'John Doe',
          content: 'How about tomorrow at 2 PM?',
          messageType: 'text',
          timestamp: new Date('2024-01-15T10:47:00')
        }
      ];

      setMessages(mockMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChannel) return;

    const message: Message = {
      id: Date.now().toString(),
      channelId: selectedChannel.id,
      userId,
      userName: 'Current User', // Get from user context
      content: newMessage,
      messageType: 'text',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(timestamp);
  };

  const formatDate = (timestamp: Date) => {
    const today = new Date();
    const messageDate = new Date(timestamp);
    
    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    }
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    
    return messageDate.toLocaleDateString();
  };

  const getChannelIcon = (channel: Channel) => {
    if (channel.isPrivate) {
      return <Lock className="h-4 w-4 text-gray-500" />;
    }
    return <Hash className="h-4 w-4 text-gray-500" />;
  };

  if (loading) {
    return (
      <div className="flex h-[600px]">
        <div className="w-64 border-r bg-gray-50 p-4">
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        <div className="flex-1 p-4">
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Communication</h2>
          <p className="text-gray-600">
            Stay connected with your team through channels and messages
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCreateChannel(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Channel
          </Button>
        </div>
      </div>

      {/* Communication Interface */}
      <Card className="h-[600px]">
        <CardContent className="p-0 h-full">
          <div className="flex h-full">
            {/* Sidebar */}
            <div className="w-64 border-r bg-gray-50 flex flex-col">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium">Channels</h3>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => setShowCreateChannel(true)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search channels..."
                    className="pl-9 h-8"
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-2">
                <div className="space-y-1">
                  {channels.map((channel) => (
                    <button
                      key={channel.id}
                      onClick={() => setSelectedChannel(channel)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        selectedChannel?.id === channel.id
                          ? 'bg-blue-100 text-blue-900'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {getChannelIcon(channel)}
                      <span className="flex-1 truncate">{channel.name}</span>
                      {channel.unreadCount > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {channel.unreadCount}
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedChannel ? (
                <>
                  {/* Channel Header */}
                  <div className="p-4 border-b bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getChannelIcon(selectedChannel)}
                        <div>
                          <h3 className="font-medium">{selectedChannel.name}</h3>
                          {selectedChannel.description && (
                            <p className="text-sm text-gray-600">{selectedChannel.description}</p>
                          )}
                        </div>
                        <Badge variant="outline">
                          <Users className="mr-1 h-3 w-3" />
                          {selectedChannel.memberCount}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Info className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Channel Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>View Members</DropdownMenuItem>
                            <DropdownMenuItem>Notification Settings</DropdownMenuItem>
                            <DropdownMenuItem>Channel Settings</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              Leave Channel
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((message) => (
                      <div key={message.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={message.userAvatar} />
                          <AvatarFallback>
                            {message.userName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{message.userName}</span>
                            <span className="text-xs text-gray-500">
                              {formatTime(message.timestamp)}
                            </span>
                            {message.edited && (
                              <span className="text-xs text-gray-400">(edited)</span>
                            )}
                            {message.messageType === 'system' && (
                              <Badge variant="outline" className="text-xs">System</Badge>
                            )}
                          </div>
                          
                          <p className="text-sm">{message.content}</p>
                          
                          {message.reactions && message.reactions.length > 0 && (
                            <div className="flex gap-1 mt-2">
                              {message.reactions.map((reaction, index) => (
                                <button
                                  key={index}
                                  className="px-2 py-1 text-xs bg-gray-100 rounded hover:bg-gray-200"
                                >
                                  {reaction.emoji} {reaction.users.length}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t bg-white">
                    <div className="flex items-end gap-2">
                      <div className="flex-1 relative">
                        <Input
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder={`Message #${selectedChannel.name}`}
                          className="pr-20"
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                            <Paperclip className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                            <Smile className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <Button 
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        size="sm"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Select a channel</h3>
                    <p className="text-gray-600">Choose a channel from the sidebar to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create Channel Modal */}
      {showCreateChannel && (
        <Dialog open={showCreateChannel} onOpenChange={setShowCreateChannel}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Channel</DialogTitle>
              <DialogDescription>
                Create a new channel for your team to communicate
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Channel Name</label>
                <Input
                  placeholder="e.g., project-updates"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description (Optional)</label>
                <Input
                  placeholder="Describe what this channel is for"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Channel Type</label>
                <Select defaultValue="public">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public - Anyone can join</SelectItem>
                    <SelectItem value="private">Private - Invite only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateChannel(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowCreateChannel(false)}>
                  Create Channel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamCommunication;
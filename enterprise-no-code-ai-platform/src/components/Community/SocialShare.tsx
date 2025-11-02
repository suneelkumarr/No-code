import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Share2, 
  Twitter, 
  Facebook, 
  Linkedin, 
  Link as LinkIcon,
  Mail,
  MessageSquare,
  Download,
  Bookmark,
  Heart,
  Copy,
  ExternalLink,
  QrCode,
  Check
} from 'lucide-react';

interface ShareOptions {
  url: string;
  title: string;
  description?: string;
  image?: string;
  hashtags?: string[];
}

interface SocialShareProps {
  options: ShareOptions;
  onClose?: () => void;
  onBookmark?: () => void;
  onDownload?: () => void;
  onLike?: () => void;
  showBookmark?: boolean;
  showDownload?: boolean;
  showLike?: boolean;
}

const SocialShare: React.FC<SocialShareProps> = ({
  options,
  onClose,
  onBookmark,
  onDownload,
  onLike,
  showBookmark = true,
  showDownload = true,
  showLike = true
}) => {
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [liked, setLiked] = useState(false);

  const shareText = `${options.title} - ${options.description || 'Check out this amazing content!'}`;
  const hashtagsString = options.hashtags?.map(tag => tag.startsWith('#') ? tag : `#${tag}`).join(' ') || '';

  const shareUrls = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(options.url)}${hashtagsString ? `&hashtags=${encodeURIComponent(options.hashtags?.map(tag => tag.replace('#', '')).join(','))}` : ''}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(options.url)}&quote=${encodeURIComponent(shareText)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(options.url)}`,
    email: `mailto:?subject=${encodeURIComponent(options.title)}&body=${encodeURIComponent(`${shareText}\n\n${options.url}`)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${options.url}`)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(options.url)}&text=${encodeURIComponent(shareText)}`
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(options.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = options.url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
    onBookmark?.();
  };

  const handleLike = () => {
    setLiked(!liked);
    onLike?.();
  };

  const shareButtons = [
    {
      name: 'Twitter',
      icon: <Twitter className="w-5 h-5" />,
      color: 'bg-blue-500 hover:bg-blue-600',
      url: shareUrls.twitter,
      description: 'Share on Twitter'
    },
    {
      name: 'Facebook',
      icon: <Facebook className="w-5 h-5" />,
      color: 'bg-blue-600 hover:bg-blue-700',
      url: shareUrls.facebook,
      description: 'Share on Facebook'
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin className="w-5 h-5" />,
      color: 'bg-blue-700 hover:bg-blue-800',
      url: shareUrls.linkedin,
      description: 'Share on LinkedIn'
    },
    {
      name: 'WhatsApp',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'bg-green-500 hover:bg-green-600',
      url: shareUrls.whatsapp,
      description: 'Share on WhatsApp'
    },
    {
      name: 'Email',
      icon: <Mail className="w-5 h-5" />,
      color: 'bg-gray-600 hover:bg-gray-700',
      url: shareUrls.email,
      description: 'Share via Email'
    },
    {
      name: 'Telegram',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'bg-blue-400 hover:bg-blue-500',
      url: shareUrls.telegram,
      description: 'Share on Telegram'
    }
  ];

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center space-x-2">
            <Share2 className="w-5 h-5" />
            <span>Share Content</span>
          </span>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Preview */}
        {options.image && (
          <div className="border rounded-lg overflow-hidden">
            <img 
              src={options.image} 
              alt={options.title}
              className="w-full h-32 object-cover"
            />
            <div className="p-3">
              <h4 className="font-medium text-sm line-clamp-1">{options.title}</h4>
              {options.description && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{options.description}</p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          {showLike && (
            <Button
              variant={liked ? "default" : "outline"}
              size="sm"
              onClick={handleLike}
              className={liked ? "bg-red-500 hover:bg-red-600" : ""}
            >
              <Heart className={`w-4 h-4 mr-2 ${liked ? 'fill-current' : ''}`} />
              {liked ? 'Liked' : 'Like'}
            </Button>
          )}
          
          {showBookmark && (
            <Button
              variant={bookmarked ? "default" : "outline"}
              size="sm"
              onClick={handleBookmark}
              className={bookmarked ? "bg-blue-500 hover:bg-blue-600" : ""}
            >
              <Bookmark className={`w-4 h-4 mr-2 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Saved' : 'Save'}
            </Button>
          )}
          
          {showDownload && (
            <Button variant="outline" size="sm" onClick={onDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          )}
        </div>

        {/* Social Media Share Buttons */}
        <div>
          <h4 className="text-sm font-medium mb-3">Share on Social Media</h4>
          <div className="grid grid-cols-3 gap-3">
            {shareButtons.map((button) => (
              <a
                key={button.name}
                href={button.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-3 rounded-lg text-white transition-colors ${button.color}`}
                title={button.description}
              >
                {button.icon}
                <span className="text-xs mt-1">{button.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Link Sharing */}
        <div>
          <h4 className="text-sm font-medium mb-3">Share Link</h4>
          <div className="flex items-center space-x-2">
            <Input 
              value={options.url} 
              readOnly 
              className="text-xs"
              onClick={(e) => e.currentTarget.select()}
            />
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleCopyLink}
              className={copied ? "bg-green-50 border-green-200" : ""}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-green-600" />
                  <span className="text-green-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        {/* QR Code */}
        <div className="text-center">
          <Button variant="outline" size="sm">
            <QrCode className="w-4 h-4 mr-2" />
            Generate QR Code
          </Button>
        </div>

        {/* Share Stats */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Help others discover this content</span>
            <Badge variant="secondary">
              {Math.floor(Math.random() * 500) + 100} shares
            </Badge>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h5 className="text-sm font-medium text-blue-900 mb-2">💡 Sharing Tips</h5>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Add personal context when sharing</li>
            <li>• Use relevant hashtags to reach more people</li>
            <li>• Share in relevant communities and groups</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

// Compact version for inline use
export const CompactShareButton: React.FC<{
  options: ShareOptions;
  onShare?: () => void;
}> = ({ options, onShare }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleShare = () => {
    setIsOpen(!isOpen);
    onShare?.();
  };

  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(options.title)}&url=${encodeURIComponent(options.url)}`;

  if (isOpen) {
    return (
      <div className="relative">
        <SocialShare 
          options={options}
          onClose={() => setIsOpen(false)}
          showBookmark={false}
          showDownload={false}
          showLike={false}
        />
      </div>
    );
  }

  return (
    <Button size="sm" variant="outline" onClick={handleShare}>
      <Share2 className="w-4 h-4 mr-2" />
      Share
    </Button>
  );
};

// Quick share popup
export const QuickSharePopup: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  options: ShareOptions;
}> = ({ isOpen, onClose, options }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative z-10">
        <SocialShare 
          options={options}
          onClose={onClose}
        />
      </div>
    </div>
  );
};

export default SocialShare;
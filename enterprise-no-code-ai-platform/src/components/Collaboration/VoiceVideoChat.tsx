import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Slider } from '@/components/ui/slider';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff,
  Settings,
  Volume2,
  VolumeX,
  Monitor,
  MonitorOff
  , Users
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

interface ParticipantMedia {
  userId: string;
  user: User;
  hasAudio: boolean;
  hasVideo: boolean;
  isMuted: boolean;
  isVideoOff: boolean;
  stream?: MediaStream;
}

interface VoiceVideoChatProps {
  sessionId: string;
  currentUser: User;
  participants: User[];
  onCallStart?: () => void;
  onCallEnd?: () => void;
  onUserJoin?: (userId: string) => void;
  onUserLeave?: (userId: string) => void;
  onMuteToggle?: (userId: string, isMuted: boolean) => void;
  onVideoToggle?: (userId: string, isVideoOff: boolean) => void;
}

export const VoiceVideoChat: React.FC<VoiceVideoChatProps> = ({
  sessionId,
  currentUser,
  participants,
  onCallStart,
  onCallEnd,
  onUserJoin,
  onUserLeave,
  onMuteToggle,
  onVideoToggle
}) => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [volume, setVolume] = useState([80]);
  const [participantsMedia, setParticipantsMedia] = useState<ParticipantMedia[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());

  // Initialize media stream
  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true
      });
      
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      return stream;
    } catch (error) {
      console.error('Failed to get user media:', error);
      throw error;
    }
  };

  // Start call
  const startCall = async () => {
    try {
      await initializeMedia();
      setIsCallActive(true);
      onCallStart?.();
    } catch (error) {
      console.error('Failed to start call:', error);
      // Handle error - show user that camera/microphone access is needed
    }
  };

  // End call
  const endCall = () => {
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Clear remote streams
    remoteStreamsRef.current.forEach(stream => {
      stream.getTracks().forEach(track => track.stop());
    });
    remoteStreamsRef.current.clear();

    // Reset state
    setIsCallActive(false);
    setIsMuted(false);
    setIsVideoOff(false);
    setIsScreenSharing(false);
    
    onCallEnd?.();
  };

  // Toggle mute
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = isMuted; // If currently muted, unmute (enable)
      });
      
      const newMutedState = !isMuted;
      setIsMuted(newMutedState);
      onMuteToggle?.(currentUser.id, newMutedState);
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = isVideoOff; // If currently off, turn on (enable)
      });
      
      const newVideoState = !isVideoOff;
      setIsVideoOff(newVideoState);
      onVideoToggle?.(currentUser.id, newVideoState);
    }
  };

  // Toggle screen sharing
  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        // Replace video track with screen share
        if (localStreamRef.current) {
          const videoTrack = screenStream.getVideoTracks()[0];
          const sender = localStreamRef.current.getVideoTracks()[0];
          
          // In a real implementation, you would replace the track in the RTCPeerConnection
          // For now, just update the local video element
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = screenStream;
          }
          
          setIsScreenSharing(true);
          
          // Handle screen share ended
          screenStream.getVideoTracks()[0].onended = () => {
            setIsScreenSharing(false);
            if (localStreamRef.current && localVideoRef.current) {
              localVideoRef.current.srcObject = localStreamRef.current;
            }
          };
        }
      } catch (error) {
        console.error('Failed to start screen sharing:', error);
      }
    } else {
      // Stop screen sharing
      if (localStreamRef.current && localVideoRef.current) {
        localStreamRef.current.getTracks().forEach(track => {
          if (track.kind === 'video') {
            track.stop();
          }
        });
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setIsScreenSharing(false);
    }
  };

  // Toggle speaker
  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
  };

  // Update participants media state
  useEffect(() => {
    const updatedParticipantsMedia: ParticipantMedia[] = participants
      .filter(p => p.id !== currentUser.id)
      .map(participant => ({
        userId: participant.id,
        user: participant,
        hasAudio: true, // In real implementation, would track actual audio status
        hasVideo: true, // In real implementation, would track actual video status
        isMuted: false, // In real implementation, would track actual mute status
        isVideoOff: false, // In real implementation, would track actual video status
        stream: remoteStreamsRef.current.get(participant.id)
      }));
    
    setParticipantsMedia(updatedParticipantsMedia);
  }, [participants, currentUser.id]);

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Voice & Video Chat</span>
            {isCallActive && (
              <Badge variant="destructive" className="animate-pulse">
                LIVE
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Local Video */}
        {isCallActive && (
          <div className="relative">
            <div className="w-full h-48 bg-gray-900 rounded-lg overflow-hidden">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              {!isVideoOff && (
                <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  You {isMuted && '(Muted)'}
                </div>
              )}
            </div>
            {isVideoOff && (
              <div className="absolute inset-0 bg-gray-800 rounded-lg flex items-center justify-center">
                <Avatar className="h-16 w-16">
                  <AvatarFallback style={{ backgroundColor: currentUser.color }}>
                    {currentUser.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  Camera Off {isMuted && '(Muted)'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Remote Participants */}
        {isCallActive && participantsMedia.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {participantsMedia.map((participant) => (
              <div key={participant.userId} className="relative">
                <div className="w-full h-24 bg-gray-900 rounded-lg overflow-hidden">
                  {participant.stream ? (
                    <video
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                      ref={(video) => {
                        if (video && participant.stream) {
                          video.srcObject = participant.stream;
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback style={{ backgroundColor: participant.user.color }}>
                          {participant.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                  
                  <div className="absolute bottom-1 left-1 bg-black/50 text-white px-1 py-0.5 rounded text-xs">
                    {participant.user.name}
                  </div>
                  
                  <div className="absolute top-1 right-1 flex space-x-1">
                    {!participant.hasAudio && (
                      <MicOff className="h-3 w-3 text-red-400" />
                    )}
                    {!participant.hasVideo && (
                      <VideoOff className="h-3 w-3 text-red-400" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center space-x-2">
          {!isCallActive ? (
            <Button onClick={startCall} className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>Start Call</span>
            </Button>
          ) : (
            <>
              {/* Mute */}
              <Button
                variant={isMuted ? "destructive" : "secondary"}
                size="sm"
                onClick={toggleMute}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>

              {/* Video */}
              <Button
                variant={isVideoOff ? "destructive" : "secondary"}
                size="sm"
                onClick={toggleVideo}
                title={isVideoOff ? "Turn on camera" : "Turn off camera"}
              >
                {isVideoOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
              </Button>

              {/* Screen Share */}
              <Button
                variant={isScreenSharing ? "default" : "secondary"}
                size="sm"
                onClick={toggleScreenShare}
                title={isScreenSharing ? "Stop sharing" : "Share screen"}
              >
                {isScreenSharing ? <MonitorOff className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
              </Button>

              {/* Speaker */}
              <Button
                variant={!isSpeakerOn ? "destructive" : "secondary"}
                size="sm"
                onClick={toggleSpeaker}
                title={isSpeakerOn ? "Mute speaker" : "Unmute speaker"}
              >
                {isSpeakerOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Button>

              {/* End Call */}
              <Button
                variant="destructive"
                size="sm"
                onClick={endCall}
                title="End call"
              >
                <PhoneOff className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && isCallActive && (
          <div className="p-3 bg-muted rounded-lg space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Volume</span>
                <span className="text-xs text-muted-foreground">{volume[0]}%</span>
              </div>
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Participants: {participantsMedia.length + 1}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
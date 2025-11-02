import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MessageSquare, 
  X, 
  Edit, 
  Trash2, 
  Pin,
  Highlight,
  Underline,
  Strikethrough,
  Circle,
  Square,
  Type,
  Palette
} from 'lucide-react';
import { format } from 'date-fns';

interface Annotation {
  id: string;
  content?: string;
  annotation_type: 'note' | 'highlight' | 'strikethrough' | 'underline' | 'drawing';
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  target_type: string;
  target_id: string;
  selection_data: {
    startOffset?: number;
    endOffset?: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    pageNumber?: number;
  };
  style_data?: {
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    fontSize?: number;
    opacity?: number;
  };
  status: 'active' | 'resolved';
  created_at: string;
  updated_at: string;
}

interface User {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
}

interface InlineAnnotationsProps {
  targetType: string;
  targetId: string;
  currentUser: User;
  onAnnotationCreate?: (annotation: Annotation) => void;
  onAnnotationUpdate?: (id: string, data: Partial<Annotation>) => void;
  onAnnotationDelete?: (id: string) => void;
  renderAnnotations?: (annotation: Annotation) => React.ReactNode;
  isReadOnly?: boolean;
}

const InlineAnnotations: React.FC<InlineAnnotationsProps> = ({
  targetType,
  targetId,
  currentUser,
  onAnnotationCreate,
  onAnnotationUpdate,
  onAnnotationDelete,
  renderAnnotations,
  isReadOnly = false
}) => {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeAnnotation, setActiveAnnotation] = useState<Annotation | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAnnotationType, setNewAnnotationType] = useState<Annotation['annotation_type']>('note');
  const [newAnnotationContent, setNewAnnotationContent] = useState('');
  const [selectionRange, setSelectionRange] = useState<any>(null);
  const [currentStyle, setCurrentStyle] = useState({
    color: '#000000',
    backgroundColor: '#ffff00',
    borderColor: '#000000',
    borderWidth: 2,
    opacity: 0.3
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAnnotations();
  }, [targetType, targetId]);

  const loadAnnotations = async () => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getAnnotationsByTarget(targetType, targetId);
      // For demo purposes, using mock data
      const mockAnnotations: Annotation[] = [
        {
          id: '1',
          content: 'This section needs more detail',
          annotation_type: 'note',
          author: {
            id: 'user1',
            username: 'johndoe',
            first_name: 'John',
            last_name: 'Doe',
            avatar_url: undefined
          },
          target_type: targetType,
          target_id: targetId,
          selection_data: {
            startOffset: 100,
            endOffset: 150,
            pageNumber: 1
          },
          style_data: {
            color: '#000000',
            backgroundColor: '#ffff00',
            opacity: 0.3
          },
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          annotation_type: 'highlight',
          author: {
            id: 'user2',
            username: 'janesmith',
            first_name: 'Jane',
            last_name: 'Smith',
            avatar_url: undefined
          },
          target_type: targetType,
          target_id: targetId,
          selection_data: {
            startOffset: 200,
            endOffset: 250,
            pageNumber: 1
          },
          style_data: {
            backgroundColor: '#ffeb3b',
            opacity: 0.4
          },
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      setAnnotations(mockAnnotations);
    } catch (error) {
      console.error('Failed to load annotations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      setSelectionRange({
        startOffset: range.startOffset,
        endOffset: range.endOffset,
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        pageNumber: 1 // Would be calculated based on scroll position
      });

      if (!isReadOnly) {
        setShowCreateForm(true);
      }
    }
  };

  const handleCreateAnnotation = async () => {
    if (!selectionRange || !newAnnotationType) return;

    try {
      const annotationData = {
        annotation_type: newAnnotationType,
        author_id: currentUser.id,
        target_type: targetType,
        target_id: targetId,
        selection_data: selectionRange,
        style_data: currentStyle,
        status: 'active' as const,
        content: newAnnotationType === 'note' ? newAnnotationContent : undefined
      };

      // API call would go here
      // const response = await commentsAPI.createAnnotation(annotationData);
      
      const mockAnnotation: Annotation = {
        id: Date.now().toString(),
        ...annotationData,
        author: currentUser,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setAnnotations(prev => [...prev, mockAnnotation]);
      setNewAnnotationContent('');
      setShowCreateForm(false);
      setSelectionRange(null);
      onAnnotationCreate?.(mockAnnotation);
    } catch (error) {
      console.error('Failed to create annotation:', error);
    }
  };

  const handleUpdateAnnotation = async (id: string, data: Partial<Annotation>) => {
    try {
      // API call would go here
      // await commentsAPI.updateAnnotation(id, data);
      
      setAnnotations(prev => prev.map(annotation =>
        annotation.id === id 
          ? { ...annotation, ...data, updated_at: new Date().toISOString() }
          : annotation
      ));
      
      onAnnotationUpdate?.(id, data);
    } catch (error) {
      console.error('Failed to update annotation:', error);
    }
  };

  const handleDeleteAnnotation = async (id: string) => {
    try {
      // API call would go here
      // await commentsAPI.deleteAnnotation(id);
      
      setAnnotations(prev => prev.filter(annotation => annotation.id !== id));
      onAnnotationDelete?.(id);
    } catch (error) {
      console.error('Failed to delete annotation:', error);
    }
  };

  const getAnnotationIcon = (type: string) => {
    switch (type) {
      case 'note': return <MessageSquare className="h-4 w-4" />;
      case 'highlight': return <Highlight className="h-4 w-4" />;
      case 'underline': return <Underline className="h-4 w-4" />;
      case 'strikethrough': return <Strikethrough className="h-4 w-4" />;
      case 'drawing': return <Circle className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getAnnotationColor = (type: string, styleData?: any) => {
    if (!styleData) return 'border-blue-500 bg-blue-50';
    
    switch (type) {
      case 'highlight':
        return `border-yellow-400 bg-yellow-100`;
      case 'underline':
        return `border-green-500`;
      case 'strikethrough':
        return `border-red-500`;
      case 'note':
        return `border-blue-500 bg-blue-50`;
      case 'drawing':
        return `border-purple-500 bg-purple-50`;
      default:
        return `border-gray-500 bg-gray-50`;
    }
  };

  const filteredAnnotations = annotations.filter(a => a.status === 'active');

  return (
    <div className="relative" ref={containerRef}>
      {/* Selection overlay for creating annotations */}
      {selectionRange && showCreateForm && !isReadOnly && (
        <div
          className="absolute border-2 border-dashed border-blue-400 bg-blue-100 bg-opacity-30 pointer-events-none"
          style={{
            left: selectionRange.x - containerRef.current?.getBoundingClientRect().left,
            top: selectionRange.y - containerRef.current?.getBoundingClientRect().top,
            width: selectionRange.width,
            height: selectionRange.height,
            zIndex: 1000
          }}
        />
      )}

      {/* Annotation creation form */}
      {showCreateForm && selectionRange && !isReadOnly && (
        <div
          className="absolute bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50 min-w-80"
          style={{
            left: selectionRange.x - containerRef.current?.getBoundingClientRect().left,
            top: selectionRange.y - containerRef.current?.getBoundingClientRect().top - 10
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm">Add Annotation</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowCreateForm(false);
                setSelectionRange(null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600">Type</label>
              <div className="flex gap-1 mt-1">
                {['note', 'highlight', 'underline', 'strikethrough'].map((type) => (
                  <Button
                    key={type}
                    variant={newAnnotationType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setNewAnnotationType(type as Annotation['annotation_type'])}
                    className="text-xs"
                  >
                    {getAnnotationIcon(type)}
                    <span className="ml-1 capitalize">{type}</span>
                  </Button>
                ))}
              </div>
            </div>

            {newAnnotationType === 'note' && (
              <div>
                <label className="text-xs font-medium text-gray-600">Note</label>
                <textarea
                  value={newAnnotationContent}
                  onChange={(e) => setNewAnnotationContent(e.target.value)}
                  placeholder="Add your note..."
                  className="w-full mt-1 p-2 text-sm border border-gray-200 rounded resize-none"
                  rows={3}
                />
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-600">Style</label>
              <div className="flex gap-2 mt-1">
                <div className="flex items-center gap-1">
                  <input
                    type="color"
                    value={currentStyle.backgroundColor}
                    onChange={(e) => setCurrentStyle(prev => ({ ...prev, backgroundColor: e.target.value }))}
                    className="w-6 h-6 rounded border"
                  />
                  <span className="text-xs">Color</span>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.1"
                    value={currentStyle.opacity}
                    onChange={(e) => setCurrentStyle(prev => ({ ...prev, opacity: parseFloat(e.target.value) }))}
                    className="w-16"
                  />
                  <span className="text-xs">Opacity</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleCreateAnnotation}
                disabled={newAnnotationType === 'note' && !newAnnotationContent.trim()}
              >
                Add
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowCreateForm(false);
                  setSelectionRange(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Render existing annotations */}
      {renderAnnotations ? (
        renderAnnotations(filteredAnnotations[0]) // Example usage
      ) : (
        <div>
          {filteredAnnotations.map((annotation) => (
            <div
              key={annotation.id}
              className={`absolute border-2 rounded pointer-events-auto cursor-pointer ${getAnnotationColor(annotation.annotation_type, annotation.style_data)}`}
              style={{
                left: annotation.selection_data.x || 0,
                top: annotation.selection_data.y || 0,
                width: annotation.selection_data.width || 'auto',
                height: annotation.selection_data.height || 'auto',
                backgroundColor: annotation.annotation_type === 'highlight' 
                  ? annotation.style_data?.backgroundColor 
                  : 'transparent',
                opacity: annotation.style_data?.opacity || 0.3,
                zIndex: annotation.annotation_type === 'note' ? 100 : 50
              }}
              onClick={() => setActiveAnnotation(annotation)}
            >
              {/* Drawing annotations */}
              {annotation.annotation_type === 'drawing' && (
                <div className="w-full h-full flex items-center justify-center">
                  <Square className="h-4 w-4" style={{ color: annotation.style_data?.borderColor }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Floating annotation cards */}
      {activeAnnotation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getAnnotationIcon(activeAnnotation.annotation_type)}
                  <span className="font-medium capitalize">
                    {activeAnnotation.annotation_type}
                  </span>
                  {activeAnnotation.status === 'resolved' && (
                    <Badge variant="outline">Resolved</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!isReadOnly && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUpdateAnnotation(activeAnnotation.id, { 
                          status: activeAnnotation.status === 'active' ? 'resolved' : 'active' 
                        })}
                      >
                        <Pin className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAnnotation(activeAnnotation.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveAnnotation(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={activeAnnotation.author.avatar_url} />
                    <AvatarFallback>
                      {activeAnnotation.author.first_name?.[0]}{activeAnnotation.author.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">
                    {activeAnnotation.author.first_name} {activeAnnotation.author.last_name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    @{activeAnnotation.author.username}
                  </span>
                </div>
                
                {activeAnnotation.content && (
                  <p className="text-sm">{activeAnnotation.content}</p>
                )}
                
                <div className="text-xs text-muted-foreground">
                  {format(new Date(activeAnnotation.created_at), 'MMM d, yyyy at h:mm a')}
                </div>
                
                {activeAnnotation.style_data && (
                  <div className="flex gap-2">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: activeAnnotation.style_data.backgroundColor }}
                    />
                    <span className="text-xs text-muted-foreground">
                      Opacity: {Math.round((activeAnnotation.style_data.opacity || 1) * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Text selection handling */}
      <div
        onMouseUp={handleTextSelection}
        className={isReadOnly ? '' : 'cursor-text'}
      >
        {/* Content would be rendered here by parent component */}
      </div>

      {/* Annotations list sidebar (optional) */}
      {filteredAnnotations.length > 0 && (
        <div className="absolute top-4 right-4 w-80 max-h-96 overflow-y-auto">
          <Card>
            <CardHeader className="pb-2">
              <h3 className="font-medium text-sm">Annotations ({filteredAnnotations.length})</h3>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {filteredAnnotations.map((annotation) => (
                  <div
                    key={annotation.id}
                    className="p-2 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setActiveAnnotation(annotation);
                      // Scroll to annotation position
                      if (annotation.selection_data.y) {
                        window.scrollTo({
                          top: annotation.selection_data.y - 100,
                          behavior: 'smooth'
                        });
                      }
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {getAnnotationIcon(annotation.annotation_type)}
                      <span className="text-xs font-medium capitalize">
                        {annotation.annotation_type}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(annotation.created_at), 'h:mm a')}
                      </span>
                    </div>
                    {annotation.content && (
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {annotation.content}
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-1">
                      <Avatar className="h-4 w-4">
                        <AvatarImage src={annotation.author.avatar_url} />
                        <AvatarFallback className="text-xs">
                          {annotation.author.first_name?.[0]}{annotation.author.last_name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">
                        {annotation.author.first_name} {annotation.author.last_name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default InlineAnnotations;
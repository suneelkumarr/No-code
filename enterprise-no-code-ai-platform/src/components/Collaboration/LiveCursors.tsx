import React, { useEffect, useRef } from 'react';

interface CursorPosition {
  userId: string;
  x: number;
  y: number;
  color: string;
  timestamp: Date;
}

interface LiveCursorsProps {
  cursors: Record<string, CursorPosition>;
  containerRef: React.RefObject<HTMLDivElement>;
  getUserName: (userId: string) => string;
  getUserColor: (userId: string) => string;
}

export const LiveCursors: React.FC<LiveCursorsProps> = ({
  cursors,
  containerRef,
  getUserName,
  getUserColor
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    const drawCursors = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();
      const cursorTimeout = 5000; // 5 seconds

      Object.values(cursors).forEach((cursor) => {
        // Skip if cursor is too old
        if (now - cursor.timestamp.getTime() > cursorTimeout) {
          return;
        }

        // Calculate cursor opacity based on age
        const age = now - cursor.timestamp.getTime();
        const opacity = Math.max(0.3, 1 - (age / cursorTimeout));

        ctx.save();
        ctx.globalAlpha = opacity;

        // Draw cursor arrow
        ctx.fillStyle = cursor.color;
        ctx.beginPath();
        ctx.moveTo(cursor.x, cursor.y);
        ctx.lineTo(cursor.x - 10, cursor.y - 20);
        ctx.lineTo(cursor.x - 5, cursor.y - 15);
        ctx.lineTo(cursor.x - 20, cursor.y - 15);
        ctx.lineTo(cursor.x - 20, cursor.y + 5);
        ctx.lineTo(cursor.x - 5, cursor.y + 5);
        ctx.lineTo(cursor.x - 10, cursor.y);
        ctx.closePath();
        ctx.fill();

        // Draw cursor label background
        const userName = getUserName(cursor.userId);
        ctx.font = '12px sans-serif';
        const textMetrics = ctx.measureText(userName);
        const padding = 6;
        const labelWidth = textMetrics.width + padding * 2;
        const labelHeight = 20;

        ctx.fillStyle = cursor.color;
        ctx.fillRect(cursor.x + 15, cursor.y - labelHeight / 2, labelWidth, labelHeight);

        // Draw user name
        ctx.fillStyle = 'white';
        ctx.fillText(
          userName,
          cursor.x + 15 + padding,
          cursor.y - labelHeight / 2 + 14
        );

        // Add typing indicator if cursor is moving (simulated)
        if (age < 1000) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.font = '10px sans-serif';
          ctx.fillText(
            'typing...',
            cursor.x + 15 + padding,
            cursor.y - labelHeight / 2 + 28
          );
        }

        ctx.restore();
      });

      animationFrameRef.current = requestAnimationFrame(drawCursors);
    };

    resizeCanvas();
    drawCursors();

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [cursors, containerRef, getUserName, getUserColor]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-20"
      style={{ mixBlendMode: 'multiply' }}
    />
  );
};
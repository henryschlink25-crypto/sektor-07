import React, { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n/lang';
import { bunkerAudio } from '../game/audio';

interface DraggablePropProps {
  initialX: number;
  initialY: number;
  rotation?: number;
  scale: number;
  zIndex: number;
  resetSignal?: number;
  onFocus: () => void;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export const DraggableProp: React.FC<DraggablePropProps> = ({
  initialX,
  initialY,
  rotation = 0,
  scale,
  zIndex,
  resetSignal = 0,
  onFocus,
  className = '',
  title,
  children,
}) => {
  const { t } = useLang();
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ ptrX: number; ptrY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (resetSignal > 0) {
      setPos({ x: initialX, y: initialY });
    }
  }, [resetSignal, initialX, initialY]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking buttons inside draggable notes without grabbing
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    onFocus();
    setDragging(true);
    bunkerAudio.playPaper();
    startRef.current = {
      ptrX: e.clientX,
      ptrY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !startRef.current) return;
    const dx = (e.clientX - startRef.current.ptrX) / scale;
    const dy = (e.clientY - startRef.current.ptrY) / scale;
    const nextX = Math.max(-40, Math.min(1160, startRef.current.origX + dx));
    const nextY = Math.max(-20, Math.min(640, startRef.current.origY + dy));
    setPos({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setDragging(false);
    startRef.current = null;
  };

  return (
    <div
      className={`draggable-prop ${dragging ? 'is-dragging' : ''} ${className}`}
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        zIndex,
        transform: `rotate(${dragging ? rotation * 0.4 : rotation}deg) scale(${dragging ? 1.03 : 1})`,
      }}
      title={title ?? t('Ziehen zum Verschieben', 'Drag to move')}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {children}
    </div>
  );
};

import { useState, useCallback } from 'react';

export interface DragPosition {
  x: number;
  y: number;
}

export interface DragInfo<T> {
  item: T;
  sourceId: string;
  initialPos: DragPosition;
  currentPos: DragPosition;
}

export function useDragAndDrop<T>() {
  const [dragInfo, setDragInfo] = useState<DragInfo<T> | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  const startDrag = useCallback((item: T, sourceId: string, e: React.PointerEvent) => {
    // Only left click / touch
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    
    e.preventDefault();
    e.stopPropagation();

    // Create a generic drag info object
    // This allows us to track mouse relative to the window
    setDragInfo({
      item,
      sourceId,
      initialPos: { x: e.clientX, y: e.clientY },
      currentPos: { x: e.clientX, y: e.clientY },
    });
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!dragInfo) return;
    setDragInfo(prev => prev ? { ...prev, currentPos: { x: e.clientX, y: e.clientY } } : null);

    // Find the dropzone we are hovering
    const dropzone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-dropzone]');
    if (dropzone) {
      setHoveredZone(dropzone.getAttribute('data-dropzone'));
    } else {
      setHoveredZone(null);
    }
  }, [dragInfo]);

  const handlePointerUp = useCallback((e: PointerEvent, onDrop?: (item: T, targetId: string) => void) => {
    if (!dragInfo) return;
    
    const dropzone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-dropzone]');
    const targetId = dropzone ? dropzone.getAttribute('data-dropzone') : null;

    if (targetId && onDrop) {
      onDrop(dragInfo.item, targetId);
    } // else snap back is handled by simply removing the clone

    setDragInfo(null);
    setHoveredZone(null);
  }, [dragInfo]);

  return { dragInfo, hoveredZone, startDrag, handlePointerMove, handlePointerUp };
}

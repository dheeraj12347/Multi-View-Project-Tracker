import React, { useState, useEffect, useRef, useMemo } from 'react';

interface VirtualScrollProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  containerHeight?: string | number;
  buffer?: number;
}

export default function VirtualScroll<T>({
  items,
  itemHeight,
  renderItem,
  containerHeight = '100%',
  buffer = 5
}: VirtualScrollProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      setScrollTop(target.scrollTop);
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const totalHeight = items.length * itemHeight;

  // Calculate visible range based on scroll and container size
  const containerHeightNum = containerRef.current?.clientHeight || 500; // default guess before mount
  
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
  const endIndex = Math.min(
    items.length - 1,
    Math.floor((scrollTop + containerHeightNum) / itemHeight) + buffer
  );

  const visibleItems = useMemo(() => {
    const renderList = [];
    for (let i = startIndex; i <= endIndex; i++) {
      if (items[i]) {
        renderList.push(
          <div
            key={`vs-item-${i}`}
            style={{
              position: 'absolute',
              top: `${i * itemHeight}px`,
              left: 0,
              width: '100%',
              height: `${itemHeight}px`,
            }}
          >
            {renderItem(items[i], i)}
          </div>
        );
      }
    }
    return renderList;
  }, [items, startIndex, endIndex, itemHeight, renderItem]);

  return (
    <div
      ref={containerRef}
      style={{
        height: containerHeight,
        overflowY: 'auto',
        position: 'relative'
      }}
      className="virtual-scroll-container"
    >
      <div style={{ height: `${totalHeight}px`, position: 'relative', width: '100%' }}>
        {visibleItems}
      </div>
    </div>
  );
}

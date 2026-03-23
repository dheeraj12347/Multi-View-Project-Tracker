import { useEffect, useMemo } from 'react';
import { useStore } from '../../store';
import { useSearchParams } from 'react-router-dom';
import type { TaskStatus, TaskPriority, Task } from '../../types';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { createPortal } from 'react-dom';

const COLUMNS: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export default function KanbanBoard() {
  const tasks = useStore(state => state.tasks);
  const moveTask = useStore(state => state.moveTask);
  const [searchParams] = useSearchParams();

  const { dragInfo, hoveredZone, startDrag, handlePointerMove, handlePointerUp } = useDragAndDrop<Task>();

  // Attach global pointer events for dragging
  useEffect(() => {
    if (dragInfo) {
      document.body.style.userSelect = 'none'; // Prevent text selection
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUpDrop);
    } else {
      document.body.style.userSelect = '';
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUpDrop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragInfo, handlePointerMove]);

  const handlePointerUpDrop = (e: PointerEvent) => {
    handlePointerUp(e, (item, targetId) => {
      if (item.status !== targetId) {
        moveTask(item.id, targetId as TaskStatus);
      }
    });
  };

  const filteredTasks = useMemo(() => {
    let filtered = tasks;
    
    // Status filter is actually not very useful in Kanban since it's grouped by status,
    // but we support it anyway to match logic. If they filter status, we just show empty columns for others.
    const statusParam = searchParams.get('status');
    const selectedStatuses = statusParam ? statusParam.split(',') as TaskStatus[] : [];
    
    const priorityParam = searchParams.get('priority');
    const selectedPriorities = priorityParam ? priorityParam.split(',') as TaskPriority[] : [];
    
    const assigneeParam = searchParams.get('assignee');
    const selectedAssignees = assigneeParam ? assigneeParam.split(',') : [];
    
    const searchParam = searchParams.get('search')?.toLowerCase() || '';
    
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    if (selectedStatuses.length > 0) {
      filtered = filtered.filter(t => selectedStatuses.includes(t.status));
    }
    if (selectedPriorities.length > 0) {
      filtered = filtered.filter(t => selectedPriorities.includes(t.priority));
    }
    if (selectedAssignees.length > 0) {
      filtered = filtered.filter(t => t.assignee && selectedAssignees.includes(t.assignee.id));
    }
    if (searchParam) {
      filtered = filtered.filter(t => t.title.toLowerCase().includes(searchParam));
    }
    if (dateFrom) {
      filtered = filtered.filter(t => new Date(t.dueDate) >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter(t => new Date(t.dueDate) <= new Date(dateTo));
    }

    return filtered;
  }, [tasks, searchParams]);

  const tasksByColumn = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      'To Do': [],
      'In Progress': [],
      'In Review': [],
      'Done': []
    };
    filteredTasks.forEach(t => {
      // Safety check in case of status issues
      if (t.status in grouped) {
        grouped[t.status].push(t);
      }
    });
    return grouped;
  }, [filteredTasks]);

  return (
    <div className="h-full w-full overflow-x-auto overflow-y-hidden p-6 bg-slate-50 flex gap-6 select-none relative">
      {COLUMNS.map(columnId => (
        <KanbanColumn
          key={columnId}
          status={columnId}
          tasks={tasksByColumn[columnId]}
          isHovered={hoveredZone === columnId}
          onDragStart={(task, e) => startDrag(task, columnId, e)}
          draggedTaskId={dragInfo?.item.id || null}
        />
      ))}

      {/* Drag Portal for rendering the dragged item */}
      {dragInfo && createPortal(
        <div 
          className="fixed pointer-events-none z-50 w-[280px] drop-shadow-xl"
          style={{ 
            left: dragInfo.currentPos.x,
            top: dragInfo.currentPos.y,
            transform: `translate(-50%, -15px) rotate(${dragInfo.currentPos.x > dragInfo.initialPos.x ? 2 : -2}deg)`,
            opacity: 0.9,
            transition: 'transform 0.1s ease-out'
          }}
        >
          <KanbanCard task={dragInfo.item} onDragStart={() => {}} />
        </div>,
        document.body
      )}
    </div>
  );
}


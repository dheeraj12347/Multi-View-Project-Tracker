import React from 'react';
import type { Task, TaskStatus } from '../../types';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  isHovered: boolean;
  onDragStart: (task: Task, e: React.PointerEvent) => void;
  draggedTaskId: string | null;
}

export default function KanbanColumn({ status, tasks, isHovered, onDragStart, draggedTaskId }: KanbanColumnProps) {
  return (
    <div 
      className={`flex flex-col flex-1 min-w-[300px] max-w-[350px] bg-slate-100 rounded-xl p-3 h-full transition-colors ${
        isHovered ? 'bg-slate-200/70 ring-2 ring-brand-300 ring-inset' : ''
      }`}
      data-dropzone={status}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          {status}
          <span className="bg-slate-200 text-slate-500 py-0.5 px-2 rounded-full text-xs font-medium">
            {tasks.length}
          </span>
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-1 -mx-1 flex flex-col gap-3 min-h-[100px]">
        {tasks.map((task) => {
          const isDragging = task.id === draggedTaskId;
          return (
            <React.Fragment key={task.id}>
              {/* Actual Card / Dropped Shadow Placeholder */}
              {isDragging ? (
                <div className="border-2 border-dashed border-brand-300 bg-brand-50/50 rounded-lg min-h-[100px] opacity-70" />
              ) : (
                <KanbanCard
                  task={task}
                  onDragStart={(e) => onDragStart(task, e)}
                />
              )}
            </React.Fragment>
          );
        })}
        
        {tasks.length === 0 && (
          <div className="border-2 border-dashed border-slate-300 rounded-lg h-24 flex items-center justify-center text-slate-400 text-sm font-medium">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}

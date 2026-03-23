import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';
import type { Task } from '../../types';
import { useStore } from '../../store';
import { isBefore, startOfDay, differenceInDays } from 'date-fns';

interface KanbanCardProps {
  task: Task;
  isDragging?: boolean;
  onDragStart: (e: React.PointerEvent) => void;
}

export default function KanbanCard({ task, isDragging, onDragStart }: KanbanCardProps) {
  const activeUsers = useStore(state => state.activeUsers);
  const userPositions = useStore(state => state.userPositions);
  
  // Find users currently viewing this task
  const viewingUsers = activeUsers.filter(u => userPositions[u.id] === task.id);

  const priorityColors = {
    Low: 'bg-slate-100 text-slate-600',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-amber-100 text-amber-700',
    Critical: 'bg-red-100 text-red-700'
  };

  const today = startOfDay(new Date());
  const dueDateObj = startOfDay(new Date(task.dueDate));
  const isOverdue = isBefore(dueDateObj, today);
  const isDueToday = differenceInDays(dueDateObj, today) === 0;
  const daysOverdue = isOverdue ? differenceInDays(today, dueDateObj) : 0;

  let dueDisplay = task.dueDate;
  let dueColor = 'text-slate-500';
  
  if (isDueToday) {
    dueDisplay = 'Due Today';
    dueColor = 'text-amber-600 font-medium';
  } else if (isOverdue) {
    dueDisplay = daysOverdue > 7 ? `${daysOverdue} days overdue` : task.dueDate;
    dueColor = 'text-red-600 font-medium bg-red-50 px-1.5 rounded-sm';
  }

  return (
    <div
      onPointerDown={onDragStart}
      className={`bg-white p-3.5 rounded-lg border border-slate-200 cursor-grab active:cursor-grabbing hover:border-slate-300 hover:shadow-sm transition-all relative ${
        isDragging ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ touchAction: 'none' }} // Prevent scrolling on mobile when dragging
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <h4 className="text-sm font-semibold text-slate-800 leading-tight line-clamp-2" title={task.title}>
          {task.title}
        </h4>
        <div className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded shrink-0 tracking-wide ${priorityColors[task.priority]}`}>
          {task.priority}
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className={`flex items-center gap-1.5 text-xs ${dueColor}`}>
          {isOverdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
          <span>{dueDisplay}</span>
        </div>
        
        {task.assignee ? (
          <div 
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" 
            style={{ backgroundColor: task.assignee.color }}
            title={`Assigned to ${task.assignee.name}`}
          >
            {task.assignee.initials}
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full border border-dashed border-slate-300 flex items-center justify-center shrink-0">
            <span className="text-slate-400 text-xs">?</span>
          </div>
        )}
      </div>

      {/* Collaboration Indicator Overlay */}
      {viewingUsers.length > 0 && (
        <div className="absolute -top-2 -right-2 flex -space-x-1 drop-shadow-sm">
          {viewingUsers.slice(0, 2).map((u) => (
            <div
              key={u.id}
              className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm ring-1 ring-black/5 animate-in zoom-in"
              style={{ backgroundColor: u.color }}
              title={`${u.name} is viewing`}
            >
              {u.initials}
            </div>
          ))}
          {viewingUsers.length > 2 && (
            <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold bg-slate-100 text-slate-600 shadow-sm ring-1 ring-black/5 animate-in zoom-in">
              +{viewingUsers.length - 2}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useMemo } from 'react';
import { useStore } from '../../store';
import { useSearchParams } from 'react-router-dom';
import type { TaskPriority, TaskStatus } from '../../types';
import { startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, startOfDay } from 'date-fns';
import { AlertCircle } from 'lucide-react';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  'Critical': 'bg-red-500',
  'High': 'bg-amber-500',
  'Medium': 'bg-blue-500',
  'Low': 'bg-slate-400'
};

export default function TimelineView() {
  const tasks = useStore(state => state.tasks);
  const activeUsers = useStore(state => state.activeUsers);
  const userPositions = useStore(state => state.userPositions);
  
  const [searchParams, setSearchParams] = useSearchParams();

  const today = startOfDay(new Date());
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const filteredTasks = useMemo(() => {
    let filtered = tasks;
    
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

    // Sort by start date, then due date for better layout
    return filtered.sort((a, b) => {
      const aStart = a.startDate ? new Date(a.startDate).getTime() : new Date(a.dueDate).getTime();
      const bStart = b.startDate ? new Date(b.startDate).getTime() : new Date(b.dueDate).getTime();
      return aStart - bStart;
    });

  }, [tasks, searchParams]);

  if (filteredTasks.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-1">No tasks found</h3>
        <p className="text-slate-500 max-w-sm mx-auto mb-6">
          We couldn't find any tasks matching your current filters. Try adjusting them or clear all filters to see your whole list.
        </p>
        <button 
          onClick={() => setSearchParams(new URLSearchParams())}
          className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Scrollable Container */}
      <div className="flex-1 overflow-auto relative">
        <div className="min-w-max pb-12">
          
          {/* Timeline Header (Days) */}
          <div className="flex border-b border-slate-200 sticky top-0 bg-white z-20">
            <div className="w-64 shrink-0 border-r border-slate-200 bg-slate-50/90 py-3 px-4 flex items-center text-sm font-semibold text-slate-600 sticky left-0 z-30">
              Tasks
            </div>
            <div className="flex">
              {daysInMonth.map((day) => {
                const isToday = isSameDay(day, today);
                return (
                  <div 
                    key={day.toISOString()}
                    className={`shrink-0 w-12 flex flex-col items-center justify-center py-2 border-r border-slate-100
                      ${isToday ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-500'}
                    `}
                  >
                    <span className="text-[10px] uppercase font-semibold">{day.toLocaleDateString('en-US', { weekday: 'narrow'})}</span>
                    <span className={`text-xs ${isToday ? 'bg-brand-600 text-white w-6 h-6 rounded-full flex items-center justify-center mt-0.5 shadow-sm' : 'mt-1'}`}>
                      {day.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline Body (Tasks) */}
          <div className="relative isolate">
            {/* Today Indicator Line */}
            {daysInMonth.map((day, i) => {
              if (isSameDay(day, today)) {
                return (
                  <div 
                    key="today-line" 
                    className="absolute top-0 bottom-0 w-[2px] bg-brand-400/50 z-10 pointer-events-none"
                    style={{ left: `${256 + (i * 48) + 24}px` }} // 256px tasks col + (index * 48px width) + 24px half cell
                  />
                );
              }
              return null;
            })}

            {filteredTasks.map((task) => {
              // Calculate positional math
              const startDt = task.startDate ? startOfDay(new Date(task.startDate)) : startOfDay(new Date(task.dueDate));
              const dueDt = startOfDay(new Date(task.dueDate));
              
              // Find index in current month. It can be negative if starts before month
              // Find index of end. Can be > daysInMonth length
              
              const startDiffDays = Math.floor((startDt.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24));
              const dueDiffDays = Math.floor((dueDt.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24));

              // If task ends before month or starts after month, do we render it?
              // The requirements say "spanning the current month". We should render tasks that overlap the month.
              if (dueDiffDays < 0 || startDiffDays > daysInMonth.length - 1) {
                 return null; // out of view
              }

              // Clamp for visual rendering within the month
              const clampedStartIdx = Math.max(0, startDiffDays);
              const clampedDueIdx = Math.min(daysInMonth.length - 1, dueDiffDays);
              
              // Length in days: (clampedDue - clampedStart) + 1 (inclusive)
              const lengthDays = (clampedDueIdx - clampedStartIdx) + 1;
              
              // Pixels
              const leftOffset = 256 + (clampedStartIdx * 48); // 256px tasks col width + 48px per day cell
              const barWidth = lengthDays * 48; // 48px per day

              const viewingUsers = activeUsers.filter(u => userPositions[u.id] === task.id);

              return (
                <div key={task.id} className="flex border-b border-slate-100 hover:bg-slate-50/50 group">
                  {/* Task Info Column */}
                  <div className="w-64 shrink-0 border-r border-slate-200 bg-white group-hover:bg-slate-50 py-3 px-4 sticky left-0 z-20 flex flex-col justify-center">
                    <div className="text-sm font-medium text-slate-800 truncate" title={task.title}>{task.title}</div>
                    <div className="text-xs text-slate-500 mt-1 max-w-[12rem] truncate">
                      {task.status} • {task.assignee?.name || 'Unassigned'}
                    </div>
                  </div>
                  
                  {/* Task Bar Area */}
                  <div className="flex-1 relative h-[60px]">
                    <div 
                      className={`absolute top-1/2 -translate-y-1/2 h-8 rounded-md shadow-sm transition-all flex items-center px-3 ${PRIORITY_COLORS[task.priority]}`}
                      style={{ 
                        left: `${leftOffset - 256 + 4}px`, 
                        width: `${barWidth - 8}px`, // 4px margin on each side
                        minWidth: '24px' // Ensure visible even if 1 day
                      }}
                      title={`${task.title}\n${task.startDate || task.dueDate} to ${task.dueDate}`}
                    >
                      {/* Bar text only if there's space */}
                      {barWidth > 100 && (
                        <span className="text-white text-xs font-medium truncate shrink">
                           {!task.startDate && 'Due: '}{task.title}
                        </span>
                      )}

                      {/* Collaboration avatars in bar */}
                      {viewingUsers.length > 0 && barWidth > 60 && (
                        <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex -space-x-1 drop-shadow-sm">
                          {viewingUsers.slice(0, 2).map((u) => (
                            <div
                              key={`timeline-${u.id}`}
                              className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm"
                              style={{ backgroundColor: u.color }}
                            >
                              {u.initials}
                            </div>
                          ))}
                          {viewingUsers.length > 2 && (
                            <div className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold bg-slate-100 text-slate-600 shadow-sm">
                              +{viewingUsers.length - 2}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}

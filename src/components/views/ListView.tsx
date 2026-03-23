import { useMemo, useState } from 'react';
import { useStore } from '../../store';
import { useSearchParams } from 'react-router-dom';
import type { Task, TaskPriority, TaskStatus } from '../../types';
import VirtualScroll from './VirtualScroll';
import { ArrowDown, ArrowUp, Calendar, AlertCircle, ChevronDown } from 'lucide-react';
import { isBefore, startOfDay, differenceInDays } from 'date-fns';

type SortConfig = {
  key: keyof Task;
  direction: 'asc' | 'desc';
} | null;

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  'Critical': 4,
  'High': 3,
  'Medium': 2,
  'Low': 1
};

export default function ListView() {
  const tasks = useStore(state => state.tasks);
  const updateTaskStatus = useStore(state => state.updateTaskStatus);
  const activeUsers = useStore(state => state.activeUsers);
  const userPositions = useStore(state => state.userPositions);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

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

    // Apply Sorting
    if (sortConfig) {
      filtered = [...filtered].sort((a, b) => {
        if (sortConfig.key === 'title') {
          return sortConfig.direction === 'asc' 
            ? a.title.localeCompare(b.title)
            : b.title.localeCompare(a.title);
        }
        if (sortConfig.key === 'priority') {
          const valA = PRIORITY_WEIGHT[a.priority];
          const valB = PRIORITY_WEIGHT[b.priority];
          return sortConfig.direction === 'asc' ? valB - valA : valA - valB; // asc: Critical->Low (4->1 descending numerically)
        }
        if (sortConfig.key === 'dueDate') {
          const timeA = new Date(a.dueDate).getTime();
          const timeB = new Date(b.dueDate).getTime();
          return sortConfig.direction === 'asc' ? timeA - timeB : timeB - timeA;
        }
        return 0;
      });
    }

    return filtered;
  }, [tasks, searchParams, sortConfig]);

  const handleSort = (key: keyof Task) => {
    setSortConfig(current => {
      if (!current || current.key !== key) return { key, direction: 'asc' };
      if (current.direction === 'asc') return { key, direction: 'desc' };
      return null; // Toggle off on 3rd click
    });
  };

  const SortIcon = ({ columnKey }: { columnKey: keyof Task }) => {
    if (sortConfig?.key !== columnKey) return <ArrowDown className="w-3.5 h-3.5 opacity-20" />;
    return sortConfig.direction === 'asc' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />;
  };

  const renderItem = (task: Task, index: number) => {
    const today = startOfDay(new Date());
    const dueDateObj = startOfDay(new Date(task.dueDate));
    const isOverdue = isBefore(dueDateObj, today);
    const isDueToday = differenceInDays(dueDateObj, today) === 0;
    const daysOverdue = isOverdue ? differenceInDays(today, dueDateObj) : 0;
    
    let dueDisplay = task.dueDate;
    let dueColor = 'text-slate-500';
    if (isDueToday) {
      dueDisplay = 'Due Today'; dueColor = 'text-amber-600 font-medium';
    } else if (isOverdue) {
      dueDisplay = daysOverdue > 7 ? `${daysOverdue} days overdue` : task.dueDate;
      dueColor = 'text-red-600 font-medium';
    }

    const viewingUsers = activeUsers.filter(u => userPositions[u.id] === task.id);

    return (
      <div 
        className={`flex items-center px-6 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors w-full ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
      >
        <div className="flex-1 min-w-0 pr-4 relative">
          <div className="text-sm font-medium text-slate-800 truncate" title={task.title}>{task.title}</div>
          
          {/* Viewers indicator */}
          {viewingUsers.length > 0 && (
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 flex -space-x-1">
              {viewingUsers.slice(0, 2).map((u) => (
                <div
                  key={u.id}
                  className="w-4 h-4 rounded-full border border-white flex items-center justify-center text-[7px] font-bold text-white shadow-sm"
                  style={{ backgroundColor: u.color }}
                  title={`${u.name} is viewing`}
                >
                  {u.initials}
                </div>
              ))}
              {viewingUsers.length > 2 && (
                <div className="w-4 h-4 rounded-full border border-white flex items-center justify-center text-[7px] font-bold bg-slate-100 text-slate-600 shadow-sm">
                  +{viewingUsers.length - 2}
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="w-40 shrink-0">
          <div className="flex items-center gap-1.5 text-xs">
            {isOverdue ? <AlertCircle className={`w-3.5 h-3.5 ${dueColor}`} /> : <Calendar className="w-3.5 h-3.5 text-slate-400" />}
            <span className={dueColor}>{dueDisplay}</span>
          </div>
        </div>

        <div className="w-32 shrink-0">
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wide
            ${task.priority === 'Critical' ? 'bg-red-100 text-red-700' : 
              task.priority === 'High' ? 'bg-amber-100 text-amber-700' : 
              task.priority === 'Medium' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}
          >
            {task.priority}
          </span>
        </div>

        <div className="w-40 shrink-0">
          {task.assignee ? (
            <div className="flex items-center gap-2">
              <div 
                className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white" 
                style={{ backgroundColor: task.assignee.color }}
              >
                {task.assignee.initials}
              </div>
              <span className="text-sm text-slate-600 truncate">{task.assignee.name}</span>
            </div>
          ) : (
            <span className="text-sm text-slate-400 italic">Unassigned</span>
          )}
        </div>

        <div className="w-48 shrink-0 relative group">
          <select 
            value={task.status}
            onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 text-sm rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 cursor-pointer"
          >
            {(['To Do', 'In Progress', 'In Review', 'Done'] as TaskStatus[]).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    );
  };

  // Empty state handling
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
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center px-6 py-3 border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 z-10">
        <div 
          className="flex-1 flex items-center gap-1 cursor-pointer hover:text-slate-700 select-none"
          onClick={() => handleSort('title')}
        >
          Task Title <SortIcon columnKey="title" />
        </div>
        <div 
          className="w-40 flex items-center gap-1 cursor-pointer hover:text-slate-700 select-none"
          onClick={() => handleSort('dueDate')}
        >
          Due Date <SortIcon columnKey="dueDate" />
        </div>
        <div 
          className="w-32 flex items-center gap-1 cursor-pointer hover:text-slate-700 select-none"
          onClick={() => handleSort('priority')}
        >
          Priority <SortIcon columnKey="priority" />
        </div>
        <div className="w-40">Assignee</div>
        <div className="w-48 pl-1">Status</div>
      </div>

      {/* Virtualized Body */}
      <div className="flex-1 relative">
        <VirtualScroll<Task>
          items={filteredTasks}
          itemHeight={64} // 64px is the approx height of our row with padding
          renderItem={renderItem}
          buffer={5}
        />
      </div>
    </div>
  );
}

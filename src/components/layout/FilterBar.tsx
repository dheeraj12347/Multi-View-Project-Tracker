import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X } from 'lucide-react';
import type { TaskStatus, TaskPriority } from '../../types';
import { useStore } from '../../store';

export default function FilterBar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const users = useStore(state => state.users);
  
  const statusParam = searchParams.get('status') || '';
  const selectedStatuses = statusParam ? statusParam.split(',') as TaskStatus[] : [];

  const priorityParam = searchParams.get('priority') || '';
  const selectedPriorities = priorityParam ? priorityParam.split(',') as TaskPriority[] : [];

  const assigneeParam = searchParams.get('assignee') || '';
  const selectedAssignees = assigneeParam ? assigneeParam.split(',') : [];

  const searchParam = searchParams.get('search') || '';
  const dateFrom = searchParams.get('dateFrom') || '';
  const dateTo = searchParams.get('dateTo') || '';
  
  const hasFilters = selectedStatuses.length > 0 || selectedPriorities.length > 0 || selectedAssignees.length > 0 || searchParam !== '' || dateFrom !== '' || dateTo !== '';

  const updateArrayFilter = (key: string, value: string, currentSelected: string[]) => {
    setSearchParams(prev => {
      const newSelected = currentSelected.includes(value)
        ? currentSelected.filter(v => v !== value)
        : [...currentSelected, value];
      
      if (newSelected.length > 0) {
        prev.set(key, newSelected.join(','));
      } else {
        prev.delete(key);
      }
      return prev;
    });
  };

  const clearFilters = () => {
    setSearchParams(prev => {
      prev.delete('status');
      prev.delete('priority');
      prev.delete('assignee');
      prev.delete('search');
      prev.delete('dateFrom');
      prev.delete('dateTo');
      return prev;
    });
  };

  return (
    <div className="px-6 py-3 border-b border-slate-200 bg-white flex items-center gap-4 shrink-0 overflow-x-auto text-sm">
      <div className="flex items-center gap-2 text-slate-500 font-medium shrink-0">
        <Filter className="w-4 h-4" />
        Filter:
      </div>

      {/* Search Input */}
      <div className="relative shrink-0 flex-1 min-w-[150px] max-w-[200px]">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search items..."
          className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 w-full"
          value={searchParam}
          onChange={(e) => setSearchParams(prev => {
            if (e.target.value) prev.set('search', e.target.value);
            else prev.delete('search');
            return prev;
          })}
        />
      </div>

      {/* Date Range Filters */}
      <div className="flex items-center gap-2 shrink-0 bg-slate-50 border border-slate-200 p-1 rounded-lg">
        <span className="text-xs text-slate-500 ml-1 font-medium">Due:</span>
        <input 
          type="date"
          className="text-xs bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          value={dateFrom}
          onChange={(e) => setSearchParams(prev => {
            if (e.target.value) prev.set('dateFrom', e.target.value);
            else prev.delete('dateFrom');
            return prev;
          })}
        />
        <span className="text-slate-400 text-xs">-</span>
        <input 
          type="date"
          className="text-xs bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
          value={dateTo}
          onChange={(e) => setSearchParams(prev => {
            if (e.target.value) prev.set('dateTo', e.target.value);
            else prev.delete('dateTo');
            return prev;
          })}
        />
      </div>

      {/* Status Filter Component (Custom) */}

      <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200 p-1 rounded-lg">
        {(['To Do', 'In Progress', 'In Review', 'Done'] as TaskStatus[]).map(status => (
          <button
            key={status}
            onClick={() => updateArrayFilter('status', status, selectedStatuses)}
            className={`px-3 py-1 rounded-md transition-colors ${
              selectedStatuses.includes(status) 
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50 font-medium' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Priority Filter Component */}
      <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200 p-1 rounded-lg">
        {(['Low', 'Medium', 'High', 'Critical'] as TaskPriority[]).map(priority => (
          <button
            key={priority}
            onClick={() => updateArrayFilter('priority', priority, selectedPriorities)}
            className={`px-3 py-1 rounded-md transition-colors ${
              selectedPriorities.includes(priority) 
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50 font-medium' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {priority}
          </button>
        ))}
      </div>
      
      {/* Assignee Minimal Dropdown */}
      <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200 p-1 rounded-lg overflow-hidden">
        {users.slice(0, 4).map(user => (
          <button
            key={user.id}
            onClick={() => updateArrayFilter('assignee', user.id, selectedAssignees)}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              selectedAssignees.includes(user.id) 
                ? 'ring-2 ring-brand-500 ring-offset-1 ring-offset-slate-50' 
                : 'opacity-70 hover:opacity-100'
            }`}
            style={{ backgroundColor: user.color, color: 'white' }}
            title={user.name}
          >
            {user.initials}
          </button>
        ))}
      </div>

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="ml-auto flex items-center gap-1 border border-slate-200 bg-white text-slate-600 px-3 py-1.5 rounded-md hover:bg-slate-50 transition-colors"
        >
          <X className="w-4 h-4" />
          Clear all
        </button>
      )}
    </div>
  );
}

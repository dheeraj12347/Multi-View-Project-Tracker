import type { ViewMode } from '../../types';
import { LayoutGrid, List, Calendar } from 'lucide-react';
import { useStore } from '../../store';

interface HeaderProps {
  view: ViewMode;
  setView: (v: ViewMode) => void;
}

export default function Header({ view, setView }: HeaderProps) {
  const activeUsers = useStore((s) => s.activeUsers);
  
  // Compute overflow manually without UI libs
  const maxDisplay = 3;
  const displayedUsers = activeUsers.slice(0, maxDisplay);
  const overflow = activeUsers.length > maxDisplay ? activeUsers.length - maxDisplay : 0;

  return (
    <header className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-semibold text-slate-800 m-0 leading-none tracking-tight">Project Alpha Sync</h1>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
          {(['kanban', 'list', 'timeline'] as const).map((v) => {
            const icons = {
              kanban: <LayoutGrid className="w-4 h-4" />,
              list: <List className="w-4 h-4" />,
              timeline: <Calendar className="w-4 h-4" />,
            };
            const labels = { kanban: 'Board', list: 'List', timeline: 'Timeline' };

            return (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  view === v
                    ? 'bg-white text-brand-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                }`}
              >
                {icons[v]}
                {labels[v]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm text-slate-500 font-medium">
          {activeUsers.length} people are viewing this board
        </div>
        <div className="flex -space-x-2">
          {displayedUsers.map((user) => (
            <div
              key={user.id}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white relative z-10"
              style={{ backgroundColor: user.color }}
              title={user.name}
            >
              {user.initials}
            </div>
          ))}
          {overflow > 0 && (
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-600 text-xs font-bold border-2 border-white relative z-0">
              +{overflow}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

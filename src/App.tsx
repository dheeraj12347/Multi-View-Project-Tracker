import { useSearchParams } from 'react-router-dom';
import type { ViewMode } from './types';
import Header from './components/layout/Header';
import FilterBar from './components/layout/FilterBar';
import KanbanBoard from './components/views/KanbanBoard';
import ListView from './components/views/ListView';
import TimelineView from './components/views/TimelineView';
import { useEffect } from 'react';
import { useStore } from './store';

// Main Application entry
function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = (searchParams.get('view') as ViewMode) || 'kanban';
  const simulatePresence = useStore(s => s.simulatePresence);
  const stopSimulation = useStore(s => s.stopSimulation);

  useEffect(() => {
    simulatePresence();
    return () => stopSimulation();
  }, [simulatePresence, stopSimulation]);

  const setView = (newView: ViewMode) => {
    setSearchParams(prev => {
      prev.set('view', newView);
      return prev;
    });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
      <Header view={view} setView={setView} />
      <FilterBar />
      <main className="flex-1 overflow-hidden relative">
        {view === 'kanban' && <KanbanBoard />}
        {view === 'list' && <ListView />}
        {view === 'timeline' && <TimelineView />}
      </main>
    </div>
  );
}

export default App;

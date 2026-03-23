export type TaskStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: User | null;
  startDate: string | null; // ISO string YYYY-MM-DD
  dueDate: string; // ISO string YYYY-MM-DD
  createdAt: string;
}

export interface FilterState {
  search: string;
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  assignees: string[]; // user IDs
  dateRange: { start: string | null; end: string | null };
}

export type ViewMode = 'kanban' | 'list' | 'timeline';

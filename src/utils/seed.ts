import type { Task, User, TaskStatus, TaskPriority } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Chen', initials: 'AC', color: '#f87171' },
  { id: 'u2', name: 'Bob Smith', initials: 'BS', color: '#60a5fa' },
  { id: 'u3', name: 'Charlie Davis', initials: 'CD', color: '#34d399' },
  { id: 'u4', name: 'Diana Evans', initials: 'DE', color: '#fbbf24' },
  { id: 'u5', name: 'Evan Fox', initials: 'EF', color: '#a78bfa' },
  { id: 'u6', name: 'Fiona Garcia', initials: 'FG', color: '#f472b6' },
];

const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical'];

const TITLES = [
  'Update billing layout', 'Fix navigation bug', 'Write API docs', 'Setup CI/CD pipeline',
  'Design new landing page', 'Implement authentication', 'Optimize database queries',
  'Refactor state management', 'Create user dashboard', 'Test payment gateway',
  'Migrate to new server', 'Update security policies', 'Design mobile mockups',
  'Fix accessibility issues', 'Deploy hotfix v1.0.1'
];

export const generateSeedData = (count: number = 500): Task[] => {
  const tasks: Task[] = [];
  const today = new Date();
  
  for (let i = 0; i < count; i++) {
    const titleBase = TITLES[Math.floor(Math.random() * TITLES.length)];
    const title = `${titleBase} - ${Math.floor(Math.random() * 1000)}`;
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const priority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
    
    // 20% chance of unassigned
    const assignee = Math.random() > 0.2 ? USERS[Math.floor(Math.random() * USERS.length)] : null;
    
    // Dates relative to today (-30 to +30 days)
    const startDelta = Math.floor(Math.random() * 60) - 30;
    const duration = Math.floor(Math.random() * 14) + 1; // 1 to 15 days
    
    const startDateObj = new Date(today);
    startDateObj.setDate(today.getDate() + startDelta);
    
    const dueDateObj = new Date(startDateObj);
    dueDateObj.setDate(startDateObj.getDate() + duration);
    
    // 15% chance of missing start date
    const startDate = Math.random() > 0.15 ? startDateObj.toISOString().split('T')[0] : null;
    
    // Override 5% to be due exactly today to test "Due Today" logic
    if (Math.random() < 0.05) {
      dueDateObj.setTime(today.getTime());
    }
    
    // Override 5% to be very overdue
    if (Math.random() < 0.05) {
      dueDateObj.setDate(today.getDate() - 15);
      if (startDateObj > dueDateObj) {
         startDateObj.setDate(dueDateObj.getDate() - 5);
      }
    }

    const dueDate = dueDateObj.toISOString().split('T')[0];

    tasks.push({
      id: `task-${i + 1}`,
      title,
      description: 'Auto-generated task description...',
      status,
      priority,
      assignee,
      startDate,
      dueDate,
      createdAt: today.toISOString(),
    });
  }
  return tasks;
};

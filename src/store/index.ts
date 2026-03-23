import { create } from 'zustand';
import type { Task, User, TaskStatus, TaskPriority } from '../types';
import { generateSeedData, USERS } from '../utils/seed';

interface TrackerState {
  tasks: Task[];
  users: User[];
  activeUsers: User[];
  userPositions: Record<string, string | null>; // userId -> taskId
  
  // Actions
  updateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  updateTaskPriority: (taskId: string, newPriority: TaskPriority) => void;
  moveTask: (taskId: string, newStatus: TaskStatus, insertBeforeId?: string) => void;
  
  // Collaboration
  simulatePresence: () => void;
  stopSimulation: () => void;
}

const initialTasks = generateSeedData(500);

// Select 2-4 random users to be "active"
const activeUserCount = Math.floor(Math.random() * 3) + 2; 
const shuffledUsers = [...USERS].sort(() => 0.5 - Math.random());
const initialActiveUsers = shuffledUsers.slice(0, activeUserCount);

let simulationInterval: number | null = null;

export const useStore = create<TrackerState>((set) => ({
  tasks: initialTasks,
  users: USERS,
  activeUsers: initialActiveUsers,
  userPositions: {},

  updateTaskStatus: (taskId, newStatus) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
    }));
  },

  updateTaskPriority: (taskId, newPriority) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, priority: newPriority } : t
      ),
    }));
  },

  moveTask: (taskId, newStatus, insertBeforeId) => {
    set((state) => {
      const taskIndex = state.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return state;

      const taskToMove = { ...state.tasks[taskIndex], status: newStatus };
      const newTasks = [...state.tasks];
      newTasks.splice(taskIndex, 1);

      if (insertBeforeId) {
        const insertIndex = newTasks.findIndex(t => t.id === insertBeforeId);
        if (insertIndex !== -1) {
          newTasks.splice(insertIndex, 0, taskToMove);
        } else {
          newTasks.push(taskToMove);
        }
      } else {
        newTasks.push(taskToMove);
      }

      return { tasks: newTasks };
    });
  },

  simulatePresence: () => {
    if (simulationInterval) return;
    
    // Initial random placement
    set((state) => {
      const newPos: Record<string, string | null> = {};
      state.activeUsers.forEach(u => {
        if (Math.random() > 0.3) {
          const randomTask = state.tasks[Math.floor(Math.random() * 50)]; // pick from top 50 tasks to increase collision
          newPos[u.id] = randomTask.id;
        } else {
          newPos[u.id] = null;
        }
      });
      return { userPositions: newPos };
    });

    // Randomly move users every 3-8 seconds
    simulationInterval = window.setInterval(() => {
      set((state) => {
        const { activeUsers, tasks, userPositions } = state;
        const newPos = { ...userPositions };
        
        // Pick one random user to move
        const userToMove = activeUsers[Math.floor(Math.random() * activeUsers.length)];
        
        if (Math.random() > 0.2) {
          // Move to a new task
          const randomTask = tasks[Math.floor(Math.random() * 100)];
          newPos[userToMove.id] = randomTask.id;
        } else {
          // Go idle
          newPos[userToMove.id] = null;
        }

        return { userPositions: newPos };
      });
    }, 4000);
  },

  stopSimulation: () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      simulationInterval = null;
    }
  }
}));

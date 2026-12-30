export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt?: string;
}

export type TaskInput = Omit<Task, 'id' | 'createdAt'>;

export interface TaskStats { total: number; todo: number; inProgress: number; done: number; }

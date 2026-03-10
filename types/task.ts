export type TaskPriority = 'high' | 'medium' | 'normal';
export type TaskStatus = 'todo' | 'done';
export type TaskTag = 'Work' | 'Personal' | 'Study' | 'General';

export type Task = {
    id: string;
    title: string;
    status: TaskStatus;
    deadline: string; // ISO string
    priority: TaskPriority;
    tag?: TaskTag;
    createdAt: string; 
    completedAt?: string;
    autoDeleteAt?: string;
    notifiedOneHour?: boolean;
    notifiedTenMin?: boolean;
};
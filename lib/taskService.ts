import { ref, push, set, update, remove, get } from "firebase/database";
import { rtdb } from "./firebase";
import { Task, TaskPriority, TaskTag } from "../types/task";

export const addTask = async (title: string, deadline: string, priority: TaskPriority = 'normal', tag: TaskTag = 'General') => {
    const tasksRef = ref(rtdb, 'tasks');
    const newTaskRef = push(tasksRef);
    const newTask: Omit<Task, 'id'> = {
        title,
        status: 'todo',
        deadline,
        priority,
        tag,
        createdAt: new Date().toISOString(),
        notifiedOneHour: false,
        notifiedTenMin: false
    };
    await set(newTaskRef, newTask);
    return newTaskRef.key;
};

export const completeTask = async (taskId: string) => {
    const taskRef = ref(rtdb, `tasks/${taskId}`);
    const completedAt = new Date().toISOString();
    // Auto delete after 3 days of completion
    const autoDeleteAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    
    await update(taskRef, {
        status: 'done',
        completedAt,
        autoDeleteAt
    });
};


export const uncompleteTask = async (taskId: string) => {
    const taskRef = ref(rtdb, `tasks/${taskId}`);
    await update(taskRef, {
        status: 'todo',
        completedAt: null,
        autoDeleteAt: null
    });
};

export const deleteTask = async (taskId: string) => {
    const taskRef = ref(rtdb, `tasks/${taskId}`);
    await remove(taskRef);
};

export const cleanupExpiredTasks = async () => {
    const tasksRef = ref(rtdb, 'tasks');
    const snapshot = await get(tasksRef);
    if (!snapshot.exists()) return;

    const now = new Date().toISOString();
    const tasks = snapshot.val();
    const updates: Record<string, null> = {};

    Object.keys(tasks).forEach(id => {
        if (tasks[id].autoDeleteAt && tasks[id].autoDeleteAt <= now) {
            updates[`tasks/${id}`] = null;
        }
    });

    if (Object.keys(updates).length > 0) {
        await update(ref(rtdb), updates);
    }
};

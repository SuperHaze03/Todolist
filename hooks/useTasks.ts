import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../lib/firebase';
import { Task, TaskPriority, TaskTag } from '../types/task';
import { addTask as addTaskToDB, completeTask, uncompleteTask, deleteTask, cleanupExpiredTasks } from '../lib/taskService';

export function useTasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Run cleanup on load
        cleanupExpiredTasks();

        const tasksRef = ref(rtdb, 'tasks');
        const unsubscribe = onValue(tasksRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const tasksList = Object.keys(data).map(id => ({
                    id,
                    ...data[id]
                })) as Task[];
                
                // Final check for auto-delete locally to ensure UI is fresh
                const now = new Date().toISOString();
                const activeTasks = tasksList.filter(t => !t.autoDeleteAt || t.autoDeleteAt > now);
                
                setTasks(activeTasks);
            } else {
                setTasks([]);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleAddTask = async (task: { title: string; deadline: string; priority: TaskPriority; tag: TaskTag }) => {
        await addTaskToDB(task.title, task.deadline, task.priority, task.tag);
    };


    const handleUpdateStatus = async (taskId: string, currentStatus: 'todo' | 'done') => {
        if (currentStatus === 'todo') {
            await completeTask(taskId);
        } else {
            await uncompleteTask(taskId);
        }
    };

    return { 
        tasks, 
        loading, 
        addTask: handleAddTask, 
        updateTaskStatus: handleUpdateStatus, 
        deleteTask 
    };
}

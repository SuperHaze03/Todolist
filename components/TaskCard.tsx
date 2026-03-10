'use client';

import { motion, useAnimation, PanInfo } from 'framer-motion';
import { Check, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { Task, TaskPriority } from '../types/task';
import { format, differenceInDays, isPast } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface TaskCardProps {
    task: Task;
    onComplete: (id: string, currentStatus: 'todo' | 'done') => void;
    onDelete: (id: string) => void;
}

export default function TaskCard({ task, onComplete, onDelete }: TaskCardProps) {
    const controls = useAnimation();
    const isCompleted = task.status === 'done';

    const handleDragEnd = async (_: any, info: PanInfo) => {
        const threshold = 100;
        if (info.offset.x > threshold) {
            // Swipe Right: Mark Completed
            await controls.start({ x: '100%', opacity: 0 });
            onComplete(task.id, task.status);
            controls.set({ x: 0, opacity: 1 });
        } else if (info.offset.x < -threshold) {
            // Swipe Left: Delete
            await controls.start({ x: '-100%', opacity: 0 });
            onDelete(task.id);
        } else {
            // Snap back
            controls.start({ x: 0 });
        }
    };

    const getUrgencyColor = () => {
        if (isCompleted) return 'text-gray-400';
        const deadlineDate = new Date(task.deadline);
        const diffDays = differenceInDays(deadlineDate, new Date());

        if (isPast(deadlineDate) || diffDays < 1) return 'text-red-500';
        if (diffDays <= 3) return 'text-yellow-500 font-medium';
        return 'text-gray-500';
    };

    const urgencyBorderColor = () => {
        if (isCompleted) return 'border-l-gray-300';
        const deadlineDate = new Date(task.deadline);
        const diffDays = differenceInDays(deadlineDate, new Date());

        if (isPast(deadlineDate) || diffDays < 1) return 'border-l-red-500';
        if (diffDays <= 3) return 'border-l-yellow-400';
        return 'border-l-blue-400';
    };

    return (
        <div className="relative overflow-hidden mb-3 rounded-2xl group">
            {/* Background Actions */}
            <div className="absolute inset-0 flex items-center justify-between px-6 pointer-events-none">
                <div className="flex items-center gap-2 text-green-500">
                    <Check className="w-6 h-6" />
                    <span className="font-semibold text-sm">Done</span>
                </div>
                <div className="flex items-center gap-2 text-red-500">
                    <Trash2 className="w-5 h-5" />
                    <span className="font-semibold text-sm">Delete</span>
                </div>
            </div>

            {/* Foreground Card */}
            <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                animate={controls}
                className={cn(
                    "relative p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm transition-all",
                    "border-l-4",
                    urgencyBorderColor()
                )}
            >
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h3 className={cn(
                            "text-base font-semibold transition-all mb-1",
                            isCompleted ? "text-gray-400 line-through" : "text-gray-900 dark:text-zinc-100"
                        )}>
                            {task.title}
                        </h3>

                        <div className="flex items-center gap-3 text-xs">
                            <div className={cn("flex items-center gap-1", getUrgencyColor())}>
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{format(new Date(task.deadline), 'MMM d, h:mm a')}</span>
                            </div>

                            {task.priority !== 'normal' && (
                                <div className={cn(
                                    "flex items-center gap-1 uppercase tracking-wider font-bold",
                                    task.priority === 'high' ? "text-red-500" : "text-amber-500"
                                )}>
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    <span>{task.priority}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center ml-2">
                        <button 
                            onClick={() => onComplete(task.id, task.status)}
                            className={cn(
                                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                isCompleted 
                                    ? "bg-blue-500 border-blue-500" 
                                    : "border-gray-300 dark:border-zinc-700"
                            )}>
                            {isCompleted && <Check className="w-4 h-4 text-white" />}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
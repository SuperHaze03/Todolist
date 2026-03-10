'use client';

import { motion, AnimatePresence } from 'framer-motion';
import TaskCard from './TaskCard';
import { Task } from '../types/task';
import { Check } from 'lucide-react';

interface TaskListProps {
    tasks: Task[];
    title: string;
    icon?: React.ReactNode;
    emptyMessage?: string;
    onUpdateStatus: (id: string, status: 'todo' | 'done') => void;
    onDelete: (id: string) => void;
    collapsible?: boolean;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

export default function TaskList({ 
    tasks, 
    title, 
    icon, 
    emptyMessage, 
    onUpdateStatus, 
    onDelete,
    collapsible,
    isCollapsed,
    onToggleCollapse
}: TaskListProps) {
    if (tasks.length === 0 && !emptyMessage) return null;

    return (
        <section className="mb-10">
            <div 
                className={`flex items-center gap-2 mb-4 ${collapsible ? 'cursor-pointer select-none group' : ''}`}
                onClick={collapsible ? onToggleCollapse : undefined}
            >
                {icon && <div className="p-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-lg text-zinc-500">{icon}</div>}
                <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    {title} ({tasks.length})
                </h2>
                {collapsible && (
                    <span className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                        {isCollapsed ? 'Show' : 'Hide'}
                    </span>
                )}
            </div>

            <AnimatePresence mode="popLayout">
                {(!collapsible || !isCollapsed) && (
                    <motion.div
                        initial={collapsible ? { height: 0, opacity: 0 } : false}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="space-y-3 overflow-hidden"
                    >
                        {tasks.length === 0 ? (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-12 text-center rounded-[2.5rem] border-2 border-dashed border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 transition-all shadow-sm"
                            >
                                <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-100 dark:border-zinc-800">
                                    <Check className="w-8 h-8 text-zinc-300 dark:text-zinc-700" />
                                </div>
                                <h3 className="text-zinc-900 dark:text-zinc-200 font-bold text-lg mb-1 tracking-tight">All set!</h3>
                                <p className="text-zinc-500 dark:text-zinc-500 text-sm font-medium">{emptyMessage}</p>
                            </motion.div>
                        ) : (
                            tasks.map((task) => (
                                <motion.div
                                    key={task.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -100 }}
                                >
                                    <TaskCard 
                                        task={task} 
                                        onComplete={onUpdateStatus} 
                                        onDelete={onDelete} 
                                    />
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Calendar, AlertTriangle, ArrowRight } from 'lucide-react';
import { TaskPriority, TaskTag } from '../types/task';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface AddTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (task: { title: string; deadline: string; priority: TaskPriority; tag: TaskTag }) => void;
}

export default function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
    const [title, setTitle] = useState('');
    const [deadline, setDeadline] = useState(new Date().toISOString().slice(0, 16));
    const [priority, setPriority] = useState<TaskPriority>('normal');
    const [tag, setTag] = useState<TaskTag>('General');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd({ title, deadline, priority, tag });
        setTitle('');
        setDeadline(new Date().toISOString().slice(0, 16));
        setPriority('normal');
        setTag('General');
        onClose();
    };

    const tags: TaskTag[] = ['Work', 'Personal', 'Study', 'General'];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-all"
                    />
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white dark:bg-zinc-950 rounded-t-3xl shadow-2xl z-60 p-6 pb-12 transition-all"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">New Reminder</h2>
                            <button onClick={onClose} className="p-2 bg-zinc-100 dark:bg-zinc-900 rounded-full hover:scale-110 active:scale-95 transition-all">
                                <X className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Task Title</label>
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="What needs to be done?"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full text-xl font-semibold bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Category / Tag</label>
                                <div className="flex flex-wrap gap-2">
                                    {tags.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => setTag(t)}
                                            className={cn(
                                                "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                                                tag === t 
                                                    ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900 border-transparent shadow-md" 
                                                    : "bg-transparent text-zinc-500 border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                                            )}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Deadline</label>
                                    <div className="relative group">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                        <input
                                            type="datetime-local"
                                            value={deadline}
                                            onChange={(e) => setDeadline(e.target.value)}
                                            className="w-full pl-9 pr-3 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Priority</label>
                                    <div className="flex gap-1.5 p-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl">
                                        {(['normal', 'medium', 'high'] as TaskPriority[]).map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => setPriority(p)}
                                                className={cn(
                                                    "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all",
                                                    priority === p 
                                                        ? p === 'high' ? "bg-red-500 text-white shadow-lg shadow-red-500/20" 
                                                        : p === 'medium' ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20" 
                                                        : "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                                                        : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                                )}
                                            >
                                                {p.charAt(0)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={!title.trim()}
                                className={cn(
                                    "w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 group",
                                    title.trim() 
                                        ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20 hover:bg-blue-700" 
                                        : "bg-zinc-100 dark:bg-zinc-900 text-zinc-400 cursor-not-allowed"
                                )}
                            >
                                <span>Create Reminder</span>
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}


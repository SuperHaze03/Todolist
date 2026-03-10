'use client';

import { motion } from 'framer-motion';
import { Target, Trophy } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface ProgressBarProps {
    total: number;
    completed: number;
}

export default function ProgressBar({ total, completed }: ProgressBarProps) {
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    const isFinished = percentage === 100 && total > 0;

    return (
        <div className="bg-white dark:bg-zinc-950 p-6 rounded-3xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-all mb-8">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        "p-2 rounded-xl transition-all",
                        isFinished ? "bg-green-100 text-green-600 dark:bg-green-950/20" : "bg-blue-100 text-blue-600 dark:bg-blue-950/20"
                    )}>
                        {isFinished ? <Trophy className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                    </div>
                    <div>
                        <h4 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Today's Progress</h4>
                        <p className="text-xs text-zinc-500 font-medium">{completed} of {total} tasks completed</p>
                    </div>
                </div>
                <span className={cn(
                    "text-lg font-bold tracking-tighter tabular-nums transition-all leading-none",
                    isFinished ? "text-green-500" : "text-blue-500"
                )}>
                    {Math.round(percentage)}%
                </span>
            </div>

            <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: 'spring', damping: 20, stiffness: 100, delay: 0.2 }}
                    className={cn(
                        "h-full rounded-full shadow-sm transition-all relative overflow-hidden",
                        isFinished ? "bg-green-500 shadow-green-500/20" : "bg-blue-500 shadow-blue-500/20"
                    )}
                >
                    <div className="absolute inset-0 bg-linear-to-r from-white/10 to-transparent" />
                </motion.div>
            </div>
        </div>
    );
}

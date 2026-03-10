'use client';

import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface QuickStatsProps {
    stats: {
        todayCount: number;
        overdueCount: number;
        completedCount: number;
        upcomingCount: number;
    };
}

export default function QuickStats({ stats }: QuickStatsProps) {
    const cards = [
        {
            label: 'Today',
            value: stats.todayCount,
            icon: Calendar,
            color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400',
            borderColor: 'border-blue-100 dark:border-blue-900/50'
        },
        {
            label: 'Overdue',
            value: stats.overdueCount,
            icon: AlertTriangle,
            color: 'text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400',
            borderColor: 'border-red-100 dark:border-red-900/50'
        },
        {
            label: 'Upcoming',
            value: stats.upcomingCount,
            icon: Clock,
            color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400',
            borderColor: 'border-amber-100 dark:border-amber-900/50'
        },
        {
            label: 'Done',
            value: stats.completedCount,
            icon: CheckCircle2,
            color: 'text-green-600 bg-green-50 dark:bg-green-950/30 dark:text-green-400',
            borderColor: 'border-green-100 dark:border-green-900/50'
        }
    ];

    return (
        <div className="grid grid-cols-2 gap-3 mb-8">
            {cards.map((card, idx) => (
                <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={cn(
                        "p-4 rounded-[1.5rem] border bg-white dark:bg-zinc-950 shadow-sm transition-all active:scale-[0.98]",
                        card.borderColor
                    )}
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className={cn("p-2 rounded-xl", card.color)}>
                            <card.icon className="w-5 h-5" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter tabular-nums text-zinc-900 dark:text-zinc-50">
                            {card.value}
                        </span>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">{card.label}</p>
                </motion.div>
            ))}
        </div>
    );
}

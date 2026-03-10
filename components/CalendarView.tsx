'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle2, Flame, History, ChevronLeft, ChevronRight } from 'lucide-react';
import { Task } from '../types/task';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  isToday
} from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface CalendarViewProps {
    tasks: Task[];
    onClose: () => void;
    onUpdateStatus: (id: string, currentStatus: 'todo' | 'done') => void;
    onDelete: (id: string) => void;
}

export default function CalendarView({ tasks, onClose }: CalendarViewProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const days = eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth)
    });

    const tasksForSelectedDate = tasks.filter(t => 
        isSameDay(parseISO(t.deadline), selectedDate)
    );

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
        >
            <div className="bg-white dark:bg-zinc-950 rounded-3xl p-6 border border-zinc-100 dark:border-zinc-900 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                        {format(currentMonth, 'MMMM yyyy')}
                    </h2>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-colors"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-2 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} className="text-center text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                            {d}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                    {days.map((day, i) => {
                        const hasTasks = tasks.some(t => isSameDay(parseISO(t.deadline), day));
                        const isSelected = isSameDay(day, selectedDate);
                        const isTodayDate = isToday(day);

                        return (
                            <button
                                key={i}
                                onClick={() => setSelectedDate(day)}
                                className={cn(
                                    "aspect-square flex flex-col items-center justify-center rounded-2xl text-sm font-bold transition-all relative",
                                    isSelected 
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-110 z-10" 
                                        : isTodayDate
                                            ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                                            : "hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                                )}
                            >
                                {format(day, 'd')}
                                {hasTasks && !isSelected && (
                                    <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-blue-500" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                    <History className="w-4 h-4 text-zinc-400" />
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
                        {format(selectedDate, 'MMM d, yyyy')}
                    </h3>
                </div>

                {tasksForSelectedDate.length > 0 ? (
                    <div className="space-y-3">
                        {tasksForSelectedDate.map(task => (
                            <div 
                                key={task.id}
                                className="p-4 bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-900 flex items-center justify-between"
                            >
                                <div>
                                    <p className={cn(
                                        "font-bold text-zinc-900 dark:text-zinc-50",
                                        task.status === 'done' && "line-through text-zinc-400"
                                    )}>
                                        {task.title}
                                    </p>
                                    <p className="text-xs text-zinc-400 font-medium">{format(parseISO(task.deadline), 'h:mm a')}</p>
                                </div>
                                <div className={cn(
                                    "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter",
                                    task.priority === 'high' ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500"
                                )}>
                                    {task.priority}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center rounded-3xl border-2 border-dashed border-zinc-100 dark:border-zinc-900">
                        <p className="text-sm font-bold text-zinc-300 dark:text-zinc-700">No tasks for this day</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export function StreakBadge({ tasks }: { tasks: Task[] }) {
    const calculateStreak = () => {
        const completedDates = tasks
            .filter(t => t.status === 'done' && t.completedAt)
            .map(t => format(parseISO(t.completedAt!), 'yyyy-MM-dd'));
        
        const uniqueDates = Array.from(new Set(completedDates)).sort().reverse();
        
        let streak = 0;
        let currentDate = new Date();
        
        // If nothing completed even today or yesterday, streak might be 0
        // But for this simple logic, let's just count consecutive days backwards from the most recent completion
        if (uniqueDates.length === 0) return 0;

        for (let i = 0; i < uniqueDates.length; i++) {
            const date = parseISO(uniqueDates[i]);
            // Logic: check if date is consecutive
            if (i === 0) {
                streak = 1;
            } else {
                const prevDate = parseISO(uniqueDates[i-1]);
                const diff = (prevDate.getTime() - date.getTime()) / (1000 * 3600 * 24);
                if (diff === 1) {
                    streak++;
                } else {
                    break;
                }
            }
        }
        return streak;
    };

    const streak = calculateStreak();

    return (
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-950/30 rounded-2xl border border-orange-100 dark:border-orange-900/50">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            <div className="flex flex-col">
                <span className="text-sm font-black text-orange-600 dark:text-orange-400 leading-none">{streak} DAY STREAK</span>
                <span className="text-[10px] font-bold text-orange-400 uppercase tracking-tight">Keep it up!</span>
            </div>
        </div>
    );
}

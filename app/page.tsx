'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ListChecks, CalendarRange, CheckCircle2, LayoutGrid, User, Bell, X, Calendar as CalendarIcon } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useNotifications } from '../hooks/useNotifications';
import TaskList from '../components/TaskList';
import AddTaskModal from '../components/AddTaskModal';
import ProgressBar from '../components/ProgressBar';
import QuickStats from '../components/QuickStats';
import AlertBanner, { AlertType } from '../components/AlertBanner';
import CalendarView, { StreakBadge } from '../components/CalendarView';
import { isToday, isFuture, parseISO, isAfter, startOfDay, differenceInMinutes, isPast } from 'date-fns';
import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function Dashboard() {
    const { tasks, loading, addTask, updateTaskStatus, deleteTask } = useTasks();
    const { permission, requestPermission } = useNotifications();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [view, setView] = useState<'list' | 'calendar'>('list');
    const [isCompletedVisible, setIsCompletedVisible] = useState(false);
    const [showNotifyBanner, setShowNotifyBanner] = useState(true);
    const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

    const taskGroups = useMemo(() => {
        const today: typeof tasks = [];
        const upcoming: typeof tasks = [];
        const completed: typeof tasks = [];
        const overdue: typeof tasks = [];

        const now = new Date();

        tasks.forEach((task) => {
            if (task.status === 'done') {
                completed.push(task);
            } else {
                const deadline = parseISO(task.deadline);
                if (isPast(deadline)) {
                    overdue.push(task);
                } else if (isToday(deadline) || !isAfter(deadline, startOfDay(now))) {
                    today.push(task);
                } else if (isFuture(deadline)) {
                    upcoming.push(task);
                }
            }
        });

        return { today, upcoming, completed, overdue };
    }, [tasks]);

    const activeAlerts = useMemo(() => {
        const alerts: { id: string; type: AlertType; message: string }[] = [];
        const now = new Date();

        if (taskGroups.overdue.length > 0) {
            alerts.push({
                id: 'alert-overdue',
                type: 'error',
                message: `⚠ You have ${taskGroups.overdue.length} overdue tasks!`
            });
        }

        const closeTasks = taskGroups.today.filter(t => {
            const minutesLeft = differenceInMinutes(parseISO(t.deadline), now);
            return minutesLeft > 0 && minutesLeft <= 60;
        });

        if (closeTasks.length > 0) {
            alerts.push({
                id: 'alert-soon',
                type: 'warning',
                message: `⏰ ${closeTasks.length} tasks due in less than an hour.`
            });
        }

        return alerts.filter(a => !dismissedAlerts.includes(a.id));
    }, [taskGroups, dismissedAlerts]);

    const progressStats = useMemo(() => {
        const todayCompleted = taskGroups.completed.filter(t => isToday(parseISO(t.completedAt || ''))).length;
        const totalToday = (taskGroups.today.length + taskGroups.overdue.length + todayCompleted) || 1;
        return { total: totalToday, completed: todayCompleted };
    }, [taskGroups]);

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-8 transition-colors">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-12 h-12">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 border-4 border-blue-500/20 border-t-blue-500 rounded-full"
                        />
                    </div>
                    <p className="text-sm font-medium text-zinc-400">Loading your tasks...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black font-sans pb-32 transition-colors">
            <header className="sticky top-0 z-40 bg-zinc-50/80 dark:bg-black/80 backdrop-blur-md px-6 py-6 border-b border-zinc-100 dark:border-zinc-900 transition-all">
                <div className="max-w-xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tighter text-zinc-900 dark:text-zinc-50">Reminders</h1>
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mt-0.5">Focus on what matters</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setView(view === 'list' ? 'calendar' : 'list')}
                            className={cn(
                                "p-2.5 rounded-2xl border transition-all active:scale-90 shadow-sm",
                                view === 'calendar'
                                    ? "bg-zinc-900 text-white border-transparent dark:bg-zinc-50 dark:text-zinc-900"
                                    : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                            )}>
                            {view === 'list' ? <CalendarIcon className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
                        </button>
                        <div className="w-9 h-9 bg-linear-to-tr from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                            <User className="w-5 h-5 text-zinc-50" />
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-xl mx-auto px-6 pt-8">
                {/* 1. Notifications & Streak Section */}
                <div className="flex flex-col gap-4 mb-8">
                    <AnimatePresence>
                        {permission === 'default' && showNotifyBanner && (
                            <motion.div
                                initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginBottom: 0 }}
                                exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                                className="bg-blue-600 rounded-[2.5rem] p-6 text-white shadow-2xl shadow-blue-500/30 overflow-hidden relative"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        <Bell className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 pr-4">
                                        <h3 className="font-bold text-lg leading-tight mb-1">Stay Notified</h3>
                                        <p className="text-sm font-medium text-blue-100 mb-4">Never miss a deadline.</p>
                                        <button
                                            onClick={requestPermission}
                                            className="px-6 py-3 bg-white text-blue-600 rounded-2xl font-bold text-sm hover:bg-blue-50 active:scale-95 transition-all shadow-sm"
                                        >
                                            Allow
                                        </button>
                                    </div>
                                    <button onClick={() => setShowNotifyBanner(false)} className="absolute top-6 right-6 p-1 hover:bg-white/10 rounded-full transition-colors">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <StreakBadge tasks={tasks} />
                </div>

                {view === 'list' ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <QuickStats stats={{
                            todayCount: taskGroups.today.length,
                            overdueCount: taskGroups.overdue.length,
                            upcomingCount: taskGroups.upcoming.length,
                            completedCount: taskGroups.completed.length
                        }} />

                        <AlertBanner
                            alerts={activeAlerts}
                            onDismiss={(id) => setDismissedAlerts([...dismissedAlerts, id])}
                        />

                        <ProgressBar total={progressStats.total} completed={progressStats.completed} />

                        <TaskList
                            title="Overdue"
                            tasks={taskGroups.overdue}
                            onUpdateStatus={updateTaskStatus}
                            onDelete={deleteTask}
                        />

                        <TaskList
                            title="Today"
                            icon={<ListChecks className="w-4 h-4" />}
                            tasks={taskGroups.today}
                            emptyMessage="No tasks for today. Relax!"
                            onUpdateStatus={updateTaskStatus}
                            onDelete={deleteTask}
                        />

                        <TaskList
                            title="Upcoming"
                            icon={<CalendarRange className="w-4 h-4" />}
                            tasks={taskGroups.upcoming}
                            onUpdateStatus={updateTaskStatus}
                            onDelete={deleteTask}
                        />

                        <TaskList
                            title="Completed"
                            icon={<CheckCircle2 className="w-4 h-4" />}
                            tasks={taskGroups.completed}
                            collapsible
                            isCollapsed={!isCompletedVisible}
                            onToggleCollapse={() => setIsCompletedVisible(!isCompletedVisible)}
                            onUpdateStatus={updateTaskStatus}
                            onDelete={deleteTask}
                        />
                    </motion.div>
                ) : (
                    <CalendarView
                        tasks={tasks}
                        onClose={() => setView('list')}
                        onUpdateStatus={updateTaskStatus}
                        onDelete={deleteTask}
                    />
                )}
            </div>

            <div className="fixed bottom-10 left-0 right-0 max-w-xl mx-auto px-6 pointer-events-none z-50">
                <div className="flex justify-end">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsModalOpen(true)}
                        className="pointer-events-auto p-5 bg-blue-600 text-white rounded-4xl shadow-2xl shadow-blue-500/40 hover:bg-blue-700 transition-all flex items-center gap-3 backdrop-blur-sm"
                    >
                        <Plus className="w-7 h-7 stroke-[3px]" />
                        <span className="text-lg font-bold pr-2 tracking-tight">New Task</span>
                    </motion.button>
                </div>
            </div>

            <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={addTask} />
        </main>
    );
}

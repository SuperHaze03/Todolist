'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Calendar, Info, X } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export type AlertType = 'warning' | 'info' | 'error';

interface AlertBannerProps {
    alerts: {
        id: string;
        type: AlertType;
        message: string;
    }[];
    onDismiss: (id: string) => void;
}

export default function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
    return (
        <div className="space-y-3 mb-6">
            <AnimatePresence mode="popLayout">
                {alerts.map((alert) => (
                    <motion.div
                        key={alert.id}
                        layout
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={cn(
                            "relative overflow-hidden p-4 rounded-2xl flex items-start gap-3 shadow-sm border",
                            alert.type === 'warning' && "bg-amber-50 border-amber-100 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-400",
                            alert.type === 'info' && "bg-blue-50 border-blue-100 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-400",
                            alert.type === 'error' && "bg-red-50 border-red-100 text-red-800 dark:bg-red-950/20 dark:border-red-900 dark:text-red-400"
                        )}
                    >
                        <div className="mt-0.5">
                            {alert.type === 'warning' && <AlertCircle className="w-4 h-4" />}
                            {alert.type === 'info' && <Info className="w-4 h-4" />}
                            {alert.type === 'error' && <Calendar className="w-4 h-4" />}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold leading-tight tracking-tight">{alert.message}</p>
                        </div>
                        <button 
                            onClick={() => onDismiss(alert.id)}
                            className="p-1 hover:bg-black/5 rounded-full transition-colors"
                        >
                            <X className="w-4 h-4 opacity-50" />
                        </button>

                        {/* Animated background pulse for warnings */}
                        {alert.type === 'warning' && (
                            <motion.div 
                                className="absolute inset-0 bg-amber-500/5 dark:bg-amber-500/10 pointer-events-none"
                                animate={{ opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            />
                        )}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}

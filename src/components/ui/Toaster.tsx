'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, X, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToastStore } from '@/stores/toastStore';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const toastColors = {
  success: 'border-l-success',
  error: 'border-l-error',
  warning: 'border-l-warning',
  info: 'border-l-primary',
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const [progress, setProgress] = useState(100);
  const duration = toast.duration || 5000;
  const Icon = toastIcons[toast.type];

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        onRemove();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, onRemove]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        'relative bg-surface border border-border border-l-4 rounded-[12px] shadow-card-hover p-4 min-w-[320px] max-w-md overflow-hidden',
        toastColors[toast.type]
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={cn(
            'h-5 w-5 flex-shrink-0 mt-0.5',
            toast.type === 'success' && 'text-success',
            toast.type === 'error' && 'text-error',
            toast.type === 'warning' && 'text-warning',
            toast.type === 'info' && 'text-primary'
          )}
        />
        <div className="flex-1 min-w-0">
          <p className="text-small font-medium text-text-primary">{toast.title}</p>
          {toast.message && (
            <p className="mt-1 text-tiny text-text-secondary">{toast.message}</p>
          )}
        </div>
        <button
          onClick={onRemove}
          className="text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface-elevated">
        <motion.div
          className={cn(
            'h-full',
            toast.type === 'success' && 'bg-success',
            toast.type === 'error' && 'bg-error',
            toast.type === 'warning' && 'bg-warning',
            toast.type === 'info' && 'bg-primary'
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  );
}

export function Toaster() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onRemove={() => removeToast(toast.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

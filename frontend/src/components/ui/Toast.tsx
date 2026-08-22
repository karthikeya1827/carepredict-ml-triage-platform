import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import clsx from 'clsx';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose, duration = 4000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-sky-500" />,
  };

  const styles = {
    success: 'bg-slate-900 text-white border-slate-800',
    error: 'bg-rose-950 text-rose-100 border-rose-800',
    info: 'bg-slate-900 text-white border-slate-800',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-bounce-in">
      <div
        className={clsx(
          'flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium transition-all max-w-md',
          styles[type]
        )}
      >
        {icons[type]}
        <span className="flex-1 leading-snug">{message}</span>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-white transition">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

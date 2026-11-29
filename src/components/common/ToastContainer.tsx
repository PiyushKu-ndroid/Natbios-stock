import React from 'react';
import { useToastStore, type ToastType } from '../../stores/useToastStore';

const ICON_BY_TYPE: Record<ToastType, string> = {
  success: 'fa-solid fa-check-circle text-bbc-accent',
  error: 'fa-solid fa-exclamation-circle text-red-400',
  info: 'fa-solid fa-info-circle text-white',
};

const BORDER_BY_TYPE: Record<ToastType, string> = {
  success: 'border-l-bbc-accent',
  error: 'border-l-red-500',
  info: 'border-l-white',
};

export const ToastContainer: React.FC = () => {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[1000] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto rounded-none bg-bbc-black text-white border border-bbc-darkGray border-l-4 ${BORDER_BY_TYPE[toast.type]} px-4 py-3 shadow-lg flex items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-3 text-xs font-medium tracking-wide">
            <i className={ICON_BY_TYPE[toast.type]} aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-none text-gray-400 hover:text-white transition-colors px-1 py-0.5 text-sm leading-none"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;

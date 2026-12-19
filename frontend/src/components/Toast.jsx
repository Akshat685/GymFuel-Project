import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LuAlertCircle, LuCheckCircle2, LuInfo, LuX } from 'react-icons/lu';
import '../styles/toast.css';

const ToastContext = createContext(null);
const icons = { success: LuCheckCircle2, error: LuAlertCircle, info: LuInfo };

function Toast({ message, kind, dismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const Icon = icons[kind];
  useEffect(() => {
    if (hovered || focused) return;
    const timer = window.setTimeout(dismiss, kind === 'success' ? 4000 : 8000);
    return () => window.clearTimeout(timer);
  }, [dismiss, kind, hovered, focused]);

  return (
    <div
      className={'fuel-toast fuel-toast--' + kind}
      onPointerMove={(event) => {
        // A touch or a toast opening beneath the last click isn't an intentional hover.
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <Icon aria-hidden size={21} />
      <span role={kind === 'error' ? 'alert' : 'status'}>{message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={dismiss}>
        <LuX aria-hidden size={18} />
      </button>
    </div>
  );
}

// Dialogs have their own slot because MUI hides the rest of the app from screen readers.
export function useToastSlot() {
  const [current, setCurrent] = useState(null);
  const dismiss = useCallback(() => setCurrent(null), []);
  const notify = useCallback((message, kind = 'success') => {
    setCurrent((last) => ({ message, kind, id: (last?.id ?? 0) + 1 }));
  }, []);
  const toast = current && <Toast key={current.id} {...current} dismiss={dismiss} />;
  return { notify, toast, dismiss };
}

export function ToastProvider({ children }) {
  const { notify, toast } = useToastSlot();
  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
const ToastContext = createContext(undefined);
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);
  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));
  return (<ToastContext.Provider value={{ notify }}>
    {children}
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (<div key={t.id} className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 shadow-lg border text-sm font-medium transition-all ${t.type === 'success'
        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
        : t.type === 'error'
          ? 'bg-rose-50 border-rose-200 text-rose-900'
          : 'bg-sky-50 border-sky-200 text-sky-900'}`}>
        {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
        {t.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
        {t.type === 'info' && <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />}
        <span className="flex-1">{t.message}</span>
        <button onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-slate-600">
          <X className="w-4 h-4" />
        </button>
      </div>))}
    </div>
  </ToastContext.Provider>);
};
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx)
    throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastViewport({ theme = "day" }) {
  const [toasts, setToasts] = useState([]);
  const isDay = theme === "day";

  useEffect(() => {
    const onToast = (e) => {
      const item = e?.detail;
      if (!item?.message) return;
      setToasts((prev) => [...prev.slice(-3), item]);

      const timeout = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, item.duration || 4200);

      return () => clearTimeout(timeout);
    };

    window.addEventListener("depositguard:toast", onToast);
    return () => window.removeEventListener("depositguard:toast", onToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 sm:right-6 z-[9500] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((t) => {
        const isError = t.type === "error";
        const isSuccess = t.type === "success";
        return (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-xl text-xs font-medium transition-all duration-300 ${
              isError
                ? isDay
                  ? "bg-rose-50/95 border-rose-300 text-rose-900"
                  : "bg-rose-950/90 border-rose-500/40 text-rose-200"
                : isSuccess
                ? isDay
                  ? "bg-emerald-50/95 border-emerald-300 text-emerald-950"
                  : "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
                : isDay
                ? "bg-[#FAF7F2]/95 border-[#E2D9C8] text-stone-900"
                : "bg-slate-900/95 border-white/[0.12] text-slate-100"
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            ) : isSuccess ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            )}
            <span className="flex-1 leading-relaxed">{t.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="opacity-60 hover:opacity-100 transition cursor-pointer p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

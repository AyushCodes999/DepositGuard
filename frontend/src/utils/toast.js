/**
 * Lightweight global toast notification dispatcher for DepositGuard.
 * Replaces blocking native browser alert() dialogs.
 */
export function showToast(message, type = "info", duration = 4200) {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(
    new CustomEvent("depositguard:toast", {
      detail: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        message: String(message),
        type,
        duration,
      },
    })
  );
}

export const toast = {
  success: (msg, duration) => showToast(msg, "success", duration),
  error: (msg, duration) => showToast(msg, "error", duration),
  info: (msg, duration) => showToast(msg, "info", duration),
};

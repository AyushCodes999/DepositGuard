import React, { useEffect, useState, useCallback, useRef } from "react";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import { DepositGuardGlassReveal } from "@/components/ui/liquid-glass-logo-reveal";
import {
  isSoundEnabled,
  setSoundEnabled,
  playCrystalVaultShimmer,
} from "../utils/crystalVaultShimmer";

/**
 * RefreshSplashLoader
 *
 * Full-screen liquid-glass preloader displayed whenever the application loads/refreshes,
 * paired with the Crystal Vault Shimmer Web Audio signature. Also listens globally for
 * `"depositguard:replay-reveal"` events so users can interactively replay both the
 * liquid-glass animation and chime anytime.
 */
export default function RefreshSplashLoader({
  isAuthLoading = false,
  themeMode = "light",
  onFinished,
  onActiveChange,
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [revealDone, setRevealDone] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const [wordmarkVisible, setWordmarkVisible] = useState(false);

  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const stopSoundRef = useRef(null);
  const safetyTimerRef = useRef(null);

  const isDark = themeMode === "dark";

  const stopActiveSound = useCallback(() => {
    try {
      stopSoundRef.current?.();
    } catch {
      // Ignore cleanup failures
    }
    stopSoundRef.current = null;
  }, []);

  const triggerExit = useCallback(() => {
    setExiting((prev) => (prev ? prev : true));
  }, []);

  const launchSoundForReveal = useCallback(async () => {
    stopActiveSound();
    if (!isSoundEnabled()) {
      setAutoplayBlocked(false);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return;

    const res = await playCrystalVaultShimmer({
      masterVolume: 0.34,
      timeScale: 0.72,
    });

    if (res.played) {
      stopSoundRef.current = res.stop;
      setAutoplayBlocked(false);
    } else if (res.reason === "autoplay-blocked") {
      setAutoplayBlocked(true);
    }
  }, [stopActiveSound]);

  // Replay both Liquid Glass animation and Crystal Vault Shimmer cleanly from t = 0
  const handleReplay = useCallback(
    (forceEnableSound = false) => {
      if (forceEnableSound) {
        setSoundEnabled(true);
        setSoundOn(true);
      }
      setAutoplayBlocked(false);
      setExiting(false);
      setUnmounted(false);
      setRevealDone(false);
      setWordmarkVisible(false);
      setReplayKey((k) => k + 1);
      // Launch Web Audio synchronously within user click gesture when invoked interactively
      launchSoundForReveal();
    },
    [launchSoundForReveal]
  );

  // Global Optional Interactive Replay listener (stays active even when splash is hidden)
  useEffect(() => {
    const onGlobalReplay = (e) => {
      const withSound = e?.detail?.withSound ?? true;
      handleReplay(Boolean(withSound));
    };
    window.addEventListener("depositguard:replay-reveal", onGlobalReplay);
    return () => {
      window.removeEventListener("depositguard:replay-reveal", onGlobalReplay);
    };
  }, [handleReplay]);

  // Initial mount sound attempt & cleanup
  useEffect(() => {
    launchSoundForReveal();
    return () => stopActiveSound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Synchronized wordmark fade-in + safety timeout per replay cycle
  useEffect(() => {
    if (unmounted) return;

    const wordTimer = setTimeout(() => setWordmarkVisible(true), 220);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const maxWaitMs = prefersReduced ? 700 : 2700;

    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    safetyTimerRef.current = setTimeout(() => {
      setRevealDone(true);
    }, maxWaitMs);

    return () => {
      clearTimeout(wordTimer);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    };
  }, [replayKey, unmounted]);

  // Notify parent when splash overlay is actively occupying the GPU
  useEffect(() => {
    onActiveChange?.(!unmounted);
  }, [unmounted, onActiveChange]);

  // Dismiss smoothly once both reveal animation and auth hydration are ready
  useEffect(() => {
    if (unmounted || !revealDone || isAuthLoading || exiting) return;
    const holdTimer = setTimeout(() => {
      triggerExit();
    }, 160);
    return () => clearTimeout(holdTimer);
  }, [unmounted, revealDone, isAuthLoading, exiting, triggerExit]);

  // Unmount cleanly after exit fade finishes to free the WebGL2 context
  useEffect(() => {
    if (!exiting) return;
    const unmountTimer = setTimeout(() => {
      stopActiveSound();
      setUnmounted(true);
      onFinished?.();
    }, 420);
    return () => clearTimeout(unmountTimer);
  }, [exiting, onFinished, stopActiveSound]);

  // Allow keyboard Escape skip after initial beat
  useEffect(() => {
    if (unmounted) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isAuthLoading) {
        stopActiveSound();
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [unmounted, isAuthLoading, stopActiveSound, triggerExit]);

  const toggleMute = (e) => {
    e.stopPropagation();
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (!next) {
      stopActiveSound();
      setAutoplayBlocked(false);
    } else {
      handleReplay(true);
    }
  };

  if (unmounted) return null;

  return (
    <div
      role="status"
      aria-label="Loading DepositGuard"
      onClick={() => {
        if (!isAuthLoading) {
          stopActiveSound();
          triggerExit();
        }
      }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting
          ? "opacity-0 scale-[1.015] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      style={{
        backgroundColor: isDark ? "#070B11" : "#FAF8F5",
      }}
    >
      {/* Subtle ambient background architectural wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(620px 420px at 50% 44%, rgba(16, 185, 129, 0.12), rgba(217, 119, 6, 0.05) 45%, transparent 72%)"
            : "radial-gradient(640px 440px at 50% 44%, rgba(4, 120, 87, 0.06), rgba(217, 119, 6, 0.05) 45%, transparent 72%)",
        }}
      />

      {/* Top-Right Compact Audio & Replay Bar */}
      <div
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-20 flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleReplay(true);
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium border transition-all cursor-pointer ${
            isDark
              ? "bg-slate-900/75 border-white/10 text-slate-300 hover:text-white hover:border-emerald-400/40"
              : "bg-white/80 border-stone-200 text-stone-700 hover:text-stone-950 hover:border-emerald-600/40 shadow-sm"
          }`}
          title="Replay logo reveal with Crystal Vault Shimmer sound"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Replay</span>
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium border transition-all cursor-pointer ${
            isDark
              ? "bg-slate-900/75 border-white/10 text-slate-300 hover:text-white hover:border-emerald-400/40"
              : "bg-white/80 border-stone-200 text-stone-700 hover:text-stone-950 hover:border-emerald-600/40 shadow-sm"
          }`}
          aria-label={soundOn ? "Mute reveal sound" : "Enable reveal sound"}
          title={soundOn ? "Sound On (Crystal Vault Shimmer)" : "Sound Muted"}
        >
          {soundOn && !autoplayBlocked ? (
            <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 opacity-70" />
          )}
          <span className="hidden sm:inline">
            {soundOn ? (autoplayBlocked ? "Tap for Audio" : "Sound On") : "Muted"}
          </span>
        </button>
      </div>

      {/* Centerpiece WebGL2 Liquid Glass Emblem Reveal */}
      <div className="relative flex flex-col items-center justify-center px-6">
        <div
          className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] flex items-center justify-center"
          style={{
            WebkitMaskImage:
              "radial-gradient(closest-side, #000 72%, transparent 98%)",
            maskImage:
              "radial-gradient(closest-side, #000 72%, transparent 98%)",
          }}
          onClick={(e) => {
            // Clicking directly on the crest replays visual + audio reveal interactively!
            e.stopPropagation();
            handleReplay(true);
          }}
          title="Click emblem to replay reveal with Crystal Vault Shimmer"
        >
          <DepositGuardGlassReveal
            key={replayKey}
            themeMode={themeMode}
            onRevealComplete={() => setRevealDone(true)}
            className="w-full h-full cursor-pointer"
          />
        </div>

        {/* Architectural Wordmark Lockup */}
        <div
          className={`mt-1 sm:mt-2 relative z-10 flex flex-col items-center text-center transition-all duration-500 ease-out ${
            wordmarkVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2"
          }`}
        >
          <div className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
            <span className={isDark ? "text-slate-100" : "text-slate-900"}>
              Deposit
            </span>
            <span className={isDark ? "text-emerald-400" : "text-emerald-700"}>
              Guard
            </span>
          </div>

          <p
            className={`mt-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] ${
              isDark ? "text-slate-400" : "text-stone-500"
            }`}
          >
            Rental Deposit Protection
          </p>

          {/* Hairline Status Bar */}
          <div
            className={`mt-5 h-[2px] w-28 overflow-hidden rounded-full ${
              isDark ? "bg-slate-800" : "bg-stone-200/80"
            }`}
          >
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: revealDone && !isAuthLoading ? "100%" : "68%",
                background: isDark
                  ? "linear-gradient(90deg, #10b981, #f59e0b)"
                  : "linear-gradient(90deg, #047857, #d97706)",
              }}
            />
          </div>

          {/* Browser Autoplay Helper / Skip Action */}
          <div className="mt-4 flex items-center gap-3">
            {autoplayBlocked && soundOn && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleReplay(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider border transition cursor-pointer ${
                  isDark
                    ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/25"
                    : "bg-emerald-50 border-emerald-600/30 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                <Volume2 className="w-3 h-3" />
                <span>Play with Audio</span>
              </button>
            )}

            {!isAuthLoading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stopActiveSound();
                  triggerExit();
                }}
                className={`text-[10px] font-medium tracking-wider uppercase transition-opacity duration-300 opacity-50 hover:opacity-100 cursor-pointer ${
                  isDark ? "text-slate-400" : "text-stone-500"
                }`}
              >
                Click anywhere to skip
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

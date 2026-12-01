/**
 * Crystal Vault Shimmer — Pure Web Audio API Sonic Identity for DepositGuard
 *
 * Synthesizes a multi-stage liquid-glass & vault-seal chime synced directly
 * to the DepositGuardGlassReveal shader timeline (~2.6s):
 *   1. Droplet Bloom (0.04s)   — soft sub-droplet glide + delicate C6 harmonic ping
 *   2. Glass Sheen Swell (0.48s) — warm Fmaj9/Cmaj9 celesta glass partials + sweeping filter
 *   3. Vault Seal Release (1.68s) — crisp precision lock micro-click + ascending G5 -> C6 bell
 *
 * Gracefully respects browser autoplay rules: returns { played: false, reason: "autoplay-blocked" }
 * if AudioContext cannot start without a user gesture, without queuing delayed noise.
 */

const SOUND_PREF_KEY = "depositguard_sound_enabled";

let sharedCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

export function isSoundEnabled() {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === "true";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Plays the Crystal Vault Shimmer chime.
 * @param {object} [opts]
 * @param {number} [opts.masterVolume=0.34] Overall output gain (0..1)
 * @param {number} [opts.timeScale=0.833] Timing multiplier matching reveal speed (1 / 1.2)
 * @returns {Promise<{ played: boolean, reason?: string, stop: () => void }>}
 */
export async function playCrystalVaultShimmer({
  masterVolume = 0.34,
  timeScale = 1 / 1.2,
} = {}) {
  const noopHandle = { played: false, reason: "unsupported", stop: () => {} };

  if (!isSoundEnabled()) {
    return { played: false, reason: "muted", stop: () => {} };
  }

  const ctx = getAudioContext();
  if (!ctx) return noopHandle;

  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return { played: false, reason: "autoplay-blocked", stop: () => {} };
    }
  }

  if (ctx.state !== "running") {
    return { played: false, reason: "autoplay-blocked", stop: () => {} };
  }

  const now = ctx.currentTime + 0.02;
  const s = (t) => now + t * timeScale;

  // Master bus + gentle shimmer delay tail
  const master = ctx.createGain();
  master.gain.setValueAtTime(masterVolume, now);
  master.connect(ctx.destination);

  const wet = ctx.createGain();
  wet.gain.setValueAtTime(0.28, now);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.175, now);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.28, now);

  const wetFilter = ctx.createBiquadFilter();
  wetFilter.type = "lowpass";
  wetFilter.frequency.setValueAtTime(3400, now);

  wet.connect(delay);
  delay.connect(wetFilter);
  wetFilter.connect(feedback);
  feedback.connect(delay);
  wetFilter.connect(master);

  const activeNodes = [];
  let stopped = false;

  const trackOsc = (osc) => {
    activeNodes.push(osc);
    return osc;
  };

  const playTone = ({
    type = "sine",
    freqStart,
    freqEnd,
    startTime,
    attack = 0.02,
    duration = 0.8,
    peakGain = 0.2,
    sendWet = true,
  }) => {
    const osc = trackOsc(ctx.createOscillator());
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        startTime + Math.min(duration * 0.7, 0.28)
      );
    }

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(master);
    if (sendWet) env.connect(wet);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  };

  // ── Stage 1: Liquid Droplet Bloom (0.04s) ───────────────────────────────
  // Warm sub-droplet glide + delicate water-glass upper ping
  playTone({
    type: "sine",
    freqStart: 165,
    freqEnd: 72,
    startTime: s(0.04),
    attack: 0.014,
    duration: 0.42,
    peakGain: 0.24,
    sendWet: false,
  });
  playTone({
    type: "sine",
    freqStart: 1046.5, // C6 harmonic sparkle
    startTime: s(0.06),
    attack: 0.008,
    duration: 0.55,
    peakGain: 0.085,
  });

  // ── Stage 2: Glass Refraction Sheen Swell (0.48s -> 1.85s) ──────────────
  // Warm luminous Fmaj9 / Cmaj9 glass chord routed through a sweeping filter
  const swellFilter = ctx.createBiquadFilter();
  swellFilter.type = "bandpass";
  swellFilter.Q.setValueAtTime(1.1, s(0.45));
  swellFilter.frequency.setValueAtTime(680, s(0.45));
  swellFilter.frequency.exponentialRampToValueAtTime(2600, s(1.35));
  swellFilter.frequency.exponentialRampToValueAtTime(1500, s(2.15));

  const swellGain = ctx.createGain();
  swellGain.gain.setValueAtTime(0.0001, s(0.42));
  swellGain.gain.linearRampToValueAtTime(0.18, s(1.05));
  swellGain.gain.exponentialRampToValueAtTime(0.0001, s(2.35));

  swellFilter.connect(swellGain);
  swellGain.connect(master);
  swellGain.connect(wet);

  // Shimmer chord partials: C5, G5, B5, D6, E6
  const shimmerPartials = [
    { freq: 523.25, delayOffset: 0.44, gain: 0.24 },
    { freq: 783.99, delayOffset: 0.54, gain: 0.19 },
    { freq: 987.77, delayOffset: 0.66, gain: 0.14 },
    { freq: 1174.66, delayOffset: 0.78, gain: 0.12 },
    { freq: 1318.51, delayOffset: 0.92, gain: 0.09 },
  ];

  for (const p of shimmerPartials) {
    const osc = trackOsc(ctx.createOscillator());
    const pGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(p.freq, s(p.delayOffset));
    osc.detune.setValueAtTime((p.delayOffset - 0.65) * 8, s(p.delayOffset));

    pGain.gain.setValueAtTime(0.0001, s(p.delayOffset));
    pGain.gain.linearRampToValueAtTime(p.gain, s(p.delayOffset + 0.24));
    pGain.gain.exponentialRampToValueAtTime(0.0001, s(2.35));

    osc.connect(pGain);
    pGain.connect(swellFilter);
    osc.start(s(p.delayOffset));
    osc.stop(s(2.45));
  }

  // ── Stage 3: Vault Lock Precision Tick & Crystal Release (1.95s) ────────
  // Tactile mechanical precision click as glass releases the shield crest
  playTone({
    type: "sine",
    freqStart: 220,
    freqEnd: 110,
    startTime: s(1.92),
    attack: 0.003,
    duration: 0.065,
    peakGain: 0.14,
    sendWet: false,
  });
  playTone({
    type: "triangle",
    freqStart: 2960,
    freqEnd: 1480,
    startTime: s(1.92),
    attack: 0.002,
    duration: 0.032,
    peakGain: 0.045,
    sendWet: false,
  });

  // Confident two-note ascending crystal bell (G5 -> C6)
  playTone({
    type: "sine",
    freqStart: 783.99, // G5
    startTime: s(1.94),
    attack: 0.008,
    duration: 0.68,
    peakGain: 0.16,
  });
  playTone({
    type: "sine",
    freqStart: 1046.5, // C6
    startTime: s(2.07),
    attack: 0.008,
    duration: 1.05,
    peakGain: 0.21,
  });
  // Delicate octave overtone on final bell
  playTone({
    type: "sine",
    freqStart: 2093.0, // C7 shimmer air
    startTime: s(2.07),
    attack: 0.012,
    duration: 0.85,
    peakGain: 0.045,
  });

  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      setTimeout(() => {
        for (const osc of activeNodes) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Already stopped
          }
        }
      }, 140);
    } catch {
      // Ignore cleanup errors
    }
  };

  return { played: true, stop };
}

/**
 * Helper to trigger a full interactive replay of both the Liquid Glass Reveal
 * and the Crystal Vault Shimmer from anywhere in the app.
 */
export function triggerInteractiveBrandReplay({ withSound = true } = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("depositguard:replay-reveal", { detail: { withSound } })
  );
}

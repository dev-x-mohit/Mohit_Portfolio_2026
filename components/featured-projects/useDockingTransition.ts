import { HANGAR_CONFIG } from './projects.data';

export interface DockingState {
  exitBeat: number;
  /** 0 -> 1 camera dolly push into the 3D world */
  dollyProgress: number;
  /** 0 -> 1 rising curved portal curtain sweeping over Section 02 */
  portalProgress: number;
  /** 0 -> 0.45 -> 0 luminous crest glow */
  washOpacity: number;
  /** 1 -> 0.15 canvas fade */
  canvasOpacity: number;
  /** 1 -> 1.08 canvas zoom */
  canvasScale: number;
  /** 0 -> 5px soft blur */
  canvasBlur: number;
  /** 1 -> 0 Section 02 UI exit opacity */
  uiOpacity: number;
  /** 0 -> -36px Section 02 UI glide left */
  uiShiftX: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Curved Portal Horizon Wipe for Section 02 -> 03:
 * 0.00-0.55: Camera dollies in while Section 02 UI glides left & clears.
 * 0.35-1.00: A curved #090D22 horizon curtain with a glowing lavender-peach
 *            crest sweeps upward across the viewport, becoming Section 03.
 */
export function computeDockingState(
  exitBeatRaw: number,
  options: { reducedMotion: boolean; lowPowerOrMobile: boolean }
): DockingState {
  const b = clamp01(exitBeatRaw);

  if (options.reducedMotion) {
    const fade = smoothstep(0.25, 0.9, b);
    return {
      exitBeat: b,
      dollyProgress: 0,
      portalProgress: fade,
      washOpacity: 0,
      canvasOpacity: 1 - fade,
      canvasScale: 1,
      canvasBlur: 0,
      uiOpacity: 1 - fade,
      uiShiftX: 0,
    };
  }

  const dollyProgress = options.lowPowerOrMobile ? 0 : smoothstep(0.0, 0.6, b);
  const uiClear = smoothstep(0.0, 0.45, b);
  const portalProgress = smoothstep(0.05, 0.88, b);
  const canvasFade = smoothstep(0.35, 0.95, b);

  return {
    exitBeat: b,
    dollyProgress,
    portalProgress,
    washOpacity: Math.sin(b * Math.PI) * HANGAR_CONFIG.washMaxOpacity,
    canvasOpacity: 1 - canvasFade * 0.65,
    canvasScale: 1 + dollyProgress * 0.08,
    canvasBlur: canvasFade * 4,
    uiOpacity: 1 - uiClear,
    uiShiftX: -uiClear * 36,
  };
}

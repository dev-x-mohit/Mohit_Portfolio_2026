'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ENGINEERING_STAGES,
  HIE_COLORS,
  HIE_TUNABLES,
  type EngineeringStage,
} from './stages.data';

export interface TimelineSnapshot {
  /** Normalized section progress 0..1 */
  progress: number;
  /** -1 = blueprint (0..0.15), 0..4 = stages 01..05 */
  stageIndex: number;
  /** Active stage object or null during blueprint */
  activeStage: EngineeringStage | null;
  /** Active accent hex color */
  accent: string;
  /** 0..1 blueprint grid & spark entrance */
  blueprintReveal: number;
  /** 0..1 wireframe chassis draw */
  chassisDraw: number;
  /** 0..1 exploded -> assembled convergence */
  assembleMix: number;
  /** 0..1 API conduit draw */
  conduitDraw: number;
  /** 0..1 solar-panel wing unfold */
  panelUnfold: number;
  /** 0..1 diagnostic scan sweep */
  scanSweep: number;
  /** 0..1 test counter (0 -> 419) */
  testProgress: number;
  /** 0..1 launch trajectory along curve to orbit */
  launchProgress: number;
  /** 0..1 orbit ring draw */
  orbitRingDraw: number;
  /** 0..1 afterglow pull-back & corner drift (last ~5%) */
  afterglow: number;
  /** Camera FOV (45 -> 58 during launch) */
  fov: number;
  /** Camera roll (radians) during launch */
  cameraRoll: number;
  /** Camera dolly zoom factor */
  cameraOrbitAngle: number;
  cameraDistance: number;
  /** True once craft locks into orbit */
  isLive: boolean;
  /** True when user is currently replaying launch */
  isReplaying: boolean;
  /** Current mechanical subphase label */
  subphaseLabel: string;
  /** All subphases for the current stage */
  subphases: readonly string[];
  /** Index of active subphase */
  subphaseIndex: number;
  /** 0..1 progress within the active stage */
  stageLocalProgress: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-5));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function computeTimelineSnapshot(
  rawProgress: number,
  reducedMotion: boolean,
  isReplaying = false
): TimelineSnapshot {
  const p = clamp01(rawProgress);

  let stageIndex = 0;
  if (p >= 0.84) stageIndex = 4;
  else if (p >= 0.66) stageIndex = 3;
  else if (p >= 0.44) stageIndex = 2;
  else if (p >= 0.22) stageIndex = 1;
  else stageIndex = 0;

  const activeStage = ENGINEERING_STAGES[stageIndex];
  const accent = activeStage.accent;

  const blueprintReveal = smoothstep(0.0, 0.04, p);
  const chassisDraw = smoothstep(0.0, 0.16, p);
  const assembleMix = smoothstep(0.02, 0.20, p);
  const conduitDraw = smoothstep(0.20, 0.40, p);
  const panelUnfold = smoothstep(0.42, 0.62, p);
  const scanSweep = smoothstep(0.64, 0.80, p);
  const testProgress = smoothstep(0.66, 0.82, p);
  const launchProgress = smoothstep(0.83, 0.94, p);
  const orbitRingDraw = smoothstep(0.85, 0.95, p);
  const afterglow = smoothstep(0.94, 1.0, p);

  // Camera choreography: slow orbit that tightens on each new part, then pulls back on launch
  const baseOrbit = p * Math.PI * 0.85;
  const tighten =
    stageIndex === 0
      ? -0.45
      : stageIndex === 1
      ? -0.55
      : stageIndex === 2
      ? -0.3
      : stageIndex === 3
      ? -0.2
      : 0;
  const pullBack = lerp(0, 3.6, launchProgress) + lerp(0, 2.4, afterglow);
  const cameraDistance = 6.2 + tighten + pullBack;

  // FOV kick 45 -> 58 during launch, disabled in reducedMotion
  const launchBell = Math.sin(launchProgress * Math.PI);
  const fov = reducedMotion
    ? HIE_TUNABLES.fovBase
    : lerp(HIE_TUNABLES.fovBase, HIE_TUNABLES.fovLaunch, launchBell);

  const cameraRoll = reducedMotion ? 0 : launchBell * 0.085;

const STAGE_SUBPHASES: Record<number, readonly string[]> = {
  [-1]: ['Exploded Architecture'],
  0: ['Schema Blueprint', 'Core Module Dock', 'Bracket Lock'],
  1: ['API Routing', 'Contract Sync'],
  2: ['Layout Frame', 'Component Unfold', 'Surface Lock'],
  3: ['Test Suite', 'All Checks Passing'],
  4: ['Build Bundle', 'Edge Deployment', 'Live in Production'],
};

  let subphases = STAGE_SUBPHASES[-1];
  let subphaseIndex = 0;
  let stageLocalProgress = clamp01(p / 0.15);

  if (stageIndex === 0) {
    subphases = STAGE_SUBPHASES[0];
    stageLocalProgress = clamp01((p - 0.15) / 0.2);
    subphaseIndex = stageLocalProgress < 0.35 ? 0 : stageLocalProgress < 0.7 ? 1 : 2;
  } else if (stageIndex === 1) {
    subphases = STAGE_SUBPHASES[1];
    stageLocalProgress = clamp01((p - 0.35) / 0.2);
    subphaseIndex = stageLocalProgress < 0.5 ? 0 : 1;
  } else if (stageIndex === 2) {
    subphases = STAGE_SUBPHASES[2];
    stageLocalProgress = clamp01((p - 0.55) / 0.2);
    subphaseIndex = stageLocalProgress < 0.4 ? 0 : stageLocalProgress < 0.85 ? 1 : 2;
  } else if (stageIndex === 3) {
    subphases = STAGE_SUBPHASES[3];
    stageLocalProgress = clamp01((p - 0.75) / 0.15);
    subphaseIndex = stageLocalProgress < 0.7 ? 0 : 1;
  } else if (stageIndex === 4) {
    subphases = STAGE_SUBPHASES[4];
    stageLocalProgress = clamp01((p - 0.9) / 0.1);
    subphaseIndex = p < 0.92 ? 0 : p < 0.965 ? 1 : 2;
  }

  const subphaseLabel = subphases[subphaseIndex] ?? 'Architecture Overview';

  return {
    progress: p,
    stageIndex,
    activeStage,
    accent,
    blueprintReveal,
    chassisDraw,
    assembleMix,
    conduitDraw,
    panelUnfold,
    scanSweep,
    testProgress,
    launchProgress,
    orbitRingDraw,
    afterglow,
    fov,
    cameraRoll,
    cameraOrbitAngle: baseOrbit,
    cameraDistance,
    isLive: p >= HIE_TUNABLES.liveThreshold,
    isReplaying,
    subphaseLabel,
    subphases,
    subphaseIndex,
    stageLocalProgress,
  };
}

export interface UseStageTimelineResult {
  snapshotRef: React.MutableRefObject<TimelineSnapshot>;
  uiState: {
    stageIndex: number;
    activeStage: EngineeringStage | null;
    accent: string;
    testCount: number;
    isLive: boolean;
    afterglow: number;
    isReplaying: boolean;
    progress: number;
    subphaseLabel: string;
    subphases: readonly string[];
    subphaseIndex: number;
    stageLocalProgress: number;
  };
  jumpToStage: (stageIdx: number) => void;
  skipToLaunch: () => void;
  replayLaunch: () => void;
}

export function useStageTimeline(
  sectionRef: React.RefObject<HTMLElement | null>,
  reducedMotion: boolean
): UseStageTimelineResult {
  const snapshotRef = useRef<TimelineSnapshot>(
    computeTimelineSnapshot(0, reducedMotion, false)
  );
  const replayRafRef = useRef<number>(0);
  const isReplayingRef = useRef<boolean>(false);

  const [uiState, setUiState] = useState({
    stageIndex: -1,
    activeStage: null as EngineeringStage | null,
    accent: HIE_COLORS.lavender as string,
    testCount: 0,
    isLive: false,
    afterglow: 0,
    isReplaying: false,
    progress: 0,
    subphaseLabel: 'Architecture Overview',
    subphases: ['Architecture Overview'] as readonly string[],
    subphaseIndex: 0,
    stageLocalProgress: 0,
  });

  const syncUi = useCallback((snap: TimelineSnapshot) => {
    const nextTestCount = Math.round(snap.testProgress * HIE_TUNABLES.testCountTarget);
    setUiState((prev) => {
      if (
        prev.stageIndex === snap.stageIndex &&
        prev.testCount === nextTestCount &&
        prev.isLive === snap.isLive &&
        prev.isReplaying === snap.isReplaying &&
        prev.subphaseLabel === snap.subphaseLabel &&
        prev.subphaseIndex === snap.subphaseIndex &&
        Math.abs(prev.stageLocalProgress - snap.stageLocalProgress) < 0.03 &&
        Math.abs(prev.afterglow - snap.afterglow) < 0.04 &&
        Math.abs(prev.progress - snap.progress) < 0.015
      ) {
        return prev;
      }
      return {
        stageIndex: snap.stageIndex,
        activeStage: snap.activeStage,
        accent: snap.accent,
        testCount: nextTestCount,
        isLive: snap.isLive,
        afterglow: snap.afterglow,
        isReplaying: snap.isReplaying,
        progress: snap.progress,
        subphaseLabel: snap.subphaseLabel,
        subphases: snap.subphases,
        subphaseIndex: snap.subphaseIndex,
        stageLocalProgress: snap.stageLocalProgress,
      };
    });
  }, []);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (isReplayingRef.current) return;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = clamp01(scrolled / total);

      const snap = computeTimelineSnapshot(p, reducedMotion, false);
      snapshotRef.current = snap;
      syncUi(snap);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    };
  }, [sectionRef, reducedMotion, syncUi]);

  const scrollToProgress = useCallback(
    (targetProgress: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const total = Math.max(el.offsetHeight - window.innerHeight, 1);
      window.scrollTo({
        top: sectionTop + clamp01(targetProgress) * total,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [sectionRef, reducedMotion]
  );

  const jumpToStage = useCallback(
    (stageIdx: number) => {
      const stage = ENGINEERING_STAGES[stageIdx];
      if (!stage) return;
      // Land slightly inside the stage so its build & copy are cleanly active
      const target = stage.scrollRange[0] + (stage.scrollRange[1] - stage.scrollRange[0]) * 0.35;
      scrollToProgress(target);
    },
    [scrollToProgress]
  );

  const skipToLaunch = useCallback(() => {
    scrollToProgress(0.92);
  }, [scrollToProgress]);

  const replayLaunch = useCallback(() => {
    if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    isReplayingRef.current = true;
    const durationMs = reducedMotion ? 900 : HIE_TUNABLES.launchReplaySec * 1000;
    const start = performance.now();

    const step = (now: number) => {
      const t = clamp01((now - start) / durationMs);
      // Smooth cubic ease-in-out
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const p = lerp(0.86, 0.968, eased);
      const snap = computeTimelineSnapshot(p, reducedMotion, t < 1);
      snapshotRef.current = snap;
      syncUi(snap);

      if (t < 1) {
        replayRafRef.current = requestAnimationFrame(step);
      } else {
        isReplayingRef.current = false;
        const endSnap = computeTimelineSnapshot(0.968, reducedMotion, false);
        snapshotRef.current = endSnap;
        syncUi(endSnap);
      }
    };

    replayRafRef.current = requestAnimationFrame(step);
  }, [reducedMotion, syncUi]);

  return {
    snapshotRef,
    uiState,
    jumpToStage,
    skipToLaunch,
    replayLaunch,
  };
}

'use client';

import React, { useEffect, useRef } from 'react';
import {
  LAND_MASK_BASE64,
  LAND_MASK_H,
  LAND_MASK_W,
  isPointInIndia,
} from '@/lib/landMask';
import { LETS_BUILD_TUNABLES } from './lets-build.data';

export interface HorizonCanvasProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  holdProgressRef: React.MutableRefObject<number>;
  pulseTrigger: number;
  beamTrigger: number;
  isMobile: boolean;
  isTablet: boolean;
  reducedMotion: boolean;
}

interface LandDot {
  /** Latitude in radians */
  latRad: number;
  /** Longitude in radians */
  lonRad: number;
  /** Heatmap intensity [0, 1] based on inland density + regional highlight */
  heat: number;
  /** Whether point is in India (highlighted hub) */
  isIndia: boolean;
  /** Phase offset for subtle heatmap shimmer */
  phase: number;
}

interface RippleWave {
  /** Normalized horizontal center [-1, 1] */
  u: number;
  /** Creation timestamp (ms) */
  start: number;
  /** Duration (ms) */
  duration: number;
  /** Strength multiplier */
  strength: number;
}

/**
 * Decode the 180x90 land bitmap mask and compute a heatmap intensity
 * for every land cell based on its 3x3 neighborhood density.
 */
function buildLandHeatmapDots(step: number): LandDot[] {
  const bin = atob(LAND_MASK_BASE64);
  const grid = new Uint8Array(LAND_MASK_W * LAND_MASK_H);

  for (let y = 0; y < LAND_MASK_H; y++) {
    for (let x = 0; x < LAND_MASK_W; x++) {
      const k = y * LAND_MASK_W + x;
      grid[k] = (bin.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1;
    }
  }

  const dots: LandDot[] = [];
  for (let y = 0; y < LAND_MASK_H; y += step) {
    for (let x = 0; x < LAND_MASK_W; x += step) {
      if (!grid[y * LAND_MASK_W + x]) continue;

      const lat = 90 - (y + 0.5) * 2;
      const lon = (x + 0.5) * 2 - 180;
      if (lat <= -58) continue;

      // Neighbor land density in a 5x5 kernel -> smooth inland heatmap gradient
      let landNeighbors = 0;
      let totalNeighbors = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= LAND_MASK_H) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = (x + dx + LAND_MASK_W) % LAND_MASK_W;
          totalNeighbors++;
          if (grid[ny * LAND_MASK_W + nx]) landNeighbors++;
        }
      }

      const inlandDensity = totalNeighbors > 0 ? landNeighbors / totalNeighbors : 0.5;
      const inIndia = isPointInIndia(lat, lon);
      const heat = inIndia ? 1 : Math.min(1, inlandDensity * 0.9);

      dots.push({
        latRad: (lat * Math.PI) / 180,
        lonRad: (lon * Math.PI) / 180,
        heat,
        isIndia: inIndia,
        phase: (x * 0.17 + y * 0.31) % (Math.PI * 2),
      });
    }
  }

  return dots;
}

export default function HorizonCanvas({
  sectionRef,
  holdProgressRef,
  pulseTrigger,
  beamTrigger,
  isMobile,
  isTablet,
  reducedMotion,
}: HorizonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const ripplesRef = useRef<RippleWave[]>([]);
  const beamStartRef = useRef<number>(-1);

  useEffect(() => {
    if (pulseTrigger === 0 || reducedMotion) return;
    ripplesRef.current.push({
      u: 0,
      start: performance.now(),
      duration: 1400,
      strength: 1.25,
    });
  }, [pulseTrigger, reducedMotion]);

  useEffect(() => {
    if (beamTrigger === 0 || reducedMotion) return;
    const now = performance.now();
    beamStartRef.current = now;
    ripplesRef.current.push({
      u: 0,
      start: now,
      duration: 1600,
      strength: 1.8,
    });
  }, [beamTrigger, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mobile samples every 2nd cell (4°), desktop/tablet samples every cell (2°)
    const dots = buildLandHeatmapDots(isMobile ? 2 : 1);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    if (section && !isMobile && !reducedMotion) {
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave);
    }

    let mobileTimer: number | null = null;
    if (isMobile && !reducedMotion) {
      mobileTimer = window.setInterval(() => {
        ripplesRef.current.push({
          u: (Math.random() * 2 - 1) * 0.65,
          start: performance.now(),
          duration: 1800,
          strength: 0.9,
        });
      }, LETS_BUILD_TUNABLES.mobileRippleIntervalMs);
    }

    let rafId: number | null = null;
    // Smoothed 2D light direction from globe center toward mouse (defaults to straight up)
    let smoothLightX = 0;
    let smoothLightY = -1;

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const hold = holdProgressRef.current;
      const timeSec = now * 0.001;

      // Globe geometry rising from the bottom
      const radius = Math.max(width * (isTablet ? 0.66 : 0.62), 540);
      const cx = width * 0.5;
      const horizonTopY = height * (isMobile ? 0.72 : 0.64);
      const cy = horizonTopY + radius;

      // Target light direction from globe center toward mouse pointer
      const ptr = pointerRef.current;
      let targetLightX = 0;
      let targetLightY = -1;
      if (ptr.active && !isMobile && !reducedMotion) {
        const ldx = ptr.x - cx;
        const ldy = ptr.y - cy;
        const lDist = Math.hypot(ldx, ldy) || 1;
        targetLightX = ldx / lDist;
        targetLightY = ldy / lDist;
      }
      const lerpFactor = reducedMotion ? 1 : 0.08;
      smoothLightX += (targetLightX - smoothLightX) * lerpFactor;
      smoothLightY += (targetLightY - smoothLightY) * lerpFactor;
      const lightNorm = Math.hypot(smoothLightX, smoothLightY) || 1;
      const lx = smoothLightX / lightNorm;
      const ly = smoothLightY / lightNorm;
      const lightAngle = Math.atan2(ly, lx);

      // Atmospheric halo hugging the globe rim seamlessly, shifted toward light direction
      const innerR = radius * 0.97;
      const glowRadius = radius * (1.1 + hold * 0.04);
      const rimStop = (radius - innerR) / (glowRadius - innerR);
      const haloCx = cx + lx * radius * 0.025;
      const haloCy = cy + ly * radius * 0.025;
      const atmosGrad = ctx.createRadialGradient(
        haloCx,
        haloCy,
        innerR,
        haloCx,
        haloCy,
        glowRadius
      );
      atmosGrad.addColorStop(0, 'rgba(12, 18, 51, 0)');
      atmosGrad.addColorStop(
        Math.max(0.05, rimStop * 0.92),
        `rgba(255, 162, 135, ${(0.34 + hold * 0.3).toFixed(3)})`
      );
      atmosGrad.addColorStop(
        Math.min(0.6, rimStop + 0.12),
        `rgba(183, 166, 245, ${(0.22 + hold * 0.2).toFixed(3)})`
      );
      atmosGrad.addColorStop(
        Math.min(0.85, rimStop + 0.35),
        `rgba(127, 178, 255, ${(0.1 + hold * 0.12).toFixed(3)})`
      );
      atmosGrad.addColorStop(1, 'rgba(10, 14, 41, 0)');

      ctx.fillStyle = atmosGrad;
      ctx.beginPath();
      ctx.arc(haloCx, haloCy, glowRadius, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();

      // Subtle ocean sphere fill lit from the mouse direction
      const sphereGrad = ctx.createRadialGradient(
        cx + lx * radius * 0.35,
        cy + ly * radius * 0.35,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, 'rgba(38, 46, 110, 0.32)');
      sphereGrad.addColorStop(0.75, 'rgba(12, 18, 51, 0.56)');
      sphereGrad.addColorStop(0.96, 'rgba(127, 178, 255, 0.14)');
      sphereGrad.addColorStop(1, `rgba(255, 162, 135, ${(0.24 + hold * 0.24).toFixed(3)})`);
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Prune expired ripples
      ripplesRef.current = ripplesRef.current.filter(
        (r) => now - r.start < r.duration
      );

      // Start rotated near Asia/India/Europe facing forward, then rotate slowly
      const baseLonOffset = -1.25;
      const rotY = baseLonOffset + (reducedMotion ? 0 : timeSec * 0.055) + hold * 0.25;
      const tiltX = 0.28;
      const cosTilt = Math.cos(tiltX);
      const sinTilt = Math.sin(tiltX);

      // Normalized 3D light vector for surface dot illumination (y-up in 3D space)
      const l3Len = Math.hypot(lx, -ly, 0.45) || 1;
      const l3x = lx / l3Len;
      const l3y = -ly / l3Len;
      const l3z = 0.45 / l3Len;

      const cursorR = LETS_BUILD_TUNABLES.cursorRadiusPx;

      // Render land heatmap dots (front hemisphere)
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const cosLat = Math.cos(dot.latRad);
        const sinLat = Math.sin(dot.latRad);
        const a = dot.lonRad + rotY;

        const x3 = cosLat * Math.cos(a) * radius;
        const z0 = cosLat * Math.sin(a) * radius;
        const y0 = sinLat * radius;

        const y3 = y0 * cosTilt - z0 * sinTilt;
        const z3 = y0 * sinTilt + z0 * cosTilt;

        // Cull back-facing hemisphere
        if (z3 <= 0) continue;

        let x = cx + x3;
        let y = cy - y3;

        if (y > height + 10 || x < -10 || x > width + 10) continue;

        const depth = Math.min(1, z3 / radius);
        // Directional Lambert-like illumination from mouse direction
        const nDotL = Math.max(0, (x3 * l3x + y3 * l3y + z3 * l3z) / radius);
        let heat = dot.heat;

        // Subtle heatmap pulse
        if (!reducedMotion) {
          const pulse = Math.sin(timeSec * 1.6 + dot.phase) * 0.5 + 0.5;
          heat = Math.min(1, heat * (0.85 + pulse * 0.2));
        }

        let energy = hold * 0.85 + nDotL * 0.35;

        // Cursor heat/repulsion on desktop
        if (ptr.active && !isMobile && !reducedMotion) {
          const dx = x - ptr.x;
          const dy = y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorR && dist > 0.01) {
            const falloff = 1 - dist / cursorR;
            const push = falloff * falloff * 8;
            x += (dx / dist) * push;
            y += (dy / dist) * push - falloff * 3;
            energy += falloff * 0.95;
          }
        }

        // Ripple waves
        const uNorm = (x - cx) / Math.max(1, width * 0.5);
        for (let j = 0; j < ripplesRef.current.length; j++) {
          const rip = ripplesRef.current[j];
          const progress = (now - rip.start) / rip.duration;
          const waveU = progress * 1.6;
          const distU = Math.abs(Math.abs(uNorm - rip.u) - waveU);
          if (distU < 0.14) {
            const band = (1 - distU / 0.14) * (1 - progress);
            y -= band * 8 * rip.strength * (0.4 + depth * 0.6);
            energy += band * 0.95 * rip.strength;
          }
        }

        // Heatmap color ramp:
        // Low heat (coastlines): cool blue (#7fb2ff)
        // Mid heat (landmass): lavender (#b7a6f5)
        // High heat (inland / India / active energy): warm peach (#ffa287)
        const totalHeat = Math.min(1, heat * 0.78 + energy * 0.65);
        let rCol: number;
        let gCol: number;
        let bCol: number;

        if (totalHeat < 0.5) {
          const t = totalHeat * 2;
          rCol = Math.round(127 + (183 - 127) * t);
          gCol = Math.round(178 + (166 - 178) * t);
          bCol = Math.round(255 + (245 - 255) * t);
        } else {
          const t = (totalHeat - 0.5) * 2;
          rCol = Math.round(183 + (255 - 183) * t);
          gCol = Math.round(166 + (162 - 166) * t);
          bCol = Math.round(245 + (135 - 245) * t);
        }

        const alpha = Math.min(
          1,
          (0.28 + totalHeat * 0.62) * (0.35 + depth * 0.65) + energy * 0.3
        );
        const dotSize =
          (isMobile ? 1.85 : 1.55) * (0.75 + totalHeat * 0.55) * (0.7 + depth * 0.3);

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp horizon rim arc + directional specular highlight toward mouse
      const maxSpreadAngle = Math.asin(Math.min(0.95, (width * 0.65) / radius));
      ctx.strokeStyle = `rgba(183, 166, 245, ${(0.22 + hold * 0.3).toFixed(3)})`;
      ctx.lineWidth = 1.2 + hold * 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2 - maxSpreadAngle, -Math.PI / 2 + maxSpreadAngle);
      ctx.stroke();

      const rimHalfSpan = maxSpreadAngle * 0.55;
      const specStart = Math.max(-Math.PI / 2 - maxSpreadAngle, lightAngle - rimHalfSpan);
      const specEnd = Math.min(-Math.PI / 2 + maxSpreadAngle, lightAngle + rimHalfSpan);
      if (specEnd > specStart) {
        ctx.strokeStyle = `rgba(255, 162, 135, ${(0.55 + hold * 0.4).toFixed(3)})`;
        ctx.lineWidth = 2 + hold * 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, specStart, specEnd);
        ctx.stroke();
      }

      // Upward transmission beam on completeTransmission
      if (beamStartRef.current > 0) {
        const beamElapsed = now - beamStartRef.current;
        const beamDuration = 1100;
        if (beamElapsed < beamDuration) {
          const p = beamElapsed / beamDuration;
          const fade = Math.sin(p * Math.PI);
          const beamGrad = ctx.createLinearGradient(cx, horizonTopY, cx, 0);
          beamGrad.addColorStop(0, `rgba(255, 162, 135, ${(0.55 * fade).toFixed(3)})`);
          beamGrad.addColorStop(0.5, `rgba(183, 166, 245, ${(0.25 * fade).toFixed(3)})`);
          beamGrad.addColorStop(1, 'rgba(127, 178, 255, 0)');

          ctx.fillStyle = beamGrad;
          const beamW = 3 + p * 36;
          ctx.fillRect(cx - beamW / 2, 0, beamW, horizonTopY);
        } else {
          beamStartRef.current = -1;
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      if (mobileTimer !== null) clearInterval(mobileTimer);
      if (section && !isMobile && !reducedMotion) {
        section.removeEventListener('pointermove', onPointerMove);
        section.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [sectionRef, holdProgressRef, isMobile, isTablet, reducedMotion]);

  return <canvas ref={canvasRef} className="lb__canvas" aria-hidden="true" />;
}

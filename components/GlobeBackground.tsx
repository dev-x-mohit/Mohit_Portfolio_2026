'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LAND_MASK_BASE64, LAND_MASK_W, LAND_MASK_H, isPointInIndia } from '@/lib/landMask';

export default function GlobeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);

  useEffect(() => {
    // 1. Check WebGL availability
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (!gl) {
      setWebGLSupported(false);
      return;
    }

    // 2. Performance: Defer heavy initialization after first paint
    let isDisposed = false;
    let animId: number;

    const initScene = () => {
      if (isDisposed) return;
      const canvas = canvasRef.current;
      const labelsEl = labelsRef.current;
      const hud = hudRef.current;
      if (!canvas || !labelsEl || !hud) return;

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isMobile = window.innerWidth < 700;

      // Renderer: capped pixel ratio (2 desktop, 1.5 mobile)
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0a0b0f);
      scene.fog = new THREE.Fog(0x0a0b0f, 18, 44);

      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 120);

      const world = new THREE.Group();
      const globe = new THREE.Group();
      const orb = new THREE.Group();
      world.add(globe, orb);
      scene.add(world);

      const R = 5;

      // Theme registration & reactive updates from CSS variables
      const inkMats: (THREE.Material & { color: THREE.Color })[] = [];
      const accMats: (THREE.Material & { color: THREE.Color })[] = [];
      const bodyMats: (THREE.Material & { color: THREE.Color })[] = [];
      const blendMats: (THREE.Material & { blending: THREE.Blending })[] = [];
      const beamU: { c: { value: THREE.Color }; h: { value: number } }[] = [];

      const reg = <T extends THREE.Material>(list: any[], m: T): T => {
        list.push(m);
        return m;
      };

      function ll(lat: number, lon: number, r: number) {
        const p = ((90 - lat) * Math.PI) / 180;
        const t = ((lon + 180) * Math.PI) / 180;
        return new THREE.Vector3(
          -r * Math.sin(p) * Math.cos(t),
          r * Math.cos(p),
          r * Math.sin(p) * Math.sin(t)
        );
      }

      // Dot texture generator
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const g2 = cv.getContext('2d');
      if (g2) {
        g2.fillStyle = '#ffffff';
        g2.beginPath();
        g2.arc(32, 32, 30, 0, Math.PI * 2);
        g2.fill();
      }
      const dot = new THREE.CanvasTexture(cv);

      function pts(arr: THREE.Vector3[], size: number, kind: 'ink' | 'acc', opacity = 1) {
        const m = new THREE.PointsMaterial({
          size,
          map: dot,
          transparent: true,
          opacity,
          alphaTest: 0.3,
          depthWrite: false,
        });
        reg(kind === 'ink' ? inkMats : accMats, m);
        return new THREE.Points(new THREE.BufferGeometry().setFromPoints(arr), m);
      }

      function lines(arr: THREE.Vector3[], kind: 'ink' | 'acc', op: number) {
        const m = new THREE.LineBasicMaterial({ transparent: true, opacity: op });
        reg(kind === 'ink' ? inkMats : accMats, m);
        return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(arr), m);
      }

      function accLine(geo: THREE.BufferGeometry, op: number) {
        const m = new THREE.LineBasicMaterial({ transparent: true, opacity: op });
        reg(accMats, m);
        reg(blendMats, m);
        return new THREE.Line(geo, m);
      }

      // 1. Solid globe with soft Fresnel rim
      const globeMat = new THREE.MeshBasicMaterial({ color: 0x0f1117 });
      const globeMesh = new THREE.Mesh(new THREE.SphereGeometry(R * 0.997, 64, 48), globeMat);
      globe.add(globeMesh);

      const rimU = {
        col: { value: new THREE.Color(0xff3d8b) },
        s: { value: 0.6 },
      };
      const rimMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: rimU,
        vertexShader: `
          varying vec3 n;
          void main() {
            n = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 col;
          uniform float s;
          varying vec3 n;
          void main() {
            float i = pow(1.0 - abs(dot(n, vec3(0.0, 0.0, 1.0))), 2.8);
            gl_FragColor = vec4(col, i * s);
          }
        `,
      });
      world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.001, 64, 48), rimMat));

      // 2. Sparse graticule: every 30 degrees
      const lp: THREE.Vector3[] = [];
      const seg = 96;
      for (let lat = -60; lat <= 60; lat += 30) {
        for (let i = 0; i < seg; i++) {
          lp.push(
            ll(lat, (i / seg) * 360 - 180, R * 1.001),
            ll(lat, ((i + 1) / seg) * 360 - 180, R * 1.001)
          );
        }
      }
      for (let lon = -180; lon < 180; lon += 30) {
        for (let i = 0; i < 48; i++) {
          lp.push(
            ll(-90 + (i / 48) * 180, lon, R * 1.001),
            ll(-90 + ((i + 1) / 48) * 180, lon, R * 1.001)
          );
        }
      }
      const grat = lines(lp, 'ink', 0.09);
      globe.add(grat);

      // 3. Land dot-matrix with India highlight & satellite footprint illumination
      const bin = atob(LAND_MASK_BASE64);
      const land: THREE.Vector3[] = [];
      const ind: number[] = [];

      for (let y = 0; y < LAND_MASK_H; y++) {
        for (let x = 0; x < LAND_MASK_W; x++) {
          const k = y * LAND_MASK_W + x;
          if ((bin.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1) {
            const lat = 90 - (y + 0.5) * 2;
            const lon = (x + 0.5) * 2 - 180;
            if (lat > -58) {
              land.push(ll(lat, lon, R * 1.004));
              ind.push(isPointInIndia(lat, lon) ? 1 : 0);
            }
          }
        }
      }

      const U = {
        fp: { value: [new THREE.Vector3(99, 0, 0), new THREE.Vector3(99, 0, 0)] },
        scale: { value: 600 },
        reg: { value: 0 },
        ink: { value: new THREE.Color(0xf3f1ea) },
        acc: { value: new THREE.Color(0xff3d8b) },
        a0: { value: 0.5 },
      };

      const lg = new THREE.BufferGeometry().setFromPoints(land);
      lg.setAttribute('ind', new THREE.Float32BufferAttribute(ind, 1));
      const landPoints = new THREE.Points(
        lg,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: U,
          vertexShader: `
            uniform vec3 fp[2];
            uniform float scale, reg;
            attribute float ind;
            varying float k;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              float d = min(distance(position, fp[0]), distance(position, fp[1]));
              k = max(1.0 - smoothstep(0.2, 1.15, d), ind * reg);
              gl_PointSize = (0.075 + 0.05 * k) * scale / (-mv.z);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform vec3 ink, acc;
            uniform float a0;
            varying float k;
            void main() {
              vec2 c = gl_PointCoord - 0.5;
              if (dot(c, c) > 0.25) discard;
              gl_FragColor = vec4(mix(ink, acc, k), mix(a0, 1.0, k));
            }
          `,
        })
      );
      globe.add(landPoints);

      // 4. Jaipur hub + 5 network arcs
      const home = ll(26.9, 75.8, R * 1.004);
      const homeAngle = Math.atan2(-home.x, home.z);
      const cities: [string, number, number][] = [
        ['LONDON', 51.5, -0.1],
        ['NEW YORK', 40.7, -74],
        ['SINGAPORE', 1.35, 103.8],
        ['TOKYO', 35.7, 139.7],
        ['SYDNEY', -33.9, 151.2],
      ];

      interface ArcItem {
        curve: THREE.QuadraticBezierCurve3;
        head: THREE.Line;
        full: THREE.Line;
        cr: THREE.Mesh;
        pc: number;
        pulse: number;
      }
      interface LabelItem {
        d: HTMLDivElement;
        pos: THREE.Vector3;
      }

      const arcs: ArcItem[] = [];
      const lbls: LabelItem[] = [];

      labelsEl.innerHTML = '';

      function addLabel(name: string, pos: THREE.Vector3, cls?: string) {
        const d = document.createElement('div');
        d.className = `lbl${cls ? ' ' + cls : ''}`;
        d.textContent = name;
        labelsEl?.appendChild(d);
        lbls.push({ d, pos });
      }

      function ringMesh(r0: number, r1: number, colHex?: number) {
        const m = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          color: colHex !== undefined ? colHex : 0xff3d8b,
        });
        if (colHex === undefined) reg(accMats, m);
        reg(blendMats, m);
        return new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40), m);
      }

      const cityColors = [0x38bdf8, 0xa78bfa, 0x34d399, 0xf43f5e, 0x60a5fa];

      cities.forEach((c, idx) => {
        const b = ll(c[1], c[2], R * 1.004);
        const mid = home
          .clone()
          .add(b)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(R + home.distanceTo(b) * 0.4);
        const curve = new THREE.QuadraticBezierCurve3(home, mid, b);
        const full = accLine(new THREE.BufferGeometry().setFromPoints(curve.getPoints(70)), 0.5);
        full.geometry.setDrawRange(0, reduce ? 71 : 0);
        if (reduce) full.material.opacity = 0.3;
        globe.add(full);

        const head = accLine(new THREE.BufferGeometry().setFromPoints(Array(20).fill(home)), 0.95);
        globe.add(head);

        globe.add(pts([b], 0.22, 'acc'));
        addLabel(c[0], b);

        const cr = ringMesh(0.14, 0.18, cityColors[idx % cityColors.length]);
        cr.position.copy(b.clone().multiplyScalar(1.004));
        cr.lookAt(b.clone().multiplyScalar(2));
        globe.add(cr);

        arcs.push({ curve, head, full, cr, pc: 1, pulse: -1 });
      });

      globe.add(pts([home], 0.4, 'acc'));
      addLabel('JAIPUR', home, 'home');

      const regEl = document.createElement('div');
      regEl.className = 'lbl region';
      regEl.style.opacity = '0';
      regEl.innerHTML = 'INDIA<br>21°N 79°E';
      labelsEl.appendChild(regEl);
      const regPos = ll(21, 79, R * 1.004);

      const ring = ringMesh(0.18, 0.22);
      ring.position.copy(home.clone().multiplyScalar(1.004));
      ring.lookAt(home.clone().multiplyScalar(2));
      globe.add(ring);

      // 4b. Dynamic Telemetry Laser Beam targeting the right-aligned About dossier card
      const beamSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      beamSvg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:20;opacity:0;transition:opacity 0.3s ease;');
      beamSvg.innerHTML = `
        <defs>
          <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="1" />
            <stop offset="60%" stop-color="var(--accent)" stop-opacity="0.8" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="1" />
          </linearGradient>
          <filter id="beamLaserGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line id="beamLineGlow" x1="0" y1="0" x2="0" y2="0" stroke="var(--accent)" stroke-width="5" stroke-opacity="0.4" filter="url(#beamLaserGlow)" />
        <line id="beamLine" x1="0" y1="0" x2="0" y2="0" stroke="url(#beamGrad)" stroke-width="1.8" stroke-dasharray="6 3" />
        <g id="beamReticleGroup">
          <circle id="beamReticleOuter" cx="0" cy="0" r="16" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 3" />
          <line id="beamCrossLeft" x1="-22" y1="0" x2="-8" y2="0" stroke="var(--accent)" stroke-width="1.2" />
          <line id="beamCrossRight" x1="8" y1="0" x2="22" y2="0" stroke="var(--accent)" stroke-width="1.2" />
          <line id="beamCrossTop" x1="0" y1="-22" x2="0" y2="-8" stroke="var(--accent)" stroke-width="1.2" />
          <line id="beamCrossBottom" x1="0" y1="8" x2="0" y2="22" stroke="var(--accent)" stroke-width="1.2" />
          <circle id="beamReticleCenter" cx="0" cy="0" r="4.5" fill="var(--accent)" />
        </g>
        <circle id="beamPhoton" cx="0" cy="0" r="3.5" fill="#ffffff" filter="url(#beamLaserGlow)" />
        <circle id="beamImpactFlare" cx="0" cy="0" r="7" fill="var(--accent)" fill-opacity="0.8" filter="url(#beamLaserGlow)" />
        <g id="beamTagGroup">
          <rect id="beamTagBg" x="0" y="0" width="190" height="20" rx="3" fill="var(--surface)" stroke="var(--accent)" stroke-width="1" />
          <text id="beamTagText" x="95" y="13" fill="var(--accent)" font-family="var(--font-mono), monospace" font-size="9" font-weight="700" letter-spacing="0.12em" text-anchor="middle">JAIPUR 26.9°N · TARGET LOCKED</text>
        </g>
      `;
      labelsEl?.appendChild(beamSvg);

      // 5. Dual 3D satellites with rich solar cell panels, dish, and torch-light scan beam
      const edgeL = reg(inkMats, new THREE.LineBasicMaterial());
      const gridL = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }); // rich cyan solar busbars
      const bodyM = reg(bodyMats, new THREE.MeshBasicMaterial());
      const dishM = reg(bodyMats, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      const panelM = new THREE.MeshBasicMaterial({ color: 0x0284c7 }); // deep photovoltaic blue/cyan

      function makeSat() {
        const g = new THREE.Group();
        const box = (
          w: number,
          h: number,
          d: number,
          mat: THREE.Material,
          x = 0,
          y = 0,
          z = 0
        ) => {
          const geo = new THREE.BoxGeometry(w, h, d);
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeL));
          g.add(m);
        };

        // Satellite chassis body
        box(0.36, 0.36, 0.6, bodyM);

        // Deployable solar panel wings with fine photovoltaic grid
        [1, -1].forEach((s) => {
          box(0.04, 0.17, 0.04, bodyM, 0, s * 0.265, 0);
          box(0.03, 1, 0.5, panelM, 0, s * 0.85, 0);

          const gp: THREE.Vector3[] = [];
          for (let i = 1; i < 4; i++) {
            gp.push(
              new THREE.Vector3(0.02, s * 0.35, -0.25 + i * 0.125),
              new THREE.Vector3(0.02, s * 1.35, -0.25 + i * 0.125)
            );
          }
          for (let j = 1; j < 5; j++) {
            gp.push(
              new THREE.Vector3(0.02, s * (0.35 + j * 0.2), -0.25),
              new THREE.Vector3(0.02, s * (0.35 + j * 0.2), 0.25)
            );
          }
          g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gp), gridL));
        });

        // Communication parabolic dish
        const cg = new THREE.ConeGeometry(0.17, 0.12, 20, 1, true);
        const dish = new THREE.Mesh(cg, dishM);
        dish.rotation.z = -Math.PI / 2;
        dish.position.set(-0.3, 0, 0);
        dish.add(new THREE.LineSegments(new THREE.EdgesGeometry(cg), edgeL));
        g.add(dish);

        g.scale.setScalar(1.05);
        return g;
      }

      interface SatItem {
        s: THREE.Group;
        bm: THREE.Group;
        gl: THREE.Mesh;
        L: number;
        r: number;
        sp: number;
        a: number;
      }

      const sats: SatItem[] = [];
      const satConfigs: [number, number, number, number, 'acc' | 'ink', number][] = [
        [1.55, 0.75, 0.25, 0.32, 'acc', 0xff3d8b],
        [1.85, -0.5, 0.7, -0.22, 'ink', 0x00e5ff],
      ];

      // Soft landing glow textures on globe: Sat 1 (Magenta/Violet) & Sat 2 (Electric Cyan/Sapphire)
      function makeGlowTexture(c1: string, c2: string) {
        const gc = document.createElement('canvas');
        gc.width = gc.height = 128;
        const gx = gc.getContext('2d');
        if (gx) {
          const gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
          gg.addColorStop(0, c1);
          gg.addColorStop(0.4, c2);
          gg.addColorStop(1, 'rgba(0,0,0,0)');
          gx.fillStyle = gg;
          gx.fillRect(0, 0, 128, 128);
        }
        return new THREE.CanvasTexture(gc);
      }

      const gtexMagenta = makeGlowTexture('rgba(255, 61, 139, 0.75)', 'rgba(139, 92, 246, 0.35)');
      const gtexCyan = makeGlowTexture('rgba(0, 229, 255, 0.75)', 'rgba(56, 189, 248, 0.35)');

      satConfigs.forEach((o, satIdx) => {
        const grp = new THREE.Group();
        grp.rotation.set(o[1], 0, o[2]);
        const r = R * o[0];
        const ringPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2;
          ringPts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        }
        const dm = reg(
          o[4] === 'acc' ? accMats : inkMats,
          new THREE.LineDashedMaterial({
            dashSize: 0.35,
            gapSize: 0.3,
            transparent: true,
            opacity: 0.55,
          })
        );
        const rl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), dm);
        rl.computeLineDistances();
        grp.add(rl);

        const s = makeSat();
        grp.add(s);
        orb.add(grp);

        // Torch-light scan cone beam
        const L = (r - R) / 1.05;
        const BR = 0.9;
        const bm = new THREE.Group();
        bm.position.set(-0.4, 0, 0);

        const bu = { c: { value: new THREE.Color(o[5]) }, h: { value: L } };
        beamU.push(bu);

        const cm = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: bu,
          vertexShader: `
            varying float t;
            uniform float h;
            void main() {
              t = (position.y + h * 0.5) / h;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying float t;
            uniform vec3 c;
            void main() {
              // Rich dual gradient: core color with subtle complementary tint
              vec3 glowCol = mix(c, vec3(0.55, 0.36, 0.96), t * 0.35);
              gl_FragColor = vec4(glowCol, mix(0.04, 0.45, t * t));
            }
          `,
        });
        reg(blendMats, cm);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(BR, L, 32, 1, true), cm);
        cone.rotation.z = -Math.PI / 2;
        cone.position.x = -L / 2;
        bm.add(cone);

        const rp: THREE.Vector3[] = [];
        const ep: THREE.Vector3[] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          rp.push(new THREE.Vector3(-L, Math.cos(a) * BR, Math.sin(a) * BR));
        }
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          ep.push(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(-L, Math.cos(a) * BR, Math.sin(a) * BR)
          );
        }
        bm.add(accLine(new THREE.BufferGeometry().setFromPoints(rp), 0.7));
        bm.add(lines(ep, 'acc', 0.35));

        s.add(bm);

        const glMat = new THREE.MeshBasicMaterial({
          map: satIdx === 0 ? gtexMagenta : gtexCyan,
          transparent: true,
          depthWrite: false,
        });
        reg(blendMats, glMat);
        const glMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), glMat);
        world.add(glMesh);

        sats.push({ s, bm, gl: glMesh, L, r, sp: o[3], a: Math.random() * 6 });
      });

      // 6. Dynamic Theme Application (Hot Magenta Palettes)
      function applyTheme() {
        const root = document.documentElement;
        const isDark = root.dataset.theme === 'dark' || root.classList.contains('dark');

        const PL = {
          bg: 0xf6f4ef,
          globe: 0xffffff,
          ink: 0x0b0f1a,
          acc: 0xe5176f,
          body: 0xffffff,
          grat: 0.08,
          dots: 0.62,
          rim: 0.3,
          add: false,
        };
        const PD = {
          bg: 0x0a0b0f,
          globe: 0x0f1117,
          ink: 0xf3f1ea,
          acc: 0xff3d8b,
          body: 0x1a1d27,
          grat: 0.09,
          dots: 0.5,
          rim: 0.6,
          add: true,
        };

        const p = isDark ? PD : PL;
        if (scene.background && scene.background instanceof THREE.Color) {
          scene.background.set(p.bg);
        }
        if (scene.fog) {
          scene.fog.color.set(p.bg);
        }
        globeMat.color.set(p.globe);

        inkMats.forEach((m) => m.color.set(p.ink));
        accMats.forEach((m) => m.color.set(p.acc));
        bodyMats.forEach((m) => m.color.set(p.body));

        U.ink.value.set(p.ink);
        U.acc.value.set(p.acc);
        U.a0.value = p.dots;

        rimU.col.value.set(p.acc);
        rimU.s.value = p.rim;
        grat.material.opacity = p.grat;

        beamU.forEach((u, i) => {
          if (i === 0) u.c.value.set(p.acc);
          else u.c.value.set(isDark ? 0x00e5ff : 0x0284c7);
        });
        blendMats.forEach((m) => {
          m.blending = p.add ? THREE.AdditiveBlending : THREE.NormalBlending;
          m.needsUpdate = true;
        });
      }

      const themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
      });
      applyTheme();

      // 7. Section-tied Scroll Choreography (STEP 3)
      interface SectionPose {
        x: number;
        y: number;
        scale: number;
        dist: number;
        tiltX: number;
        targetJaipur: number;
        reg: number;
        indiaTag: number;
        cityLabels: number;
        spinRate: number;
      }

      const poses: Record<string, SectionPose> = {
        home: {
          x: 3.8, // globe right on desktop
          y: 0.0,
          scale: 1.0,
          dist: 19.0,
          tiltX: 0.3,
          targetJaipur: 0.0,
          reg: 0.0,
          indiaTag: 0.0,
          cityLabels: 0.0,
          spinRate: 0.12,
        },
        about: {
          x: -3.0, // globe on LEFT on desktop
          y: 0.0,
          scale: 1.5,
          dist: 13.8,
          tiltX: 0.47, // Exact Jaipur latitude in radians (26.9°N)
          targetJaipur: 1.0, // lock onto Jaipur meridian
          reg: 1.0, // India dots turn accent
          indiaTag: 1.0, // "INDIA 21N 79E" tag appears
          cityLabels: 1.0,
          spinRate: 0.0,
        },
        projects: {
          x: -3.8, // PARK globe on left, scale 1, no zoom
          y: 0.0,
          scale: 1.0,
          dist: 19.0,
          tiltX: 0.32,
          targetJaipur: 0.0,
          reg: 0.0,
          indiaTag: 0.0,
          cityLabels: 0.7,
          spinRate: 0.03, // slowed spin so globe does not compete with deck
        },
        contact: {
          x: 0.0, // globe centered, Jaipur pulse visible
          y: -0.65,
          scale: 1.25,
          dist: 17.0,
          tiltX: 0.42,
          targetJaipur: 0.0,
          reg: 0.3,
          indiaTag: 0.0,
          cityLabels: 0.5,
          spinRate: 0.06,
        },
      };

      // Current smooth state
      const cur: SectionPose = { ...poses.home };

      function getActiveSectionTarget(scrollY: number): SectionPose {
        const vh = window.innerHeight;
        const scrollCenter = scrollY + vh * 0.45;

        const homeEl = document.getElementById('home');
        const aboutEl = document.getElementById('about');
        const projectsEl = document.getElementById('projects');
        const contactEl = document.getElementById('contact');

        const topAbout = aboutEl ? aboutEl.getBoundingClientRect().top + scrollY : vh;
        const topProjects = projectsEl ? projectsEl.getBoundingClientRect().top + scrollY : vh * 2;
        const topContact = contactEl ? contactEl.getBoundingClientRect().top + scrollY : vh * 5;

        // Transition 1: Home -> About
        if (scrollCenter < topAbout) {
          const t = Math.min(1, Math.max(0, (scrollCenter - (topAbout - vh * 0.6)) / (vh * 0.6)));
          const e = t * t * (3 - 2 * t);
          return lerpPose(poses.home, poses.about, e);
        }

        // Transition 2: About -> Projects
        if (scrollCenter < topProjects) {
          const t = Math.min(1, Math.max(0, (scrollCenter - (topProjects - vh * 0.6)) / (vh * 0.6)));
          const e = t * t * (3 - 2 * t);
          return lerpPose(poses.about, poses.projects, e);
        }

        // Transition 3: Projects -> Contact
        if (scrollCenter < topContact) {
          const t = Math.min(1, Math.max(0, (scrollCenter - (topContact - vh * 0.6)) / (vh * 0.6)));
          const e = t * t * (3 - 2 * t);
          return lerpPose(poses.projects, poses.contact, e);
        }

        return poses.contact;
      }

      function lerpPose(a: SectionPose, b: SectionPose, t: number): SectionPose {
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          scale: a.scale + (b.scale - a.scale) * t,
          dist: a.dist + (b.dist - a.dist) * t,
          tiltX: a.tiltX + (b.tiltX - a.tiltX) * t,
          targetJaipur: a.targetJaipur + (b.targetJaipur - a.targetJaipur) * t,
          reg: a.reg + (b.reg - a.reg) * t,
          indiaTag: a.indiaTag + (b.indiaTag - a.indiaTag) * t,
          cityLabels: a.cityLabels + (b.cityLabels - a.cityLabels) * t,
          spinRate: a.spinRate + (b.spinRate - a.spinRate) * t,
        };
      }

      // Input tracking
      let mx = 0;
      let my = 0;
      let sx = 0;
      let sy = 0;
      let targetScrollY = 0;
      let smoothScrollY = 0;

      const onPointerMove = (e: PointerEvent) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onScroll = () => {
        targetScrollY = window.scrollY || window.pageYOffset || 0;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      smoothScrollY = targetScrollY;

      const resize = () => {
        if (!canvas) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        U.scale.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y * 0.5;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', resize);
      resize();

      // HUD: live Jaipur time in Asia/Kolkata
      const fmt = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
        hour12: false,
      });

      const clock = new THREE.Clock();
      let running = true;
      let spin = 0;
      let lastS = -1;
      let timeStr = '--:--';
      let lastAligned = false;

      const onVisibilityChange = () => {
        running = !document.hidden;
        if (running) {
          clock.getDelta();
          loop();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      const v = new THREE.Vector3();
      const cp = new THREE.Vector3();
      const pw = new THREE.Vector3();

      function loop() {
        if (!running || isDisposed) return;
        animId = requestAnimationFrame(loop);

        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        // Smooth inputs with lerp ~0.06
        smoothScrollY += (targetScrollY - smoothScrollY) * 0.06;
        sx += (mx - sx) * 0.05;
        sy += (my - sy) * 0.05;

        const wide = window.innerWidth > window.innerHeight * 1.1;

        // Target pose based on active section
        const tgt = getActiveSectionTarget(smoothScrollY);

        cur.x += (tgt.x - cur.x) * 0.06;
        cur.y += (tgt.y - cur.y) * 0.06;
        cur.scale += (tgt.scale - cur.scale) * 0.06;
        cur.dist += (tgt.dist - cur.dist) * 0.06;
        cur.tiltX += (tgt.tiltX - cur.tiltX) * 0.06;
        cur.targetJaipur += (tgt.targetJaipur - cur.targetJaipur) * 0.06;
        cur.reg += (tgt.reg - cur.reg) * 0.06;
        cur.indiaTag += (tgt.indiaTag - cur.indiaTag) * 0.06;
        cur.cityLabels += (tgt.cityLabels - cur.cityLabels) * 0.06;
        cur.spinRate += (tgt.spinRate - cur.spinRate) * 0.06;

        // Globe rotation: smooth orientation to Jaipur or steady spin
        if (!reduce) spin += dt * cur.spinRate * (1 - cur.targetJaipur);
        let d = (homeAngle - spin) % (Math.PI * 2);
        d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

        globe.rotation.y = spin + d * cur.targetJaipur + sx * 0.4 * (1 - cur.targetJaipur * 0.6);
        globe.rotation.x = cur.tiltX + sy * 0.25 * (1 - cur.targetJaipur * 0.6);

        // World position: on mobile, center above text; on desktop, position per section
        world.position.x = wide ? cur.x : 0;
        world.position.y = wide ? cur.y : cur.y + 0.4;
        world.scale.setScalar(wide ? cur.scale : cur.scale * 0.78);
        U.reg.value = cur.reg;

        // Satellite orbits tilt more than the globe for rich 3D parallax
        orb.rotation.y = t * 0.02 + smoothScrollY * 0.0006 + sx * 0.9;
        orb.rotation.x = sy * 0.55;
        orb.rotation.z = -sx * 0.35;

        sats.forEach((o) => {
          if (!reduce) o.a += o.sp * dt;
          o.s.position.set(Math.cos(o.a) * o.r, 0, Math.sin(o.a) * o.r);
          o.s.rotation.y = -o.a;
          o.bm.rotation.y = Math.sin(t * 0.8 + o.r) * 0.15;
          o.bm.rotation.z = Math.cos(t * 0.6 + o.r) * 0.15;
        });

        if (!reduce) {
          arcs.forEach((a, i) => {
            const c = (t * 0.11 + i / arcs.length) % 1;
            let p = 1;
            let op = 0.5;
            let hd = 0;
            if (c < 0.4) {
              p = 1 - Math.pow(1 - c / 0.4, 2.2);
              hd = 0.95;
            } else if (c > 0.8) {
              op = 0.5 * (1 - (c - 0.8) / 0.2);
            }
            if (a.pc < 0.4 && c >= 0.4) a.pulse = 0;
            a.pc = c;
            a.full.geometry.setDrawRange(0, Math.max(0, Math.round(p * 71)));
            (a.full.material as THREE.LineBasicMaterial).opacity = op;
            (a.head.material as THREE.LineBasicMaterial).opacity = hd;

            const hp = a.head.geometry.attributes.position as THREE.BufferAttribute;
            for (let k = 0; k < 20; k++) {
              a.curve.getPoint(Math.max(0, p - k * 0.012), v);
              hp.setXYZ(k, v.x, v.y, v.z);
            }
            hp.needsUpdate = true;

            if (a.pulse >= 0) {
              a.pulse += dt;
              const k = a.pulse / 1.3;
              if (k >= 1) {
                a.pulse = -1;
                (a.cr.material as THREE.MeshBasicMaterial).opacity = 0;
              } else {
                a.cr.scale.setScalar(1 + k * 4.5);
                (a.cr.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k);
              }
            }
          });

          // Continuous pulse ring at Jaipur
          const k = (t * 0.5) % 1;
          ring.scale.setScalar(1 + k * 5);
          (ring.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k);
        }

        const activeDist = wide ? cur.dist : cur.dist + 5.0;
        camera.position.set(0, 0, activeDist);
        camera.lookAt(0, 0, 0);

        scene.updateMatrixWorld(true);

        // Satellites ground projection & scan footprint
        sats.forEach((o, i) => {
          pw.set(-o.L, 0, 0);
          o.bm.localToWorld(pw);
          const pl = world.worldToLocal(pw.clone()).normalize().multiplyScalar(R * 1.006);
          o.gl.position.copy(pl);
          o.gl.lookAt(world.localToWorld(pl.clone().multiplyScalar(2)));
          U.fp.value[i].copy(globe.worldToLocal(pw.clone()).normalize().multiplyScalar(R * 1.004));
        });

        // 2D city labels
        lbls.forEach((l) => {
          cp.copy(l.pos);
          globe.localToWorld(cp);
          const n = cp.clone().sub(world.position).normalize();
          const tc = camera.position.clone().sub(cp).normalize();
          const vis = n.dot(tc) > 0.25;
          cp.project(camera);
          const isHome = l.d.classList.contains('home');
          const alpha = isHome ? 1.0 : cur.cityLabels;
          l.d.style.opacity = vis && alpha > 0.15 ? String(alpha) : '0';
          l.d.style.transform = `translate(${((cp.x * 0.5 + 0.5) * window.innerWidth + 8).toFixed(1)}px, ${(
            (-cp.y * 0.5 + 0.5) * window.innerHeight - 8
          ).toFixed(1)}px)`;
        });

        // "INDIA 21N 79E" leader-line callout tag in About zoom
        cp.copy(regPos);
        globe.localToWorld(cp);
        {
          const n = cp.clone().sub(world.position).normalize();
          const tc = camera.position.clone().sub(cp).normalize();
          cp.project(camera);
          const isRegVisible = n.dot(tc) > 0.25 && cur.indiaTag > 0.35;
          regEl.style.opacity = isRegVisible ? String(cur.indiaTag) : '0';
          regEl.style.transform = `translate(${((cp.x * 0.5 + 0.5) * window.innerWidth + 72).toFixed(1)}px, ${(
            (-cp.y * 0.5 + 0.5) * window.innerHeight + 8
          ).toFixed(1)}px)`;
        }

        // Check and dispatch alignment state
        const isAligned = cur.targetJaipur >= 0.78 && wide;
        if (isAligned !== lastAligned) {
          lastAligned = isAligned;
          window.dispatchEvent(new CustomEvent('jaipur-aligned', { detail: { aligned: isAligned } }));
          if (isAligned) {
            document.documentElement.dataset.jaipurAligned = 'true';
          } else {
            delete document.documentElement.dataset.jaipurAligned;
          }
        }

        // Dynamic Telemetry Laser Beam targeting the About card
        const aboutCard = document.getElementById('about-dossier-card');
        const beamLine = beamSvg.querySelector('#beamLine') as SVGLineElement | null;
        const beamLineGlow = beamSvg.querySelector('#beamLineGlow') as SVGLineElement | null;
        const beamPhoton = beamSvg.querySelector('#beamPhoton') as SVGCircleElement | null;
        const impactFlare = beamSvg.querySelector('#beamImpactFlare') as SVGCircleElement | null;
        const reticleGroup = beamSvg.querySelector('#beamReticleGroup') as SVGGElement | null;
        const tagGroup = beamSvg.querySelector('#beamTagGroup') as SVGGElement | null;

        if (aboutCard && cur.targetJaipur > 0.15 && wide) {
          const cardRect = aboutCard.getBoundingClientRect();
          if (cardRect.top < window.innerHeight && cardRect.bottom > 0) {
            cp.copy(home);
            globe.localToWorld(cp);
            cp.project(camera);
            const jx = (cp.x * 0.5 + 0.5) * window.innerWidth;
            const jy = (-cp.y * 0.5 + 0.5) * window.innerHeight;

            const tx = cardRect.left;
            const ty = cardRect.top + 48; // align with the docking node port

            const beamAlpha = isAligned ? 1.0 : Math.min(0.4, (cur.targetJaipur - 0.2) / 0.7);
            beamSvg.style.opacity = String(beamAlpha);

            if (beamLine && beamLineGlow) {
              beamLine.setAttribute('x1', jx.toFixed(1));
              beamLine.setAttribute('y1', jy.toFixed(1));
              beamLine.setAttribute('x2', tx.toFixed(1));
              beamLine.setAttribute('y2', ty.toFixed(1));

              beamLineGlow.setAttribute('x1', jx.toFixed(1));
              beamLineGlow.setAttribute('y1', jy.toFixed(1));
              beamLineGlow.setAttribute('x2', tx.toFixed(1));
              beamLineGlow.setAttribute('y2', ty.toFixed(1));
            }

            if (reticleGroup) {
              reticleGroup.setAttribute('transform', `translate(${jx.toFixed(1)}, ${jy.toFixed(1)})`);
              const outerCircle = reticleGroup.querySelector('#beamReticleOuter') as SVGCircleElement | null;
              if (outerCircle) {
                const r = isAligned ? (15 + Math.sin(t * 6) * 2) : (24 + Math.sin(t * 3) * 3);
                outerCircle.setAttribute('r', r.toFixed(1));
              }
            }

            if (beamPhoton) {
              const progress = (t * 1.3) % 1;
              const px = jx + (tx - jx) * progress;
              const py = jy + (ty - jy) * progress;
              beamPhoton.setAttribute('cx', px.toFixed(1));
              beamPhoton.setAttribute('cy', py.toFixed(1));
              beamPhoton.style.opacity = isAligned ? '1' : '0';
            }

            if (impactFlare) {
              impactFlare.setAttribute('cx', tx.toFixed(1));
              impactFlare.setAttribute('cy', ty.toFixed(1));
              const flareR = isAligned ? (6 + Math.sin(t * 8) * 3) : 0;
              impactFlare.setAttribute('r', flareR.toFixed(1));
              impactFlare.style.opacity = isAligned ? '1' : '0';
            }

            if (tagGroup) {
              const midX = (jx + tx) * 0.5 - 95;
              const midY = (jy + ty) * 0.5 - 14;
              tagGroup.setAttribute('transform', `translate(${midX.toFixed(1)}, ${midY.toFixed(1)})`);
              const tagText = tagGroup.querySelector('#beamTagText') as SVGTextElement | null;
              if (tagText) {
                tagText.textContent = isAligned
                  ? 'JAIPUR 26.9°N · TARGET LOCKED ──►'
                  : 'ACQUIRING JAIPUR MERIDIAN...';
              }
              tagGroup.style.opacity = isAligned ? '1' : '0.6';
            }
          } else {
            beamSvg.style.opacity = '0';
          }
        } else {
          beamSvg.style.opacity = '0';
        }

        // Live HUD: Jaipur time & rotation
        if (Math.floor(t) !== lastS) {
          lastS = Math.floor(t);
          timeStr = fmt.format(new Date());
        }
        if (hud) {
          const rotDeg = String(
            Math.round(((((globe.rotation.y % 6.2832) + 6.2832) % 6.2832) * 57.3))
          ).padStart(3, '0');
          hud.innerHTML = `JAIPUR · ${timeStr} IST<br>ROT ${rotDeg}°`;
        }

        renderer.render(scene, camera);
      }

      loop();

      // Return cleanup handler
      return () => {
        isDisposed = true;
        cancelAnimationFrame(animId);
        themeObserver.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);

        // Memory cleanup
        renderer.dispose();
        globeMesh.geometry.dispose();
        globeMat.dispose();
        rimMat.dispose();
        grat.geometry.dispose();
        (grat.material as THREE.Material).dispose();
        lg.dispose();
        (landPoints.material as THREE.Material).dispose();
        dot.dispose();
        gtexMagenta.dispose();
        gtexCyan.dispose();
      };
    };

    // Schedule initialization during idle time to protect LCP
    let cleanupFn: (() => void) | undefined;
    if ('requestIdleCallback' in window) {
      const handle = (window as any).requestIdleCallback(() => {
        cleanupFn = initScene();
      });
      return () => {
        isDisposed = true;
        (window as any).cancelIdleCallback(handle);
        if (cleanupFn) cleanupFn();
      };
    } else {
      const timer = setTimeout(() => {
        cleanupFn = initScene();
      }, 50);
      return () => {
        isDisposed = true;
        clearTimeout(timer);
        if (cleanupFn) cleanupFn();
      };
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {webGLSupported ? (
        <>
          {/* WebGL Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

          {/* 2D Projected City and Region Labels */}
          <div ref={labelsRef} className="absolute inset-0 pointer-events-none overflow-hidden" />

          {/* HUD: Live Jaipur Time & Telemetry */}
          <div
            ref={hudRef}
            className="hud fixed left-[calc(20px+env(safe-area-inset-left,0px))] bottom-[calc(24px+env(safe-area-inset-bottom,0px))] z-10 font-mono text-[10px] leading-[1.7] tracking-[0.15em] text-muted pointer-events-none select-none"
          >
            JAIPUR · --:-- IST<br />ROT 000°
          </div>
        </>
      ) : (
        /* Low-Power / No WebGL Poster Fallback */
        <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
          <svg className="w-[60vw] max-w-[500px] aspect-square text-line" viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle cx="50" cy="50" r="46" strokeWidth="0.5" strokeDasharray="2 2" />
            <ellipse cx="50" cy="50" rx="46" ry="18" strokeWidth="0.5" />
            <ellipse cx="50" cy="50" rx="18" ry="46" strokeWidth="0.5" />
            <circle cx="50" cy="50" r="4" fill="var(--accent)" />
          </svg>
        </div>
      )}

      <style jsx global>{`
        .lbl {
          position: absolute;
          left: 0;
          top: 0;
          font-family: var(--font-mono), ui-monospace, monospace;
          font-weight: 500;
          font-size: 10px;
          line-height: 1;
          letter-spacing: 0.12em;
          color: var(--fg);
          background: var(--surface);
          border: 1px solid var(--line);
          padding: 4px 7px;
          border-radius: 3px;
          white-space: nowrap;
          pointer-events: none;
          transition: opacity 0.25s ease;
          transform: translate(-9999px, -9999px);
        }
        .lbl.home {
          color: var(--bg) !important;
          background: var(--accent) !important;
          border-color: var(--accent) !important;
        }
        .lbl.region {
          color: var(--accent);
          border-color: var(--accent);
          line-height: 1.6;
        }
        .lbl.region::before {
          content: '';
          position: absolute;
          left: -62px;
          top: 50%;
          width: 62px;
          border-top: 1px solid var(--accent);
        }
      `}</style>
    </div>
  );
}

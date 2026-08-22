'use client';
import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Environment, Sparkles, MeshTransmissionMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';

const BackgroundScene = () => {
    const sceneGroupRef = useRef<THREE.Group>(null);
    const coreRef = useRef<THREE.Group>(null);
    const innerCoreRef = useRef<THREE.Mesh>(null);

    const ringRef = useRef<THREE.Mesh>(null);
    const shapesRef = useRef<THREE.Group>(null);
    const spreadRef = useRef(3.5);
    const ringRotXRef = useRef(0);
    const { viewport } = useThree();

    const activeSectionRef = useRef(0);
    const scrollYRef = useRef(0);
    const smoothScrollYRef = useRef(0);
    const anchorsRef = useRef<number[]>([0, 800, 1800, 3000, 4500]);

    useEffect(() => {
        const sections = ['home', 'about', 'tech', 'projects', 'contact'];

        const updateBounds = () => {
            const wh = window.innerHeight;
            const newAnchors: number[] = [];
            
            sections.forEach((id, index) => {
                const el = document.getElementById(id);
                if (el) {
                    const top = el.offsetTop;
                    const height = el.offsetHeight;
                    if (index === 0) {
                        newAnchors.push(0);
                    } else if (index === 1) {
                        // About center anchor point
                        newAnchors.push(top + height * 0.35 - wh * 0.3);
                    } else if (index === 2) {
                        // Tech scroll anchor point
                        newAnchors.push(top + height * 0.35 - wh * 0.3);
                    } else if (index === 3) {
                        // Projects deck anchor point
                        newAnchors.push(top + height * 0.25 - wh * 0.2);
                    } else {
                        // Contact anchor point
                        newAnchors.push(top + height * 0.4 - wh * 0.3);
                    }
                } else {
                    newAnchors.push(index * 1000);
                }
            });

            // Ensure strictly ascending anchor points to prevent division by zero
            for (let i = 1; i < newAnchors.length; i++) {
                if (newAnchors[i] <= newAnchors[i - 1]) {
                    newAnchors[i] = newAnchors[i - 1] + 600;
                }
            }
            anchorsRef.current = newAnchors;
        };

        const handleScroll = () => {
            scrollYRef.current = window.scrollY || document.documentElement.scrollTop;
        };

        updateBounds();
        handleScroll();

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', updateBounds);

        // Small timeout to recalculate after dynamic fonts and layout settle
        const timer = setTimeout(updateBounds, 500);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', updateBounds);
            clearTimeout(timer);
        };
    }, []);

    // Animation loop
    useFrame((state, delta) => {
        const t = state.clock.elapsedTime;

        // Smooth continuous scroll interpolation (avoids discrete jumps)
        smoothScrollYRef.current = THREE.MathUtils.damp(
            smoothScrollYRef.current,
            scrollYRef.current,
            8,
            delta
        );
        const currentScroll = smoothScrollYRef.current;

        // Mouse Parallax with gentle damp
        const mouseRotX = (state.pointer.y * Math.PI) / 6;
        const mouseRotY = (state.pointer.x * Math.PI) / 6;
        const mousePosX = state.pointer.x * 0.8;
        const mousePosY = state.pointer.y * 0.8;

        const isDesktop = viewport.width > 5;
        const rightOffset = isDesktop ? viewport.width * 0.25 : 0;
        const leftOffset = isDesktop ? -viewport.width * 0.25 : 0;

        // Section Keyframe definitions
        const keyframes = [
            {
                // 0: Hero Section (Centered Halo)
                x: 0,
                y: 0,
                groupScale: 1.0,
                coreScale: 1.3,
                ringScale: 3.8,
                spread: 4.5,
                ringRotX: 0,
            },
            {
                // 1: About Section (Continuous glide to Left behind portrait)
                x: leftOffset,
                y: 0,
                groupScale: 1.0,
                coreScale: 1.4,
                ringScale: 3.2,
                spread: 4.0,
                ringRotX: 0.2,
            },
            {
                // 2: Tech Tree (Center & align with core stack)
                x: 0,
                y: viewport.height * -0.15,
                groupScale: 0.5,
                coreScale: 1.0,
                ringScale: 2.5,
                spread: 3.0,
                ringRotX: 0,
            },
            {
                // 3: Projects Section (Right offset disk)
                x: rightOffset,
                y: viewport.height * 0.1,
                groupScale: 0.8,
                coreScale: 1.0,
                ringScale: 2.5,
                spread: 4.0,
                ringRotX: Math.PI / 2.2,
            },
            {
                // 4: Contact Section (Centered massive core)
                x: 0,
                y: 0,
                groupScale: 1.0,
                coreScale: 3.5,
                ringScale: 1.0,
                spread: 2.0,
                ringRotX: 0,
            },
        ];

        // Continuous piecewise spline interpolation across section anchors
        const anchors = anchorsRef.current;
        let segmentIndex = 0;
        let segmentT = 0;

        if (currentScroll <= anchors[0]) {
            segmentIndex = 0;
            segmentT = 0;
        } else if (currentScroll >= anchors[anchors.length - 1]) {
            segmentIndex = anchors.length - 2;
            segmentT = 1;
        } else {
            for (let i = 0; i < anchors.length - 1; i++) {
                if (currentScroll >= anchors[i] && currentScroll <= anchors[i + 1]) {
                    segmentIndex = i;
                    const span = anchors[i + 1] - anchors[i];
                    const rawT = span > 0 ? (currentScroll - anchors[i]) / span : 0;
                    // Smoothstep cubic easing for continuous, velvet glide
                    segmentT = THREE.MathUtils.smoothstep(rawT, 0, 1);
                    break;
                }
            }
        }

        const kA = keyframes[segmentIndex];
        const kB = keyframes[segmentIndex + 1];

        // Continuously interpolated parameters
        const targetX = THREE.MathUtils.lerp(kA.x, kB.x, segmentT);
        const targetY = THREE.MathUtils.lerp(kA.y, kB.y, segmentT);
        const targetGroupScale = THREE.MathUtils.lerp(kA.groupScale, kB.groupScale, segmentT);
        const targetCoreScale = THREE.MathUtils.lerp(kA.coreScale, kB.coreScale, segmentT);
        const targetRingScale = THREE.MathUtils.lerp(kA.ringScale, kB.ringScale, segmentT);
        const targetSpread = THREE.MathUtils.lerp(kA.spread, kB.spread, segmentT);
        const targetRingRotX = THREE.MathUtils.lerp(kA.ringRotX, kB.ringRotX, segmentT);

        if (sceneGroupRef.current) {
            sceneGroupRef.current.rotation.x = THREE.MathUtils.lerp(sceneGroupRef.current.rotation.x, mouseRotX, 0.06);
            sceneGroupRef.current.rotation.y = THREE.MathUtils.lerp(sceneGroupRef.current.rotation.y, mouseRotY, 0.06);

            // Smooth continuous position tracking
            sceneGroupRef.current.position.x = THREE.MathUtils.lerp(sceneGroupRef.current.position.x, targetX + mousePosX, 0.08);
            sceneGroupRef.current.position.y = THREE.MathUtils.lerp(sceneGroupRef.current.position.y, targetY + mousePosY, 0.08);
            sceneGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(sceneGroupRef.current.scale.x, targetGroupScale, 0.06));
            
            // Continuous rotational flow
            sceneGroupRef.current.rotation.z = THREE.MathUtils.lerp(sceneGroupRef.current.rotation.z, currentScroll * 0.0008, 0.08);
        }


        if (coreRef.current) {
            coreRef.current.scale.setScalar(THREE.MathUtils.lerp(coreRef.current.scale.x, targetCoreScale ?? 1.2, 0.03));
            coreRef.current.rotation.x += delta * 0.15;

        }



        // Custom refs for continuous math
        spreadRef.current = THREE.MathUtils.lerp(spreadRef.current, targetSpread ?? 3.5, 0.03);
        ringRotXRef.current = THREE.MathUtils.lerp(ringRotXRef.current, targetRingRotX ?? 0, 0.03);

        // ── Orbiting ring ──
        if (ringRef.current) {
            ringRef.current.scale.setScalar(THREE.MathUtils.lerp(ringRef.current.scale.x, targetRingScale ?? 3.0, 0.03));
            ringRef.current.rotation.x = ringRotXRef.current + Math.sin(t * 0.2) * 0.4;
            ringRef.current.rotation.y += delta * 0.3;
            ringRef.current.rotation.z = Math.cos(t * 0.15) * 0.2;
        }

        // ── Floating shapes ──
        if (shapesRef.current) {
            shapesRef.current.children.forEach((child, i) => {
                const offset = i * 0.9;
                const r = spreadRef.current;
                child.position.x = Math.sin(t * 0.4 + offset) * r * 1.0;
                child.position.y = Math.cos(t * 0.35 + offset * 0.6) * r * 0.8;
                child.position.z = Math.sin(t * 0.25 + offset * 0.7) * r * 0.7;
                child.rotation.x += delta * (0.2 + i * 0.05);
                child.rotation.y += delta * (0.3 + i * 0.04);
            });
        }
    });

    return (
        <>
            <spotLight position={[5, 5, 5]} intensity={2} penumbra={1} color="#F2D89A" />
            <spotLight position={[-5, -5, -5]} intensity={1} penumbra={1} color="#A8791D" />

            <group ref={sceneGroupRef}>
                {/* ─── Glass Core Engine ─── */}
                <Float speed={1.2} rotationIntensity={0.5} floatIntensity={0.4}>
                    <group ref={coreRef} scale={[1.2, 1.2, 1.2]}>
                        

                        {/* Layer 2: The Glass Shell */}
                        <mesh>
                            <icosahedronGeometry args={[1.2, 0]} />
                            <MeshTransmissionMaterial
                                backside
                                samples={4}
                                thickness={3}
                                chromaticAberration={0.15}
                                anisotropy={0.3}
                                distortion={0.2}
                                distortionScale={0.5}
                                temporalDistortion={0.2}
                                ior={1.7}
                                color="#FBCFE8"
                                transparent
                                opacity={0.9}
                            />
                        </mesh>



                    </group>
                </Float>

                {/* ─── Glowing Ring ─── */}
                <Float speed={0.8} rotationIntensity={0.2} floatIntensity={0.3}>
                    <mesh ref={ringRef} scale={[3.0, 3.0, 3.0]}>
                        <torusGeometry args={[1, 0.05, 4, 32]} />
                        <meshStandardMaterial
                            color="var(--gold-light, #F2D89A)"
                            emissive="var(--gold-dark, #A8791D)"
                            emissiveIntensity={0.4}
                            roughness={0.1}
                            metalness={1.0}
                            transparent
                            opacity={0.7}
                        />
                    </mesh>
                </Float>

                {/* ─── Floating Low‑Poly Shapes ─── */}
                <group ref={shapesRef}>
                    {Array.from({ length: 12 }).map((_, i) => {
                        const isOcta = i % 2 === 0;
                        const color = i % 3 === 0 ? 'var(--gold-light, #F2D89A)' : 'var(--gold-dark, #A8791D)';
                        return (
                            <Float key={i} speed={0.8 + i * 0.1} rotationIntensity={0.6} floatIntensity={0.5}>
                                <mesh scale={[0.12, 0.12, 0.12]}>
                                    {isOcta ? <octahedronGeometry args={[1, 0]} /> : <tetrahedronGeometry args={[1, 0]} />}
                                    <meshStandardMaterial
                                        color={color}
                                        emissive={color}
                                        emissiveIntensity={0.2}
                                        roughness={0.1}
                                        metalness={1.0}
                                    />
                                </mesh>
                            </Float>
                        );
                    })}
                </group>
            </group>

            {/* ─── Cinematic Gold Dust ─── */}
            <Sparkles count={150} scale={15} size={2} speed={0.4} color="#F2D89A" opacity={0.6} noise={1} />
            <Sparkles count={50} scale={20} size={4} speed={0.2} color="#A8791D" opacity={0.4} noise={2} />
        </>
    );
};

export default function Global3DCanvas() {
    const [mounted, setMounted] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        setMounted(true);
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    if (!mounted) return null;
    if (isMobile) return null;

    return (
        <div className="fixed inset-0 z-0 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 9], fov: 45 }} gl={{ antialias: true, alpha: true }}>
                <Suspense fallback={null}>
                    <BackgroundScene />
                    <Environment preset="city" />
                </Suspense>
            </Canvas>
        </div>
    );
}

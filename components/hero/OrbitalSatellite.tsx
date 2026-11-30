'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export interface OrbitalSatelliteProps {
  variant: 'left' | 'right';
  orbitRadius: number;
  rotX: number;
  rotZ: number;
  speed: number;
  initialAngle: number;
  reducedMotion: boolean;
}

export default function OrbitalSatellite({
  variant,
  orbitRadius,
  rotX,
  rotZ,
  speed,
  initialAngle,
  reducedMotion,
}: OrbitalSatelliteProps) {
  const satRef = useRef<THREE.Group>(null);
  const angleRef = useRef(initialAngle);

  const isRight = variant === 'right';
  const satScale = isRight ? 1.48 : 1.18;

  const assets = useMemo(() => {
    const chassisGeo = new THREE.BoxGeometry(0.42, 0.38, 0.66);
    const chassisEdges = new THREE.EdgesGeometry(chassisGeo);
    const strutGeo = new THREE.BoxGeometry(0.05, 0.22, 0.05);
    const panelGeo = new THREE.BoxGeometry(0.03, 1.18, 0.56);
    const panelEdges = new THREE.EdgesGeometry(panelGeo);
    const dishGeo = new THREE.ConeGeometry(0.2, 0.14, 20, 1, true);
    const antennaGeo = new THREE.SphereGeometry(0.068, 12, 12);

    const gridPts: THREE.Vector3[] = [];
    [1, -1].forEach((side) => {
      [0.018, -0.018].forEach((xFace) => {
        for (let i = 1; i <= 3; i++) {
          const z = -0.28 + (i * 0.56) / 4;
          gridPts.push(
            new THREE.Vector3(xFace, side * 0.4, z),
            new THREE.Vector3(xFace, side * 1.58, z)
          );
        }
        for (let j = 1; j <= 4; j++) {
          const y = side * (0.4 + j * 0.24);
          gridPts.push(
            new THREE.Vector3(xFace, y, -0.28),
            new THREE.Vector3(xFace, y, 0.28)
          );
        }
      });
    });
    const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isRight ? '#353F7E' : '#263066'),
      metalness: 0.78,
      roughness: 0.22,
      emissive: new THREE.Color(isRight ? '#FFAA91' : '#7279F7'),
      emissiveIntensity: isRight ? 0.28 : 0.22,
    });

    const bodyEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isRight ? '#FFAA91' : '#91C9FF'),
      transparent: true,
      opacity: 0.95,
    });

    const panelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#19214D'),
      metalness: 0.65,
      roughness: 0.18,
      emissive: new THREE.Color('#7279F7'),
      emissiveIntensity: 0.2,
    });

    const panelEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#EAE9FF'),
      transparent: true,
      opacity: 0.85,
    });

    const gridMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isRight ? '#FFAA91' : '#91C9FF'),
      transparent: true,
      opacity: 0.65,
    });

    const accentMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isRight ? '#FFAA91' : '#91C9FF'),
    });

    return {
      chassisGeo,
      chassisEdges,
      strutGeo,
      panelGeo,
      panelEdges,
      dishGeo,
      antennaGeo,
      gridGeo,
      bodyMat,
      bodyEdgeMat,
      panelMat,
      panelEdgeMat,
      gridMat,
      accentMat,
    };
  }, [isRight]);

  useEffect(() => {
    return () => {
      assets.chassisGeo.dispose();
      assets.chassisEdges.dispose();
      assets.strutGeo.dispose();
      assets.panelGeo.dispose();
      assets.panelEdges.dispose();
      assets.dishGeo.dispose();
      assets.antennaGeo.dispose();
      assets.gridGeo.dispose();
      assets.bodyMat.dispose();
      assets.bodyEdgeMat.dispose();
      assets.panelMat.dispose();
      assets.panelEdgeMat.dispose();
      assets.gridMat.dispose();
      assets.accentMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      angleRef.current += speed * dt;
    }

    const a = angleRef.current;
    const x = Math.cos(a) * orbitRadius;
    const z = Math.sin(a) * orbitRadius;

    if (satRef.current) {
      satRef.current.position.set(x, 0, z);
      satRef.current.rotation.y = -a;
    }
  });

  return (
    <group rotation={[rotX, 0, rotZ]}>
      <group ref={satRef} scale={satScale}>
        <mesh geometry={assets.chassisGeo} material={assets.bodyMat}>
          <lineSegments geometry={assets.chassisEdges} material={assets.bodyEdgeMat} />
        </mesh>

        <mesh position={[-0.23, 0.14, 0]} geometry={assets.antennaGeo} material={assets.accentMat} />

        {[1, -1].map((side) => (
          <group key={side}>
            <mesh
              position={[0, side * 0.29, 0]}
              geometry={assets.strutGeo}
              material={assets.bodyMat}
            />
            <mesh
              position={[0, side * 0.99, 0]}
              geometry={assets.panelGeo}
              material={assets.panelMat}
            >
              <lineSegments geometry={assets.panelEdges} material={assets.panelEdgeMat} />
            </mesh>
          </group>
        ))}
        <lineSegments geometry={assets.gridGeo} material={assets.gridMat} />

        <mesh
          position={[-0.32, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          geometry={assets.dishGeo}
          material={assets.bodyMat}
        />
      </group>
    </group>
  );
}

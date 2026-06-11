'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleFieldProps {
  count?: number;
}

export const ParticleField = ({ count = 1000 }: ParticleFieldProps) => {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, stepArray] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const stepArray = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Position particles in a sphere around the center
      const r = 5 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      stepArray[i] = Math.random() * 1000;
    }

    return [positions, stepArray];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const t = state.clock.getElapsedTime();
    const geometry = pointsRef.current.geometry;
    if (!geometry) return;

    const attr = geometry.attributes.position;
    if (!attr || !attr.array) return;

    const positionsArray = attr.array as Float32Array;
    if (!positionsArray || positionsArray.length < count * 3) return;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const step = stepArray[i];
      if (step !== undefined && i3 + 1 < positionsArray.length) {
        // Safe access and update
        const py = positionsArray[i3 + 1];
        const px = positionsArray[i3];
        if (py !== undefined) {
          positionsArray[i3 + 1] = py + Math.sin(t * 0.5 + step) * 0.002;
        }
        if (px !== undefined) {
          positionsArray[i3] = px + Math.cos(t * 0.3 + step) * 0.001;
        }
      }
    }

    attr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#FF4500"
        transparent
        opacity={0.4}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleField;

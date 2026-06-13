'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MINING_COLORS } from './MiningConstants';

export const CryptoExplosion = () => {
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const startTime = useRef<number | null>(null);

  const particleCount = 200;
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0.4;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.05 + Math.random() * 0.2;
      const verticalSpeed = 0.1 + Math.random() * 0.3;

      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = verticalSpeed;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const s = state.clock.elapsedTime - startTime.current;

    if (ringRef.current) {
      const scale = Math.min(s * 15, 20);
      ringRef.current.scale.set(scale, scale, 1);
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      if (mat) mat.opacity = Math.max(0, 1 - s * 1.5);
    }

    if (ring2Ref.current) {
        const scale = Math.min(s * 25, 30);
        ring2Ref.current.scale.set(scale, scale, 1);
        const mat = ring2Ref.current.material as THREE.MeshStandardMaterial;
        if (mat) mat.opacity = Math.max(0, 0.5 - s * 1.2);
    }

    const points = particlesRef.current;
    if (points && points.geometry && points.geometry.attributes.position) {
        const positionsAttr = points.geometry.attributes.position;
        const posArray = positionsAttr.array as any;
        const v = velocities as any;
        for (let i = 0; i < particleCount; i++) {
            const idx = i * 3;
            posArray[idx] += v[idx];
            posArray[idx + 1] += v[idx + 1];
            posArray[idx + 2] += v[idx + 2];

            v[idx + 1] -= 0.01;
            v[idx] *= 0.98;
            v[idx + 1] *= 0.98;
            v[idx + 2] *= 0.98;
        }
        positionsAttr.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.38, 0]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1, 64]} />
        <meshStandardMaterial
          color={MINING_COLORS.ACCENT}
          transparent
          opacity={0.8}
          emissive={MINING_COLORS.ACCENT}
          emissiveIntensity={5}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.9, 1, 64]} />
        <meshStandardMaterial
          color={MINING_COLORS.PRIMARY}
          transparent
          opacity={0.4}
          emissive={MINING_COLORS.PRIMARY}
          emissiveIntensity={2}
          side={THREE.DoubleSide}
        />
      </mesh>

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color={MINING_COLORS.SECONDARY}
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, (i * Math.PI) / 6]}
          position={[0, 0.01, 0.4]}
        >
          <planeGeometry args={[5, 0.03]} />
          <meshStandardMaterial
            color={MINING_COLORS.ACCENT}
            emissive={MINING_COLORS.ACCENT}
            emissiveIntensity={8}
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
};

export default CryptoExplosion;

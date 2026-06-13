'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MINING_COLORS } from './MiningConstants';

export const CryptoExplosion = () => {
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const sparksRef = useRef<THREE.Group>(null);

  const startTime = useRef<number | null>(null);

  const particleCount = 400;
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0.4;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.1 + Math.random() * 0.4;
      const verticalSpeed = 0.2 + Math.random() * 0.6;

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
    const fadeOut = Math.max(0, 1 - s * 1.5);

    if (ringRef.current) {
      const scale = Math.min(s * 25, 30);
      ringRef.current.scale.set(scale, scale, 1);
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      if (mat) mat.opacity = fadeOut;
    }

    if (ring2Ref.current) {
        const scale = Math.min(s * 35, 40);
        ring2Ref.current.scale.set(scale, scale, 1);
        const mat = ring2Ref.current.material as THREE.MeshStandardMaterial;
        if (mat) mat.opacity = Math.max(0, 0.6 - s * 1.2);
    }

    if (sparksRef.current) {
        sparksRef.current.children.forEach((spark: any, i) => {
            spark.scale.x = Math.max(0, 1 - s * (1 + i * 0.05));
            spark.material.opacity = Math.max(0, 0.4 - s * 1.5);
        });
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

            v[idx + 1] -= 0.02; // Heavier gravity
            v[idx] *= 0.96;
            v[idx + 1] *= 0.96;
            v[idx + 2] *= 0.96;
        }
        positionsAttr.needsUpdate = true;
        const mat = points.material as THREE.PointsMaterial;
        mat.opacity = fadeOut;
    }
  });

  return (
    <group position={[0, -0.38, 0]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.96, 1, 64]} />
        <meshStandardMaterial
          color={MINING_COLORS.ACCENT}
          transparent
          opacity={0.8}
          emissive={MINING_COLORS.ACCENT}
          emissiveIntensity={10}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.9, 1, 64]} />
        <meshStandardMaterial
          color={MINING_COLORS.PRIMARY}
          transparent
          opacity={0.5}
          emissive={MINING_COLORS.PRIMARY}
          emissiveIntensity={5}
          side={THREE.DoubleSide}
          toneMapped={false}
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
          size={0.15}
          color={MINING_COLORS.SECONDARY}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
          toneMapped={false}
        />
      </points>

      {/* Energy Sparks/Beams */}
      <group ref={sparksRef}>
        {Array.from({ length: 16 }).map((_, i) => (
            <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, (i * Math.PI) / 8]}
            position={[0, 0.01, 0.4]}
            >
            <planeGeometry args={[10, 0.03]} />
            <meshStandardMaterial
                color={MINING_COLORS.ACCENT}
                emissive={MINING_COLORS.ACCENT}
                emissiveIntensity={15}
                transparent
                opacity={0.4}
                toneMapped={false}
            />
            </mesh>
        ))}
      </group>
    </group>
  );
};

export default CryptoExplosion;

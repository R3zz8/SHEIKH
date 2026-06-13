'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MINING_TIMING, MINING_COLORS } from './MiningConstants';

interface EnergyHammerProps {
  onImpact: () => void;
}

export const EnergyHammer = ({ onImpact }: EnergyHammerProps) => {
  const hammerRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const lastImpactRef = useRef(0);

  useFrame((state) => {
    if (!hammerRef.current || !headRef.current) return;

    const t = state.clock.getElapsedTime();
    const cycleDuration = MINING_TIMING.SWING_CYCLE;
    const localTime = t % cycleDuration;

    // Animation Phases:
    // 0.0 - 1.6: Anticipation (slow pull back with heavy feel)
    // 1.6 - 1.8: Strike (super fast down - "Heavy" impact)
    // 1.8 - 2.0: Impact pause / Vibration
    // 2.0 - 3.0: Recovery (slow lift)

    let rotationX = -Math.PI / 4;
    let intensity = 2;

    if (localTime < 1.6) {
      // Pull back with exponential easing
      const p = Math.pow(localTime / 1.6, 2);
      rotationX = -Math.PI / 4 - p * (Math.PI / 4);
      intensity = 2 + p * 3;
    } else if (localTime < 1.8) {
      // Strike with fast cubic easing
      const p = Math.pow((localTime - 1.6) / 0.2, 3);
      rotationX = (-Math.PI / 4 - Math.PI / 4) + p * (Math.PI * 1.05);
      intensity = 5 + p * 20;

      // Trigger impact precisely
      if (p > 0.95 && (t - lastImpactRef.current) > 2.0) {
        onImpact();
        lastImpactRef.current = t;
      }
    } else if (localTime < 2.0) {
        // Impact hold with vibration
        const p = (localTime - 1.8) / 0.2;
        rotationX = (-Math.PI / 4 - Math.PI / 4) + (Math.PI * 1.05) + Math.sin(t * 100) * 0.01;
        intensity = 25 * (1 - p * 0.5);
    } else {
      // Recovery with smooth sine easing
      const p = (localTime - 2.0) / 1.0;
      const startRot = (-Math.PI / 4 - Math.PI / 4) + (Math.PI * 1.05);
      const easeP = 1 - Math.cos((p * Math.PI) / 2);
      rotationX = startRot - easeP * (startRot - (-Math.PI / 4));
      intensity = 12.5 - easeP * 10.5;
    }

    hammerRef.current.rotation.x = rotationX;
    (headRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
  });

  return (
    <group ref={hammerRef} position={[0.4, 0.8, 0.4]} rotation={[0, -Math.PI / 8, 0]}>
      {/* Heavy Industrial Handle */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 1.6, 16]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Hammer Head - Massive Block */}
      <group position={[0, 0.75, 0]}>
        <mesh ref={headRef} castShadow>
            <boxGeometry args={[0.3, 0.4, 0.6]} />
            <meshStandardMaterial
                color={MINING_COLORS.BACKGROUND}
                metalness={1}
                roughness={0.1}
                emissive={MINING_COLORS.PRIMARY}
                emissiveIntensity={1}
            />
        </mesh>

        {/* The Energy Core */}
        <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.32, 0.15, 0.4]} />
            <meshStandardMaterial
                color={MINING_COLORS.ACCENT}
                emissive={MINING_COLORS.ACCENT}
                emissiveIntensity={5}
                transparent
                opacity={0.8}
            />
        </mesh>

        {/* Energy Coils / Detail */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.2, 0.02, 16, 32]} />
          <meshStandardMaterial color={MINING_COLORS.PRIMARY} emissive={MINING_COLORS.PRIMARY} emissiveIntensity={3} />
        </mesh>
      </group>
    </group>
  );
};

export default EnergyHammer;

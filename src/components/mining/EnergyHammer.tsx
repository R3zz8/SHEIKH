'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnergyHammerProps {
  onImpact?: () => void;
}

export const EnergyHammer = ({ onImpact }: EnergyHammerProps) => {
  const hammerRef = useRef<THREE.Group>(null);
  const impactTriggered = useRef(false);

  useFrame((state) => {
    if (!hammerRef.current) return;
    const t = (state.clock.getElapsedTime() * 0.8) % 3; // 3 second cycle

    // Multi-phase cinematic animation
    // 0.0 - 1.5: Anticipation (winding back)
    // 1.5 - 1.7: Strike (fast downward)
    // 1.7 - 2.0: Impact Hold (vibration)
    // 2.0 - 3.0: Recovery (moving back to start)

    let rotationX = -Math.PI / 4;
    let positionY = 1.2;
    let positionZ = 0.5;

    if (t < 1.5) {
      // Phase 1: Anticipation (0.0 to 1.5)
      const alpha = t / 1.5;
      rotationX = -Math.PI / 4 - alpha * (Math.PI / 3);
      positionY = 1.2 + alpha * 0.2;
      impactTriggered.current = false;
    } else if (t < 1.7) {
      // Phase 2: Strike (1.5 to 1.7)
      const alpha = (t - 1.5) / 0.2;
      const easedAlpha = alpha * alpha; // Ease in
      rotationX = (-Math.PI / 4 - (Math.PI / 3)) + easedAlpha * (Math.PI * 0.8);
      positionY = 1.4 - easedAlpha * 0.8;

      if (alpha > 0.9 && !impactTriggered.current) {
        onImpact?.();
        impactTriggered.current = true;
      }
    } else if (t < 2.0) {
      // Phase 3: Impact Hold & Vibration (1.7 to 2.0)
      rotationX = (-Math.PI / 4 - (Math.PI / 3)) + (Math.PI * 0.8);
      positionY = 0.6 + Math.sin(t * 100) * 0.02; // Vibration
    } else {
      // Phase 4: Recovery (2.0 to 3.0)
      const alpha = (t - 2.0) / 1.0;
      const startRot = (-Math.PI / 4 - (Math.PI / 3)) + (Math.PI * 0.8);
      rotationX = startRot - alpha * (startRot + Math.PI / 4);
      positionY = 0.6 + alpha * 0.6;
    }

    hammerRef.current.rotation.x = rotationX;
    hammerRef.current.position.y = positionY;
  });

  return (
    <group ref={hammerRef} position={[0.6, 1.2, 0.5]}>
      {/* Hammer Handle */}
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 1.5, 32]} />
        <meshStandardMaterial
          color="#222"
          metalness={1}
          roughness={0.1}
        />
      </mesh>

      {/* Hammer Head - Heavy Obsidian Look */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[0.3, 0.4, 0.6]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={1}
          roughness={0.02}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* Energy Core - Glowing Center */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[0.32, 0.1, 0.42]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={15}
          toneMapped={false}
        />
      </mesh>

      {/* Energy Arcs - Stylized rings */}
      <group position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
              <torusGeometry args={[0.35, 0.015, 16, 64]} />
              <meshStandardMaterial
                color="#ff5a1f"
                emissive="#ff5a1f"
                emissiveIntensity={8}
                transparent
                opacity={0.6}
                toneMapped={false}
              />
          </mesh>
      </group>
    </group>
  );
};

export default EnergyHammer;

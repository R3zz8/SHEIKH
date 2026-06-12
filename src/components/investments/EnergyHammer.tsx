'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

export const EnergyHammer = () => {
  const hammerRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!hammerRef.current || !headRef.current) return;
    const t = state.clock.getElapsedTime();

    // Hammer swing animation - more impactful "hit"
    const swingSpeed = 1.5;
    const cycle = (t * swingSpeed) % (Math.PI * 2);

    // Fast down, slow up
    let swing;
    if (cycle < Math.PI) {
      // Downswing (fast)
      swing = Math.pow(cycle / Math.PI, 2) * Math.PI;
    } else {
      // Upswing (slow)
      swing = Math.PI - (cycle - Math.PI);
    }

    hammerRef.current.rotation.x = -Math.PI / 4 + swing * 0.8;

    // Glowing pulse
    const pulse = 2 + Math.sin(t * 10) * 1.5;
    (headRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
  });

  return (
    <group ref={hammerRef} position={[0.5, 0.8, 0.4]} rotation={[0, -Math.PI / 6, 0]}>
      {/* Handle */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.5, 16]} />
        <meshStandardMaterial color="#222" metalness={0.8} />
      </mesh>

      {/* Hammer Head */}
      <mesh ref={headRef} position={[0, 0.7, 0]}>
        <boxGeometry args={[0.3, 0.4, 0.6]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={2}
          metalness={0.9}
        />
      </mesh>

      {/* Energy Coils */}
      <mesh position={[0, 0.7, 0]}>
        <torusGeometry args={[0.25, 0.02, 16, 32]} />
        <meshStandardMaterial color="#ff060a" emissive="#ff060a" emissiveIntensity={3} />
      </mesh>
    </group>
  );
};

export default EnergyHammer;

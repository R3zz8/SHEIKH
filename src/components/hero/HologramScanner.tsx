'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const HologramScanner = () => {
  const scannerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!scannerRef.current) return;

    const t = state.clock.getElapsedTime();
    const cycle = (t * 0.8) % 2; // Faster, more cinematic cycle
    const yPos = 2.5 - cycle * 2.5; // Wider scan range

    scannerRef.current.position.y = yPos;

    // Fade in/out at the ends of the scan
    const opacity = Math.sin((cycle / 2) * Math.PI);
    const material = scannerRef.current.material;

    if (Array.isArray(material)) {
      material.forEach(m => {
        if (m instanceof THREE.MeshStandardMaterial) m.opacity = opacity * 0.3;
      });
    } else if (material instanceof THREE.MeshStandardMaterial) {
      material.opacity = opacity * 0.3;
    }
  });

  return (
    <mesh ref={scannerRef} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 0.05]} />
      <meshStandardMaterial
        color="#FF060A"
        emissive="#FF060A"
        emissiveIntensity={10}
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
      {/* Secondary wider beam for softer glow */}
      <mesh rotation={[0, 0, 0]} position={[0, 0, 0.01]}>
        <planeGeometry args={[4.2, 0.2]} />
        <meshStandardMaterial
          color="#FF4500"
          emissive="#FF4500"
          emissiveIntensity={2}
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </mesh>
  );
};

export default HologramScanner;

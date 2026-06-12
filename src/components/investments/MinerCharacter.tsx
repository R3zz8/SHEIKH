'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const MinerCharacter = () => {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    // Subtle breathing/idling
    group.current.position.y = Math.sin(t * 0.5) * 0.05;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* Body - stylized cyberpunk silhouette */}
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.3, 1, 4, 16]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Helmet/Head */}
      <mesh position={[0, 1.8, 0.1]} castShadow>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color="#050505" metalness={1} roughness={0} />
      </mesh>

      {/* Visor Glow */}
      <mesh position={[0, 1.85, 0.32]}>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={5}
        />
      </mesh>

      {/* Backpack/Battery Pack */}
      <mesh position={[0, 1.2, -0.3]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.3]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
};

export default MinerCharacter;

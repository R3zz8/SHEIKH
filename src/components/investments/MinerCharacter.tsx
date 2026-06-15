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
      {/* Body - stylized cyberpunk silhouette with high segments */}
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.32, 1, 16, 32]} />
        <meshStandardMaterial
          color="#111"
          metalness={0.95}
          roughness={0.05}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Helmet/Head */}
      <mesh position={[0, 1.8, 0.1]} castShadow>
        <sphereGeometry args={[0.26, 64, 64]} />
        <meshStandardMaterial
          color="#020202"
          metalness={1}
          roughness={0.05}
          envMapIntensity={5}
        />
      </mesh>

      {/* Visor Glow - cinematic glass effect */}
      <mesh position={[0, 1.85, 0.32]}>
        <boxGeometry args={[0.32, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#ff3d00"
          emissive="#ff3d00"
          emissiveIntensity={20}
          toneMapped={false}
        />
      </mesh>

      {/* Character Heart/Power Core */}
      <mesh position={[0, 1.3, 0.25]}>
        <sphereGeometry args={[0.05, 32, 32]} />
        <meshStandardMaterial
          color="#ff060a"
          emissive="#ff060a"
          emissiveIntensity={10}
          toneMapped={false}
        />
      </mesh>

      {/* Backpack/Battery Pack - with glowing vents */}
      <group position={[0, 1.2, -0.3]}>
          <mesh castShadow>
            <boxGeometry args={[0.55, 0.75, 0.35]} />
            <meshStandardMaterial
              color="#0a0a0a"
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[0, 0, -0.18]}>
              <boxGeometry args={[0.4, 0.5, 0.02]} />
              <meshStandardMaterial color="#ff060a" emissive="#ff060a" emissiveIntensity={5} toneMapped={false} />
          </mesh>
      </group>

      {/* Detailed Armature components */}
      {[0.38, -0.38].map((x, i) => (
          <group key={i} position={[x, 1.4, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.25, 32]} />
                  <meshStandardMaterial color="#222" metalness={1} roughness={0.1} />
              </mesh>
              <mesh position={[0, -0.4, 0.1]}>
                  <boxGeometry args={[0.1, 0.6, 0.1]} />
                  <meshStandardMaterial color="#111" metalness={0.9} />
              </mesh>
          </group>
      ))}
    </group>
  );
};

export default MinerCharacter;

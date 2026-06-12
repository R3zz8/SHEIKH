'use client';

import React, { useMemo } from 'react';
import { MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

export const EnvironmentCave = () => {
  const rockGeom = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          color="#050505"
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Abstract Cave Formations */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh
          key={i}
          geometry={rockGeom}
          position={[
            Math.sin(i * 0.5) * 8 + (Math.random() - 0.5) * 2,
            Math.random() * 5,
            Math.cos(i * 0.5) * 8 + (Math.random() - 0.5) * 2
          ]}
          scale={[2 + Math.random() * 3, 5 + Math.random() * 5, 2 + Math.random() * 3]}
          rotation={[Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]}
        >
          <meshStandardMaterial
            color="#0a0a0a"
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
      ))}

      {/* Volumetric Fog Effect (Simplified for Fiber) */}
      <fog attach="fog" args={['#050505', 5, 20]} />
    </group>
  );
};

export default EnvironmentCave;

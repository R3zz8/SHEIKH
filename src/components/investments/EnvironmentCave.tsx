'use client';

import React from 'react';
import * as THREE from 'three';

export const EnvironmentCave = () => {
  return (
    <group>
      {/* Ground - Rough Obsidian/Volcanic surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <planeGeometry args={[100, 100, 128, 128]} />
        <meshStandardMaterial
          color="#020202"
          metalness={1}
          roughness={0.15}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Stylized Rocks/Cave walls */}
      <mesh position={[-5, 2, -10]} castShadow receiveShadow>
          <dodecahedronGeometry args={[5, 2]} />
          <meshStandardMaterial
            color="#050505"
            metalness={1}
            roughness={0.05}
            envMapIntensity={2}
          />
      </mesh>

      <mesh position={[8, 3, -8]} castShadow receiveShadow>
          <icosahedronGeometry args={[4, 2]} />
          <meshStandardMaterial
            color="#050505"
            metalness={1}
            roughness={0.05}
            envMapIntensity={2}
          />
      </mesh>

      {/* Distant fog-like planes for depth */}
      <mesh position={[0, 5, -20]}>
          <planeGeometry args={[100, 20]} />
          <meshStandardMaterial color="#000" transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

export default EnvironmentCave;

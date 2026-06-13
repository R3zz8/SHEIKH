'use client';

import React from 'react';
import * as THREE from 'three';

export const EnvironmentCave = () => {
  return (
    <group>
      {/* Ground - Rough Obsidian/Volcanic surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
        <planeGeometry args={[50, 50, 64, 64]} />
        <meshStandardMaterial
          color="#050505"
          metalness={0.8}
          roughness={0.6}
          roughnessMap={null} // Would use a noise texture if available
        />
      </mesh>

      {/* Stylized Rocks/Cave walls */}
      <mesh position={[-5, 2, -10]} castShadow receiveShadow>
          <dodecahedronGeometry args={[5, 1]} />
          <meshStandardMaterial color="#0a0a0a" metalness={0.9} roughness={0.4} />
      </mesh>

      <mesh position={[8, 3, -8]} castShadow receiveShadow>
          <icosahedronGeometry args={[4, 1]} />
          <meshStandardMaterial color="#080808" metalness={0.9} roughness={0.3} />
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

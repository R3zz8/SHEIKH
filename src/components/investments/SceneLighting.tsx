'use client';

import React from 'react';
import { useHelper } from '@react-three/drei';
import * as THREE from 'three';

export const SceneLighting = () => {
  return (
    <>
      <ambientLight intensity={0.1} />

      {/* Primary Orange Neon Light - Key Light */}
      <pointLight
        position={[5, 4, 3]}
        intensity={15}
        color="#ff5a1f"
        distance={15}
        decay={2}
      />

      {/* Secondary Red Accent Light - Fill Light */}
      <pointLight
        position={[-5, 2, 0]}
        intensity={8}
        color="#ff060a"
        distance={12}
        decay={2}
      />

      {/* Strong Rim Light for Character and Hammer Silhouette */}
      <spotLight
        position={[0, 10, -8]}
        intensity={40}
        color="#ff3d00"
        angle={0.4}
        penumbra={1}
        distance={25}
      />

      {/* Soft Top Down White Rim */}
      <directionalLight
        position={[0, 10, 0]}
        intensity={0.5}
        color="#ffffff"
      />

      {/* Floor Glow from "Cracks" */}
      <rectAreaLight
        width={8}
        height={8}
        color="#ff3d00"
        intensity={3}
        position={[0, -0.4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </>
  );
};

export default SceneLighting;

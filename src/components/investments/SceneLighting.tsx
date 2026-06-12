'use client';

import React from 'react';
import { useHelper } from '@react-three/drei';
import * as THREE from 'three';

export const SceneLighting = () => {
  return (
    <>
      <ambientLight intensity={0.2} />

      {/* Primary Orange Neon Light */}
      <pointLight
        position={[2, 2, 2]}
        intensity={10}
        color="#ff5a1f"
        distance={10}
        decay={2}
      />

      {/* Secondary Red Accent Light */}
      <pointLight
        position={[-2, 1, 0]}
        intensity={5}
        color="#ff060a"
        distance={8}
        decay={2}
      />

      {/* Rim Light for Character */}
      <spotLight
        position={[0, 5, -5]}
        intensity={20}
        color="#ffffff"
        angle={0.3}
        penumbra={1}
        distance={15}
      />

      {/* Floor Glow from "Cracks" */}
      <rectAreaLight
        width={5}
        height={5}
        color="#ff3d00"
        intensity={5}
        position={[0, -0.4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </>
  );
};

export default SceneLighting;

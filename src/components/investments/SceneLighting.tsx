'use client';

import React from 'react';
import { SpotLight } from '@react-three/drei';

export const SceneLighting = () => {
  return (
    <>
      <ambientLight intensity={0.05} />

      {/* Primary Key Light - High Contrast */}
      <spotLight
        position={[10, 10, 10]}
        angle={0.15}
        penumbra={1}
        intensity={20}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Rim Light - Highlights silhouettes */}
      <spotLight
        position={[-10, 5, -5]}
        angle={0.3}
        penumbra={1}
        intensity={25}
        color="#ff3d00"
      />

      {/* Fill Light - Subtle ambient color */}
      <pointLight position={[0, -2, 5]} intensity={5} color="#111" />

      {/* Top Down Dramatic Light */}
      <rectAreaLight
        width={10}
        height={10}
        intensity={2}
        position={[0, 10, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </>
  );
};

export default SceneLighting;

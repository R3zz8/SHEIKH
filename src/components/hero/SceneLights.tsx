'use client';

import React from 'react';

export const SceneLights = () => {
  return (
    <>
      {/* Ambient light for general visibility */}
      <ambientLight intensity={0.2} />

      {/* Directional light for primary shadows and highlights */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        color="#ffffff"
      />

      {/* Rim Light (back-lighting to create a halo effect) */}
      <pointLight
        position={[0, 0, -5]}
        intensity={5}
        color="#FF060A"
        distance={10}
      />

      {/* Accent Lights (colored lights to enhance the cyberpunk feel) */}
      <pointLight
        position={[-5, 2, 2]}
        intensity={2}
        color="#FF4500"
        distance={15}
      />
      <pointLight
        position={[5, -2, 2]}
        intensity={2}
        color="#FF6A00"
        distance={15}
      />

      {/* Top light to highlight the scan effect */}
      <spotLight
        position={[0, 10, 0]}
        angle={0.15}
        penumbra={1}
        intensity={2}
        color="#ffffff"
        castShadow
      />
    </>
  );
};

export default SceneLights;

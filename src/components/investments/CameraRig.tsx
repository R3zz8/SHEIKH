'use client';

import React from 'react';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const CameraRig = () => {
  useFrame((state) => {
    const { x, y } = state.mouse;
    const isMobile = window.innerWidth < 768;

    const targetX = isMobile ? x * 1 : x * 2;
    const targetY = isMobile ? 3 + y * 1 : 2 + y * 1;
    const targetZ = isMobile ? 12 : 8;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.05);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.05);

    state.camera.lookAt(0, 1, 0);
  });

  return (
    <PerspectiveCamera
      makeDefault
      position={[0, 2, 8]}
      fov={40}
      near={0.1}
      far={100}
    />
  );
};

export default CameraRig;

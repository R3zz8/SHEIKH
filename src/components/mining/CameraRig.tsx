'use client';

import React from 'react';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const CameraRig = () => {
  useFrame((state) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    if (!camera.isPerspectiveCamera) return;

    const { x, y } = state.mouse;
    const t = state.clock.getElapsedTime();
    const width = window.innerWidth;
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;

    // Cinematic floating motion
    const floatX = Math.sin(t * 0.5) * 0.15;
    const floatY = Math.cos(t * 0.4) * 0.08;

    // Responsive positioning logic
    let targetX = x * (isMobile ? 0.5 : 1.5) + floatX;
    let targetY = (isMobile ? 3.5 : isTablet ? 2.5 : 1.8) + y * 0.6 + floatY;
    let targetZ = isMobile ? 16 : isTablet ? 12 : 7.5;

    // On mobile, if portrait, we need to back up more to see the scene
    if (isMobile && window.innerHeight > window.innerWidth) {
        targetZ = 18;
        targetY = 4.5;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.03);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.03);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.03);

    // Dynamic FOV for mobile to capture more vertical space
    const targetFOV = isMobile ? 50 : 35;
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFOV, 0.05);
    camera.updateProjectionMatrix();

    // Subtle micro-rotation for "handheld" feel
    camera.rotation.z = Math.sin(t * 0.8) * 0.003;

    camera.lookAt(0, 0.8, 0);
  });

  return (
    <PerspectiveCamera
      makeDefault
      position={[0, 4, 20]}
      fov={45}
      near={0.1}
      far={100}
    />
  );
};

export default CameraRig;

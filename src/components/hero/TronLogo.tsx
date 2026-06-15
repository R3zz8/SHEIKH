'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

export const TronLogo = () => {
  const meshRef = useRef<THREE.Group>(null);

  // Create the TRON logo segments
  // The TRON logo is a triangle split into 3 parts by a Y-shaped gap
  const segments = useMemo(() => {
    const gap = 0.05;

    // Top segment (Triangle)
    const topShape = new THREE.Shape();
    topShape.moveTo(0, 1 - gap);
    topShape.lineTo(-0.7, 0.1);
    topShape.lineTo(0.7, 0.1);
    topShape.closePath();

    // Bottom Left segment
    const bottomLeftShape = new THREE.Shape();
    bottomLeftShape.moveTo(-0.75, 0.05);
    bottomLeftShape.lineTo(-0.866, -0.5);
    bottomLeftShape.lineTo(-0.05, -0.5);
    bottomLeftShape.lineTo(-0.05, 0.05);
    bottomLeftShape.closePath();

    // Bottom Right segment
    const bottomRightShape = new THREE.Shape();
    bottomRightShape.moveTo(0.75, 0.05);
    bottomRightShape.lineTo(0.866, -0.5);
    bottomRightShape.lineTo(0.05, -0.5);
    bottomRightShape.lineTo(0.05, 0.05);
    bottomRightShape.closePath();

    return [topShape, bottomLeftShape, bottomRightShape];
  }, []);

  const extrudeSettings = {
    steps: 1,
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelOffset: 0,
    bevelSegments: 3
  };

  useFrame((state) => {
    if (!meshRef.current) return;

    const t = state.clock.getElapsedTime();

    // Premium floating and rotation (base)
    const baseY = Math.sin(t * 0.3) * 0.15;
    const baseX = Math.cos(t * 0.2) * 0.1;

    // Mouse reactivity (subtle)
    const { x, y } = state.mouse;

    meshRef.current.rotation.y = baseY + (x * 0.2);
    meshRef.current.rotation.x = baseX - (y * 0.2);

    // Breathing animation
    const scale = 1.8 + Math.sin(t * 1.2) * 0.03;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.4}
      floatIntensity={0.4}
    >
      <group ref={meshRef}>
        {segments.map((shape, index) => (
          <mesh key={index} position={[0, 0, -0.075]} castShadow receiveShadow>
            <extrudeGeometry args={[shape, extrudeSettings]} />
            <MeshTransmissionMaterial
              backside
              samples={8}
              resolution={512}
              thickness={0.5}
              roughness={0.1}
              chromaticAberration={0.1}
              anisotropy={0.5}
              distortion={0.3}
              distortionScale={0.5}
              temporalDistortion={0.1}
              transmission={1}
              color="#FF060A"
              attenuationDistance={0.5}
              attenuationColor="#FF060A"
              ior={1.2}
            />
          </mesh>
        ))}

        {/* Glowing Emissive Core Layer */}
        {segments.map((shape, index) => (
          <mesh key={`core-${index}`} position={[0, 0, -0.075]} scale={0.98}>
            <extrudeGeometry args={[shape, extrudeSettings]} />
            <meshStandardMaterial
              color="#FF060A"
              emissive="#FF060A"
              emissiveIntensity={4}
              transparent
              opacity={0.4}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
};

export default TronLogo;

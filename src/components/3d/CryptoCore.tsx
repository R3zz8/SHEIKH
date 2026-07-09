'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Sphere, Ring } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

export interface CryptoCoreProps {
  autoRotate?: boolean;
  intensity?: number;
  enableControls?: boolean;
}

function Core() {
  const ref = useRef<THREE.Group>(null!);
  process.env.NODE_ENV === "development" && console.log('[CryptoCore] Core component mounted');

  useFrame(() => {
    // This log is intentionally commented out as it's too noisy for production,
    // but is useful for debugging.
    // process.env.NODE_ENV === "development" && console.log('[CryptoCore] useFrame tick');
  });

  return (
    <group ref={ref}>
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.8}>
        {/* Core Sphere */}
        <Sphere args={[1.1, 64, 64]}>
          <meshStandardMaterial
            color="#16a34a"
            roughness={0.2}
            metalness={0.6}
            emissive="#22c55e"
            emissiveIntensity={0.4}
          />
        </Sphere>

        {/* Orbit Rings */}
        {[1.8, 2.3, 2.8].map((radius, i) => (
          <Ring
            key={i}
            args={[radius, radius + 0.03, 128]}
            rotation={[
              Math.PI / 2,
              i * 0.6,
              i * 0.3,
            ]}
          >
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={0.6}
              transparent
              opacity={0.7}
            />
          </Ring>
        ))}
      </Float>
    </group>
  );
}

export default function CryptoCore({
  autoRotate = true,
  intensity = 1,
  enableControls = false,
}: CryptoCoreProps) {
  process.env.NODE_ENV === "development" && console.log('[CryptoCore] CryptoCore component mounted');

  return (
    <Canvas
      onCreated={({ gl }) => {
        process.env.NODE_ENV === "development" && console.log('[CryptoCore] Canvas created', gl);
      }}
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.4 * intensity} />
      <pointLight position={[5, 5, 5]} intensity={1.2 * intensity} />
      <pointLight position={[-5, -5, -5]} intensity={0.6 * intensity} />

      <Core />

      <OrbitControls
        enableZoom={enableControls}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
      />
    </Canvas>
  );
}

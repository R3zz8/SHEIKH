'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Sphere, Ring } from '@react-three/drei';
import * as THREE from 'three';

export interface CryptoCoreProps {
  autoRotate?: boolean;
  intensity?: number;
  enableControls?: boolean;
}

function Core() {
  return (
    <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.8}>
      {/* Core Sphere */}
      <Sphere args={[1.1, 64, 64]}>
        <meshPhysicalMaterial
          color="#16a34a"
          roughness={0.2}
          metalness={0.6}
          transmission={0.6}
          thickness={1}
          clearcoat={1}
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
  );
}

export default function CryptoCore({
  autoRotate = true,
  intensity = 1,
  enableControls = false,
}: CryptoCoreProps) {
  return (
    <Canvas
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

      <Environment preset="city" />
    </Canvas>
  );
}

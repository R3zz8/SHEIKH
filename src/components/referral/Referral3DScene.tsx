'use client';
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, PerspectiveCamera } from '@react-three/drei';

function AnimatedSphere() {
  return (
    <Float speed={4} rotationIntensity={1} floatIntensity={2}>
      <Sphere args={[1, 100, 200]} scale={2}>
        <MeshDistortMaterial color="#ff060a" attach="material" distort={0.4} speed={2} roughness={0} />
      </Sphere>
    </Float>
  );
}

export default function Referral3DScene() {
  return (
    <div className="absolute inset-0 z-0 opacity-40">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#ff060a" />
        <Suspense fallback={null}><AnimatedSphere /></Suspense>
      </Canvas>
    </div>
  );
}

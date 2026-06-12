'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const CryptoExplosion = () => {
  const particlesRef = useRef<THREE.Points>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const count = 500;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
    }
    if (ringRef.current) {
      const t = state.clock.getElapsedTime();
      const s = (t % 2) * 5;
      ringRef.current.scale.set(s, s, s);
      (ringRef.current.material as THREE.MeshStandardMaterial).opacity = 1 - (t % 2) / 2;
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* Shockwave Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1, 64]} />
        <meshStandardMaterial
          color="#ff3d00"
          transparent
          opacity={0.5}
          emissive="#ff3d00"
          emissiveIntensity={2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Explosion Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#ff7b00"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Floor Cracks (Simulated with simple glowing lines) */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, (i * Math.PI) / 4]}
          position={[0, 0.01, 0]}
        >
          <planeGeometry args={[4, 0.02]} />
          <meshStandardMaterial color="#ff3d00" emissive="#ff3d00" emissiveIntensity={4} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
};

export default CryptoExplosion;

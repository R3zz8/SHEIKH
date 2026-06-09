'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Ring, Torus } from '@react-three/drei';
import * as THREE from 'three';

export const EnergyRings = () => {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.5; // Clockwise
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.2) * 0.1;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.3; // Counter-clockwise
      ring2Ref.current.rotation.x = Math.PI / 2 + Math.cos(t * 0.2) * 0.1;
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.8; // Faster
      ring3Ref.current.rotation.y = Math.sin(t * 0.5) * 0.1;
    }
  });

  return (
    <group>
      {/* Ring 1: Thin Neon Ring */}
      <group ref={ring1Ref}>
        <Ring args={[2.2, 2.22, 64]} rotation={[0, 0, 0]}>
          <meshStandardMaterial
            color="#FF060A"
            emissive="#FF060A"
            emissiveIntensity={4}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
          />
        </Ring>
      </group>

      {/* Ring 2: Larger Ring */}
      <group ref={ring2Ref}>
        <Torus args={[2.8, 0.01, 16, 100]} rotation={[0, 0, 0]}>
          <meshStandardMaterial
            color="#FF4500"
            emissive="#FF4500"
            emissiveIntensity={2}
            transparent
            opacity={0.3}
          />
        </Torus>
      </group>

      {/* Ring 3: Broken Segmented Ring */}
      <group ref={ring3Ref} rotation={[Math.PI / 2.5, 0, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <Ring
            key={i}
            args={[3.4, 3.45, 64, 1, (i * Math.PI) / 2, Math.PI / 3]}
            rotation={[0, 0, 0]}
          >
            <meshStandardMaterial
              color="#FF6A00"
              emissive="#FF6A00"
              emissiveIntensity={3}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
            />
          </Ring>
        ))}
      </group>
    </group>
  );
};

export default EnergyRings;

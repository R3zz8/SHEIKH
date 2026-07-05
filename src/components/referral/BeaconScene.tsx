'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Float,
  MeshTransmissionMaterial,
  Sparkles,
  PerspectiveCamera,
  Environment,
  Text
} from '@react-three/drei';
import * as THREE from 'three';

/**
 * Crystal Component - A rotating premium crystal with CV monogram inside.
 */
function Crystal({ isHovered }: { isHovered: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isHovered ? 1.5 : 0.5);
      meshRef.current.rotation.z += delta * 0.2;
    }
  });

  const transmissionConfig = {
    backside: true,
    backsideThickness: 0.3,
    thickness: 0.2,
    transmission: 1,
    ior: 1.5,
    chromaticAberration: 0.05,
    anisotropy: 0.1,
    distortion: 0.1,
    distortionScale: 0.2,
    temporalDistortion: 0.1,
    clearcoat: 1,
    attenuationDistance: 0.5,
    attenuationColor: '#ffffff',
    color: '#ff060a',
  };

  return (
    <group>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[1, 0]} />
        <MeshTransmissionMaterial {...transmissionConfig} />
      </mesh>

      {/* Monogram Representation inside Crystal */}
      <Text
        position={[0, 0, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        CV
      </Text>

      {/* Internal Core Glow */}
      <pointLight color="#ff060a" intensity={5} distance={2} />
    </group>
  );
}

/**
 * CryptoSpirit - Energy Mascot
 * Optimized: Uses refs for animations to avoid state re-renders at 60fps.
 */
function CryptoSpirit({ isHovered }: { isHovered: boolean }) {
  const spiritRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const armLRef = useRef<THREE.Mesh>(null);
  const armRRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (spiritRef.current) {
      const time = state.clock.getElapsedTime();

      // Orbit around the crystal
      const radius = 1.8;
      const speed = isHovered ? 1.2 : 0.5;
      spiritRef.current.position.x = Math.cos(time * speed) * radius;
      spiritRef.current.position.z = Math.sin(time * speed) * radius;
      spiritRef.current.position.y = Math.sin(time * 1.5) * 0.3;

      // Look at the center
      spiritRef.current.lookAt(0, 0, 0);

      // Pulse effect
      if (coreRef.current) {
        const pulse = 1 + Math.sin(time * 4) * 0.1;
        coreRef.current.scale.set(pulse, pulse, pulse);
      }

      // "Waving" animation when hovered
      if (isHovered && armRRef.current) {
        armRRef.current.rotation.z = Math.sin(time * 10) * 0.5 + 0.5;
      } else if (armRRef.current) {
        armRRef.current.rotation.z = 0;
      }
    }
  });

  return (
    <group ref={spiritRef}>
      <Float speed={5} rotationIntensity={2} floatIntensity={2}>
        {/* Body - Energy Core */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[0.15, 32, 32]} />
          <meshBasicMaterial color="#ff060a" />
        </mesh>

        {/* Glow */}
        <pointLight color="#ff060a" intensity={2} distance={1} />

        {/* Particle Trail */}
        <Sparkles count={20} scale={0.5} size={1} speed={0.5} color="#ff060a" />

        {/* Elegant "Arms" of energy */}
        <mesh ref={armLRef} position={[0.12, 0, 0]}>
            <capsuleGeometry args={[0.02, 0.1, 4, 8]} />
            <meshBasicMaterial color="#ff060a" transparent opacity={0.6} />
        </mesh>
        <group position={[-0.12, 0, 0]} ref={armRRef}>
            <mesh position={[0, 0.05, 0]}>
                <capsuleGeometry args={[0.02, 0.1, 4, 8]} />
                <meshBasicMaterial color="#ff060a" transparent opacity={0.6} />
            </mesh>
        </group>
      </Float>
    </group>
  );
}

/**
 * Particles Orbit
 */
function EnergyParticles({ color, count = 50, radius = 2, speed = 1 }: { color: string, count?: number, radius?: number, speed?: number }) {
    const points = useMemo(() => {
        const p = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const r = radius + (Math.random() - 0.5) * 0.5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            p[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            p[i * 3 + 2] = r * Math.cos(phi);
        }
        return p;
    }, [count, radius]);

    const ref = useRef<THREE.Points>(null);
    useFrame((state, delta) => {
        if (ref.current) {
            ref.current.rotation.y += delta * speed;
            ref.current.rotation.z += delta * (speed * 0.5);
        }
    });

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={points.length / 3}
                    array={points}
                    itemSize={3}
                    args={[points, 3]}
                />
            </bufferGeometry>
            <pointsMaterial size={0.03} color={color} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
        </points>
    );
}

export default function BeaconScene({ isHovered }: { isHovered: boolean }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={45} />
      <Environment preset="city" />

      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} />

      <Crystal isHovered={isHovered} />

      <CryptoSpirit isHovered={isHovered} />

      <EnergyParticles color="#0066ff" count={60} radius={2.2} speed={0.4} />
      <EnergyParticles color="#cc00ff" count={40} radius={2.5} speed={-0.3} />

      <Sparkles count={100} scale={6} size={0.4} speed={0.2} color="#ffffff" opacity={0.2} />
    </>
  );
}

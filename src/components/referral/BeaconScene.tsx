'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Sparkles,
  PerspectiveCamera,
  Environment,
  Text3D,
  Line
} from '@react-three/drei';
import * as THREE from 'three';

// Pre-create common geometries/materials for performance
const COIN_GEOM = new THREE.CylinderGeometry(1, 1, 0.2, 32);
const USER_GEOM = new THREE.SphereGeometry(0.12, 16, 16);

/**
 * CVCoin Component - A rotating premium coin with CV monogram on both sides.
 */
function CVCoin({ isHovered, isExploding }: { isHovered: boolean; isExploding: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isExploding ? 15 : isHovered ? 2.5 : 0.8);
      meshRef.current.rotation.x = Math.PI / 2; // Keep it upright relative to camera

      if (isExploding) {
        meshRef.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.15);
      } else {
        const targetScale = isHovered ? 1.2 : 1;
        const pulse = 1 + Math.sin(state.clock.getElapsedTime() * 3) * (isHovered ? 0.05 : 0.02);
        meshRef.current.scale.lerp(new THREE.Vector3(targetScale * pulse, targetScale * pulse, targetScale * pulse), 0.1);
      }
    }
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={COIN_GEOM}>
        <meshStandardMaterial color="#ff060a" metalness={0.7} roughness={0.2} />
        {/* Monogram on front */}
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={0.4}
          height={0.05}
          position={[-0.35, 0.11, 0.2]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          CV
          <meshStandardMaterial color="white" metalness={0.8} roughness={0.1} />
        </Text3D>
        {/* Monogram on back */}
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={0.4}
          height={0.05}
          position={[0.35, -0.11, 0.2]}
          rotation={[Math.PI / 2, 0, Math.PI]}
        >
          CV
          <meshStandardMaterial color="white" metalness={0.8} roughness={0.1} />
        </Text3D>
      </mesh>
      <pointLight color="#ff060a" intensity={20} distance={4} />
    </group>
  );
}

/**
 * MiniUser - Representing 3 people orbiting the coin.
 */
function MiniUser({ index, isHovered, isExploding, onPositionUpdate }: {
  index: number;
  isHovered: boolean;
  isExploding: boolean;
  onPositionUpdate: (index: number, pos: THREE.Vector3) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => new THREE.Vector3(), []);

  const orbitRadius = 1.8;
  const angleOffset = (index * (Math.PI * 2)) / 3;

  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.getElapsedTime();
      const orbitSpeed = isExploding ? 0 : (isHovered ? 1.5 : 0.6);

      if (isExploding) {
        ref.current.position.lerp(new THREE.Vector3(0, 0, 0), 0.2);
        ref.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.2);
      } else {
        const angle = time * orbitSpeed + angleOffset;
        const targetX = Math.cos(angle) * orbitRadius;
        const targetZ = Math.sin(angle) * orbitRadius;
        const targetY = Math.sin(time * 2 + index) * 0.3;

        ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, targetX, 0.1);
        ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, targetZ, 0.1);
        ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, 0.1);

        if (coreRef.current) {
          const pulse = (isHovered ? 1.4 : 1.0) + Math.sin(time * 6 + index) * 0.2;
          coreRef.current.scale.set(pulse, pulse, pulse);
        }
      }
      ref.current.getWorldPosition(pos);
      onPositionUpdate(index, pos);
    }
  });

  return (
    <group ref={ref}>
      <mesh ref={coreRef} geometry={USER_GEOM}>
        <meshBasicMaterial color={isHovered ? "#ffffff" : "#ff060a"} />
      </mesh>
      <pointLight color="#ff060a" intensity={isHovered ? 4 : 2} distance={2} />
    </group>
  );
}

/**
 * Connection - A single animated connection line.
 */
function Connection({ targetPos, isHovered }: { targetPos: THREE.Vector3; isHovered: boolean }) {
  const lineRef = useRef<any>(null);
  const center = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame(() => {
    if (lineRef.current) {
      lineRef.current.geometry.setPositions([
        center.x, center.y, center.z,
        targetPos.x, targetPos.y, targetPos.z
      ]);
    }
  });

  return (
    <Line
      ref={lineRef}
      points={[center, targetPos]}
      color="#ff060a"
      lineWidth={isHovered ? 3 : 1}
      transparent
      opacity={isHovered ? 0.8 : 0.4}
    />
  );
}

/**
 * EnergyParticles - Enhanced orbiting particles.
 */
function EnergyParticles({ color, count = 50, radius = 2, speed = 1, isHovered, isExploding }: { color: string; count?: number; radius?: number; speed?: number; isHovered: boolean; isExploding: boolean }) {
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
            const currentSpeed = isExploding ? 25 : (isHovered ? speed * 5 : speed);
            ref.current.rotation.y += delta * currentSpeed;
            ref.current.rotation.z += delta * (currentSpeed * 0.5);

            if (isExploding) {
                ref.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.1);
            } else {
                const targetScale = isHovered ? 1.5 : 1;
                ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
            }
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
            <pointsMaterial size={0.05} color={color} transparent opacity={0.7} blending={THREE.AdditiveBlending} />
        </points>
    );
}

export default function BeaconScene({ isHovered, isExploding }: { isHovered: boolean; isExploding: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const userPositions = useMemo(() => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], []);

  const handlePositionUpdate = (index: number, pos: THREE.Vector3) => {
    if (userPositions[index]) {
      userPositions[index].copy(pos);
    }
  };

  useFrame((state) => {
    if (groupRef.current) {
      if (isHovered && !isExploding) {
        const targetX = (state.mouse.x * 0.6);
        const targetY = (state.mouse.y * 0.6);
        groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.1);
        groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
      } else {
        groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, 0, 0.1);
        groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, 0, 0.1);
      }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={45} />
      <Environment preset="city" />

      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={2} />

      <group ref={groupRef}>
          <CVCoin isHovered={isHovered} isExploding={isExploding} />

          {[...Array(3)].map((_, i) => (
            <MiniUser
              key={i}
              index={i}
              isHovered={isHovered}
              isExploding={isExploding}
              onPositionUpdate={handlePositionUpdate}
            />
          ))}

          {!isExploding && userPositions.map((pos, i) => (
            <Connection key={i} targetPos={pos} isHovered={isHovered} />
          ))}

          <EnergyParticles color="#ff060a" count={120} radius={2.2} speed={0.6} isHovered={isHovered} isExploding={isExploding} />
          <EnergyParticles color="#ffffff" count={40} radius={2.5} speed={-0.4} isHovered={isHovered} isExploding={isExploding} />

          <Sparkles count={isHovered ? 150 : 80} scale={6} size={isHovered ? 2 : 1} speed={isHovered ? 1.5 : 0.5} color="#ffffff" opacity={0.4} />
      </group>
    </>
  );
}

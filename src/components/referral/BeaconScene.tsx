'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  MeshTransmissionMaterial,
  Sparkles,
  PerspectiveCamera,
  Environment,
  Text,
  Line
} from '@react-three/drei';
import * as THREE from 'three';

// Pre-create common geometries/materials for performance
const OCTA_GEOM = new THREE.OctahedronGeometry(1, 0);
const SPHERE_GEOM = new THREE.SphereGeometry(0.08, 16, 16);

/**
 * Crystal Component - A rotating premium crystal with CV monogram inside.
 */
function Crystal({ isHovered, isExploding }: { isHovered: boolean; isExploding: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isExploding ? 10 : isHovered ? 1.5 : 0.5);
      meshRef.current.rotation.z += delta * (isExploding ? 5 : 0.2);

      if (isExploding) {
        meshRef.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.1);
      } else {
        const targetScale = isHovered ? 1.2 : 1;
        const s = 1 + Math.sin(state.clock.getElapsedTime() * 4) * (isHovered ? 0.1 : 0.05);
        meshRef.current.scale.lerp(new THREE.Vector3(targetScale * s, targetScale * s, targetScale * s), 0.1);
      }
    }
  });

  const transmissionConfig = useMemo(() => ({
    backside: true,
    backsideThickness: 0.3,
    thickness: 0.2,
    transmission: 1,
    ior: 1.5,
    chromaticAberration: 0.05,
    anisotropy: 0.1,
    distortion: isHovered ? 0.3 : 0.1,
    distortionScale: 0.2,
    temporalDistortion: 0.1,
    clearcoat: 1,
    attenuationDistance: 0.5,
    attenuationColor: '#ffffff',
    color: '#ff060a',
  }), [isHovered]);

  return (
    <group>
      <mesh ref={meshRef} geometry={OCTA_GEOM}>
        <MeshTransmissionMaterial {...transmissionConfig} />
      </mesh>

      <Text
        position={[0, 0, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
        visible={!isExploding}
      >
        CV
      </Text>

      <pointLight color="#ff060a" intensity={isHovered ? 10 : 5} distance={2} />
    </group>
  );
}

/**
 * MiniUser - Representing people in the referral galaxy.
 */
function MiniUser({ index, isHovered, isExploding }: { index: number; isHovered: boolean; isExploding: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const randomOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  const radius = useMemo(() => 1.5 + Math.random() * 0.5, []);

  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.getElapsedTime();
      const speed = isExploding ? 0 : (isHovered ? 2 : 0.8);

      if (isExploding) {
        ref.current.position.lerp(new THREE.Vector3(0, 0, 0), 0.15);
        ref.current.scale.lerp(new THREE.Vector3(0, 0, 0), 0.2);
      } else {
        const angle = time * speed * (index % 2 === 0 ? 1 : -1) + randomOffset;
        const targetX = Math.cos(angle) * radius;
        const targetZ = Math.sin(angle) * radius;
        const targetY = Math.sin(time * 2 + index) * 0.5;

        ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, targetX, 0.1);
        ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, targetZ, 0.1);
        ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, 0.1);

        if (coreRef.current) {
            const pulse = 1 + Math.sin(time * 5 + index) * 0.2;
            coreRef.current.scale.set(pulse, pulse, pulse);
        }
      }
    }
  });

  return (
    <group ref={ref}>
      <mesh ref={coreRef} geometry={SPHERE_GEOM}>
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight color="#ff060a" intensity={1} distance={0.5} />
    </group>
  );
}

/**
 * BlockchainConnections - Connection lines between users.
 */
function BlockchainConnections({ isHovered, isExploding }: { isHovered: boolean; isExploding: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const count = 12;

    useFrame((state, delta) => {
        if (ref.current) {
            ref.current.rotation.y += delta * (isHovered ? 1 : 0.3);
            ref.current.visible = !isExploding;
            if (isHovered) {
                ref.current.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), 0.1);
            } else {
                ref.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
            }
        }
    });

    const lines = useMemo(() => {
        const l = [];
        for (let i = 0; i < count; i++) {
            const start = new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4
            ).normalize().multiplyScalar(1.5);
            const end = new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4
            ).normalize().multiplyScalar(1.5);
            l.push({ start, end });
        }
        return l;
    }, []);

    return (
        <group ref={ref}>
            {lines.map((line, i) => (
                <Line
                    key={i}
                    points={[line.start, line.end]}
                    color="#ff060a"
                    lineWidth={isHovered ? 2 : 0.5}
                    transparent
                    opacity={isHovered ? 0.8 : 0.2}
                />
            ))}
        </group>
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
            const currentSpeed = isExploding ? 20 : (isHovered ? speed * 3 : speed);
            ref.current.rotation.y += delta * currentSpeed;
            ref.current.rotation.z += delta * (currentSpeed * 0.5);

            if (isExploding) {
                ref.current.scale.addScalar(delta * 10);
                if (ref.current.material instanceof THREE.PointsMaterial) {
                    ref.current.material.opacity -= delta * 2;
                }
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
            <pointsMaterial size={0.03} color={color} transparent opacity={0.6} blending={THREE.AdditiveBlending} />
        </points>
    );
}

export default function BeaconScene({ isHovered, isExploding }: { isHovered: boolean; isExploding: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current && isHovered) {
        // Parallax / Magnetic effect
        const targetX = (state.mouse.x * 0.5);
        const targetY = (state.mouse.y * 0.5);
        groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.1);
        groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    } else if (groupRef.current) {
        groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, 0, 0.1);
        groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, 0, 0.1);
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={45} />
      <Environment preset="city" />

      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} />

      <group ref={groupRef}>
          <Crystal isHovered={isHovered} isExploding={isExploding} />

          {[...Array(8)].map((_, i) => (
            <MiniUser key={i} index={i} isHovered={isHovered} isExploding={isExploding} />
          ))}

          <BlockchainConnections isHovered={isHovered} isExploding={isExploding} />

          <EnergyParticles color="#ff060a" count={100} radius={2} speed={0.5} isHovered={isHovered} isExploding={isExploding} />
          <EnergyParticles color="#0066ff" count={60} radius={2.2} speed={0.4} isHovered={isHovered} isExploding={isExploding} />
          <EnergyParticles color="#cc00ff" count={40} radius={2.5} speed={-0.3} isHovered={isHovered} isExploding={isExploding} />

          <Sparkles count={isHovered ? 200 : 100} scale={6} size={isHovered ? 1.5 : 0.8} speed={isHovered ? 1 : 0.4} color="#ffffff" opacity={0.2} />
      </group>
    </>
  );
}

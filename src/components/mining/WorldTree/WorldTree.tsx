'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, MeshWobbleMaterial, Torus, Instances, Instance, Stars } from '@react-three/drei';
import * as THREE from 'three';

export type EvolutionState = 'Seed' | 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Obsidian' | 'Genesis' | 'Eternal';

interface WorldTreeProps {
  state: EvolutionState;
}

const EVOLUTION_THEMES: Record<EvolutionState, {
  primary: string;
  secondary: string;
  glow: string;
  complexity: number;
}> = {
  Seed: { primary: '#00ffff', secondary: '#0066ff', glow: '#00ffff', complexity: 0 },
  Bronze: { primary: '#cd7f32', secondary: '#8b4513', glow: '#ff6a00', complexity: 1 },
  Silver: { primary: '#c0c0c0', secondary: '#707070', glow: '#ffffff', complexity: 2 },
  Gold: { primary: '#ffd700', secondary: '#daa520', glow: '#ffae00', complexity: 3 },
  Diamond: { primary: '#b9f2ff', secondary: '#00ccff', glow: '#00ccff', complexity: 4 },
  Obsidian: { primary: '#1a1a1a', secondary: '#4b0082', glow: '#9d00ff', complexity: 5 },
  Genesis: { primary: '#ffffff', secondary: '#00ffcc', glow: '#00ffcc', complexity: 6 },
  Eternal: { primary: '#ff0000', secondary: '#000000', glow: '#ff0000', complexity: 7 },
};

export const WorldTree = ({ state }: WorldTreeProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const theme = EVOLUTION_THEMES[state];

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.05;

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.2;
      ringRef.current.rotation.x = Math.sin(t * 0.1) * 0.2;
    }
  });

  // Reusable geometry and material for branch meshes
  const octaGeom = useMemo(() => new THREE.OctahedronGeometry(0.15, 0), []);
  const branchMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: theme.primary,
      emissive: theme.glow,
      emissiveIntensity: 2,
      transparent: true,
      opacity: 0.8,
    });
  }, [theme.primary, theme.glow]);

  // Procedural Branches/Leaves based on complexity
  const branches = useMemo(() => {
    if (theme.complexity === 0) return null;

    const items = [];
    const count = theme.complexity * 12;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;

      const r = 1.5 + theme.complexity * 0.3;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) + 1;
      const z = r * Math.cos(phi);

      items.push(
        <Float key={i} speed={1 + Math.random()} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh
            position={[x, y, z]}
            geometry={octaGeom}
            material={branchMaterial}
          />
        </Float>
      );
    }
    return items;
  }, [theme, octaGeom, branchMaterial]);

  return (
    <group ref={groupRef}>
      {/* Central Core */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <Sphere args={[0.8, 64, 64]}>
          <MeshDistortMaterial
            color={theme.primary}
            emissive={theme.glow}
            emissiveIntensity={theme.complexity > 0 ? 2 : 5}
            distort={0.3}
            speed={1.5}
            roughness={0}
            metalness={1}
          />
        </Sphere>
      </Float>

      {/* Atmospheric Glow */}
      <Sphere args={[1.2, 32, 32]}>
        <meshBasicMaterial color={theme.glow} transparent opacity={0.05} side={THREE.BackSide} />
      </Sphere>

      {/* Roots System (Visible from Sapling/Bronze onwards) */}
      {theme.complexity >= 1 && (
        <group position={[0, -0.8, 0]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[Math.PI / 2, 0, (i * Math.PI) / 2]}>
              <torusGeometry args={[1.5, 0.02, 16, 100, Math.PI / 2]} />
              <meshStandardMaterial color={theme.glow} emissive={theme.glow} emissiveIntensity={2} />
            </mesh>
          ))}
        </group>
      )}

      {/* Crystal Leaves / Branches */}
      {branches}

      {/* Genesis & Eternal Rings */}
      {theme.complexity >= 6 && (
        <group ref={ringRef}>
          <Torus args={[4, 0.05, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              color={theme.complexity >= 7 ? theme.primary : "#00ffcc"}
              emissive={theme.complexity >= 7 ? theme.glow : "#00ffcc"}
              emissiveIntensity={10}
            />
          </Torus>
          <Torus args={[4.5, 0.02, 16, 100]} rotation={[Math.PI / 2.2, 0.5, 0]}>
            <meshStandardMaterial
              color={theme.complexity >= 7 ? theme.primary : "#ffffff"}
              emissive={theme.complexity >= 7 ? theme.glow : "#ffffff"}
              emissiveIntensity={5}
              transparent
              opacity={0.5}
            />
          </Torus>
          {theme.complexity >= 7 && (
            <Torus args={[5, 0.01, 16, 100]} rotation={[Math.PI / 4, 0.5, 0]}>
              <meshStandardMaterial color={theme.glow} emissive={theme.glow} emissiveIntensity={15} />
            </Torus>
          )}
        </group>
      )}

      {/* Environmental Particles */}
      {theme.complexity >= 2 && <Stars radius={10} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}
    </group>
  );
};

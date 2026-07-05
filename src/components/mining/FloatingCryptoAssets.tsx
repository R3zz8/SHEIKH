'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const ASSETS = [
  { name: 'TRON', color: '#ff060a', symbol: 'TRX' },
  { name: 'BTC', color: '#f7931a', symbol: 'BTC' },
  { name: 'ETH', color: '#627eea', symbol: 'ETH' },
  { name: 'USDT', color: '#26a17b', symbol: 'USDT' },
  { name: 'SOL', color: '#14f195', symbol: 'SOL' },
  { name: 'ADA', color: '#0033ad', symbol: 'ADA' },
];

const CryptoCoin = ({ position, color, symbol, index }: any) => {
  const ref = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const rotationSpeed = useMemo(() => 0.01 + Math.random() * 0.02, []);
  const floatSpeed = useMemo(() => 0.5 + Math.random() * 1, []);
  const floatIntensity = useMemo(() => 0.2 + Math.random() * 0.5, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() + index * 10;
    ref.current.rotation.y += rotationSpeed;
    ref.current.rotation.z = Math.sin(t * 0.5) * 0.1;

    if (coreRef.current) {
        const intensity = 2.0 + Math.sin(t * 10) * 1.0;
        (coreRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
    }
  });

  return (
    <Float speed={floatSpeed} rotationIntensity={0.5} floatIntensity={floatIntensity}>
      <group ref={ref} position={position}>
        {/* Transparent Crystal Body */}
        <mesh castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.06, 32]} />
          <meshStandardMaterial
            color={color}
            metalness={0.9}
            roughness={0.05}
            transparent
            opacity={0.6}
            envMapIntensity={2}
          />
        </mesh>

        {/* Glowing Inner Core */}
        <mesh ref={coreRef}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 32]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={4}
                toneMapped={false}
            />
        </mesh>

        {/* Outer Tech Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.012, 16, 64]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={10}
                toneMapped={false}
            />
        </mesh>

        {/* Stylized Tech Detail (Boxes representing data bits) */}
        {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 0.18, 0.04, Math.sin(i * Math.PI / 2) * 0.18]}>
                <boxGeometry args={[0.04, 0.01, 0.04]} />
                <meshStandardMaterial color="white" emissive="white" emissiveIntensity={5} toneMapped={false} />
            </mesh>
        ))}
      </group>
    </Float>
  );
};

export const FloatingCryptoAssets = () => {
  return (
    <group position={[0, 0, 0]}>
      {ASSETS.map((asset, i) => {
        const angle = (i / ASSETS.length) * Math.PI * 2;
        const radius = 4.5 + Math.sin(i * 1.5) * 0.8;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius - 1;
        const y = 1.8 + Math.cos(i * 0.8) * 1.2;

        return (
          <CryptoCoin
            key={asset.name}
            index={i}
            color={asset.color}
            symbol={asset.symbol}
            position={[x, y, z]}
          />
        );
      })}
    </group>
  );
};

export default FloatingCryptoAssets;

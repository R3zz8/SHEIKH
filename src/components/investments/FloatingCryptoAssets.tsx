'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { MINING_COLORS } from './MiningConstants';

const ASSETS = [
  { name: 'TRON', color: '#ff060a', symbol: 'TRX' },
  { name: 'BTC', color: '#f7931a', symbol: '₿' },
  { name: 'ETH', color: '#627eea', symbol: 'Ξ' },
  { name: 'USDT', color: '#26a17b', symbol: '₮' },
  { name: 'XRP', color: '#23292f', symbol: 'X' },
  { name: 'DOGE', color: '#c2a633', symbol: 'Ð' },
  { name: 'SOL', color: '#14f195', symbol: 'S' },
  { name: 'ADA', color: '#0033ad', symbol: 'A' },
  { name: 'SHIB', color: '#ffa500', symbol: '🐕' },
];

const CryptoCoin = ({ position, color, symbol, index }: any) => {
  const ref = useRef<THREE.Group>(null);

  // Random speeds for rotation and float
  const rotationSpeed = useMemo(() => 0.01 + Math.random() * 0.02, []);
  const floatSpeed = useMemo(() => 0.5 + Math.random() * 1, []);
  const floatIntensity = useMemo(() => 0.2 + Math.random() * 0.5, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() + index * 10;

    // Smooth natural rotation
    ref.current.rotation.y += rotationSpeed;
    ref.current.rotation.z = Math.sin(t * 0.5) * 0.1;

    // Holographic flicker
    const intensity = 0.5 + Math.sin(t * 20) * 0.2;
    (ref.current.children[0] as any).material.emissiveIntensity = intensity;
  });

  return (
    <Float speed={floatSpeed} rotationIntensity={0.5} floatIntensity={floatIntensity}>
      <group ref={ref} position={position}>
        {/* The Coin Body */}
        <mesh castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.04, 32]} />
          <meshStandardMaterial
            color={color}
            metalness={0.9}
            roughness={0.1}
            emissive={color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Glow Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.26, 0.01, 16, 48]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
        </mesh>

        <Text
          position={[0, 0, 0.03]}
          fontSize={0.15}
          color="white"
          font="/fonts/Inter-Bold.woff" // Assuming Inter is available or fallback
          anchorX="center"
          anchorY="middle"
        >
          {symbol}
        </Text>
        <Text
          position={[0, 0, -0.03]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.15}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {symbol}
        </Text>
      </group>
    </Float>
  );
};

export const FloatingCryptoAssets = () => {
  return (
    <group position={[0, 0, 0]}>
      {ASSETS.map((asset, i) => {
        // Distribute in a semi-circle around the mining area
        const angle = (i / ASSETS.length) * Math.PI * 1.2 - Math.PI * 0.6;
        const radius = 3 + Math.random() * 2;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius - 2;
        const y = 0.5 + Math.random() * 2;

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

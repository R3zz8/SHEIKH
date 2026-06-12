'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';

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

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() + index;
    ref.current.rotation.y += 0.01;
    ref.current.position.y += Math.sin(t) * 0.002;
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1}>
      <group ref={ref} position={position}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
          <meshStandardMaterial
            color={color}
            metalness={0.8}
            roughness={0.2}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
        <Text
          position={[0, 0, 0.03]}
          fontSize={0.2}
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
    <group position={[2, 1.5, -2]}>
      {ASSETS.map((asset, i) => (
        <CryptoCoin
          key={asset.name}
          index={i}
          color={asset.color}
          symbol={asset.symbol}
          position={[
            Math.sin(i * 0.7) * 2.5,
            Math.cos(i * 0.7) * 2,
            (Math.random() - 0.5) * 2
          ]}
        />
      ))}
    </group>
  );
};

export default FloatingCryptoAssets;

'use client';

import React, { useState, useCallback } from 'react';
import { Environment } from '@react-three/drei';
import SceneLighting from './SceneLighting';
import EnvironmentCave from './EnvironmentCave';
import MinerCharacter from './MinerCharacter';
import EnergyHammer from './EnergyHammer';
import FloatingCryptoAssets from './FloatingCryptoAssets';
import CryptoExplosion from './CryptoExplosion';
import ParticleField from './ParticleField';
import CameraRig from './CameraRig';
import PostProcessing from './PostProcessing';

export const MiningScene = () => {
  const [impactId, setImpactId] = useState(0);

  const handleImpact = useCallback(() => {
    setImpactId(prev => prev + 1);
  }, []);

  return (
    <>
      <color attach="background" args={['#050505']} />

      {/* Luxury PBR environment reflections */}
      <Environment preset="city" />

      <CameraRig />
      <SceneLighting />

      <group position={[0, 0, 0]}>
        <EnvironmentCave />
        <MinerCharacter />
        <EnergyHammer onImpact={handleImpact} />

        <FloatingCryptoAssets />
        {impactId > 0 && <CryptoExplosion key={impactId} />}
        <ParticleField count={800} />
      </group>

      <PostProcessing />
    </>
  );
};

export default MiningScene;

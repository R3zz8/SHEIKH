'use client';

import React, { Suspense } from 'react';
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
  return (
    <>
      <color attach="background" args={['#050505']} />

      <CameraRig />
      <SceneLighting />

      <Suspense fallback={null}>
        <group position={[0, 0, 0]}>
          <EnvironmentCave />
          <MinerCharacter />
          <EnergyHammer />
          <FloatingCryptoAssets />
          <CryptoExplosion />
          <ParticleField count={1500} />
        </group>

        <Environment files="/assets/hdri/potsdamer_platz_1k.hdr" />
      </Suspense>

      <PostProcessing />
    </>
  );
};

export default MiningScene;

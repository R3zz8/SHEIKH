'use client';

import React from 'react';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';

export const PostProcessing = () => {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        luminanceThreshold={0.5}
        mipmapBlur
        intensity={0.8}
        radius={0.5}
      />
      <Noise opacity={0.03} />
      <Vignette eskil={false} offset={0.3} darkness={0.8} />
    </EffectComposer>
  );
};

export default PostProcessing;

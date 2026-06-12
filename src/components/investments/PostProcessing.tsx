'use client';

import React from 'react';
import * as THREE from 'three';
import { Bloom, EffectComposer, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export const PostProcessing = () => {
  return (
    // @ts-ignore - disableNormalPass is valid in some versions but missing in types
    <EffectComposer disableNormalPass>
      <Bloom
        luminanceThreshold={0.2}
        mipmapBlur
        intensity={1.2}
        radius={0.4}
      />
      <Noise opacity={0.05} />
      <Vignette eskil={false} offset={0.1} darkness={1.1} />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new THREE.Vector2(0.001, 0.001)}
      />
    </EffectComposer>
  );
};

export default PostProcessing;

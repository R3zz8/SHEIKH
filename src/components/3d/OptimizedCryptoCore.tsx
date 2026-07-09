'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import ErrorBoundary from '../ErrorBoundary';
import { type CryptoCoreProps } from './CryptoCore';

const CryptoCore3D = dynamic<CryptoCoreProps>(() => import('./CryptoCore'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-emerald-700 font-medium">
          Loading Secure Mining Core...
        </p>
      </div>
    </div>
  ),
});

interface Props {
  height?: string;
  autoRotate?: boolean;
  intensity?: number;
  className?: string;
  posterImage?: string;
  enableControls?: boolean;
}

export default function OptimizedCryptoCore({
  height = '500px',
  autoRotate = true,
  intensity = 1.2,
  className = '',
  posterImage = '/crypto-core-poster.jpg',
  enableControls = false,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
     // process.env.NODE_ENV === "development" && console.log('[OptimizedCryptoCore] Component mounted');
    // Check for WebGL support
    const canvas = document.createElement('canvas');
    const supportsWebGL = !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
     // process.env.NODE_ENV === "development" && console.log('[OptimizedCryptoCore] WebGL supported:', supportsWebGL);
    if (!supportsWebGL) {
      console.warn("WebGL is not supported on this device.");
      setIsWebGLSupported(false);
    }

    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.isIntersecting) {
           // process.env.NODE_ENV === "development" && console.log('[OptimizedCryptoCore] Component is intersecting, setting visible.');
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const shouldRender3D = visible && isWebGLSupported;
   // process.env.NODE_ENV === "development" && console.log(`[OptimizedCryptoCore] Rendering conditions: visible=${visible}, isWebGLSupported=${isWebGLSupported}, shouldRender3D=${shouldRender3D}`);

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ height }}
    >
      {!shouldRender3D && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl">
          <Image
            src={posterImage}
            alt="Secure Crypto Mining Core"
            fill
            className="object-cover"
            priority
          />
          {!isWebGLSupported && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
               <p className="text-white text-center p-4">3D visualization is not supported on your browser.</p>
            </div>
          )}
        </div>
      )}

      {shouldRender3D && (
        <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl">
           <ErrorBoundary fallback={
            <div className="w-full h-full bg-red-100 flex items-center justify-center rounded-2xl">
              <p className="text-red-700">3D model failed to load.</p>
            </div>
          }>
            <CryptoCore3D
              autoRotate={autoRotate}
              intensity={intensity}
              enableControls={enableControls}
            />
          </ErrorBoundary>
        </div>
      )}

      {/* Luxury glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-6 right-6 w-20 h-20 bg-green-400/20 blur-2xl rounded-full" />
        <div className="absolute bottom-6 left-6 w-16 h-16 bg-emerald-400/20 blur-xl rounded-full" />
      </div>
    </div>
  );
}

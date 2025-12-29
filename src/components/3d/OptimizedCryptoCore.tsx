'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { type CryptoCoreProps } from './CryptoCore';

const CryptoCore3D = dynamic<CryptoCoreProps>(() => import('./CryptoCore'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-emerald-700 font-medium">
          Loading Secure Investment Core...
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
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible(true),
      { rootMargin: '120px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ height }}
    >
      {!visible && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl">
          <Image
            src={posterImage}
            alt="Secure Crypto Investment Core"
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {visible && (
        <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl">
          <CryptoCore3D
            autoRotate={autoRotate}
            intensity={intensity}
            enableControls={enableControls}
          />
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

'use client';

import React, { Component, type ErrorInfo, type ReactNode, useEffect, useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMarket } from '@/lib/market/market-provider';
import * as THREE from 'three';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class LocalErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    process.env.NODE_ENV === 'development' && console.error("Crypto Guardian local error:", error, errorInfo);
  }

  public override render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-6 rounded-2xl bg-[#0a0a0a]/40 border border-white/5 backdrop-blur-3xl text-center">
          <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">COGNITIVE VISUALIZER OFFLINE</p>
          <p className="text-gray-500 text-[11px]">Crypto Guardian is temporarily in power-saving mode.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

// Stylized glowing extruded vector logo "CV"
const CVEmblem = ({ pulseIntensity = 1.0, hoverProgress = 0.0, dataPulseActive = false }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseLerpRef = useRef(1.0);

  useFrame((state) => {
    if (groupRef.current) {
      // Subtle core vibration
      const vibe = Math.sin(state.clock.getElapsedTime() * 12) * 0.003;
      groupRef.current.position.y = 0.55 + vibe;

      // Pulse scaling animation upon new market data
      const targetPulse = dataPulseActive ? 1.25 : 1.0;
      pulseLerpRef.current = THREE.MathUtils.lerp(pulseLerpRef.current, targetPulse, 0.08);
      groupRef.current.scale.setScalar(0.85 * pulseLerpRef.current);
    }
  });

  // High-fidelity Extrude Shapes
  const cShape = useMemo(() => {
    const shape = new THREE.Shape();
    // CCW path for a futuristic blocky C
    shape.moveTo(0.12, 0.12);
    shape.lineTo(-0.12, 0.12);
    shape.lineTo(-0.12, -0.12);
    shape.lineTo(0.12, -0.12);
    shape.lineTo(0.12, -0.05);
    shape.lineTo(-0.05, -0.05);
    shape.lineTo(-0.05, 0.05);
    shape.lineTo(0.12, 0.05);
    shape.closePath();
    return shape;
  }, []);

  const vShape = useMemo(() => {
    const shape = new THREE.Shape();
    // CCW path for a flaring V that converges cleanly at the bottom
    shape.moveTo(-0.02, -0.12);
    shape.lineTo(0.02, -0.12);
    shape.lineTo(0.14, 0.12);
    shape.lineTo(0.07, 0.12);
    shape.lineTo(0, -0.02);
    shape.lineTo(-0.07, 0.12);
    shape.lineTo(-0.14, 0.12);
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = useMemo(() => ({
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.006,
    bevelSegments: 3,
    steps: 1
  }), []);

  // Emissive and highly reflective metallic material for CV emblem (Orange-red glowing energy)
  const glowMaterial = useMemo(() => {
    const intensityFactor = dataPulseActive ? 8.0 : 4.5;
    return new THREE.MeshStandardMaterial({
      color: '#ff3a00',
      emissive: '#ff1a00',
      emissiveIntensity: (intensityFactor + hoverProgress * 2.5) * pulseIntensity,
      roughness: 0.05, // Smooth for stunning specular highlights on beveled edges
      metalness: 0.95, // Deep metallic presence
    });
  }, [pulseIntensity, hoverProgress, dataPulseActive]);

  useEffect(() => {
    return () => {
      glowMaterial.dispose();
    };
  }, [glowMaterial]);

  return (
    <group ref={groupRef} position={[0, 0.55, 0.65]} scale={[0.85, 0.85, 0.85]}>
      {/* "C" Shape */}
      <mesh position={[-0.18, 0, 0]} material={glowMaterial}>
        <extrudeGeometry args={[cShape, extrudeSettings]} />
      </mesh>

      {/* "V" Shape */}
      <mesh position={[0.18, 0, 0]} material={glowMaterial}>
        <extrudeGeometry args={[vShape, extrudeSettings]} />
      </mesh>
    </group>
  );
};

// Physical Head Mesh
const GuardianHead = ({
  pulseIntensity = 1.0,
  hoverProgress = 0.0,
  prefersReducedMotion = false,
  isHovered = false,
  isBullish = false,
  dataPulseActive = false
}) => {
  const headGroupRef = useRef<THREE.Group>(null);
  const scanLineRef = useRef<THREE.Mesh>(null);
  const rotationLerp = useRef({ x: 0, y: 0 });

  // Memoize materials for performance and proper disposal
  const carbonMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#08080a',
    roughness: 0.18,
    metalness: 0.85,
  }), []);

  const titaniumMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#25252c',
    roughness: 0.3,
    metalness: 0.9,
  }), []);

  const blackGlossyMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#010101',
    roughness: 0.05,
    metalness: 0.95,
  }), []);

  const chromeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#d0d0d8',
    roughness: 0.08,
    metalness: 1.0,
  }), []);

  // Eye glows slightly greener/emerald if bullish, deeper red if bearish/neutral
  const eyeMaterial = useMemo(() => {
    const eyeColor = isBullish ? '#00ffaa' : '#ff0000';
    const eyeEmissive = isBullish ? '#00ff44' : '#ff0000';
    return new THREE.MeshStandardMaterial({
      color: eyeColor,
      emissive: eyeEmissive,
      emissiveIntensity: (2.0 + hoverProgress * 1.5) * pulseIntensity,
      roughness: 0.1,
      metalness: 0.9,
    });
  }, [pulseIntensity, hoverProgress, isBullish]);

  const scannerMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ff2600',
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  }), []);

  useEffect(() => {
    return () => {
      carbonMaterial.dispose();
      titaniumMaterial.dispose();
      blackGlossyMaterial.dispose();
      chromeMaterial.dispose();
      eyeMaterial.dispose();
      scannerMaterial.dispose();
    };
  }, [carbonMaterial, titaniumMaterial, blackGlossyMaterial, chromeMaterial, eyeMaterial, scannerMaterial]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // 1. Scanner Line Animation (every 8-10 seconds, e.g. 9 seconds cycle)
    if (scanLineRef.current) {
      if (prefersReducedMotion) {
        scanLineRef.current.position.y = 999; // Hide completely
      } else {
        const scanProgress = t % 9.0; // 9 seconds loop
        if (scanProgress < 2.5) {
          const ratio = scanProgress / 2.5; // 0 to 1
          scanLineRef.current.position.y = 0.82 - ratio * 1.64; // Traverse from top of helmet to chin area
        } else {
          scanLineRef.current.position.y = 999; // Out of sight
        }
      }
    }

    if (!headGroupRef.current) return;

    // 2. Cursor tracking + Idle breath rotation
    if (prefersReducedMotion) {
      // Strictly minimal static breathing, no tracking
      headGroupRef.current.position.y = Math.sin(t * 0.8) * 0.005;
      headGroupRef.current.rotation.y = 0;
      headGroupRef.current.rotation.x = 0;
    } else {
      // Compute target rotations
      let targetX = 0;
      let targetY = 0;

      if (isHovered) {
        // Approach state: slowly track pointer up to max 10 degrees (0.175 radians)
        targetX = -state.pointer.y * 0.175;
        targetY = state.pointer.x * 0.175;
      } else {
        // Idle state: slow breathing/waving (max 3 degrees = 0.05 radians)
        targetX = Math.cos(t * 0.8) * 0.015;
        targetY = Math.sin(t * 0.6) * 0.04;
      }

      // Smooth lerp to prevent jarring snaps
      rotationLerp.current.x = THREE.MathUtils.lerp(rotationLerp.current.x, targetX, 0.06);
      rotationLerp.current.y = THREE.MathUtils.lerp(rotationLerp.current.y, targetY, 0.06);

      headGroupRef.current.rotation.x = rotationLerp.current.x;
      headGroupRef.current.rotation.y = rotationLerp.current.y;
      headGroupRef.current.position.y = Math.sin(t * 1.5) * 0.02;
    }
  });

  return (
    <group ref={headGroupRef}>
      {/* Helmet Main Dome */}
      <mesh material={carbonMaterial}>
        <sphereGeometry args={[0.75, 32, 32]} />
      </mesh>

      {/* Face Visor / Eyes Frame */}
      <mesh position={[0, 0, 0.15]} material={blackGlossyMaterial}>
        <boxGeometry args={[0.9, 0.28, 0.65]} />
      </mesh>

      {/* Eyes: Glowing Narrow Slits */}
      <group position={[0, 0, 0.46]}>
        {/* Left eye */}
        <mesh position={[-0.2, 0.02, 0]} material={eyeMaterial}>
          <boxGeometry args={[0.18, 0.022, 0.05]} />
        </mesh>
        {/* Right eye */}
        <mesh position={[0.2, 0.02, 0]} material={eyeMaterial}>
          <boxGeometry args={[0.18, 0.022, 0.05]} />
        </mesh>
      </group>

      {/* Holographic CV Emblem */}
      <CVEmblem pulseIntensity={pulseIntensity} hoverProgress={hoverProgress} dataPulseActive={dataPulseActive} />

      {/* Cheek / Ear Guards (Brushed Titanium panels) */}
      <mesh position={[-0.72, -0.15, 0.1]} rotation={[0, 0.2, 0.15]} material={titaniumMaterial}>
        <boxGeometry args={[0.16, 0.45, 0.4]} />
      </mesh>
      <mesh position={[0.72, -0.15, 0.1]} rotation={[0, -0.2, -0.15]} material={titaniumMaterial}>
        <boxGeometry args={[0.16, 0.45, 0.4]} />
      </mesh>

      {/* Chin Guard (Sleek Chrome trimmed) */}
      <mesh position={[0, -0.52, 0.35]} rotation={[0.25, 0, 0]} material={blackGlossyMaterial}>
        <boxGeometry args={[0.42, 0.18, 0.35]} />
      </mesh>
      <mesh position={[0, -0.52, 0.5]} rotation={[0.25, 0, 0]} material={chromeMaterial}>
        <boxGeometry args={[0.3, 0.03, 0.05]} />
      </mesh>

      {/* Forehead Crest Panel */}
      <mesh position={[0, 0.5, 0.2]} rotation={[-0.2, 0, 0]} material={titaniumMaterial}>
        <boxGeometry args={[0.28, 0.45, 0.62]} />
      </mesh>

      {/* Scanning Holographic Laser Ring */}
      <mesh ref={scanLineRef} position={[0, 999, 0.15]} rotation={[Math.PI / 2, 0, 0]} material={scannerMaterial}>
        <torusGeometry args={[0.76, 0.012, 8, 32]} />
      </mesh>

      {/* Neck Joint */}
      <mesh position={[0, -0.85, -0.05]} material={titaniumMaterial}>
        <cylinderGeometry args={[0.24, 0.28, 0.35, 16]} />
      </mesh>

      {/* Shoulders / Collar assembly */}
      <group position={[0, -1.3, -0.1]}>
        {/* Shoulder Base */}
        <mesh material={carbonMaterial}>
          <boxGeometry args={[1.9, 0.42, 0.75]} />
        </mesh>
        {/* Chrome Collar Edge */}
        <mesh position={[0, 0.2, 0]} material={chromeMaterial}>
          <boxGeometry args={[1.5, 0.04, 0.58]} />
        </mesh>
        {/* Dark Left Shoulder Pad */}
        <mesh position={[-1.0, -0.1, 0.05]} rotation={[0, 0, 0.1]} material={titaniumMaterial}>
          <boxGeometry args={[0.4, 0.32, 0.65]} />
        </mesh>
        {/* Dark Right Shoulder Pad */}
        <mesh position={[1.0, -0.1, 0.05]} rotation={[0, 0, -0.1]} material={titaniumMaterial}>
          <boxGeometry args={[0.4, 0.32, 0.65]} />
        </mesh>
      </group>
    </group>
  );
};

// Premium Halo Ring with orbiting 3D coin indicators
const HolographicHalo = ({
  speedMultiplier = 1.0,
  hoverProgress = 0.0,
  prefersReducedMotion = false
}) => {
  const haloRef = useRef<THREE.Group>(null);

  // Spaced-out coin tokens to represent BTC, ETH, TRX, USDT, DOGE, CV
  const tokenGeometries = useMemo(() => [
    { name: 'BTC', color: '#ffb300', geom: new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16) },      // Cylinder/Coin
    { name: 'ETH', color: '#8e44ad', geom: new THREE.OctahedronGeometry(0.045) },                       // Octahedron
    { name: 'TRX', color: '#e74c3c', geom: new THREE.ConeGeometry(0.04, 0.07, 4) },                     // Tetrahedron / Cone
    { name: 'USDT', color: '#1abc9c', geom: new THREE.TorusGeometry(0.035, 0.01, 8, 16) },             // Torus
    { name: 'DOGE', color: '#f39c12', geom: new THREE.SphereGeometry(0.04, 12, 12) },                 // Sphere
    { name: 'CV', color: '#e67e22', geom: new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8) }            // Core capsule
  ], []);

  const tokenMaterials = useMemo(() => {
    return tokenGeometries.map(tg => new THREE.MeshStandardMaterial({
      color: tg.color,
      emissive: tg.color,
      emissiveIntensity: 1.2,
      roughness: 0.1,
      metalness: 0.9,
    }));
  }, [tokenGeometries]);

  const haloMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ff2200',
    emissive: '#ff1100',
    emissiveIntensity: 1.8,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    metalness: 0.9,
  }), []);

  useEffect(() => {
    return () => {
      tokenGeometries.forEach(tg => tg.geom.dispose());
      tokenMaterials.forEach(tm => tm.dispose());
      haloMaterial.dispose();
    };
  }, [tokenGeometries, tokenMaterials, haloMaterial]);

  useFrame((state) => {
    if (haloRef.current) {
      if (prefersReducedMotion) {
        haloRef.current.rotation.z = 0;
      } else {
        // Orbit faster when mouse is nearby
        const speed = 1.0 + hoverProgress * 1.5;
        haloRef.current.rotation.z = -state.clock.getElapsedTime() * 0.12 * speedMultiplier * speed;
      }

      // Halo expands slightly on hover
      const targetScale = 1.0 + hoverProgress * 0.15;
      haloRef.current.scale.setScalar(targetScale);
    }
  });

  return (
    <group ref={haloRef} position={[0, 0.15, -0.42]} rotation={[0.4, 0, 0.1]}>
      {/* Holographic Ring Torus */}
      <mesh material={haloMaterial}>
        <torusGeometry args={[1.25, 0.012, 8, 64]} />
      </mesh>

      {/* Floating 3D token representations around the ring */}
      {tokenGeometries.map((tg, i) => {
        const angle = (i * Math.PI) / 3;
        const x = Math.cos(angle) * 1.25;
        const y = Math.sin(angle) * 1.25;
        return (
          <group key={tg.name} position={[x, y, 0]} rotation={[0, 0, angle + Math.PI / 2]}>
            <mesh geometry={tg.geom} material={tokenMaterials[i]} />
          </group>
        );
      })}
    </group>
  );
};

// 3-Layer elegant particle system
const ParticleLayers = ({
  speedMultiplier = 1.0,
  hoverProgress = 0.0,
  prefersReducedMotion = false
}) => {
  const layer1Ref = useRef<THREE.Points>(null);
  const layer2Ref = useRef<THREE.Points>(null);
  const layer3Ref = useRef<THREE.Points>(null);

  // Generate stable random particle coordinates on memoization
  const [l1Pos, l2Pos, l3Pos] = useMemo(() => {
    // Layer 1: Red plasma orbiters (circular cylindrical orbit)
    const p1Count = 80;
    const l1 = new Float32Array(p1Count * 3);
    for (let i = 0; i < p1Count; i++) {
      const radius = 0.9 + Math.random() * 0.5;
      const angle = Math.random() * Math.PI * 2;
      l1[i * 3] = Math.cos(angle) * radius;
      l1[i * 3 + 1] = (Math.random() - 0.4) * 1.4;
      l1[i * 3 + 2] = Math.sin(angle) * radius;
    }

    // Layer 2: Orange spark clusters
    const p2Count = 30;
    const l2 = new Float32Array(p2Count * 3);
    for (let i = 0; i < p2Count; i++) {
      const radius = 0.4 + Math.random() * 0.9;
      const angle = Math.random() * Math.PI * 2;
      l2[i * 3] = Math.cos(angle) * radius;
      l2[i * 3 + 1] = (Math.random() - 0.5) * 1.6;
      l2[i * 3 + 2] = Math.sin(angle) * radius;
    }

    // Layer 3: Dim floating crypto dust
    const p3Count = 90;
    const l3 = new Float32Array(p3Count * 3);
    for (let i = 0; i < p3Count; i++) {
      l3[i * 3] = (Math.random() - 0.5) * 4.0;
      l3[i * 3 + 1] = (Math.random() - 0.5) * 4.0;
      l3[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }

    return [l1, l2, l3];
  }, []);

  useFrame((state) => {
    if (prefersReducedMotion) {
      return; // Freeze all particle speed
    }

    const hoverSpeed = 1.0 + hoverProgress * 1.8;
    const elapsed = state.clock.getElapsedTime() * speedMultiplier * hoverSpeed;

    // Layer 1 (Red plasma): Rotate and wave slightly
    if (layer1Ref.current) {
      layer1Ref.current.rotation.y = elapsed * 0.18;
      layer1Ref.current.position.y = Math.sin(elapsed * 0.5) * 0.05;
    }

    // Layer 2 (Orange sparks): Drift upwards gently and rotate
    if (layer2Ref.current) {
      layer2Ref.current.rotation.y = -elapsed * 0.28;
      layer2Ref.current.rotation.x = Math.cos(elapsed * 0.3) * 0.1;
    }

    // Layer 3 (Crypto dust): Slow natural flow
    if (layer3Ref.current) {
      layer3Ref.current.rotation.y = elapsed * 0.04;
      layer3Ref.current.position.y = Math.sin(elapsed * 0.2) * 0.08;
    }
  });

  return (
    <group>
      {/* Layer 1: Tiny red plasma particles */}
      <points ref={layer1Ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[l1Pos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.015}
          color="#ff0c00"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Layer 2: Small orange sparks */}
      <points ref={layer2Ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[l2Pos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.022}
          color="#ff7a00"
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Layer 3: Floating crypto dust */}
      <points ref={layer3Ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[l3Pos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.01}
          color="#ffffff"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

// Canvas wrapper to handle uniform lerps and market values
const SceneWrapper = ({
  isHovered = false,
  prefersReducedMotion = false,
  isBullish = false,
  dataPulseActive = false
}) => {
  const hoverLerpRef = useRef(0.0);
  const [hoverVal, setHoverVal] = useState(0.0);

  // Eye pulse intensity (sine breathing wave)
  const [pulse, setPulse] = useState(1.0);

  useFrame((state) => {
    // 1. Lerp hover progress state smoothly
    const hoverTarget = isHovered ? 1.0 : 0.0;
    hoverLerpRef.current = THREE.MathUtils.lerp(hoverLerpRef.current, hoverTarget, 0.08);
    setHoverVal(hoverLerpRef.current);

    // 2. Slow eye pulse every few seconds
    if (prefersReducedMotion) {
      setPulse(1.0);
    } else {
      const p = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.22 + 1.0;
      setPulse(p);
    }
  });

  return (
    <group position={[0, 0.15, 0]}>
      <GuardianHead
        pulseIntensity={pulse}
        hoverProgress={hoverVal}
        prefersReducedMotion={prefersReducedMotion}
        isHovered={isHovered}
        isBullish={isBullish}
        dataPulseActive={dataPulseActive}
      />
      <HolographicHalo
        hoverProgress={hoverVal}
        prefersReducedMotion={prefersReducedMotion}
      />
      <ParticleLayers
        hoverProgress={hoverVal}
        prefersReducedMotion={prefersReducedMotion}
      />
    </group>
  );
};

export const CryptoGuardian = () => {
  const { data } = useMarket();
  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Live market conditions
  const [lastTimestamp, setLastTimestamp] = useState<number>(0);
  const [dataPulse, setDataPulse] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop);

    // Check accessibility reduced-motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', motionListener);

    return () => {
      window.removeEventListener('resize', checkIsDesktop);
      mediaQuery.removeEventListener('change', motionListener);
    };
  }, []);

  // Check for new market data and trigger a subtle 2.5s CV forehead logo pulse
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (data?.timestamp && data.timestamp !== lastTimestamp) {
      setLastTimestamp(data.timestamp);
      if (lastTimestamp !== 0) {
        setDataPulse(true);
        timer = setTimeout(() => {
          setDataPulse(false);
        }, 2500);
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [data?.timestamp, lastTimestamp]);

  if (!mounted || !isDesktop) return null;

  // Bullish calculation: check if sentiment is bullish, or if overall change 24h is positive
  const isBullish = data?.sentiment === 'bullish' || (data?.stats?.market_cap_change_percentage_24h_usd ?? 0) >= 0;

  return (
    <LocalErrorBoundary>
      <div
        className="w-full h-[350px] relative rounded-2xl bg-[#030303]/40 border border-white/5 backdrop-blur-3xl overflow-hidden cursor-crosshair group transition-all duration-500 hover:border-white/10"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Real-time stats frame overlay */}
        <div className="absolute top-4 left-4 z-10 pointer-events-none font-mono">
          <p className="text-[10px] font-black text-[#ff060a]/80 uppercase tracking-widest">GUARD_INIT: ACTIVE</p>
          <p className="text-[8px] text-gray-500 mt-0.5">VAULT SECURITY CORE v2.8</p>
        </div>

        <div className="absolute bottom-4 right-4 z-10 pointer-events-none font-mono text-right">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">COGNITIVE RATIO</p>
          <p className="text-[8px] text-green-500 mt-0.5">99.87% NOMINAL</p>
        </div>

        <Canvas camera={{ position: [0, 0, 3.2], fov: 45 } as any} dpr={[1, 2]}>
          <ambientLight intensity={0.45} />
          {/* Futuristic rim lights and spot highlights */}
          <spotLight position={[5, 5, 5]} angle={0.25} penumbra={1} intensity={1.5} color="#ffffff" castShadow />
          <pointLight position={[-5, 5, -3]} intensity={1.0} color="#ff060a" />
          <pointLight position={[5, -2, 2]} intensity={0.8} color="#ffaa00" />
          <pointLight position={[0, -3, 3]} intensity={0.5} color="#ffffff" />
          {/* Specialized forehead spotlight for brand emblem highlights */}
          <pointLight position={[0, 0.5, 1.5]} intensity={1.2} color="#ff3300" distance={3.0} decay={2} />

          <SceneWrapper
            isHovered={isHovered}
            prefersReducedMotion={prefersReducedMotion}
            isBullish={isBullish}
            dataPulseActive={dataPulse}
          />
        </Canvas>
      </div>
    </LocalErrorBoundary>
  );
};

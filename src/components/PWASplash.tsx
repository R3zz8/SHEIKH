'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Cpu, Lock } from 'lucide-react';
import CryptoVaultLogo from '@/components/brand/CryptoVaultLogo';

export default function PWASplash() {
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState('Initializing Secure Core...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    const alreadyShown = sessionStorage.getItem('pwa-splash-shown') === 'true';

    let interval: any = null;

    if (isStandalone && !alreadyShown) {
      setVisible(true);

      // Status messages animation cycle
      const statusUpdates = [
        { progress: 15, text: 'Calibrating Cryptographic Hardware...' },
        { progress: 40, text: 'Establishing Multi-Chain Pipeline...' },
        { progress: 65, text: 'Synchronizing Safe Node Ledger...' },
        { progress: 85, text: 'Unlocking Secure Local Vault...' },
        { progress: 100, text: 'Core Online.' }
      ];

      let currentStep = 0;
      interval = setInterval(() => {
        const current = statusUpdates[currentStep];
        if (current) {
          setProgress(current.progress);
          setStatus(current.text);
          currentStep++;
        } else {
          if (interval) {
            clearInterval(interval);
          }
          setTimeout(() => {
            setVisible(false);
            sessionStorage.setItem('pwa-splash-shown', 'true');
          }, 400);
        }
      }, 500);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center font-sans overflow-hidden select-none"
        >
          {/* Deep Amber/Red Radial Ambient Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#ff060a]/5 blur-[120px] rounded-full" />
          <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-amber-500/[0.02] blur-[100px] rounded-full" />

          {/* Luxury Technical Background Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

          {/* Logo Container with breathing/floating effect */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative mb-12 flex flex-col items-center"
          >
            {/* Glowing Orbit Rings */}
            <div className="absolute w-40 h-40 rounded-full border border-white/5 animate-spin" style={{ animationDuration: '20s' }} />
            <div className="absolute w-32 h-32 rounded-full border border-dashed border-[#ff060a]/10 animate-spin" style={{ animationDuration: '10s', animationDirection: 'reverse' }} />

            <div className="relative p-6 bg-black/40 rounded-full border border-white/10 shadow-[0_0_50px_rgba(255,6,10,0.15)]">
              <CryptoVaultLogo size={72} />
            </div>
          </motion.div>

          {/* App Brand Name */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center mb-16 px-6"
          >
            <h1 className="text-2xl font-black uppercase tracking-[0.25em] text-white">
              Crypto Vault
            </h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.4em] mt-1.5 flex items-center justify-center gap-2">
              <Lock className="w-3 h-3 text-[#ff060a]" />
              Luxury Digital Asset Ecosystem
            </p>
          </motion.div>

          {/* Secure Progress bar & status */}
          <div className="w-64 max-w-full px-6 flex flex-col items-center">
            {/* Dynamic Status Label */}
            <div className="flex items-center gap-2 mb-3 text-gray-400">
              <Cpu className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
                {status}
              </span>
            </div>

            {/* Premium Progress Track */}
            <div className="w-full h-[3px] bg-white/5 rounded-full overflow-hidden relative border border-white/5">
              <motion.div
                className="h-full bg-gradient-to-r from-[#ff060a] to-amber-500 shadow-[0_0_10px_#ff060a]"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="flex items-center justify-between w-full mt-2 text-[8px] text-gray-600 font-mono">
              <span>VAULT SECURE CORE v2.0</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>

          {/* Absolute Footer badges */}
          <div className="absolute bottom-8 flex items-center gap-4 text-gray-600">
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-widest font-mono">EAL7 CERTIFIED SYSTEM</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

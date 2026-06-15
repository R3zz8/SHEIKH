'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Crown, Sparkles } from 'lucide-react';

export default function PWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      // Prevent the default browser install prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Show our custom prompt after a short delay
      setTimeout(() => setShowPrompt(true), 3000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowPrompt(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    // Show the browser install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Don't show again for this session
    sessionStorage.setItem('pwa-prompt-dismissed', 'true');
  };

  // Don't show if dismissed in this session
  useEffect(() => {
    if (sessionStorage.getItem('pwa-prompt-dismissed')) {
      setShowPrompt(false);
    }
  }, []);

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.9 }}
          className="fixed bottom-32 left-4 right-4 md:left-auto md:right-8 md:w-96 z-[100] safe-area-bottom"
        >
          <div className="relative overflow-hidden rounded-2xl bg-black/60 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6">
            {/* Background Glow */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#ff060a]/20 blur-3xl rounded-full" />

            <div className="relative z-10 flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff060a] to-[#ff4500] flex items-center justify-center shadow-[0_0_20px_rgba(255,6,10,0.4)]">
                <Crown className="w-6 h-6 text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Install Crypto Vault</h3>
                  <Sparkles className="w-3 h-3 text-[#ff060a]" />
                </div>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">
                  Experience the future of finance with our premium mobile application. Fast, secure, and cinematic.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleInstall}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-all active:scale-95"
                  >
                    <Download className="w-3 h-3" />
                    Install Now
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="px-4 py-2 bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 hover:bg-white/10 transition-all"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>

              <button
                onClick={handleDismiss}
                className="flex-shrink-0 text-gray-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Premium Progress Indicator (purely visual) */}
            <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#ff060a] to-transparent w-full opacity-50" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

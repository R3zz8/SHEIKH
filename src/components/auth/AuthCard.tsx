"use client";

import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import React from "react";

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  showBrand?: boolean;
}

export default function AuthCard({
  children,
  title,
  subtitle,
  footer,
  showBrand = true,
}: AuthCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative w-full max-w-[440px]"
    >
      {/* Premium Border Animation Layer */}
      <div className="absolute -inset-[1px] overflow-hidden rounded-[32px]">
        <motion.div
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_150deg,#ff060a_180deg,transparent_210deg,transparent_360deg)] opacity-40"
        />
      </div>

      {/* Main Glassmorphism Panel */}
      <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0A0A0A]/80 p-8 shadow-2xl backdrop-blur-2xl sm:p-10">
        {/* Subtle inner highlight */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

        {/* Brand Logo/Title */}
        {showBrand && (
          <div className="mb-8 flex flex-col items-center justify-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{
                duration: 1.5,
                ease: "easeOut",
                delay: 0.2,
              }}
              className="relative"
            >
              <motion.div
                animate={{
                  opacity: [0, 0.5, 0],
                }}
                transition={{
                  duration: 2,
                  times: [0, 0.5, 1],
                  delay: 1.5,
                }}
                className="absolute inset-0 scale-150 bg-[#ff060a] blur-xl"
              />
              <Crown className="relative size-10 text-[#ff060a]" />
            </motion.div>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="text-xs font-bold uppercase tracking-[0.3em] text-white/60"
            >
              Crypto Vault
            </motion.span>
          </div>
        )}

        {/* Title and Subtitle */}
        <div className="mb-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-3xl font-medium tracking-tight text-white sm:text-4xl"
          >
            {title}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-2 text-sm text-white/40"
            >
              {subtitle}
            </motion.p>
          )}
        </div>

        {/* Form Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {children}
        </motion.div>

        {/* Footer */}
        {footer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            {footer}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

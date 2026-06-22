'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import CryptoVaultLogo from './CryptoVaultLogo';

interface BrandIdentityProps {
  className?: string;
  logoSize?: number;
  hideText?: boolean;
  textClassName?: string;
}

/**
 * BrandIdentity - Combines the CryptoVaultLogo with premium typography.
 * Ensures perfect optical alignment and consistent brand representation.
 */
export default function BrandIdentity({
  className,
  logoSize,
  hideText = false,
  textClassName,
}: BrandIdentityProps) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-3 sm:gap-4 group", className)}
      aria-label="Crypto Vault Home"
    >
      <CryptoVaultLogo
        size={logoSize}
        className="shrink-0"
      />

      {!hideText && (
        <span className={cn(
          "font-black text-xl sm:text-2xl text-white tracking-tighter transition-all duration-300",
          "group-hover:text-[#ff060a] group-hover:drop-shadow-[0_0_10px_rgba(255,6,10,0.4)]",
          "font-sans uppercase",
          textClassName
        )}>
          CRYPTO VAULT
        </span>
      )}
    </Link>
  );
}

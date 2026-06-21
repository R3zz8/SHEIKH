'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BackToHome() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 z-50 p-4 pt-[calc(1rem+env(safe-area-inset-top,0px))] lg:hidden"
    >
      <Link href="/">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md shadow-lg group"
        >
          <div className="flex items-center justify-center size-8 rounded-full bg-[#ff060a]/10 text-[#ff060a] transition-colors group-hover:bg-[#ff060a] group-hover:text-white">
            <ArrowLeft className="size-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-white/70 group-hover:text-white">
            Back to Home
          </span>
        </motion.button>
      </Link>
    </motion.div>
  );
}

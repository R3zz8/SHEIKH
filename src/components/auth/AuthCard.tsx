"use client";

import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import Image from "next/image";

interface AuthCardProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    footer?: React.ReactNode;
    showBrand?: boolean;
}

export default function AuthCard({ children, title, subtitle, footer, showBrand = true }: AuthCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
                duration: 0.6, 
                ease: "easeOut",
                delay: 0.1
            }}
            className="w-full max-w-md"
        >
            {/* Auth Card Container */}
            <div className="w-full px-4 sm:px-0 sm:mx-auto">
                <div className="w-full sm:max-w-md rounded-2xl border border-gold-500/20 bg-[#1B1B1B]/80 backdrop-blur-lg shadow-2xl p-8">
                    {/* Brand Logo/Title */}
                    {showBrand && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="flex items-center justify-center gap-2 mb-6"
                        >
                            <Crown className="size-6 text-gold-500" aria-hidden />
                            <span className="text-lg font-semibold tracking-wide text-gray-200">Crypto Vault</span>
                        </motion.div>
                    )}
                    
                    {/* Title and Subtitle */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="text-center mb-6"
                    >
                        <h1 className="text-3xl font-semibold tracking-tight text-gray-100">{title}</h1>
                        {subtitle && (
                            <p className="text-sm text-gray-400 mt-2">{subtitle}</p>
                        )}
                    </motion.div>
                    
                    {/* Form Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                    >
                        {children}
                    </motion.div>
                    
                    {/* Footer - Better mobile spacing */}
                    {footer && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.5 }}
                            className="mt-6 sm:mt-6"
                        >
                            {footer}
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}


"use client";

import { motion } from "framer-motion";

interface AnimatedBackgroundProps {
    children: React.ReactNode;
}

export default function AnimatedBackground({ children }: AnimatedBackgroundProps) {
    return (
        <div className="relative min-h-screen w-full overflow-x-hidden">
            {/* Luxury Dark Theme Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A0A] to-[#1A1A1A]" />

            {/* Content container - Enhanced for mobile with bottom padding */}
            <div className="relative z-10 min-h-screen flex items-center justify-center p-4 pb-16 sm:pb-4">
                {children}
            </div>
        </div>
    );
}

'use client';

import Link from 'next/link';
import Image from 'next/image';

interface Category {
    name: string;
    image: string;
    slug: string;
}

const categories: Category[] = [
    {
        name: 'USDT',
        image: '/usdt.webp',
        slug: 'usdt'
    },
    {
        name: 'TRON',
        image: '/tron.webp',
        slug: 'tron'
    },
    {
        name: 'DOGECOIN',
        image: '/dogecoin.webp',
        slug: 'dogecoin'
    },
    {
        name: 'SHIBA',
        image: '/shiba.webp',
        slug: 'shiba'
    }
];

import { motion } from 'framer-motion';

export default function Categories() {
    return (
        <section className="container mx-auto px-6 pt-0 pb-0 md:py-32 relative overflow-hidden">
            {/* Subtle background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[#ff060a]/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto text-center mb-12 md:mb-20 relative z-10">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6 uppercase"
                >
                    Market <span className="text-[#ff060a]">Assets</span>
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-400 text-lg md:text-xl font-medium"
                >
                    Institutional-grade assets powered by TRON holographic technology.
                </motion.p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 relative z-10">
                {categories.map((category, index) => (
                    <motion.div
                        key={category.slug}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Link
                            href={`/categories/${category.slug}`}
                            className="group relative flex flex-col items-center p-6 md:p-8 bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#ff060a]/50 hover:shadow-[0_0_40px_rgba(255,6,10,0.15)]"
                        >
                            {/* Animated background on hover */}
                            <div className="absolute inset-0 bg-gradient-to-b from-[#ff060a]/0 to-[#ff060a]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="relative w-20 h-20 md:w-32 md:h-32 mb-6 md:mb-8 transform transition-transform duration-700 group-hover:scale-110 group-hover:rotate-3">
                                {/* Coin Glow Effect */}
                                <div className="absolute inset-0 bg-[#ff060a]/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                <Image
                                    src={category.image}
                                    alt={category.name}
                                    fill
                                    className="object-contain relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                                    sizes="(max-width: 768px) 80px, 128px"
                                    priority
                                    quality={95}
                                />
                            </div>

                            <div className="text-center relative z-10">
                                <h3 className="text-sm md:text-xl font-black text-white tracking-widest uppercase mb-1 md:mb-2 group-hover:text-[#ff060a] transition-colors">
                                    {category.name}
                                </h3>
                                <div className="h-[2px] w-0 bg-[#ff060a] mx-auto group-hover:w-full transition-all duration-500" />
                                <p className="mt-4 text-[10px] text-gray-500 font-bold tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                    View Analytics
                                </p>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}

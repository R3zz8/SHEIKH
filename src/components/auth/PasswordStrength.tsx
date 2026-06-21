"use client";

import { motion } from "framer-motion";

interface PasswordStrengthProps {
    password: string;
}

function checks(password: string) {
    return {
        length: password.length >= 12,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password),
    };
}

function score(password: string) {
    const c = checks(password);
    let s = 0;
    Object.values(c).forEach(v => (s += v ? 1 : 0));
    if (password.length >= 16) s += 1;
    return Math.min(5, s);
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
    if (!password) return null;
    const s = score(password);
    const colors = [
        'bg-red-500',
        'bg-orange-500',
        'bg-yellow-500',
        'bg-emerald-500',
        'bg-emerald-600'
    ];
    const labels = ['Weak', 'Fair', 'Strong', 'Excellent'];
    const labelIndex = s === 0 ? 0 : s <= 2 ? 0 : s <= 3 ? 1 : s <= 4 ? 2 : 3;
    const color = colors[s === 0 ? 0 : s <= 2 ? 0 : s <= 3 ? 1 : s <= 4 ? 3 : 4];
    const label = labels[labelIndex];

    return (
        <div className="mt-2 space-y-3 px-1">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/40">Security Level</span>
                <motion.span
                    key={label}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-[10px] font-bold uppercase tracking-[0.1em] ${s >= 5 ? 'text-emerald-500' : s >= 3 ? 'text-yellow-500' : 'text-red-500'}`}
                >
                    {label}
                </motion.span>
            </div>

            <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div
                    className={`h-full w-full ${color} origin-left shadow-[0_0_10px_rgba(0,0,0,0.5)]`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: s / 5 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                />
            </div>

            <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 pt-1">
                {Object.entries(checks(password)).map(([key, valid]) => (
                    <li key={key} className="flex items-center gap-2">
                        <div className={`size-1 rounded-full transition-colors duration-300 ${valid ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-white/10'}`} />
                        <span className={`text-[10px] font-medium transition-colors duration-300 ${valid ? 'text-white/70' : 'text-white/20'}`}>
                            {key === 'length' ? '12+ characters' :
                             key === 'upper' ? 'Uppercase' :
                             key === 'lower' ? 'Lowercase' :
                             key === 'number' ? 'Number' : 'Special'}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

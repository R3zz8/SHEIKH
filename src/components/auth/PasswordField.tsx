"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface PasswordFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    id?: string;
}

export default function PasswordField({ label = 'Password', error, id, ...props }: PasswordFieldProps) {
    const [show, setShow] = useState(false);
    const inputId = id || 'password';
    const hasError = Boolean(error);
    return (
        <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-white/40 ml-1" htmlFor={inputId}>
                {label}
            </label>
            <div className={`relative flex items-center transition-all duration-300 group`}>
                <div className={`absolute inset-0 rounded-2xl transition-all duration-300 opacity-0 group-focus-within:opacity-100 ${hasError ? 'shadow-[0_0_15px_rgba(220,38,38,0.2)]' : 'shadow-[0_0_15px_rgba(255,6,10,0.15)]'}`} />
                <div className={`relative flex h-14 w-full items-center rounded-2xl border bg-white/[0.03] px-4 backdrop-blur-md transition-all duration-300 focus-within:bg-white/[0.05] ${hasError ? 'border-red-500/50 focus-within:border-red-500' : 'border-white/10 focus-within:border-[#ff060a]/50'}`}>
                    <div className={`mr-3 transition-colors duration-300 ${hasError ? 'text-red-500/50 group-focus-within:text-red-500' : 'text-white/20 group-focus-within:text-[#ff060a]'}`}>
                        <Lock className="size-4" aria-hidden />
                    </div>
                    <input
                        id={inputId}
                        type={show ? 'text' : 'password'}
                        className="h-full w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/20"
                        aria-invalid={hasError}
                        aria-describedby={hasError ? `${inputId}-error` : undefined}
                        {...props}
                    />
                    <button
                        type="button"
                        className="ml-3 text-white/20 hover:text-white transition-colors"
                        onClick={() => setShow(s => !s)}
                        aria-label={show ? 'Hide password' : 'Show password'}
                    >
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </div>
            </div>
            {hasError && (
                <p id={`${inputId}-error`} className="ml-1 text-[11px] font-medium text-red-500 animate-fade-in">{error}</p>
            )}
        </div>
    );
}

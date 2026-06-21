"use client";

import type { ReactNode } from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: ReactNode;
    error?: string;
    containerClassName?: string;
}

export default function InputField({ label, icon, error, containerClassName, id, ...props }: InputFieldProps) {
    const inputId = id || props.name || label.toLowerCase().replace(/\s+/g, "-");
    const hasError = Boolean(error);
    return (
        <div className={`space-y-2 ${containerClassName || ''}`}>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/40 ml-1" htmlFor={inputId}>
                {label}
            </label>
            <div className={`relative flex items-center transition-all duration-300 group`}>
                <div className={`absolute inset-0 rounded-2xl transition-all duration-300 opacity-0 group-focus-within:opacity-100 ${hasError ? 'shadow-[0_0_15px_rgba(220,38,38,0.2)]' : 'shadow-[0_0_15px_rgba(255,6,10,0.15)]'}`} />
                <div className={`relative flex h-14 w-full items-center rounded-2xl border bg-white/[0.03] px-4 backdrop-blur-md transition-all duration-300 focus-within:bg-white/[0.05] ${hasError ? 'border-red-500/50 focus-within:border-red-500' : 'border-white/10 focus-within:border-[#ff060a]/50'}`}>
                    {icon && (
                        <div className={`mr-3 transition-colors duration-300 ${hasError ? 'text-red-500/50 group-focus-within:text-red-500' : 'text-white/20 group-focus-within:text-[#ff060a]'}`}>
                            {icon}
                        </div>
                    )}
                    <input
                        id={inputId}
                        className="h-full w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/20"
                        aria-invalid={hasError}
                        aria-describedby={hasError ? `${inputId}-error` : undefined}
                        {...props}
                    />
                </div>
            </div>
            {hasError && (
                <p id={`${inputId}-error`} className="ml-1 text-[11px] font-medium text-red-500 animate-fade-in">{error}</p>
            )}
        </div>
    );
}

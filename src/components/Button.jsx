import React from 'react';
import { motion } from 'framer-motion';

export function Button({ children, onClick, variant = 'primary', className = '' }) {
    const baseStyle = "px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2";
    const variants = {
        primary: "bg-science-indigo text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/30",
        secondary: "bg-science-teal text-white hover:bg-teal-600 shadow-lg shadow-teal-500/30",
        outline: "border-2 border-science-indigo text-science-indigo hover:bg-indigo-50",
        ghost: "text-slate-600 hover:bg-slate-100"
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={`${baseStyle} ${variants[variant]} ${className}`}
        >
            {children}
        </motion.button>
    );
}

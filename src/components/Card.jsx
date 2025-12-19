import React from 'react';
import { motion } from 'framer-motion';

export function Card({ title, children, className = '' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-panel rounded-2xl p-6 ${className}`}
        >
            {title && <h3 className="text-xl font-bold text-science-indigo mb-4">{title}</h3>}
            {children}
        </motion.div>
    );
}

'use client';

import React from 'react';
import { motion } from 'framer-motion';

const CATEGORIES = [
    { id: 'all', label: 'All Protocols' },
    { id: 'shred-metabolism', label: 'Shred & Metabolism' },
    { id: 'muscle-physique', label: 'Muscle & Physique' },
    { id: 'recovery-repair', label: 'Recovery' },
    { id: 'youth-glow', label: 'Youth & Glow' },
    { id: 'brain-sleep', label: 'Brain & Sleep' },
    { id: 'the-bedroom', label: 'Bedroom' },
];

interface CategoryFilterProps {
    selected: string;
    onSelect: (id: string) => void;
}

export const CategoryFilter = ({ selected, onSelect }: CategoryFilterProps) => {
    return (
        <div className="flex flex-wrap justify-center gap-3 mb-12">
            {CATEGORIES.map((cat) => {
                const isActive = selected === cat.id;
                return (
                    <motion.button
                        key={cat.id}
                        onClick={() => onSelect(cat.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`
                            px-5 py-2.5 rounded-full text-sm font-semibold transition-all border
                            ${isActive
                                ? 'bg-teal-600 text-white border-teal-600 shadow-glow-teal'
                                : 'bg-white/50 text-muted-blue-600 border-white/50 hover:bg-white hover:border-teal-200 hover:text-teal-700'
                            }
                        `}
                    >
                        {cat.label}
                    </motion.button>
                );
            })}
        </div>
    );
};

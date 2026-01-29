'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SearchBar } from './search-bar';
import { CategoryFilter } from './category-filter';
import { Peptide } from '@/types/peptide';
import { FragilityBadge } from '@/components/ui/peptide-visuals';

interface CatalogGridProps {
    peptides: Peptide[];
}

export const CatalogGrid = ({ peptides }: CatalogGridProps) => {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');

    const filtered = useMemo(() => {
        return peptides.filter(p => {
            const matchesSearch =
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                (p.marketingTitle && p.marketingTitle.toLowerCase().includes(search.toLowerCase()));

            const matchesCategory = category === 'all' || p.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [peptides, search, category]);

    return (
        <section id="catalog" className="py-24 relative">
            <div className="container-wide">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-display font-bold text-dark-grey mb-4">Complete Research Catalog</h2>
                    <p className="text-muted-blue-600">Access data on {peptides.length} active clinical compounds.</p>
                </div>

                <SearchBar value={search} onChange={setSearch} />
                <CategoryFilter selected={category} onSelect={setCategory} />

                {filtered.length === 0 ? (
                    <div className="text-center py-20 bg-white/40 rounded-3xl border border-dashed border-gray-300">
                        <p className="text-gray-500 font-medium">No protocols found matching your criteria.</p>
                        <button
                            onClick={() => { setSearch(''); setCategory('all'); }}
                            className="text-teal-600 font-bold mt-2 hover:underline"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((peptide, idx) => (
                            <motion.div
                                key={peptide.name}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Link href={`/${peptide.slug?.current || '#'}`} className="block h-full">
                                    <div className="group h-full p-6 bg-white/60 backdrop-blur-md border border-white/60 rounded-3xl hover:border-teal-200 hover:shadow-glow-teal hover:bg-white/90 transition-all duration-300 relative overflow-hidden">

                                        {/* Header */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-xl font-display font-bold text-dark-grey group-hover:text-teal-700 transition-colors">
                                                    {peptide.name}
                                                </h3>
                                                <p className="text-sm font-medium text-teal-600/80 mb-1">{peptide.marketingTitle}</p>
                                            </div>
                                            <div className="bg-sage-100 text-sage-700 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                                <ArrowUpRight size={18} />
                                            </div>
                                        </div>

                                        {/* Status Bar */}
                                        <div className="flex gap-2 items-center mb-4">
                                            {peptide.fragilityTier === 'Tier 3' && <FragilityBadge tier="Tier 3" />}
                                            <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-1 rounded-md uppercase tracking-wider">
                                                {peptide.formFactor}
                                            </span>
                                        </div>

                                        {/* Abstract */}
                                        <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">
                                            {peptide.content?.theSkinny}
                                        </p>

                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

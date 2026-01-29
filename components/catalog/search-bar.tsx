'use client';

import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
    value: string;
    onChange: (val: string) => void;
}

export const SearchBar = ({ value, onChange }: SearchBarProps) => {
    return (
        <div className="relative w-full max-w-xl mx-auto mb-8 cursor-text">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="text-teal-600/60" size={20} />
            </div>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search protocols (e.g. BPC-157, Sleep...)"
                className="w-full py-4 pl-12 pr-6 bg-white/60 backdrop-blur-md border border-white/50 rounded-2xl shadow-glass text-dark-grey placeholder:text-muted-blue-500/70 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500/50 transition-all text-lg font-medium"
            />
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <span className="text-xs text-muted-blue-400 font-medium px-2 py-1 bg-white/50 rounded-md border border-white/40">CTRL+K</span>
            </div>
        </div>
    );
};

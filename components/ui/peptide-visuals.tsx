import React from 'react';
import { Syringe, Pill, Droplet, AlertTriangle } from 'lucide-react';

export const FragilityBadge = ({ tier }: { tier: string }) => {
    if (tier !== 'Tier 3') return null;

    return (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg border border-red-100 animate-pulse">
            <AlertTriangle size={18} />
            <span className="text-xs font-bold tracking-wide uppercase">Fragile: Do Not Shake</span>
        </div>
    );
};

export const FormFactorIcon = ({ type }: { type: string }) => {
    const iconProps = { size: 24, className: "text-teal-600" };

    switch (type) {
        case 'injection':
            return (
                <div className="flex items-center gap-2 text-sm font-medium text-muted-blue-600 bg-teal-50 px-3 py-1.5 rounded-md">
                    <Syringe {...iconProps} size={18} />
                    <span>Injection (Sub-Q)</span>
                </div>
            );
        case 'oral':
            return (
                <div className="flex items-center gap-2 text-sm font-medium text-muted-blue-600 bg-blue-50 px-3 py-1.5 rounded-md">
                    <Pill {...iconProps} size={18} className="text-blue-600" />
                    <span>Oral Capsule</span>
                </div>
            );
        case 'topical':
            return (
                <div className="flex items-center gap-2 text-sm font-medium text-muted-blue-600 bg-orange-50 px-3 py-1.5 rounded-md">
                    <Droplet {...iconProps} size={18} className="text-orange-600" />
                    <span>Topical Cream</span>
                </div>
            );
        default:
            return null;
    }
};

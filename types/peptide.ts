import { PortableTextBlock } from 'next-sanity';

export interface Peptide {
    _id: string;
    name: string;
    slug: { current: string };
    marketingTitle?: string;
    category: 'shred-metabolism' | 'muscle-physique' | 'recovery-repair' | 'youth-glow' | 'brain-sleep' | 'the-bedroom' | 'research-basics';
    fragilityTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
    formFactor: 'injection' | 'oral' | 'topical';
    content: {
        theSkinny?: string;
        mechanism?: PortableTextBlock[];
        protocol?: PortableTextBlock[];
    };
    imageUrl?: string;
}

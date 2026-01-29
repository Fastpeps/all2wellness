import React from 'react';
import { client } from '@/sanity/client';
import { Peptide } from '@/types/peptide';
import { notFound } from 'next/navigation';
import { PortableText } from 'next-sanity';
import Header from '@/components/layout/header';
import Link from 'next/link';
import { ArrowLeft, Box, ShieldAlert, TestTube2, BookOpen, ShieldCheck } from 'lucide-react';
import { FragilityBadge, FormFactorIcon } from '@/components/ui/peptide-visuals';

export const dynamic = 'force-dynamic';

async function getPeptide(slug: string): Promise<Peptide | null> {
    try {
        return await client.fetch(
            `*[_type == "peptide" && slug.current == $slug][0]{
              name,
              marketingTitle,
              category,
              fragilityTier,
              formFactor,
              content,
              "imageUrl": image.asset->url
            }`,
            { slug }
        );
    } catch (e) {
        console.warn('Sanity fetch failed (likely missing credentials). Returning null.');
        return null;
    }
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
    const peptide = await getPeptide(params.slug);

    if (!peptide) {
        return notFound();
    }

    return (
        <div className="min-h-screen bg-off-white selection:bg-teal-100 selection:text-teal-900">
            <Header />

            <main className="container mx-auto px-6 py-24 md:py-32">
                <Link href="/" className="inline-flex items-center text-muted-blue-500 hover:text-teal-600 transition-colors mb-8 group font-medium">
                    <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Catalog
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* Left Column: Sticky Clinical Bio */}
                    <aside className="lg:col-span-4 relative">
                        <div className="lg:sticky lg:top-32 space-y-8">

                            {/* Visual Placeholder (Glass Vial Concept) */}
                            <div className="aspect-square rounded-3xl bg-gradient-to-br from-white to-sage-50 border border-white shadow-glass flex items-center justify-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-teal-500/5 blur-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                <TestTube2 size={80} className="text-teal-600/20 group-hover:text-teal-600/40 transition-colors duration-500 transform group-hover:scale-110" />
                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        {peptide.fragilityTier === 'Tier 3' && <FragilityBadge tier="Tier 3" />}
                                    </div>
                                </div>
                            </div>

                            {/* Key Specs */}
                            <div className="space-y-2">
                                <h1 className="text-4xl md:text-5xl font-display font-bold text-dark-grey leading-tight">
                                    {peptide.name}
                                </h1>
                                <p className="text-xl text-teal-600 font-medium">{peptide.marketingTitle}</p>
                            </div>

                            {/* Meta Data Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-white/60 rounded-2xl border border-white flex flex-col items-center justify-center text-center">
                                    <Box className="text-muted-blue-400 mb-2" size={24} />
                                    <span className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Form Factor</span>
                                    <span className="text-dark-grey font-medium capitalize">{peptide.formFactor}</span>
                                </div>
                                <div className="p-4 bg-white/60 rounded-2xl border border-white flex flex-col items-center justify-center text-center">
                                    <ShieldAlert className={`${peptide.fragilityTier === 'Tier 3' ? 'text-rose-400' : 'text-sage-400'} mb-2`} size={24} />
                                    <span className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Stability</span>
                                    <span className="text-dark-grey font-medium">{peptide.fragilityTier}</span>
                                </div>
                            </div>

                        </div>
                    </aside>

                    {/* Right Column: Educational Content */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* The Skinny - Primary Abstract */}
                        <section className="bg-white/80 backdrop-blur-md p-8 md:p-10 rounded-3xl shadow-glow-sage border border-white/50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                                <TestTube2 size={200} />
                            </div>
                            <h2 className="text-2xl font-display font-bold text-dark-grey mb-6 flex items-center gap-3">
                                <span className="w-8 h-1 bg-teal-500 rounded-full"></span>
                                The Skinny
                            </h2>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                {peptide.content?.theSkinny || "Clinical summary pending."}
                            </p>
                        </section>

                        {/* Mechanism of Action */}
                        <section className="bg-white/40 p-8 md:p-10 rounded-3xl border border-white/40">
                            <h2 className="text-xl font-display font-bold text-dark-grey mb-6 flex items-center gap-2">
                                <BookOpen size={24} className="text-teal-500" />
                                Mechanism of Action
                            </h2>
                            <div className="prose prose-lg prose-teal text-gray-600 max-w-none">
                                {peptide.content?.mechanism ? (
                                    <PortableText value={peptide.content.mechanism} />
                                ) : (
                                    <p className="italic text-gray-400">Detailed mechanism data pending.</p>
                                )}
                            </div>
                        </section>

                        {/* Research Protocol */}
                        <section className="bg-dark-grey text-white p-8 md:p-10 rounded-3xl shadow-xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-teal-900/20 to-transparent pointer-events-none"></div>
                            <h2 className="text-xl font-display font-bold text-teal-100 mb-6 flex items-center gap-2">
                                <ShieldCheck size={24} />
                                Clinical Research Protocol
                            </h2>
                            <div className="prose prose-invert prose-lg text-gray-300 max-w-none">
                                {peptide.content?.protocol ? (
                                    <PortableText value={peptide.content.protocol} />
                                ) : (
                                    <p className="italic text-gray-500">Standard research protocols are available to verified researchers only.</p>
                                )}
                            </div>
                        </section>

                    </div>
                </div>
            </main>
        </div>
    );
}

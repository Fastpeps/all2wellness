'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, Zap, Shield, Moon, Heart } from 'lucide-react';
import Link from 'next/link';

// Mock Categories for Bento Grid
const CATEGORIES = [
    { id: 'shred-metabolism', title: 'Shred & Metabolism', subtitle: 'Weight Management', icon: Zap, color: 'bg-orange-50 text-orange-600', span: 'col-span-2 md:col-span-1' },
    { id: 'muscle-physique', title: 'Muscle & Physique', subtitle: 'Performance', icon: Activity, color: 'bg-blue-50 text-blue-600', span: 'col-span-2 md:col-span-1' },
    { id: 'recovery-repair', title: 'Recovery & Repair', subtitle: 'Injury Defense', icon: Shield, color: 'bg-green-50 text-green-600', span: 'col-span-2' },
    { id: 'youth-glow', title: 'Youth & Glow', subtitle: 'Anti-Aging', icon: Heart, color: 'bg-pink-50 text-pink-600', span: 'col-span-1' },
    { id: 'brain-sleep', title: 'Brain & Sleep', subtitle: 'Cognitive', icon: Moon, color: 'bg-indigo-50 text-indigo-600', span: 'col-span-1' },
];

const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 -z-10 w-1/2 h-full bg-gradient-to-l from-sage-100/50 to-transparent pointer-events-none" />

            <div className="container-wide">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-24">

                    {/* Left: Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full mb-6">
                            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                            CLINICAL RESEARCH DATABASE
                        </div>

                        <h1 className="h1-display mb-6 font-display tracking-tight">
                            The Science of a <br />
                            <span className="text-teal-600">Better You.</span>
                        </h1>

                        <p className="text-lg text-muted-blue-600 mb-8 max-w-lg leading-relaxed font-light">
                            Explore the clinical research behind the world’s most advanced bio-optimization protocols.
                            Data-driven insights for modern longevity.
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <Link href="#categories" className="px-8 py-4 bg-dark-grey text-white font-semibold rounded-lg hover:bg-black transition-all flex items-center gap-2 shadow-xl hover:shadow-2xl hover:-translate-y-1">
                                Explore Protocols <ArrowRight size={18} />
                            </Link>
                            <Link href="/science" className="px-8 py-4 bg-white/50 backdrop-blur-sm border border-gray-200 text-dark-grey font-semibold rounded-lg hover:border-gray-400 transition-all hover:bg-white/80">
                                New to Research?
                            </Link>
                        </div>
                    </motion.div>

                    {/* Right: Abstract Visual (Placeholder for 3D/Video) */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="relative h-[500px] w-full bg-white/20 backdrop-blur-xl rounded-3xl overflow-hidden shadow-glow-sage" // GLASSMORPHISM
                    >
                        {/* Simulation of "Molecular Art" */}
                        <div className="absolute inset-0 bg-gradient-to-br from-sage-200/40 to-teal-100/40" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-40">
                            <div className="w-64 h-64 border-[40px] border-white/60 rounded-full blur-3xl animate-pulse" />
                            <div className="absolute w-96 h-96 border-[1px] border-white/30 rounded-full" />
                        </div>
                        <div className="absolute bottom-8 left-8 bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-glass border border-white/50 max-w-xs">
                            <p className="text-[10px] font-bold text-teal-600 tracking-wider mb-1">FEATURED MOLECULE</p>
                            <p className="font-bold text-dark-grey font-display">Tirzepatide (GLP-1/GIP)</p>
                        </div>
                    </motion.div>
                </div>

                {/* Categories Bento Grid */}
                <div id="categories" className="scroll-mt-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-8"
                    >
                        <h2 className="text-2xl font-bold text-dark-grey font-display">Research Categories</h2>
                    </motion.div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {CATEGORIES.map((cat, idx) => (
                            <motion.div
                                key={cat.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className={`${cat.span} group relative p-6 rounded-2xl bg-white/60 backdrop-blur-md border border-white/50 hover:border-teal-100 hover:bg-white/90 hover:shadow-glow-teal transition-all duration-300 cursor-pointer overflow-hidden hover:scale-[1.02]`} // CARDS
                            >
                                <div className={`w-12 h-12 rounded-xl ${cat.color} bg-opacity-80 backdrop-blur flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                    <cat.icon size={24} strokeWidth={2} />
                                </div>
                                <h3 className="font-bold text-lg text-dark-grey mb-1 font-display">{cat.title}</h3>
                                <p className="text-sm text-gray-500 font-medium">{cat.subtitle}</p>

                                {/* Hover decoration */}
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                    <ArrowRight size={20} className="text-teal-400" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default Hero;

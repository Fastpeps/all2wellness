'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Beaker } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Protocols', href: '/#categories' },
        { name: 'The Science', href: '/science' },
        { name: 'About', href: '/about' },
    ];

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'
                    }`}
            >
                <div className="container-wide flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="bg-teal-600 p-1.5 rounded-lg text-white group-hover:bg-teal-700 transition-colors">
                            <Beaker size={20} strokeWidth={2.5} />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-dark-grey">
                            All2Wellness
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-sm font-medium text-muted-blue-600 hover:text-teal-600 transition-colors"
                            >
                                {link.name}
                            </Link>
                        ))}
                        <Link
                            href="/#categories"
                            className="px-5 py-2.5 bg-dark-grey text-white text-sm font-semibold rounded-full hover:bg-black transition-colors"
                        >
                            Explore Research
                        </Link>
                    </nav>

                    {/* Mobile Toggle */}
                    <button
                        className="md:hidden text-dark-grey"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 top-16 z-40 bg-white p-6 md:hidden"
                    >
                        <nav className="flex flex-col gap-6 text-center mt-10">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="text-2xl font-medium text-dark-grey"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Header;

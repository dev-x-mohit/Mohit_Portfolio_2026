'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Xmark, Home, User, Folder, ChatBubble } from 'iconoir-react';
import { cn } from '@/lib/utils';

const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'About', href: '/about', icon: User },
    { name: 'Projects', href: '/projects', icon: Folder },
    { name: 'Contact', href: '/contact', icon: ChatBubble },
];

export default function Navbar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Desktop Navbar - Clean, Flat 1px Border */}
            <motion.nav
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                    "fixed top-5 left-1/2 -translate-x-1/2 z-50",
                    "hidden md:flex items-center px-4 py-2 gap-4",
                    "bg-surface/90 backdrop-blur-md rounded-full",
                    "border border-line text-fg"
                )}
            >
                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center gap-2 pr-4 border-r border-line group"
                    aria-label="Mohit Lakhara Home"
                >
                    <span className="font-mono text-xs font-bold tracking-widest uppercase text-fg group-hover:text-accent transition-colors">
                        MOHIT
                    </span>
                    <span className="text-accent font-mono text-xs">•</span>
                    <span className="font-mono text-[10px] text-muted tracking-wider">
                        DEV
                    </span>
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-1">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                        const Icon = link.icon;

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={cn(
                                    "px-3 py-1.5 rounded-full flex items-center gap-2 font-mono text-xs uppercase tracking-wider transition-colors",
                                    isActive
                                        ? "text-accent bg-accent/10 font-bold"
                                        : "text-muted hover:text-fg"
                                )}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{link.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </motion.nav>

            {/* Mobile Toggle Button */}
            <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "fixed top-4 right-4 z-[60] p-2.5 md:hidden",
                    "bg-surface/90 backdrop-blur-md border border-line text-fg rounded-full",
                    "transition-colors hover:border-accent hover:text-accent",
                    isOpen && "border-accent text-accent"
                )}
                aria-label="Toggle navigation menu"
            >
                {isOpen ? <Xmark className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-lg md:hidden flex flex-col items-center justify-center p-6"
                    >
                        <nav className="flex flex-col items-center gap-4 w-full max-w-xs">
                            <span className="font-mono text-xs tracking-widest text-accent mb-4">
                                00 / NAVIGATION
                            </span>

                            {navLinks.map((link) => {
                                const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                                const Icon = link.icon;

                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={() => setIsOpen(false)}
                                        className={cn(
                                            "flex items-center justify-between w-full p-3.5 rounded border font-mono text-xs uppercase tracking-wider transition-colors",
                                            isActive
                                                ? "border-accent text-accent bg-accent/5 font-bold"
                                                : "border-line text-muted hover:text-fg hover:border-fg"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className="w-4 h-4" />
                                            <span>{link.name}</span>
                                        </div>
                                        <span className="text-[10px] text-muted">→</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

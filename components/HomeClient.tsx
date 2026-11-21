'use client';

import Hero from '@/components/Hero';
import About from '@/components/About';
import TechScroll from '@/components/TechScroll';
import Projects from '@/components/Projects';
import ContactCTA from '@/components/ContactCTA';

export default function HomeClient() {
    return (
        <main className="w-full bg-transparent min-h-screen relative font-sans text-fg">
            <div className="scroll-container relative z-10">
                <section><Hero /></section>
                <section><About /></section>
                <section><TechScroll /></section>
                <section><Projects /></section>
                <section><ContactCTA /></section>
            </div>
        </main>
    );
}

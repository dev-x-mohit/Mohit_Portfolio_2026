'use client';

import React from 'react';
import { motion } from 'framer-motion';

const skillGroups = [
    {
        title: 'Frontend',
        skills: ['React 19', 'Next.js', 'TypeScript', 'Tailwind CSS', 'React Native', 'HTML5 / SCSS']
    },
    {
        title: 'Backend',
        skills: ['Node.js', 'Express.js', 'PostgreSQL', 'MongoDB', 'REST APIs', 'Socket.io']
    },
    {
        title: 'Cloud & DevOps',
        skills: ['AWS (EC2 / S3)', 'Docker', 'Git & GitHub', 'CI / CD Pipelines', 'Vercel', 'Cloudflare']
    },
    {
        title: 'AI',
        skills: ['LLM Integration', 'Prompt Engineering', 'Vector Embeddings', 'OpenAI API', 'LangChain', 'Python']
    }
];

export default function TechScroll() {
    return (
        <section
            id="tech"
            className="relative w-full bg-transparent py-24 px-6 md:px-12 lg:px-20 text-fg"
        >
            <div className="max-w-6xl mx-auto z-10 relative">

                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5 }}
                    className="mb-14 text-left"
                >
                    <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase block mb-3">
                        03 / SKILLS
                    </span>
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-fg">
                        Core <em className="font-serif italic font-normal text-accent lowercase">capabilities.</em>
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-muted mt-3 max-w-xl">
                        Clean engineering foundations paired with modern cloud, system architecture, and AI-assisted workflows.
                    </p>
                </motion.div>

                {/* Four Tag Groups */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {skillGroups.map((group, idx) => (
                        <motion.div
                            key={group.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.5, delay: idx * 0.08 }}
                            className="p-5 bg-surface border border-line rounded flex flex-col justify-between"
                        >
                            <div>
                                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-fg mb-4 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                                    {group.title}
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    {group.skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="px-2.5 py-1 text-xs font-mono bg-bg border border-line text-muted rounded hover:border-accent hover:text-accent transition-colors cursor-default"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* AI-Assisted Workflow Single-line callout */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mt-10 p-4 border border-line bg-surface/60 rounded flex items-center justify-between flex-wrap gap-3 font-mono text-xs text-muted"
                >
                    <div className="flex items-center gap-2 text-fg">
                        <span className="text-accent font-bold">●</span>
                        <span>AI-assisted workflow: Cursor, Lovable, Google AI Studio.</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-muted">Accelerated Delivery</span>
                </motion.div>

            </div>
        </section>
    );
}

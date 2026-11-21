'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Server, Cloud, Sparks, Check, ArrowRight } from 'iconoir-react';

interface SkillItem {
    name: string;
    role: string;
    highlight: string;
}

interface SkillCategory {
    id: string;
    index: string;
    title: string;
    subtitle: string;
    color: string;
    icon: any;
    skills: SkillItem[];
}

const skillCategories: SkillCategory[] = [
    {
        id: 'frontend',
        index: '01',
        title: 'User Interfaces (Design & Experience)',
        subtitle: 'Fast, engaging layouts your customers love using',
        color: '#FF3D8B', // Hot Magenta
        icon: Cpu,
        skills: [
            { name: 'React 19', role: 'Fast, interactive web pages that keep visitors engaged', highlight: 'Engaging UI' },
            { name: 'Next.js', role: 'SEO-friendly pages that load instantly on Google', highlight: 'High Google rank' },
            { name: 'TypeScript', role: 'Type-safe code that catches bugs before release', highlight: 'Fewer errors' },
            { name: 'Tailwind CSS', role: 'Custom, pixel-perfect layouts matching your brand', highlight: 'Brand alignment' },
            { name: 'React Native', role: 'Smooth mobile applications for iOS and Android', highlight: 'Cross-platform' },
            { name: 'HTML5 / SCSS', role: 'Accessible, universal web standards across all devices', highlight: 'Universal reach' }
        ]
    },
    {
        id: 'backend',
        index: '02',
        title: 'Data & Logic (How it works)',
        subtitle: 'Secure systems, smooth workflows & database stability',
        color: '#34d399', // Emerald
        icon: Server,
        skills: [
            { name: 'Node.js', role: 'Fast server engines handling high visitor traffic', highlight: 'High traffic scale' },
            { name: 'Express.js', role: 'Secure pathways connecting your frontend to data', highlight: 'Secure data flow' },
            { name: 'PostgreSQL', role: 'Rock-solid customer and transaction databases', highlight: '100% data integrity' },
            { name: 'MongoDB', role: 'Flexible storage for dynamic user content and media', highlight: 'Flexible storage' },
            { name: 'REST APIs', role: 'Seamless integrations with payment and third-party tools', highlight: 'Easy integrations' },
            { name: 'Socket.io', role: 'Instant live updates, real-time collaboration and alerts', highlight: 'Real-time sync' }
        ]
    },
    {
        id: 'cloud',
        index: '03',
        title: 'Hosting & Speed (Reliability)',
        subtitle: '99.9% uptime, global speed & rock-solid security',
        color: '#38bdf8', // Cyan
        icon: Cloud,
        skills: [
            { name: 'AWS (EC2 / S3)', role: 'Enterprise-grade cloud hosting with continuous uptime', highlight: '99.9% uptime' },
            { name: 'Docker', role: 'Consistent environments ensuring zero launch surprises', highlight: 'Stable releases' },
            { name: 'Git & GitHub', role: 'Organized version control and safe codebase history', highlight: 'Safe backups' },
            { name: 'CI / CD Pipelines', role: 'Automated testing and instant, zero-downtime updates', highlight: 'Zero downtime' },
            { name: 'Vercel', role: 'Worldwide edge hosting for sub-second page loads', highlight: 'Global CDN' },
            { name: 'Cloudflare', role: 'Bank-grade security, DDoS protection and speed boost', highlight: 'DDoS protection' }
        ]
    },
    {
        id: 'ai',
        index: '04',
        title: 'Smart Automation',
        subtitle: 'Intelligent tools that save hours of manual work',
        color: '#a78bfa', // Purple / Violet
        icon: Sparks,
        skills: [
            { name: 'LLM Integration', role: 'Custom AI assistants that automate customer workflows', highlight: 'Hours saved' },
            { name: 'Prompt Engineering', role: 'Reliable, accurate AI outputs tuned to your business', highlight: 'Brand accuracy' },
            { name: 'Vector Embeddings', role: 'Intelligent search that finds exactly what users need', highlight: 'Smart discovery' },
            { name: 'OpenAI API', role: 'Automated content generation and smart data insights', highlight: 'Automated tasks' },
            { name: 'LangChain', role: 'Autonomous multi-step actions that streamline operations', highlight: 'Hands-off tasks' },
            { name: 'Python', role: 'Custom automation scripts and data processing pipelines', highlight: 'Automated flow' }
        ]
    }
];

export default function TechScroll() {
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [selectedSkill, setSelectedSkill] = useState<SkillItem>(skillCategories[0].skills[0]);
    const [selectedCategoryName, setSelectedCategoryName] = useState<string>(skillCategories[0].title);

    const displayedCategories = activeCategory === 'all'
        ? skillCategories
        : skillCategories.filter((c) => c.id === activeCategory);

    return (
        <section
            id="tech"
            className="relative w-full bg-transparent py-20 md:py-28 px-4 sm:px-8 md:px-12 lg:px-20 text-fg overflow-hidden"
        >
            <div className="max-w-6xl mx-auto z-10 relative">

                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5 }}
                    className="mb-12 text-left"
                >
                    <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase block mb-3">
                        03 / SKILLS
                    </span>
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-fg">
                        Core <em className="font-serif italic font-normal text-accent lowercase">capabilities.</em>
                    </h2>
                    <p className="font-sans text-sm sm:text-base text-muted mt-3 max-w-xl">
                        Clean engineering focused on high speed, reliable user experiences, and measurable business growth.
                    </p>
                </motion.div>

                {/* Interactive Discipline Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none font-mono text-xs">
                    <button
                        onClick={() => setActiveCategory('all')}
                        className={`px-3.5 py-1.5 rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                            activeCategory === 'all'
                                ? 'bg-accent text-white border-accent font-semibold shadow-sm'
                                : 'bg-surface/80 border-line text-muted hover:border-line hover:text-fg'
                        }`}
                    >
                        ALL DISCIPLINES (24)
                    </button>
                    {skillCategories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`px-3.5 py-1.5 rounded-full border transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                                activeCategory === cat.id
                                    ? 'bg-surface text-accent border-accent font-semibold shadow-sm'
                                    : 'bg-surface/80 border-line text-muted hover:border-line hover:text-fg'
                            }`}
                        >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                            <span>{cat.index} / {cat.title.split(' ')[0].toUpperCase()}</span>
                        </button>
                    ))}
                </div>

                {/* Interactive Tree Network Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {displayedCategories.map((category) => {
                        const Icon = category.icon;
                        return (
                            <motion.div
                                key={category.id}
                                layout
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.4 }}
                                className="p-6 bg-surface/90 backdrop-blur-md border border-line rounded-xl flex flex-col justify-between relative group hover:border-accent/40 transition-colors shadow-sm"
                            >
                                {/* Category Node Header */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="font-mono text-[10px] uppercase tracking-wider text-muted font-bold">
                                            {category.index} // DOMAIN
                                        </span>
                                        <div
                                            className="w-7 h-7 rounded-full flex items-center justify-center"
                                            style={{ backgroundColor: `${category.color}15`, color: category.color }}
                                        >
                                            <Icon className="w-3.5 h-3.5" />
                                        </div>
                                    </div>

                                    <h3 className="font-display font-bold text-lg text-fg mb-1">
                                        {category.title}
                                    </h3>
                                    <p className="font-sans text-xs text-muted mb-6">
                                        {category.subtitle}
                                    </p>

                                    {/* Skill Nodes Leaves with Interactive Selection */}
                                    <div className="space-y-2">
                                        {category.skills.map((skill) => {
                                            const isSelected = selectedSkill.name === skill.name;
                                            return (
                                                <button
                                                    key={skill.name}
                                                    onClick={() => {
                                                        setSelectedSkill(skill);
                                                        setSelectedCategoryName(category.title);
                                                    }}
                                                    className={`w-full text-left px-3 py-2 rounded-lg font-mono text-xs flex items-center justify-between transition-all cursor-pointer border ${
                                                        isSelected
                                                            ? 'border-accent bg-accent/10 text-fg font-semibold shadow-xs'
                                                            : 'border-line/50 bg-bg/40 text-muted hover:border-line hover:text-fg hover:bg-bg'
                                                    }`}
                                                >
                                                    <span className="flex items-center gap-2 truncate">
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full transition-transform ${isSelected ? 'scale-125' : ''}`}
                                                            style={{ backgroundColor: isSelected ? 'var(--accent)' : category.color }}
                                                        />
                                                        <span className="truncate">{skill.name}</span>
                                                    </span>
                                                    {isSelected && (
                                                        <Check className="w-3 h-3 text-accent shrink-0" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Active Skill Telemetry Inspector HUD */}
                <AnimatePresence mode="wait">
                    {selectedSkill && (
                        <motion.div
                            key={selectedSkill.name}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="mt-8 p-5 sm:p-6 rounded-xl border border-accent/40 bg-surface/95 backdrop-blur-md shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                        >
                            <div className="flex items-start sm:items-center gap-4">
                                <div className="w-10 h-10 rounded-lg border border-accent/30 bg-accent/10 flex items-center justify-center shrink-0 text-accent font-mono font-bold text-sm">
                                    ›_
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-mono text-[10px] text-accent uppercase font-bold tracking-wider">
                                            {selectedCategoryName}
                                        </span>
                                        <span className="text-line">•</span>
                                        <span className="font-mono text-[10px] text-muted uppercase">ACTIVE NODE</span>
                                    </div>
                                    <h4 className="font-display font-bold text-xl text-fg">
                                        {selectedSkill.name}
                                    </h4>
                                    <p className="font-sans text-xs sm:text-sm text-muted mt-0.5">
                                        {selectedSkill.role}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-line/60 pt-3 md:pt-0">
                                <div className="text-left md:text-right">
                                    <span className="font-mono text-[9px] uppercase tracking-wider text-muted block">Business Value</span>
                                    <span className="font-mono text-xs text-fg font-semibold">{selectedSkill.highlight}</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* AI-Assisted Workflow Callout */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="mt-8 p-4 border border-line bg-surface/80 backdrop-blur-sm rounded-lg flex items-center justify-between flex-wrap gap-3 font-mono text-xs text-muted"
                >
                    <div className="flex items-center gap-2 text-fg">
                        <span className="text-accent font-bold">●</span>
                        <span>AI-assisted workflow: Cursor, Lovable, Google AI Studio.</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-accent font-semibold">Accelerated Delivery</span>
                </motion.div>

            </div>
        </section>
    );
}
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
        title: 'Frontend Architecture',
        subtitle: 'Component systems & client performance',
        color: '#FF3D8B', // Hot Magenta
        icon: Cpu,
        skills: [
            { name: 'React 19', role: 'Server Components & Actions', highlight: 'Used in Nexus & Ekovym' },
            { name: 'Next.js', role: 'App Router, SSG/SSR & Caching', highlight: 'Foundation of production apps' },
            { name: 'TypeScript', role: 'Strict typing & domain modeling', highlight: 'Zero `any` architecture' },
            { name: 'Tailwind CSS', role: 'Design token systems & layout', highlight: 'Utility-first styling' },
            { name: 'React Native', role: 'Cross-platform mobile apps', highlight: 'Native device integration' },
            { name: 'HTML5 / SCSS', role: 'Semantic markup & animations', highlight: 'Accessible web standards' }
        ]
    },
    {
        id: 'backend',
        index: '02',
        title: 'Backend & APIs',
        subtitle: 'Scalable services & data persistence',
        color: '#34d399', // Emerald
        icon: Server,
        skills: [
            { name: 'Node.js', role: 'Event-driven server runtime', highlight: 'Asynchronous microservices' },
            { name: 'Express.js', role: 'RESTful API routing & middleware', highlight: 'High-throughput endpoints' },
            { name: 'PostgreSQL', role: 'Relational data modeling & SQL', highlight: 'ACID transactions' },
            { name: 'MongoDB', role: 'Document database & aggregation', highlight: 'Flexible document schemas' },
            { name: 'REST APIs', role: 'API contract design & versioning', highlight: 'Robust data contracts' },
            { name: 'Socket.io', role: 'Bi-directional real-time websockets', highlight: 'Live collaboration canvas' }
        ]
    },
    {
        id: 'cloud',
        index: '03',
        title: 'Cloud & DevOps',
        subtitle: 'Infrastructure & deployment pipelines',
        color: '#38bdf8', // Cyan
        icon: Cloud,
        skills: [
            { name: 'AWS (EC2 / S3)', role: 'MCA Cloud focus & cloud compute', highlight: 'Container hosting & storage' },
            { name: 'Docker', role: 'Containerization & reproducible environments', highlight: 'Isolated service runtimes' },
            { name: 'Git & GitHub', role: 'Version control & branch strategy', highlight: 'Open-source maintainer' },
            { name: 'CI / CD Pipelines', role: 'Automated test & deploy actions', highlight: 'Zero-downtime releases' },
            { name: 'Vercel', role: 'Edge functions & serverless hosting', highlight: 'Global low-latency delivery' },
            { name: 'Cloudflare', role: 'DNS, caching & edge rules', highlight: 'Asset delivery acceleration' }
        ]
    },
    {
        id: 'ai',
        index: '04',
        title: 'AI Systems',
        subtitle: 'Generative pipelines & model integration',
        color: '#a78bfa', // Purple / Violet
        icon: Sparks,
        skills: [
            { name: 'LLM Integration', role: 'Context management & function calling', highlight: 'Augmenting user workflows' },
            { name: 'Prompt Engineering', role: 'Structured output & few-shot chains', highlight: 'Deterministic model responses' },
            { name: 'Vector Embeddings', role: 'Semantic search & vector storage', highlight: 'RAG retrieval pipelines' },
            { name: 'OpenAI API', role: 'Chat completions & vision models', highlight: 'Intelligent synthesis' },
            { name: 'LangChain', role: 'Agentic workflows & chaining', highlight: 'Multi-step autonomous tasks' },
            { name: 'Python', role: 'Data scripts & machine learning tooling', highlight: 'Backend AI pipelines' }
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
                        An interconnected engineering ecosystem branching from foundational cloud &amp; full-stack architecture.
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
                                    <span className="font-mono text-[9px] uppercase tracking-wider text-muted block">Implementation Context</span>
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
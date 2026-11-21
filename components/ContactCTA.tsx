'use client';

import React from 'react';
import { ArrowUpRight } from 'iconoir-react';

export default function ContactCTA() {
    return (
        <section
            id="contact"
            className="relative w-full py-24 md:py-32 bg-transparent border-t border-line text-fg px-6 md:px-12 lg:px-20"
        >
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center z-10 relative">

                {/* Section Tag */}
                <span className="font-mono text-xs font-semibold tracking-widest text-accent uppercase mb-4">
                    04 / CONTACT
                </span>

                <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-[7rem] font-display font-bold leading-none tracking-tighter uppercase mb-6 text-fg">
                    Let’s <em className="font-serif italic font-normal text-accent lowercase">talk.</em>
                </h2>

                <p className="text-base md:text-lg text-muted max-w-xl leading-relaxed mb-10 font-sans">
                    Have an idea, a project, or an open-source collaboration in mind? Based in Jaipur, available for full-stack engineering and freelance contracts worldwide.
                </p>

                {/* Links Row */}
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 font-mono text-xs uppercase tracking-wider">
                    <a
                        href="mailto:mohitlakhara78500@gmail.com"
                        className="btn-outline flex items-center gap-2"
                        aria-label="Send email to mohitlakhara78500@gmail.com"
                    >
                        <span>mohitlakhara78500@gmail.com</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                    </a>

                    <a
                        href="https://github.com/dev-x-mohit"
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline flex items-center gap-2"
                        aria-label="GitHub profile"
                    >
                        <span>GitHub</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                    </a>

                    <a
                        href="https://linkedin.com/in/dev-x-mohit"
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline flex items-center gap-2"
                        aria-label="LinkedIn profile"
                    >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                    </a>

                    <a
                        href="https://x.com/dev_x_mohit"
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline flex items-center gap-2"
                        aria-label="Twitter X profile"
                    >
                        <span>Twitter / X</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
                    </a>
                </div>

            </div>
        </section>
    );
}

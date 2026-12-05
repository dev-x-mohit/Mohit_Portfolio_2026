export interface LetsBuildData {
  eyebrow: string;
  headlineTop: string;
  headlineBottomPrefix: string;
  headlineBottomGlow: string;
  subtitle: string;
  cta: {
    idleLabel: string;
    holdingLabel: string;
    sentLabel: string;
    tapHint: string;
    ariaLabel: string;
    href: string;
  };
  links: {
    email: string;
    resumeUrl: string;
    resumeFilename: string;
    cvUrl: string;
    cvFilename: string;
    githubUrl: string;
    linkedinUrl: string;
  };
  footer: {
    copyright: string;
    stack: string;
    backToTop: string;
    status: string;
  };
}

export const LETS_BUILD_DATA: LetsBuildData = {
  eyebrow: "LET'S BUILD",
  headlineTop: 'Got an idea?',
  headlineBottomPrefix: "Let's build ",
  headlineBottomGlow: 'it.',
  subtitle: 'Open to freelance, full-time and open source. Replies within 24 hours.',
  cta: {
    idleLabel: 'Hold to say hi',
    holdingLabel: 'Sending…',
    sentLabel: 'Sent ✓',
    tapHint: 'Hold to send',
    ariaLabel: "Let's talk, go to contact page",
    href: '/contact',
  },
  links: {
    email: 'dev@mohitlakhara.pro',
    resumeUrl: '/resume.pdf',
    resumeFilename: 'Mohit_Lakhara_Resume.pdf',
    cvUrl: '/cv.pdf',
    cvFilename: 'Mohit_Lakhara_CV.pdf',
    githubUrl: 'https://github.com/dev-x-mohit',
    linkedinUrl: 'https://linkedin.com/in/dev-x-mohit',
  },
  footer: {
    copyright: '© 2026 Mohit Lakhara',
    stack: 'Built with Next.js & Three.js',
    backToTop: 'Back to top ↑',
    status: 'Available for projects',
  },
};

export const LETS_BUILD_TUNABLES = {
  /** Hold duration in ms to complete transmission */
  holdDurationMs: 900,
  /** Fallback navigation delay after quick tap (ms) */
  quickTapNavDelayMs: 600,
  /** Magnetic pull radius & max offset (px) */
  magnetRadiusPx: 80,
  magnetMaxPx: 10,
  /** Desktop vs mobile dot counts on the planet horizon */
  desktopDots: 1800,
  mobileDots: 900,
  /** Cursor interaction radius on desktop (px) */
  cursorRadiusPx: 120,
  /** Auto-ripple interval on mobile (ms) */
  mobileRippleIntervalMs: 4000,
} as const;

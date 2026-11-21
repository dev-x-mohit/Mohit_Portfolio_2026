'use client';

import * as React from 'react';
import { useTheme } from '@/hooks/use-theme';
import { SunLight, HalfMoon } from 'iconoir-react';

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    const isDark = theme === 'dark';

    return (
        <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="fixed bottom-6 right-6 z-40 hidden md:flex items-center gap-2 px-3 py-2 bg-surface text-fg border border-line rounded-full font-mono text-xs uppercase tracking-wider transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent cursor-pointer shadow-md"
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
            {isDark ? (
                <>
                    <SunLight className="w-3.5 h-3.5 text-accent" />
                    <span className="hidden sm:inline">LIGHT MODE</span>
                </>
            ) : (
                <>
                    <HalfMoon className="w-3.5 h-3.5 text-accent" />
                    <span className="hidden sm:inline">DARK MODE</span>
                </>
            )}
        </button>
    );
}

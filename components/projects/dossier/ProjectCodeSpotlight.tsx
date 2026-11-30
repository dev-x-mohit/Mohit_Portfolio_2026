'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface ProjectCodeSpotlightProps {
  codeSnippet: string;
  topLanguage: string;
  projectTitle: string;
}

function inferFeatureLabel(snippet: string): string {
  const firstLine = snippet.split('\n')[0]?.trim() ?? '';
  if (firstLine.startsWith('//') || firstLine.startsWith('/*')) {
    return firstLine.replace(/^\/\/\s*|^\/\*\s*|\s*\*\/$/g, '').trim() || 'Implementation Spotlight';
  }
  return 'Implementation Spotlight';
}

function renderHighlightedLine(line: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return <span className="text-[#A0A8C8]/65 italic">{line}</span>;
  }

  const tokens = line.split(/(\b(?:const|let|var|await|async|function|return|export|import|from|try|catch|finally|if|else|new|typeof)\b|'[^']*'|"[^"]*"|`[^`]*`)/g);

  return tokens.map((token, idx) => {
    if (!token) return null;
    if (
      /^(const|let|var|await|async|function|return|export|import|from|try|catch|finally|if|else|new|typeof)$/.test(
        token
      )
    ) {
      return (
        <span key={idx} className="text-[#FFAA91]">
          {token}
        </span>
      );
    }
    if (
      (token.startsWith("'") && token.endsWith("'")) ||
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith('`') && token.endsWith('`'))
    ) {
      return (
        <span key={idx} className="text-[#91C9FF]">
          {token}
        </span>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

export default function ProjectCodeSpotlight({
  codeSnippet,
  topLanguage,
  projectTitle,
}: ProjectCodeSpotlightProps) {
  const [copied, setCopied] = useState(false);

  const featureLabel = inferFeatureLabel(codeSnippet);
  const lines = codeSnippet.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      aria-labelledby="code-spotlight-heading"
      className="border-t border-[#C9B9FF]/16 pt-14 sm:pt-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
            05 / CODE SPOTLIGHT
          </span>
          <h2
            id="code-spotlight-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
          >
            {featureLabel}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A0A8C8]">
            Representative implementation excerpt from {projectTitle}, illustrating the core execution path in {topLanguage}.
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-[#C9B9FF]/20 bg-[#090D22]/90">
            {/* Editor Header */}
            <div className="flex items-center justify-between border-b border-[#C9B9FF]/16 bg-[#151B3B]/60 px-4 py-3">
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-[#FFAA91]">{topLanguage}</span>
                <span aria-hidden="true" className="text-[#C9B9FF]/35">·</span>
                <span className="text-[#A0A8C8]">{featureLabel}</span>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy code snippet to clipboard"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C9B9FF]/25 px-3 py-1 font-mono text-[11px] text-[#EAE9FF] transition-colors hover:border-[#FFAA91] hover:text-[#FFAA91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[#91C9FF]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Body */}
            <div className="overflow-x-auto p-4 sm:p-5">
              <pre className="font-mono text-xs leading-6 text-[#EAE9FF] sm:text-[13px]">
                <code>
                  {lines.map((line, idx) => (
                    <div key={idx} className="flex">
                      <span
                        aria-hidden="true"
                        className="mr-4 w-5 shrink-0 select-none text-right text-[#A0A8C8]/40"
                      >
                        {idx + 1}
                      </span>
                      <span className="whitespace-pre">{renderHighlightedLine(line)}</span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>

            <span className="sr-only" aria-live="polite">
              {copied ? 'Code snippet copied to clipboard.' : ''}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

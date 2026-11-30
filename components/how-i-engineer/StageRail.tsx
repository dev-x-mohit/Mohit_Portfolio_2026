'use client';

import React from 'react';
import { ENGINEERING_STAGES } from './stages.data';

export interface StageRailProps {
  activeStageIndex: number;
  progress: number;
  onSelectStage: (index: number) => void;
}

export default function StageRail({
  activeStageIndex,
  progress,
  onSelectStage,
}: StageRailProps) {
  return (
    <nav className="hie__rail" aria-label="Engineering stages">
      <span className="hie__rail-bracket" aria-hidden="true">[</span>
      <div className="hie__rail-track" aria-hidden="true">
        <div
          className="hie__rail-fill"
          style={{ transform: `scaleY(${Math.max(0.04, Math.min(1, progress))})` }}
        />
      </div>

      <ul className="hie__rail-list">
        {ENGINEERING_STAGES.map((stage, index) => {
          const isActive = activeStageIndex === index;
          const isPassed = activeStageIndex > index;
          return (
            <li key={stage.id}>
              <button
                type="button"
                onClick={() => onSelectStage(index)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Jump to stage ${stage.id}: ${stage.label.replace('_', '')}`}
                className={`hie__rail-btn ${isActive ? 'is-active' : ''} ${
                  isPassed ? 'is-passed' : ''
                }`}
                style={{
                  ['--stage-accent' as string]: stage.accent,
                  opacity: isActive ? 1 : 0.3,
                  transition: 'opacity 0.3s ease',
                }}
              >
                <span className="hie__rail-dot" aria-hidden="true" />
                <span className="hie__rail-num">{stage.id}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <span className="hie__rail-bracket" aria-hidden="true">]</span>
    </nav>
  );
}

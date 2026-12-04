import React from 'react';
import { ROUND_DURATION_SECONDS, URGENT_SECONDS_THRESHOLD } from '../data/tableSceneData';
import type { RoundState } from '../types/casino';
import './CountdownTimer.css';

export interface CountdownTimerProps {
  secondsLeft: number;
  roundNumber: number;
  roundState: RoundState;
}

const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  secondsLeft,
  roundNumber,
  roundState,
}) => {
  const isBetting = roundState === 'BETTING';
  const isUrgent = isBetting && secondsLeft < URGENT_SECONDS_THRESHOLD;
  const clamped = Math.max(0, Math.min(ROUND_DURATION_SECONDS, secondsLeft));
  const progress = clamped / ROUND_DURATION_SECONDS;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const phaseLabel =
    roundState === 'DEALING'
      ? 'DEALING'
      : roundState === 'BETTING'
        ? isUrgent
          ? 'FINAL CALL'
          : 'PLACE BETS'
        : roundState === 'REVEALING'
          ? 'REVEAL'
          : 'CLOSED';

  return (
    <div
      className={`countdown-timer ${isUrgent ? 'countdown-timer--urgent' : ''} ${
        !isBetting ? 'countdown-timer--paused' : ''
      }`}
      role="timer"
      aria-live="off"
      aria-label={`Round ${roundNumber}, ${secondsLeft} seconds remaining`}
    >
      <div className="countdown-timer__ring-wrap">
        <svg className="countdown-timer__svg" viewBox="0 0 56 56">
          <circle
            className="countdown-timer__track"
            cx="28"
            cy="28"
            r={RADIUS}
          />
          <circle
            className="countdown-timer__progress"
            cx="28"
            cy="28"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="countdown-timer__value">
          {isBetting ? `${secondsLeft}` : '—'}
        </span>
      </div>

      <div className="countdown-timer__meta">
        <span className="countdown-timer__round">ROUND {roundNumber}</span>
        <span className="countdown-timer__phase">{phaseLabel}</span>
      </div>
    </div>
  );
};

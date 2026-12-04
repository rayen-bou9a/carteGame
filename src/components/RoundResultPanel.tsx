import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { RoundOutcomeSummary, RoundState, SessionStats } from '../types/casino';
import './RoundResultPanel.css';

export interface RoundResultPanelProps {
  roundState: RoundState;
  outcome: RoundOutcomeSummary | null;
  sessionStats: SessionStats;
  onContinuePlaying: () => void;
  onLeaveTable: () => void;
  onRestartSession: () => void;
}

export const RoundResultPanel: React.FC<RoundResultPanelProps> = ({
  roundState,
  outcome,
  sessionStats,
  onContinuePlaying,
  onLeaveTable,
  onRestartSession,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (roundState === 'GAME_OVER') {
    const netLabel =
      sessionStats.netChips > 0
        ? `+${sessionStats.netChips.toLocaleString('en-US')} chips`
        : `${sessionStats.netChips.toLocaleString('en-US')} chips`;

    return (
      <motion.section
        className="result-overlay"
        aria-label="Final session statistics"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        <motion.div
          className="result-card result-card--session"
          initial={prefersReducedMotion ? { scale: 1 } : { scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="result-card__eyebrow">SALON PRIVÉ • SESSION CLOSED</span>
          <h2 className="result-card__headline result-card__headline--gold">
            FINAL TABLE SUMMARY
          </h2>

          <div className="result-card__rows">
            <div className="result-row">
              <span>Total rounds played</span>
              <strong>{sessionStats.roundsPlayed}</strong>
            </div>
            <div className="result-row">
              <span>Total chips won / lost</span>
              <strong
                className={
                  sessionStats.netChips > 0
                    ? 'result-value--win'
                    : sessionStats.netChips < 0
                      ? 'result-value--loss'
                      : ''
                }
              >
                {netLabel}
              </strong>
            </div>
            <div className="result-row result-row--highlight">
              <span>Final chip balance</span>
              <strong>{sessionStats.finalBalance.toLocaleString('en-US')} chips</strong>
            </div>
          </div>

          <div className="result-card__actions">
            <button
              type="button"
              className="casino-btn casino-btn--gold"
              onClick={onRestartSession}
            >
              RETURN TO TABLE
            </button>
          </div>
        </motion.div>
      </motion.section>
    );
  }

  if (
    (roundState !== 'RESULTS' && roundState !== 'CONTINUE_OR_EXIT') ||
    !outcome
  ) {
    return null;
  }

  const showChoiceButtons = roundState === 'CONTINUE_OR_EXIT';
  const isNoBetTimeout = outcome.timedOutWithNoBets;
  const isWin = outcome.didWin && !isNoBetTimeout;

  const toneClass = isNoBetTimeout
    ? 'result-card--neutral'
    : isWin
      ? 'result-card--win'
      : 'result-card--loss';

  const headline = isNoBetTimeout
    ? "TIME'S UP — NO BETS PLACED"
    : isWin
      ? 'JACKPOT! YOU WON!'
      : 'BETTER LUCK NEXT TIME!';

  const formattedNet =
    outcome.netProfit >= 0
      ? `+${outcome.netProfit.toLocaleString('en-US')} chips`
      : `${outcome.netProfit.toLocaleString('en-US')} chips`;

  return (
    <motion.section
      className="result-overlay"
      aria-label="Round result summary"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className={`result-card ${toneClass}`}
        initial={prefersReducedMotion ? { scale: 1 } : { scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="result-card__eyebrow">
          {isNoBetTimeout ? 'ROUND CLOSED' : 'HISTORICAL VERDICT'}
        </span>

        <h2
          className={`result-card__headline ${
            isWin
              ? 'result-card__headline--gold'
              : isNoBetTimeout
                ? ''
                : 'result-card__headline--red'
          }`}
        >
          {headline}
        </h2>

        <p className="result-card__explanation">{outcome.explanation}</p>

        {!isNoBetTimeout ? (
          <div className="result-card__rows">
            <div className="result-row">
              <span>Total bet</span>
              <strong>{outcome.totalBet.toLocaleString('en-US')} chips</strong>
            </div>

            {isWin && (
              <div className="result-row">
                <span>Winning bet</span>
                <strong>{outcome.winningBet.toLocaleString('en-US')} chips</strong>
              </div>
            )}

            <div className="result-row">
              <span>{isWin ? 'Lost bets' : 'Total lost'}</span>
              <strong>{outcome.lostBet.toLocaleString('en-US')} chips</strong>
            </div>

            {isWin && (
              <div className="result-row">
                <span>Total returned</span>
                <strong>{outcome.totalReturned.toLocaleString('en-US')} chips</strong>
              </div>
            )}

            <div className="result-row result-row--highlight">
              <span>{outcome.netProfit >= 0 ? 'NET PROFIT' : 'NET LOSS'}</span>
              <strong
                className={
                  outcome.netProfit >= 0 ? 'result-value--win' : 'result-value--loss'
                }
              >
                {formattedNet}
              </strong>
            </div>

            <div className="result-row">
              <span>Updated balance</span>
              <strong>{outcome.updatedBalance.toLocaleString('en-US')} chips</strong>
            </div>
          </div>
        ) : (
          <div className="result-card__rows">
            <div className="result-row result-row--highlight">
              <span>Current balance</span>
              <strong>{outcome.updatedBalance.toLocaleString('en-US')} chips</strong>
            </div>
          </div>
        )}

        {showChoiceButtons && (
          <div className="result-card__actions">
            <button
              type="button"
              className="casino-btn casino-btn--gold"
              onClick={onContinuePlaying}
            >
              CONTINUE PLAYING
            </button>
            <button
              type="button"
              className="casino-btn casino-btn--ghost"
              onClick={onLeaveTable}
            >
              LEAVE THE TABLE
            </button>
          </div>
        )}
      </motion.div>
    </motion.section>
  );
};

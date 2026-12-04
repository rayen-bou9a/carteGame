import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { CardSuit } from '../types/casino';
import './QuestionCard.css';

export type CardRevealStatus = 'hidden' | 'suspense' | 'true' | 'false';

export interface QuestionCardProps {
  cardNumber: string;
  suit: CardSuit;
  statement: string;
  tiltDeg?: number;
  index?: number;
  isDealt?: boolean;
  revealStatus?: CardRevealStatus;
  onLanded?: (index: number) => void;
}

const SUIT_SYMBOLS: Record<CardSuit, { symbol: string; isRed: boolean }> = {
  spade: { symbol: '♠', isRed: false },
  heart: { symbol: '♥', isRed: true },
  diamond: { symbol: '♦', isRed: true },
  club: { symbol: '♣', isRed: false },
};

export const QuestionCard: React.FC<QuestionCardProps> = ({
  cardNumber,
  suit,
  statement,
  tiltDeg = 0,
  index = 0,
  isDealt = true,
  revealStatus = 'hidden',
  onLanded,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { symbol, isRed } = SUIT_SYMBOLS[suit];

  const originOffsetX = (1 - index) * 210;
  const originOffsetY = -245;
  const dealDelay = 0.22 + index * 0.52;

  const revealClass =
    revealStatus === 'suspense'
      ? 'question-card--suspense'
      : revealStatus === 'true'
        ? 'question-card--revealed-true'
        : revealStatus === 'false'
          ? 'question-card--revealed-false'
          : '';

  return (
    <div className="question-card-perspective">
      <motion.div
        className="question-card-flight"
        initial={
          prefersReducedMotion
            ? { opacity: 1, x: 0, y: 0, scale: 1, rotateZ: 0, rotateY: 0 }
            : {
                opacity: 0,
                x: originOffsetX,
                y: originOffsetY,
                scale: 0.4,
                rotateZ: (index - 1) * 14 - 10,
                rotateY: 180,
              }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1, x: 0, y: 0, scale: 1, rotateZ: 0, rotateY: 0 }
            : {
                opacity: [0, 1, 1, 1],
                x: [originOffsetX, originOffsetX * 0.36, 0],
                y: [originOffsetY, -72, 0],
                scale: [0.4, 0.9, 1],
                rotateZ: [(index - 1) * 14 - 10, (index - 1) * 5 + 4, 0],
                rotateY: [180, 110, 0],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 0.68,
                delay: dealDelay,
                times: [0, 0.45, 1],
                ease: [0.22, 1, 0.36, 1],
              }
        }
        onAnimationComplete={() => {
          if (onLanded) {
            onLanded(index);
          }
        }}
      >
        <div
          className={`question-card-tilt ${isDealt ? 'question-card-tilt--landed' : ''}`}
          style={{ '--card-tilt': `${tiltDeg}deg` } as React.CSSProperties}
        >
          {/* Card Back (visible while flying from dealer's hand) */}
          <div className="question-card__back" aria-hidden="true">
            <div className="question-card__back-frame">
              <div className="question-card__back-pattern" />
              <span className="question-card__back-crest">♠</span>
            </div>
          </div>

          {/* Card Front */}
          <article
            className={`question-card ${
              isRed ? 'question-card--crimson-suit' : 'question-card--obsidian-suit'
            } ${revealClass}`.trim()}
            aria-label={`Card ${cardNumber}: ${statement}`}
          >
            <div className="question-card__linen" aria-hidden="true" />
            <div className="question-card__sheen" aria-hidden="true" />

            <div className="question-card__outer-frame">
              <div className="question-card__inner-frame">
                <span className="question-card__watermark" aria-hidden="true">
                  {symbol}
                </span>

                <div className="question-card__header">
                  <div className="question-card__corner">
                    <span className="question-card__rank">{cardNumber}</span>
                    <span className="question-card__suit">{symbol}</span>
                  </div>

                  {revealStatus === 'true' ? (
                    <span className="question-card__verdict question-card__verdict--true">
                      TRUE FACT
                    </span>
                  ) : revealStatus === 'false' ? (
                    <span className="question-card__verdict question-card__verdict--false">
                      BLUFF
                    </span>
                  ) : (
                    <span className="question-card__seal" aria-hidden="true">
                      ✦
                    </span>
                  )}
                </div>

                <div className="question-card__question-area">
                  <div className="question-card__rule" aria-hidden="true">
                    <span />
                    <span className="question-card__rule-pip">{symbol}</span>
                    <span />
                  </div>

                  <p className="question-card__question">“{statement}”</p>

                  <div className="question-card__rule" aria-hidden="true">
                    <span />
                    <span className="question-card__rule-diamond">◆</span>
                    <span />
                  </div>
                </div>

                <div className="question-card__footer">
                  <span className="question-card__card-tag">CARD {cardNumber}</span>

                  <div
                    className="question-card__corner question-card__corner--bottom"
                    aria-hidden="true"
                  >
                    <span className="question-card__rank">{cardNumber}</span>
                    <span className="question-card__suit">{symbol}</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </motion.div>
    </div>
  );
};

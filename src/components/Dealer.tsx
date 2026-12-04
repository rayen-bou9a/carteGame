import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import dealerPortrait from '../assets/dealer-portrait.jpg';
import { DEALER_DIALOGUE } from '../data/tableSceneData';
import type { RoundState } from '../types/casino';
import './Dealer.css';

export interface DealerProps {
  roleLabel?: string;
  greeting?: string;
  roundState?: RoundState;
  cardsInHand?: number;
}

export const Dealer: React.FC<DealerProps> = ({
  roleLabel = 'THE DEALER',
  greeting = DEALER_DIALOGUE.initialBluff,
  roundState = 'BETTING',
  cardsInHand = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const showSpeechBubble = roundState !== 'DEALING';

  return (
    <section className="dealer-zone" aria-label="Casino dealer host">
      {/* Warm golden halo cast around the dealer by the overhead lamp */}
      <div className="dealer-zone__aura" aria-hidden="true" />

      {/* Realistic casino dealer portrait with subtle idle breathing */}
      <motion.div
        className="dealer-figure"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -2.5, 0],
                scaleY: [1, 1.008, 1],
              }
        }
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <div className="dealer-portrait-frame">
          <img
            src={dealerPortrait}
            alt="Casino dealer host dressed in a black tuxedo, white shirt, and bow tie"
            className="dealer-portrait-img"
            draggable={false}
          />
          <div className="dealer-portrait-rim" aria-hidden="true" />
        </div>

        {/* Cards visibly held by the dealer before/during the deal sequence */}
        <AnimatePresence>
          {cardsInHand > 0 && (
            <motion.div
              className="dealer-hand-deck"
              aria-hidden="true"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.85 }}
              transition={{ duration: 0.28 }}
            >
              {Array.from({ length: cardsInHand }, (_, idx) => (
                <span
                  key={idx}
                  className="dealer-hand-card"
                  style={
                    {
                      '--hand-idx': idx,
                    } as React.CSSProperties
                  }
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Welcome speech bubble fades in once all three cards have landed */}
      <AnimatePresence>
        {showSpeechBubble && (
          <motion.aside
            className="dealer-speech"
            aria-label="Dealer greeting"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="dealer-speech__tail" aria-hidden="true" />
            <div className="dealer-speech__frame">
              <div className="dealer-speech__header">
                <span className="dealer-speech__ornament" aria-hidden="true">
                  ◆
                </span>
                <span className="dealer-speech__role">{roleLabel}</span>
                <span className="dealer-speech__rule" aria-hidden="true" />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={greeting}
                  className="dealer-speech__text"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.25 }}
                >
                  “{greeting}”
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  );
};

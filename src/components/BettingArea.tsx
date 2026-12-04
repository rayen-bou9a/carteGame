import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHIP_DENOMINATIONS, computeCardBetSummary } from '../state/bettingLogic';
import type { ChipDenomination, PlacedChip } from '../types/casino';
import { Chip, DENOMINATION_VARIANT } from './Chip';
import './BettingArea.css';

export interface BettingAreaProps {
  cardId: string;
  cardNumber: string;
  romanLabel: string;
  placedChips: readonly PlacedChip[];
  canPlace: boolean;
  isLocked: boolean;
  selectedDenomination: ChipDenomination | null;
  onPlaceChip: (cardId: string) => void;
  onRemoveChip: (cardId: string, chipId: string) => void;
}

export const BettingArea: React.FC<BettingAreaProps> = ({
  cardId,
  cardNumber,
  romanLabel,
  placedChips,
  canPlace,
  isLocked,
  selectedDenomination,
  onPlaceChip,
  onRemoveChip,
}) => {
  const { count, total } = computeCardBetSummary(placedChips);

  // Group placed chips into compact stacks per denomination in canonical order
  const groupedStacks = CHIP_DENOMINATIONS.map((denom) => ({
    denomination: denom,
    chips: placedChips.filter((chip) => chip.denomination === denom),
  })).filter((group) => group.chips.length > 0);

  const handlePlaceClick = () => {
    if (isLocked || !canPlace) return;
    onPlaceChip(cardId);
  };

  const handleContainerContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className={`betting-area ${!isLocked && canPlace ? 'betting-area--ready' : ''} ${
        count > 0 ? 'betting-area--has-bets' : ''
      } ${isLocked ? 'betting-area--locked' : ''}`}
      onContextMenu={handleContainerContextMenu}
    >
      <div
        role="button"
        tabIndex={0}
        className="betting-area__pad"
        aria-label={`Betting area for Card ${cardNumber}. ${count} ${
          count === 1 ? 'chip' : 'chips'
        }, total bet ${total}. ${
          canPlace && selectedDenomination
            ? `Click to place a ${selectedDenomination} chip.`
            : 'Select a chip below to bet.'
        } Right-click a placed chip to return it.`}
        onClick={handlePlaceClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePlaceClick();
          }
        }}
      >
        <div className="betting-area__ring" aria-hidden="true">
          <div className="betting-area__inner-ring">
            {count === 0 && (
              <>
                <span className="betting-area__roman">{romanLabel}</span>
                <span className="betting-area__prompt">
                  {canPlace ? '+ PLACE' : 'CHIPS'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Placed chips rendered as small interactive stacks */}
        <div className="betting-area__stacks">
          <AnimatePresence mode="popLayout">
            {groupedStacks.map((group) => (
              <div key={group.denomination} className="placed-stack">
                <AnimatePresence>
                  {group.chips.map((chip, idx) => {
                    const isTop = idx === group.chips.length - 1;
                    return (
                      <motion.button
                        key={chip.id}
                        type="button"
                        className="placed-chip-btn"
                        style={
                          {
                            '--stack-idx': idx,
                            zIndex: idx + 1,
                          } as React.CSSProperties
                        }
                        title={`Right-click to return ${chip.denomination} chip`}
                        aria-label={`Placed ${chip.denomination} chip on Card ${cardNumber}. Right-click to return.`}
                        initial={{ opacity: 0, y: 85, scale: 0.65 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          y: 95,
                          scale: 0.6,
                          transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 24,
                          mass: 0.8,
                        }}
                        onClick={(e) => {
                          if (isLocked || !canPlace) return;
                          e.stopPropagation();
                          onPlaceChip(cardId);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (isLocked) return;
                          onRemoveChip(cardId, chip.id);
                        }}
                      >
                        <Chip
                          denomination={chip.denomination}
                          variant={DENOMINATION_VARIANT[chip.denomination]}
                          size="sm"
                          showFace={isTop}
                        />
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Bet count and total readout */}
      <div className="betting-area__summary" aria-live="polite">
        <span className="betting-area__count">
          {count} {count === 1 ? 'chip' : 'chips'}
        </span>
        <span className="betting-area__sep" aria-hidden="true">
          –
        </span>
        <span className="betting-area__total">Total bet: {total}</span>
      </div>
    </div>
  );
};

import React from 'react';
import type { ChipDenomination, ChipInventoryMap, RoundState } from '../types/casino';
import { ChipBalance } from './ChipBalance';
import { ChipInventory } from './ChipInventory';
import './PlayerDock.css';

export interface PlayerDockProps {
  playerName?: string;
  seatLabel?: string;
  statusText?: string;
  balance: number;
  totalBet: number;
  roundState: RoundState;
  inventory: ChipInventoryMap;
  selectedDenomination: ChipDenomination | null;
  onSelectDenomination: (denomination: ChipDenomination) => void;
  onConfirmBets: () => void;
}

export const PlayerDock: React.FC<PlayerDockProps> = ({
  playerName = 'PLAYER',
  seatLabel = 'SEAT 01',
  statusText = 'Seated at Table',
  balance,
  totalBet,
  roundState,
  inventory,
  selectedDenomination,
  onSelectDenomination,
  onConfirmBets,
}) => {
  const isBettingActive = roundState === 'BETTING';
  const canConfirm = isBettingActive && totalBet > 0;

  const hintText = !isBettingActive
    ? roundState === 'DEALING'
      ? 'Dealer is dealing the three cards...'
      : 'Bets are locked for this round.'
    : selectedDenomination
      ? `Chip ${selectedDenomination} selected — click under a card to bet. Right-click a chip to return it.`
      : 'Select a chip denomination, then click under a card. Right-click a chip to return it.';

  return (
    <footer className="player-dock" aria-label="Player table dock">
      <div className="player-dock__console">
        {/* Small player status area */}
        <div className="player-status" aria-label="Player status">
          <div className="player-status__emblem" aria-hidden="true">
            <span>♠</span>
          </div>
          <div className="player-status__meta">
            <div className="player-status__heading">
              <span className="player-status__name">{playerName}</span>
              <span className="player-status__seat">{seatLabel}</span>
            </div>
            <div className="player-status__state">
              <span className="player-status__dot" aria-hidden="true" />
              <span>{statusText}</span>
            </div>
          </div>
        </div>

        <div className="player-dock__divider" aria-hidden="true" />

        {/* Interactive chip denominations + hint */}
        <div className="player-dock__center">
          <ChipInventory
            inventory={inventory}
            selectedDenomination={selectedDenomination}
            onSelectDenomination={onSelectDenomination}
            disabled={!isBettingActive}
          />
          <p className="player-dock__hint">{hintText}</p>
        </div>

        <div className="player-dock__divider" aria-hidden="true" />

        {/* Dynamic balance + CONFIRM BETS action */}
        <div className="player-dock__actions">
          <ChipBalance balance={balance} />
          <button
            type="button"
            className={`confirm-bets-btn ${
              canConfirm ? 'confirm-bets-btn--ready' : ''
            }`}
            disabled={!canConfirm}
            onClick={onConfirmBets}
          >
            CONFIRM BETS
          </button>
        </div>
      </div>
    </footer>
  );
};

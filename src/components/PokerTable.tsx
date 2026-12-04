import React from 'react';
import { ACTIVE_BLUFF_ROUND } from '../data/tableSceneData';
import type {
  CardBetsMap,
  ChipDenomination,
  HistoricalCardData,
  RoundState,
} from '../types/casino';
import { BettingArea } from './BettingArea';
import { CountdownTimer } from './CountdownTimer';
import { QuestionCard, type CardRevealStatus } from './QuestionCard';
import './PokerTable.css';

export type RevealStage = 'none' | 'suspense' | 'verdict';

export interface PokerTableProps {
  roundKey: number;
  roundNumber: number;
  roundState: RoundState;
  revealStage: RevealStage;
  winningCardId: string | null;
  revealExplanation: string | null;
  secondsLeft: number;
  cards?: readonly HistoricalCardData[];
  betsByCard: CardBetsMap;
  selectedDenomination: ChipDenomination | null;
  canPlaceChip: boolean;
  landedIndices: ReadonlySet<number>;
  onCardLanded: (index: number) => void;
  onPlaceChip: (cardId: string) => void;
  onRemoveChip: (cardId: string, chipId: string) => void;
  salonLabel?: string;
  tableLabel?: string;
  feltInscription?: string;
}

export const PokerTable: React.FC<PokerTableProps> = ({
  roundKey,
  roundNumber,
  roundState,
  revealStage,
  winningCardId,
  revealExplanation,
  secondsLeft,
  cards = ACTIVE_BLUFF_ROUND.cards,
  betsByCard,
  selectedDenomination,
  canPlaceChip,
  landedIndices,
  onCardLanded,
  onPlaceChip,
  onRemoveChip,
  salonLabel = 'SALON PRIVÉ',
  tableLabel = 'TABLE VII',
  feltInscription = 'HISTORICAL BLUFF • ONE TRUTH, TWO LIES • PLACE YOUR BETS',
}) => {
  const isBettingLocked = roundState !== 'BETTING';

  const getRevealStatus = (cardId: string): CardRevealStatus => {
    if (revealStage === 'suspense') return 'suspense';
    if (revealStage === 'verdict' && winningCardId) {
      return cardId === winningCardId ? 'true' : 'false';
    }
    return 'hidden';
  };

  return (
    <section className="table-stage" aria-label="Casino poker table">
      <div className="poker-table">
        {/* Mahogany base rim & padded obsidian-black leather armrest rail */}
        <div className="poker-table__wood-rim" aria-hidden="true" />
        <div className="poker-table__leather-rail" aria-hidden="true">
          <div className="poker-table__rail-stitch" />
          <div className="table-brass-plaque">
            <span>{salonLabel}</span>
            <span className="table-brass-plaque__dot" />
            <span>{tableLabel}</span>
          </div>
        </div>
        <div className="poker-table__brass-trim" aria-hidden="true" />

        {/* Large dark emerald baize felt */}
        <div className="poker-table__felt">
          <div className="poker-table__felt-texture" aria-hidden="true" />
          <div className="poker-table__felt-spotlight" aria-hidden="true" />
          <div className="poker-table__inner-line" aria-hidden="true" />

          {/* Dealer side props: dealing shoe, dealer chip float, dealer puck */}
          <div className="dealer-props" aria-hidden="true">
            <div className="dealing-shoe">
              <div className="dealing-shoe__body">
                <div className="dealing-shoe__cards">
                  <span className="shoe-card" />
                  <span className="shoe-card" />
                  <span className="shoe-card shoe-card--top" />
                </div>
              </div>
              <div className="dealing-shoe__lip" />
            </div>

            <div className="dealer-tray">
              <div className="dealer-tray__slot dealer-tray__slot--cobalt" />
              <div className="dealer-tray__slot dealer-tray__slot--emerald" />
              <div className="dealer-tray__slot dealer-tray__slot--obsidian" />
              <div className="dealer-tray__slot dealer-tray__slot--burgundy" />
              <div className="dealer-tray__slot dealer-tray__slot--gold" />
            </div>

            <div className="dealer-button">
              <span>DEALER</span>
            </div>
          </div>

          {/* Center countdown timer + gold-foil curved inscription */}
          <div className="table-top-hud">
            <CountdownTimer
              secondsLeft={secondsLeft}
              roundNumber={roundNumber}
              roundState={roundState}
            />

            {revealStage === 'verdict' && revealExplanation ? (
              <div className="reveal-explanation-pill" role="status">
                <span>{revealExplanation}</span>
              </div>
            ) : (
              <div className="table-inscription" aria-hidden="true">
                <svg viewBox="0 0 820 58" className="table-inscription__svg">
                  <defs>
                    <path id="feltArc" d="M 85,50 Q 410,12 735,50" />
                  </defs>
                  <text className="table-inscription__text">
                    <textPath href="#feltArc" startOffset="50%" textAnchor="middle">
                      {feltInscription}
                    </textPath>
                  </text>
                </svg>
              </div>
            )}
          </div>

          {/* Center table area: 3 dealt historical cards + dedicated betting areas */}
          <div className="table-lanes">
            {cards.map((slot, index) => (
              <div key={`${roundKey}-${slot.id}`} className={`table-lane table-lane--${index + 1}`}>
                <div className="card-zone">
                  <div className="card-zone__outline" aria-hidden="true" />
                  <QuestionCard
                    cardNumber={slot.cardNumber}
                    suit={slot.suit}
                    statement={slot.statement}
                    tiltDeg={slot.tiltDeg}
                    index={index}
                    isDealt={landedIndices.has(index)}
                    revealStatus={getRevealStatus(slot.id)}
                    onLanded={onCardLanded}
                  />
                </div>

                <BettingArea
                  cardId={slot.id}
                  cardNumber={slot.cardNumber}
                  romanLabel={slot.romanLabel}
                  placedChips={betsByCard[slot.id] ?? []}
                  canPlace={canPlaceChip}
                  isLocked={isBettingLocked}
                  selectedDenomination={selectedDenomination}
                  onPlaceChip={onPlaceChip}
                  onRemoveChip={onRemoveChip}
                />
              </div>
            ))}
          </div>

          {/* Ambient crystal tumbler prop on right table edge */}
          <div className="player-foreground" aria-hidden="true">
            <div className="ambient-glass">
              <div className="ambient-glass__coaster" />
              <div className="ambient-glass__tumbler">
                <div className="ambient-glass__amber" />
                <div className="ambient-glass__rim" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

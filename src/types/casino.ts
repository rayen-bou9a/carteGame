export type CardSuit = 'spade' | 'heart' | 'diamond' | 'club';

export type ChipDenomination = 10 | 50 | 100 | 500;

export type ChipColorVariant = 'blue' | 'green' | 'black' | 'red';

export interface ChipSpec {
  denomination: ChipDenomination;
  label: string;
  colorName: string;
  variant: ChipColorVariant;
  initialCount: number;
}

export type ChipInventoryMap = Record<ChipDenomination, number>;

export interface PlacedChip {
  id: string;
  denomination: ChipDenomination;
  cardId: string;
  placedAt: number;
}

export type CardBetsMap = Record<string, PlacedChip[]>;

export type RoundState =
  | 'DEALING'
  | 'BETTING'
  | 'REVEALING'
  | 'RESULTS'
  | 'CONTINUE_OR_EXIT'
  | 'GAME_OVER';

export interface HistoricalCardData {
  id: string;
  cardNumber: string;
  romanLabel: string;
  suit: CardSuit;
  statement: string;
  tiltDeg?: number;
}

export type HiddenFactDifficulty = 'common' | 'less-known' | 'obscure';

export interface HiddenRoundResolution {
  winningCardId: string;
  factDifficulty: HiddenFactDifficulty;
  rewardMultiplier: 1.5 | 2 | 3;
  explanation: string;
}

export interface HistoricalBluffRound {
  roundId: string;
  cards: [HistoricalCardData, HistoricalCardData, HistoricalCardData];
  hiddenResolution: HiddenRoundResolution;
}

export interface RoundOutcomeSummary {
  roundId: string;
  winningCardId: string;
  explanation: string;
  totalBet: number;
  winningBet: number;
  lostBet: number;
  totalReturned: number;
  netProfit: number;
  didWin: boolean;
  timedOutWithNoBets: boolean;
  updatedBalance: number;
}

export interface SessionStats {
  roundsPlayed: number;
  initialBalance: number;
  netChips: number;
  finalBalance: number;
}

export interface BettingState {
  inventory: ChipInventoryMap;
  selectedDenomination: ChipDenomination | null;
  betsByCard: CardBetsMap;
  nextChipSeq: number;
}

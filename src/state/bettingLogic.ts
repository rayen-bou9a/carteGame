import { ACTIVE_BLUFF_ROUND, CHIP_SPECS } from '../data/tableSceneData';
import type {
  BettingState,
  CardBetsMap,
  ChipDenomination,
  ChipInventoryMap,
  HistoricalBluffRound,
  PlacedChip,
  RoundOutcomeSummary,
} from '../types/casino';

export const CHIP_DENOMINATIONS: readonly ChipDenomination[] = [10, 50, 100, 500];
const DESCENDING_DENOMINATIONS: readonly ChipDenomination[] = [500, 100, 50, 10];

export function createInitialInventory(): ChipInventoryMap {
  return CHIP_SPECS.reduce(
    (acc, spec) => {
      acc[spec.denomination] = spec.initialCount;
      return acc;
    },
    { 10: 0, 50: 0, 100: 0, 500: 0 } as ChipInventoryMap
  );
}

export function createInitialBets(cardIds: readonly string[]): CardBetsMap {
  return cardIds.reduce((acc, id) => {
    acc[id] = [];
    return acc;
  }, {} as CardBetsMap);
}

export function createInitialBettingState(
  cardIds: readonly string[] = ACTIVE_BLUFF_ROUND.cards.map((c) => c.id)
): BettingState {
  return {
    inventory: createInitialInventory(),
    selectedDenomination: null,
    betsByCard: createInitialBets(cardIds),
    nextChipSeq: 1,
  };
}

/**
 * Computes total available chip balance from chips remaining in inventory.
 */
export function computeAvailableBalance(inventory: ChipInventoryMap): number {
  return CHIP_DENOMINATIONS.reduce(
    (sum, denom) => sum + denom * Math.max(0, inventory[denom] ?? 0),
    0
  );
}

/**
 * Computes total wagered value and chip count for a single card's betting area.
 */
export function computeCardBetSummary(chips: readonly PlacedChip[] = []): {
  count: number;
  total: number;
} {
  return chips.reduce(
    (acc, chip) => ({
      count: acc.count + 1,
      total: acc.total + chip.denomination,
    }),
    { count: 0, total: 0 }
  );
}

export function computeTotalBetAcrossCards(betsByCard: CardBetsMap): number {
  return Object.values(betsByCard).reduce(
    (sum, chips) => sum + computeCardBetSummary(chips).total,
    0
  );
}

export function canPlaceChip(
  state: BettingState,
  denomination: ChipDenomination | null
): denomination is ChipDenomination {
  if (denomination === null) return false;
  return (state.inventory[denomination] ?? 0) > 0;
}

export function selectDenomination(
  state: BettingState,
  denomination: ChipDenomination
): BettingState {
  if ((state.inventory[denomination] ?? 0) <= 0) {
    return state;
  }
  return {
    ...state,
    selectedDenomination:
      state.selectedDenomination === denomination ? null : denomination,
  };
}

export function placeChipOnCard(
  state: BettingState,
  cardId: string
): BettingState {
  const denom = state.selectedDenomination;
  if (!canPlaceChip(state, denom)) {
    return state;
  }

  const remaining = state.inventory[denom] - 1;
  const newChip: PlacedChip = {
    id: `chip-${denom}-${state.nextChipSeq}`,
    denomination: denom,
    cardId,
    placedAt: Date.now(),
  };

  const existingForCard = state.betsByCard[cardId] ?? [];

  return {
    ...state,
    inventory: {
      ...state.inventory,
      [denom]: remaining,
    },
    selectedDenomination: remaining > 0 ? denom : null,
    betsByCard: {
      ...state.betsByCard,
      [cardId]: [...existingForCard, newChip],
    },
    nextChipSeq: state.nextChipSeq + 1,
  };
}

export function removeChipFromCard(
  state: BettingState,
  cardId: string,
  chipId: string
): BettingState {
  const cardChips = state.betsByCard[cardId];
  if (!cardChips || cardChips.length === 0) {
    return state;
  }

  const targetChip = cardChips.find((chip) => chip.id === chipId);
  if (!targetChip) {
    return state;
  }

  const denom = targetChip.denomination;

  return {
    ...state,
    inventory: {
      ...state.inventory,
      [denom]: (state.inventory[denom] ?? 0) + 1,
    },
    betsByCard: {
      ...state.betsByCard,
      [cardId]: cardChips.filter((chip) => chip.id !== chipId),
    },
  };
}

function addAmountAsChips(
  inventory: ChipInventoryMap,
  amount: number
): ChipInventoryMap {
  const next = { ...inventory };
  let remaining = Math.max(0, Math.round(amount / 10) * 10);

  for (const denom of DESCENDING_DENOMINATIONS) {
    if (remaining >= denom) {
      const count = Math.floor(remaining / denom);
      next[denom] = (next[denom] ?? 0) + count;
      remaining -= count * denom;
    }
  }

  return next;
}

/**
 * Resolves bets for the current round using consistent accounting:
 * placed chips were already deducted from inventory when placed, so:
 * - losing chips are forfeited (no second deduction),
 * - winning chips are returned to inventory plus the hidden multiplier reward.
 */
export function resolveRoundBets(
  state: BettingState,
  round: HistoricalBluffRound,
  timedOutWithNoBets = false
): { nextState: BettingState; outcome: RoundOutcomeSummary } {
  const { winningCardId, rewardMultiplier, explanation } = round.hiddenResolution;
  const totalBet = computeTotalBetAcrossCards(state.betsByCard);
  const winningChips = state.betsByCard[winningCardId] ?? [];
  const winningBet = computeCardBetSummary(winningChips).total;
  const lostBet = Math.max(0, totalBet - winningBet);

  let nextInventory: ChipInventoryMap = { ...state.inventory };

  // Return exact winning chips back to inventory
  for (const chip of winningChips) {
    nextInventory[chip.denomination] =
      (nextInventory[chip.denomination] ?? 0) + 1;
  }

  // Compute reward portion in 10-chip units so every won chip is playable
  let rewardBonus = 0;
  if (winningBet > 0 && rewardMultiplier > 1) {
    const rawBonus = winningBet * (rewardMultiplier - 1);
    rewardBonus =
      rawBonus > 0 && rawBonus < 10 ? 10 : Math.round(rawBonus / 10) * 10;
    nextInventory = addAmountAsChips(nextInventory, rewardBonus);
  }

  const totalReturned = winningBet + rewardBonus;
  const netProfit = totalReturned - totalBet;
  const updatedBalance = computeAvailableBalance(nextInventory);

  return {
    nextState: {
      ...state,
      inventory: nextInventory,
      selectedDenomination: null,
    },
    outcome: {
      roundId: round.roundId,
      winningCardId,
      explanation,
      totalBet,
      winningBet,
      lostBet,
      totalReturned,
      netProfit,
      didWin: winningBet > 0,
      timedOutWithNoBets,
      updatedBalance,
    },
  };
}

export function clearBetsForNextRound(
  state: BettingState,
  cardIds: readonly string[]
): BettingState {
  return {
    ...state,
    selectedDenomination: null,
    betsByCard: createInitialBets(cardIds),
  };
}

export type BettingAction =
  | { type: 'SELECT_DENOMINATION'; denomination: ChipDenomination }
  | { type: 'PLACE_CHIP'; cardId: string }
  | { type: 'REMOVE_CHIP'; cardId: string; chipId: string }
  | { type: 'LOCK_FOR_REVEAL'; round: HistoricalBluffRound; timedOutWithNoBets?: boolean }
  | { type: 'PREPARE_NEXT_ROUND'; cardIds: readonly string[] }
  | { type: 'RESET_SESSION'; cardIds: readonly string[] };

export function bettingReducer(
  state: BettingState,
  action: BettingAction
): BettingState {
  switch (action.type) {
    case 'SELECT_DENOMINATION':
      return selectDenomination(state, action.denomination);
    case 'PLACE_CHIP':
      return placeChipOnCard(state, action.cardId);
    case 'REMOVE_CHIP':
      return removeChipFromCard(state, action.cardId, action.chipId);
    case 'LOCK_FOR_REVEAL':
      return resolveRoundBets(state, action.round, action.timedOutWithNoBets)
        .nextState;
    case 'PREPARE_NEXT_ROUND':
      return clearBetsForNextRound(state, action.cardIds);
    case 'RESET_SESSION':
      return createInitialBettingState(action.cardIds);
    default:
      return state;
  }
}

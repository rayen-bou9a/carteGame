import React, {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  CasinoRoom,
  Dealer,
  PlayerDock,
  PokerTable,
  RoundResultPanel,
  type RevealStage,
} from './components';
import {
  DEALER_BLUFF_LINES,
  DEALER_DIALOGUE,
  HISTORICAL_BLUFF_ROUNDS,
  ROUND_DURATION_SECONDS,
  URGENT_SECONDS_THRESHOLD,
} from './data/tableSceneData';
import {
  bettingReducer,
  canPlaceChip,
  computeAvailableBalance,
  computeTotalBetAcrossCards,
  createInitialBettingState,
  resolveRoundBets,
} from './state/bettingLogic';
import type {
  ChipDenomination,
  RoundOutcomeSummary,
  RoundState,
  SessionStats,
} from './types/casino';
import { playCountdownTick } from './utils/soundEffects';

export const App: React.FC = () => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [roundKey, setRoundKey] = useState(1);
  const activeRound =
    HISTORICAL_BLUFF_ROUNDS[roundIndex % HISTORICAL_BLUFF_ROUNDS.length];

  const [bettingState, dispatch] = useReducer(bettingReducer, undefined, () =>
    createInitialBettingState(activeRound.cards.map((c) => c.id))
  );

  const initialBalanceRef = useRef<number>(
    computeAvailableBalance(bettingState.inventory)
  );

  const [roundState, setRoundState] = useState<RoundState>('DEALING');
  const [secondsLeft, setSecondsLeft] = useState<number>(ROUND_DURATION_SECONDS);
  const [landedIndices, setLandedIndices] = useState<Set<number>>(() => new Set());
  const [revealStage, setRevealStage] = useState<RevealStage>('none');
  const [dealerMessage, setDealerMessage] = useState<string>(
    DEALER_DIALOGUE.initialBluff
  );
  const bluffLineCursorRef = useRef<number>(0);
  const [lastOutcome, setLastOutcome] = useState<RoundOutcomeSummary | null>(null);
  const [roundsCompleted, setRoundsCompleted] = useState<number>(0);

  const revealTimersRef = useRef<number[]>([]);
  const roundKeyRef = useRef<number>(roundKey);
  roundKeyRef.current = roundKey;

  const resolvedRoundKeyRef = useRef<number | null>(null);
  const bettingStateRef = useRef(bettingState);
  bettingStateRef.current = bettingState;

  const activeRoundRef = useRef(activeRound);
  activeRoundRef.current = activeRound;

  const clearRevealTimers = useCallback(() => {
    for (const id of revealTimersRef.current) {
      window.clearTimeout(id);
    }
    revealTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearRevealTimers();
  }, [clearRevealTimers]);

  const availableBalance = useMemo(
    () => computeAvailableBalance(bettingState.inventory),
    [bettingState.inventory]
  );

  const totalBet = useMemo(
    () => computeTotalBetAcrossCards(bettingState.betsByCard),
    [bettingState.betsByCard]
  );

  const startRevealSequence = useCallback(
    (timedOut: boolean) => {
      if (resolvedRoundKeyRef.current === roundKeyRef.current) {
        return;
      }
      resolvedRoundKeyRef.current = roundKeyRef.current;
      clearRevealTimers();

      const currentBetState = bettingStateRef.current;
      const currentRound = activeRoundRef.current;
      const currentTotalBet = computeTotalBetAcrossCards(currentBetState.betsByCard);

      // Timeout with zero bets placed: skip reward payout and prompt next round
      if (timedOut && currentTotalBet === 0) {
        const balance = computeAvailableBalance(currentBetState.inventory);
        setRevealStage('verdict');
        setDealerMessage(DEALER_DIALOGUE.noBetsTimeout);
        setLastOutcome({
          roundId: currentRound.roundId,
          winningCardId: currentRound.hiddenResolution.winningCardId,
          explanation: currentRound.hiddenResolution.explanation,
          totalBet: 0,
          winningBet: 0,
          lostBet: 0,
          totalReturned: 0,
          netProfit: 0,
          didWin: false,
          timedOutWithNoBets: true,
          updatedBalance: balance,
        });
        setRoundsCompleted((n) => n + 1);
        setRoundState('RESULTS');

        const promptTimer = window.setTimeout(() => {
          setDealerMessage(DEALER_DIALOGUE.continueOrExit);
          setRoundState('CONTINUE_OR_EXIT');
        }, 1200);
        revealTimersRef.current.push(promptTimer);
        return;
      }

      // Bets placed -> lock & start cinematic reveal
      setRoundState('REVEALING');
      setRevealStage('suspense');
      setDealerMessage(DEALER_DIALOGUE.betsClosed);

      const verdictTimer = window.setTimeout(() => {
        setRevealStage('verdict');
        const { outcome } = resolveRoundBets(
          bettingStateRef.current,
          activeRoundRef.current,
          false
        );
        dispatch({
          type: 'LOCK_FOR_REVEAL',
          round: activeRoundRef.current,
          timedOutWithNoBets: false,
        });
        setLastOutcome(outcome);
        setRoundsCompleted((n) => n + 1);
        setDealerMessage(
          outcome.didWin ? DEALER_DIALOGUE.playerWon : DEALER_DIALOGUE.playerLost
        );

        const resultTimer = window.setTimeout(() => {
          setRoundState('RESULTS');
        }, 1350);

        const continueTimer = window.setTimeout(() => {
          setDealerMessage(DEALER_DIALOGUE.continueOrExit);
          setRoundState('CONTINUE_OR_EXIT');
        }, 2350);

        revealTimersRef.current.push(resultTimer, continueTimer);
      }, 950);

      revealTimersRef.current.push(verdictTimer);
    },
    [clearRevealTimers]
  );

  // Pure countdown tick interval active only during BETTING
  useEffect(() => {
    if (roundState !== 'BETTING') {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [roundState]);

  // React to countdown transitions (urgent warning, tick audio, and 0s timeout)
  useEffect(() => {
    if (roundState !== 'BETTING') {
      return;
    }
    if (secondsLeft <= 0) {
      startRevealSequence(true);
      return;
    }
    if (secondsLeft < URGENT_SECONDS_THRESHOLD) {
      playCountdownTick(secondsLeft);
      if (secondsLeft === URGENT_SECONDS_THRESHOLD - 1) {
        setDealerMessage(DEALER_DIALOGUE.urgentTime);
      }
    }
  }, [roundState, secondsLeft, startRevealSequence]);

  // Transition from DEALING to BETTING once all 3 cards have landed
  useEffect(() => {
    if (roundState === 'DEALING' && landedIndices.size >= activeRound.cards.length) {
      setRoundState('BETTING');
    }
  }, [roundState, landedIndices.size, activeRound.cards.length]);

  const handleCardLanded = useCallback((index: number) => {
    setLandedIndices((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const handleSelectDenomination = useCallback(
    (denomination: ChipDenomination) => {
      if (roundState !== 'BETTING') return;
      dispatch({ type: 'SELECT_DENOMINATION', denomination });
    },
    [roundState]
  );

  const handlePlaceChip = useCallback(
    (cardId: string) => {
      if (roundState !== 'BETTING') return;
      dispatch({ type: 'PLACE_CHIP', cardId });
      const next = (bluffLineCursorRef.current + 1) % DEALER_BLUFF_LINES.length;
      bluffLineCursorRef.current = next;
      setDealerMessage(DEALER_BLUFF_LINES[next]);
    },
    [roundState]
  );

  const handleRemoveChip = useCallback(
    (cardId: string, chipId: string) => {
      if (roundState !== 'BETTING') return;
      dispatch({ type: 'REMOVE_CHIP', cardId, chipId });
      setDealerMessage(DEALER_BLUFF_LINES[1]);
    },
    [roundState]
  );

  const handleConfirmBets = useCallback(() => {
    if (roundState !== 'BETTING' || totalBet <= 0) return;
    startRevealSequence(false);
  }, [roundState, totalBet, startRevealSequence]);

  const handleContinuePlaying = useCallback(() => {
    clearRevealTimers();
    const nextIdx = (roundIndex + 1) % HISTORICAL_BLUFF_ROUNDS.length;
    const nextRound = HISTORICAL_BLUFF_ROUNDS[nextIdx];

    setRoundIndex(nextIdx);
    setRoundKey((k) => k + 1);
    setLandedIndices(new Set());
    setRevealStage('none');
    setLastOutcome(null);
    setSecondsLeft(ROUND_DURATION_SECONDS);
    setDealerMessage(DEALER_DIALOGUE.initialBluff);
    bluffLineCursorRef.current = 0;
    dispatch({
      type: 'PREPARE_NEXT_ROUND',
      cardIds: nextRound.cards.map((c) => c.id),
    });
    setRoundState('DEALING');
  }, [clearRevealTimers, roundIndex]);

  const handleLeaveTable = useCallback(() => {
    clearRevealTimers();
    setDealerMessage(DEALER_DIALOGUE.leavingTable);
    setRoundState('GAME_OVER');
  }, [clearRevealTimers]);

  const handleRestartSession = useCallback(() => {
    clearRevealTimers();
    const firstRound = HISTORICAL_BLUFF_ROUNDS[0];
    setRoundIndex(0);
    setRoundKey((k) => k + 1);
    setLandedIndices(new Set());
    setRevealStage('none');
    setLastOutcome(null);
    setRoundsCompleted(0);
    setSecondsLeft(ROUND_DURATION_SECONDS);
    setDealerMessage(DEALER_DIALOGUE.initialBluff);
    bluffLineCursorRef.current = 0;
    dispatch({
      type: 'RESET_SESSION',
      cardIds: firstRound.cards.map((c) => c.id),
    });
    setRoundState('DEALING');
  }, [clearRevealTimers]);

  const cardsInDealerHand =
    roundState === 'DEALING'
      ? Math.max(0, activeRound.cards.length - landedIndices.size)
      : 0;

  const isChipPlaceable =
    roundState === 'BETTING' &&
    canPlaceChip(bettingState, bettingState.selectedDenomination);

  const sessionStats: SessionStats = useMemo(
    () => ({
      roundsPlayed: roundsCompleted,
      initialBalance: initialBalanceRef.current,
      netChips: availableBalance - initialBalanceRef.current,
      finalBalance: availableBalance,
    }),
    [availableBalance, roundsCompleted]
  );

  return (
    <CasinoRoom>
      <Dealer
        greeting={dealerMessage}
        roundState={roundState}
        cardsInHand={cardsInDealerHand}
      />

      <PokerTable
        roundKey={roundKey}
        roundNumber={roundKey}
        roundState={roundState}
        revealStage={revealStage}
        winningCardId={activeRound.hiddenResolution.winningCardId}
        revealExplanation={activeRound.hiddenResolution.explanation}
        secondsLeft={secondsLeft}
        cards={activeRound.cards}
        betsByCard={bettingState.betsByCard}
        selectedDenomination={bettingState.selectedDenomination}
        canPlaceChip={isChipPlaceable}
        landedIndices={landedIndices}
        onCardLanded={handleCardLanded}
        onPlaceChip={handlePlaceChip}
        onRemoveChip={handleRemoveChip}
      />

      <PlayerDock
        balance={availableBalance}
        totalBet={totalBet}
        roundState={roundState}
        inventory={bettingState.inventory}
        selectedDenomination={bettingState.selectedDenomination}
        onSelectDenomination={handleSelectDenomination}
        onConfirmBets={handleConfirmBets}
      />

      <RoundResultPanel
        roundState={roundState}
        outcome={lastOutcome}
        sessionStats={sessionStats}
        onContinuePlaying={handleContinuePlaying}
        onLeaveTable={handleLeaveTable}
        onRestartSession={handleRestartSession}
      />
    </CasinoRoom>
  );
};

export default App;

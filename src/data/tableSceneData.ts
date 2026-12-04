import type { ChipSpec, HistoricalBluffRound } from '../types/casino';

export const ROUND_DURATION_SECONDS = 30;
export const URGENT_SECONDS_THRESHOLD = 10;

export const DEALER_DIALOGUE = {
  initialBluff:
    'Three stories from history. Only one is true. Can you spot the lie?',
  urgentTime: 'Time is running out! Place your bets!',
  betsClosed: "Bets are closed. Let's see which story survives the truth...",
  noBetsTimeout:
    'No chips on the felt this round. Care to try the next set of stories?',
  playerWon:
    'Excellent choice! You know your history better than I expected.',
  playerLost:
    'Ah, history fooled you this time! Care for another round?',
  continueOrExit: 'Another round, or are you leaving the table?',
  leavingTable: "Leaving already? It's been a pleasure playing with you.",
} as const;

export const DEALER_BLUFF_LINES: readonly string[] = [
  DEALER_DIALOGUE.initialBluff,
  "Careful! History isn't always what it seems.",
  "Are you sure about that card? I wouldn't trust it too easily.",
  "Place your bets. Let's see how well you know history.",
];

export const CHIP_SPECS: ChipSpec[] = [
  {
    denomination: 10,
    label: '10',
    colorName: 'Blue',
    variant: 'blue',
    initialCount: 10,
  },
  {
    denomination: 50,
    label: '50',
    colorName: 'Green',
    variant: 'green',
    initialCount: 4,
  },
  {
    denomination: 100,
    label: '100',
    colorName: 'Black',
    variant: 'black',
    initialCount: 3,
  },
  {
    denomination: 500,
    label: '500',
    colorName: 'Red',
    variant: 'red',
    initialCount: 1,
  },
];

/**
 * Predefined verified Historical Bluff rounds.
 * Hidden difficulty and reward multipliers are never shown before bet confirmation.
 */
export const HISTORICAL_BLUFF_ROUNDS: HistoricalBluffRound[] = [
  {
    roundId: 'round-cleopatra',
    cards: [
      {
        id: 'card-1',
        cardNumber: '1',
        romanLabel: 'I',
        suit: 'club',
        statement:
          'Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid of Giza.',
        tiltDeg: -2.2,
      },
      {
        id: 'card-2',
        cardNumber: '2',
        romanLabel: 'II',
        suit: 'diamond',
        statement:
          'The Eiffel Tower was originally built in London before being moved to Paris.',
        tiltDeg: 0,
      },
      {
        id: 'card-3',
        cardNumber: '3',
        romanLabel: 'III',
        suit: 'spade',
        statement:
          'The Roman Empire used paper money as its primary currency.',
        tiltDeg: 2.2,
      },
    ],
    hiddenResolution: {
      winningCardId: 'card-1',
      factDifficulty: 'common',
      rewardMultiplier: 1.5,
      explanation:
        'The Great Pyramid was built around 2560 BCE—roughly 2,500 years before Cleopatra (69–30 BCE)—whereas Apollo 11 landed on the Moon in 1969, about 1,999 years after her death.',
    },
  },
  {
    roundId: 'round-oxford',
    cards: [
      {
        id: 'card-1',
        cardNumber: '1',
        romanLabel: 'I',
        suit: 'club',
        statement:
          'Julius Caesar was the first Roman ruler to adopt the title of Emperor in 44 BCE.',
        tiltDeg: -2.2,
      },
      {
        id: 'card-2',
        cardNumber: '2',
        romanLabel: 'II',
        suit: 'diamond',
        statement:
          'Oxford University was already teaching students before the Aztec Empire was founded.',
        tiltDeg: 0,
      },
      {
        id: 'card-3',
        cardNumber: '3',
        romanLabel: 'III',
        suit: 'spade',
        statement:
          'The Great Wall of China was built entirely during a single decade under the Ming Dynasty.',
        tiltDeg: 2.2,
      },
    ],
    hiddenResolution: {
      winningCardId: 'card-2',
      factDifficulty: 'less-known',
      rewardMultiplier: 2,
      explanation:
        'Teaching at Oxford existed by 1096 CE, more than three centuries before the Aztec Empire was founded in 1428.',
    },
  },
  {
    roundId: 'round-kyoto',
    cards: [
      {
        id: 'card-1',
        cardNumber: '1',
        romanLabel: 'I',
        suit: 'club',
        statement:
          'The Library of Alexandria was completely destroyed by a volcanic eruption in 79 CE.',
        tiltDeg: -2.2,
      },
      {
        id: 'card-2',
        cardNumber: '2',
        romanLabel: 'II',
        suit: 'diamond',
        statement:
          'Napoleon Bonaparte signed the Magna Carta in 1215 to end the French Revolution.',
        tiltDeg: 0,
      },
      {
        id: 'card-3',
        cardNumber: '3',
        romanLabel: 'III',
        suit: 'spade',
        statement:
          'Nintendo was founded as a playing-card company in Kyoto in 1889, the same year the Eiffel Tower opened.',
        tiltDeg: 2.2,
      },
    ],
    hiddenResolution: {
      winningCardId: 'card-3',
      factDifficulty: 'obscure',
      rewardMultiplier: 3,
      explanation:
        'Fusajiro Yamauchi founded Nintendo in Kyoto in September 1889 to craft hanafuda cards—the very same year the Eiffel Tower opened in Paris.',
    },
  },
  {
    roundId: 'round-mammoth',
    cards: [
      {
        id: 'card-1',
        cardNumber: '1',
        romanLabel: 'I',
        suit: 'club',
        statement:
          'Woolly mammoths were still alive on Earth when the Egyptian pyramids were being built.',
        tiltDeg: -2.2,
      },
      {
        id: 'card-2',
        cardNumber: '2',
        romanLabel: 'II',
        suit: 'diamond',
        statement:
          'Vikings routinely wore horned iron helmets into battle across medieval Europe.',
        tiltDeg: 0,
      },
      {
        id: 'card-3',
        cardNumber: '3',
        romanLabel: 'III',
        suit: 'spade',
        statement:
          'Christopher Columbus was the first person in history to calculate the circumference of the Earth.',
        tiltDeg: 2.2,
      },
    ],
    hiddenResolution: {
      winningCardId: 'card-1',
      factDifficulty: 'less-known',
      rewardMultiplier: 2,
      explanation:
        'An isolated population of woolly mammoths survived on Wrangel Island in the Arctic until around 1650 BCE—nearly a millennium after the Giza pyramids were built.',
    },
  },
  {
    roundId: 'round-harvard',
    cards: [
      {
        id: 'card-1',
        cardNumber: '1',
        romanLabel: 'I',
        suit: 'club',
        statement:
          'Isaac Newton published his laws of motion and gravity while teaching at Oxford in 1776.',
        tiltDeg: -2.2,
      },
      {
        id: 'card-2',
        cardNumber: '2',
        romanLabel: 'II',
        suit: 'diamond',
        statement:
          'Harvard University was founded before Isaac Newton published his laws of motion and gravity.',
        tiltDeg: 0,
      },
      {
        id: 'card-3',
        cardNumber: '3',
        romanLabel: 'III',
        suit: 'spade',
        statement:
          'The movable-type printing press was invented in Venice by Leonardo da Vinci in 1510.',
        tiltDeg: 2.2,
      },
    ],
    hiddenResolution: {
      winningCardId: 'card-2',
      factDifficulty: 'obscure',
      rewardMultiplier: 3,
      explanation:
        'Harvard was founded in 1636, six years before Isaac Newton was born and 51 years before he published Principia Mathematica in 1687.',
    },
  },
];

export const ACTIVE_BLUFF_ROUND = HISTORICAL_BLUFF_ROUNDS[0];

import React, { useEffect, useState } from 'react';
import { animate, useMotionValue } from 'framer-motion';
import './ChipBalance.css';

export interface ChipBalanceProps {
  balance: number;
}

export const ChipBalance: React.FC<ChipBalanceProps> = ({ balance }) => {
  const motionValue = useMotionValue(balance);
  const [displayValue, setDisplayValue] = useState(balance);

  useEffect(() => {
    const controls = animate(motionValue, balance, {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [balance, motionValue]);

  return (
    <div className="player-balance" aria-label="Player virtual chip balance">
      <span className="player-balance__label">CHIP BALANCE</span>
      <div className="player-balance__value-row">
        <span className="player-balance__coin" aria-hidden="true" />
        <span className="player-balance__amount">
          {displayValue.toLocaleString('en-US')} chips
        </span>
      </div>
    </div>
  );
};

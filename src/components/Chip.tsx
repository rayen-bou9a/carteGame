import React from 'react';
import type { ChipColorVariant, ChipDenomination } from '../types/casino';
import './Chip.css';

export const DENOMINATION_VARIANT: Record<ChipDenomination, ChipColorVariant> = {
  10: 'blue',
  50: 'green',
  100: 'black',
  500: 'red',
};

export interface ChipProps {
  denomination: ChipDenomination;
  variant?: ChipColorVariant;
  size?: 'sm' | 'md';
  showFace?: boolean;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  denomination,
  variant = DENOMINATION_VARIANT[denomination],
  size = 'md',
  showFace = true,
  className = '',
}) => {
  return (
    <div
      className={`chip chip--${variant} chip--${size} ${className}`.trim()}
      aria-hidden={!showFace}
    >
      {showFace && (
        <div className="chip__face">
          <div className="chip__dashed-ring" />
          <div className="chip__inlay">
            <span className="chip__value">{denomination}</span>
          </div>
        </div>
      )}
    </div>
  );
};

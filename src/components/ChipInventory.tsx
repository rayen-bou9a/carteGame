import React from 'react';
import { CHIP_SPECS } from '../data/tableSceneData';
import type { ChipDenomination, ChipInventoryMap } from '../types/casino';
import { Chip } from './Chip';
import './ChipInventory.css';

export interface ChipInventoryProps {
  inventory: ChipInventoryMap;
  selectedDenomination: ChipDenomination | null;
  onSelectDenomination: (denomination: ChipDenomination) => void;
  disabled?: boolean;
}

export const ChipInventory: React.FC<ChipInventoryProps> = ({
  inventory,
  selectedDenomination,
  onSelectDenomination,
  disabled = false,
}) => {
  return (
    <div className="chip-inventory" role="group" aria-label="Virtual chip denominations">
      {CHIP_SPECS.map((spec) => {
        const available = inventory[spec.denomination] ?? 0;
        const isOut = available <= 0;
        const isSelected = selectedDenomination === spec.denomination && !isOut;
        const visualLayers = isOut ? 1 : Math.min(available, 5);
        const layers = Array.from({ length: visualLayers }, (_, idx) => idx);

        return (
          <button
            key={spec.denomination}
            type="button"
            className={`chip-denom-btn ${
              isSelected ? 'chip-denom-btn--selected' : ''
            } ${isOut ? 'chip-denom-btn--empty' : ''}`}
            disabled={disabled || isOut}
            aria-pressed={isSelected}
            aria-label={`${spec.colorName} ${spec.denomination}-value chip, ${available} available`}
            onClick={() => onSelectDenomination(spec.denomination)}
          >
            <span className="chip-denom-btn__stack" aria-hidden="true">
              {layers.map((layerIndex) => {
                const isTop = layerIndex === visualLayers - 1;
                return (
                  <span
                    key={layerIndex}
                    className={`chip-denom-btn__layer ${
                      isTop ? 'chip-denom-btn__layer--top' : ''
                    }`}
                    style={{ '--chip-layer': layerIndex } as React.CSSProperties}
                  >
                    <Chip
                      denomination={spec.denomination}
                      variant={spec.variant}
                      showFace={isTop}
                    />
                  </span>
                );
              })}
            </span>

            <span className="chip-denom-btn__count">
              {isOut ? '0 left' : `${available} left`}
            </span>
          </button>
        );
      })}
    </div>
  );
};

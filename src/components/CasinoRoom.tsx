import React from 'react';
import './CasinoRoom.css';

interface CasinoRoomProps {
  children: React.ReactNode;
}

const DUST_MOTES = [
  { left: '41%', top: '18%', delay: '0s', duration: '9s', size: '2px' },
  { left: '46%', top: '28%', delay: '1.8s', duration: '11s', size: '2.5px' },
  { left: '53%', top: '22%', delay: '3.2s', duration: '10s', size: '2px' },
  { left: '58%', top: '34%', delay: '0.9s', duration: '12s', size: '1.8px' },
  { left: '44%', top: '40%', delay: '4.1s', duration: '9.5s', size: '2.2px' },
  { left: '51%', top: '46%', delay: '2.4s', duration: '13s', size: '2px' },
  { left: '38%', top: '31%', delay: '5.0s', duration: '10.5s', size: '1.6px' },
  { left: '61%', top: '26%', delay: '1.2s', duration: '11.5s', size: '2px' },
];

export const CasinoRoom: React.FC<CasinoRoomProps> = ({ children }) => {
  return (
    <div className="casino-room">
      {/* Deep architectural VIP room backdrop */}
      <div className="casino-room__backdrop" aria-hidden="true">
        <div className="casino-room__architecture" />
        <div className="casino-room__drapery casino-room__drapery--left" />
        <div className="casino-room__drapery casino-room__drapery--right" />

        {/* Distant blurred warm golden wall sconces & luxury bokeh */}
        <div className="casino-room__sconce casino-room__sconce--left" />
        <div className="casino-room__sconce casino-room__sconce--right" />
        <div className="casino-room__bokeh" />

        {/* Overhead brass casino table lamp & volumetric golden cone */}
        <div className="overhead-lamp">
          <div className="overhead-lamp__rod" />
          <div className="overhead-lamp__cap" />
          <div className="overhead-lamp__shade" />
          <div className="overhead-lamp__bulb-glow" />
        </div>
        <div className="casino-room__light-cone" />
        <div className="casino-room__emerald-bounce" />

        {/* Subtle drifting golden dust motes in the spotlight */}
        <div className="casino-room__motes">
          {DUST_MOTES.map((mote, index) => (
            <span
              key={index}
              className="dust-mote"
              style={
                {
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="casino-room__vignette" />
      </div>

      {/* Main first-person casino stage */}
      <main className="casino-room__stage">{children}</main>
    </div>
  );
};

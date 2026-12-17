import * as React from 'react';

export interface NovaLoaderProps {
  size?: number | string;
  duration?: number;
  className?: string;
  loop?: boolean;
  style?: React.CSSProperties;
  label?: string;
}

type Piece = {
  id: string;
  d: string;
  fill: string;
  ox: number;
  oy: number;
  i: number;
};

const NAVY = '#0F212C';
const BLUE = '#0550E8';
const TEAL = '#1BBBC9';

export const NOVA_LOADER_DURATION_SECONDS = 5;
export const NOVA_LOADER_MIN_CYCLE_MS =
  NOVA_LOADER_DURATION_SECONDS * 1000 + 6 * 60;

const PIECES: Piece[] = [
  {
    id: 'dark-left',
    fill: NAVY,
    d: 'M96 548 L300 170 C330 115 370 85 415 85 C455 85 485 105 502 131 L335 457 L250 457 C180 457 125 495 96 548 Z',
    ox: -67, oy: -20, i: 0,
  },
  {
    id: 'teal-left',
    fill: TEAL,
    d: 'M60 622 L96 550 C125 497 185 457 250 457 L322 457 L285 530 C255 590 210 622 155 622 Z',
    ox: -62, oy: 32, i: 1,
  },
  {
    id: 'blue-bottom',
    fill: BLUE,
    d: 'M336 455 L500 455 L445 565 C425 603 395 622 360 622 C320 622 290 590 290 550 C290 535 295 525 302 518 Z',
    ox: -82, oy: 100, i: 2,
  },
  {
    id: 'blue-center',
    fill: BLUE,
    d: 'M503 132 L676 388 L580 562 L413 308 Z',
    ox: -30, oy: -160, i: 3,
  },
  {
    id: 'dark-right',
    fill: NAVY,
    d: 'M752 250 L850 250 C910 248 960 205 995 150 L787 543 C762 592 725 622 680 622 C625 622 595 595 580 562 L676 390 Z',
    ox: 66, oy: 22, i: 4,
  },
  {
    id: 'blue-top',
    fill: BLUE,
    d: 'M588 248 L640 140 C665 95 710 72 760 72 L872 72 C830 90 805 125 795 150 L752 248 Z',
    ox: 73, oy: -83, i: 5,
  },
  {
    id: 'teal-top',
    fill: TEAL,
    d: 'M765 248 L808 155 C830 105 880 72 935 72 L1037 72 L995 150 C960 205 910 248 850 248 Z',
    ox: 62, oy: -33, i: 6,
  },
];

const VIEWBOX = '-13 -213 1120 1120';

const CSS = `
.nova-loader { display:inline-block; line-height:0; background:transparent; }
.nova-loader svg { display:block; width:100%; height:auto; overflow:visible; }
.nova-loader .nl-orbit {
  transform-box: view-box;
  transform-origin: 50% 50%;
  will-change: rotate;
  animation: nl-spin var(--nl-dur, 5s) var(--nl-iter, infinite) both;
  animation-delay: calc(var(--nl-i) * 0.06s);
}
.nova-loader .nl-piece {
  transform-box: fill-box;
  transform-origin: center;
  will-change: translate, rotate;
  animation:
    nl-out var(--nl-dur, 5s) var(--nl-iter, infinite) both,
    nl-counter var(--nl-dur, 5s) var(--nl-iter, infinite) both;
  animation-delay: calc(var(--nl-i) * 0.06s);
}
@keyframes nl-spin {
  0%, 8%    { rotate: 0deg; animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1); }
  88%, 100% { rotate: 360deg; }
}
@keyframes nl-counter {
  0%, 8%    { rotate: 0deg; animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1); }
  88%, 100% { rotate: -360deg; }
}
@keyframes nl-out {
  0%, 8%  { translate: 0px 0px; animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
  32%     { translate: var(--nl-ox) var(--nl-oy); animation-timing-function: linear; }
  66%     { translate: var(--nl-ox) var(--nl-oy); animation-timing-function: cubic-bezier(0.65, 0, 0.25, 1); }
  88%, 100% { translate: 0px 0px; }
}
@media (prefers-reduced-motion: reduce) {
  .nova-loader .nl-orbit,
  .nova-loader .nl-piece { animation: none !important; translate: none !important; rotate: none !important; }
}
`;

export function NovaLoader({
  size = 96,
  duration = NOVA_LOADER_DURATION_SECONDS,
  className,
  loop = true,
  style,
  label = 'Loading',
}: NovaLoaderProps) {
  const width = typeof size === 'number' ? `${size}px` : size;
  const vars = {
    width,
    ['--nl-dur' as string]: `${duration}s`,
    ['--nl-iter' as string]: loop ? 'infinite' : '1',
    ...style,
  } as React.CSSProperties;

  return (
    <span
      className={['nova-loader', className].filter(Boolean).join(' ')}
      style={vars}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <style>{CSS}</style>
      <svg
        viewBox={VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {PIECES.map((piece) => (
          <g
            key={piece.id}
            className="nl-orbit"
            style={{ ['--nl-i' as string]: piece.i } as React.CSSProperties}
          >
            <path
              className="nl-piece"
              d={piece.d}
              fill={piece.fill}
              style={
                {
                  ['--nl-i' as string]: piece.i,
                  ['--nl-ox' as string]: `${piece.ox}px`,
                  ['--nl-oy' as string]: `${piece.oy}px`,
                } as React.CSSProperties
              }
            />
          </g>
        ))}
      </svg>
    </span>
  );
}

export default NovaLoader;

import { fretDistance, markerDots } from "./geometry";

const FRETS = 12;
// Low to high, left to right, as you see the neck when it stands upright.
const STRINGS = ["E", "A", "D", "G", "B", "e"];

const LEFT = 34;
const NECK_WIDTH = 230;
const TOP = 30;
const NECK_LENGTH = 520;
const EDGE = 16;

const fretY = (n: number) => TOP + (fretDistance(n) / fretDistance(FRETS)) * NECK_LENGTH;
const stringX = (i: number) => LEFT + EDGE + (i * (NECK_WIDTH - 2 * EDGE)) / (STRINGS.length - 1);

export function Fretboard() {
  const frets = Array.from({ length: FRETS }, (_, i) => i + 1);
  const centre = LEFT + NECK_WIDTH / 2;

  return (
    <svg
      className="fretboard"
      viewBox={`0 0 ${LEFT * 2 + NECK_WIDTH} ${TOP + NECK_LENGTH + 10}`}
      role="img"
      aria-label="Guitar neck from the nut to fret 12, with the low E string on the left"
    >
      <rect className="neck" x={LEFT} y={TOP} width={NECK_WIDTH} height={NECK_LENGTH} />

      {frets.map((n) => {
        const middle = (fretY(n - 1) + fretY(n)) / 2;
        const dots = markerDots(n);
        const dotXs = dots === 2 ? [centre - 40, centre + 40] : dots === 1 ? [centre] : [];
        return (
          <g key={n}>
            {dotXs.map((x) => (
              <circle key={x} className="dot" cx={x} cy={middle} r={6} />
            ))}
            <line className="fret" x1={LEFT} x2={LEFT + NECK_WIDTH} y1={fretY(n)} y2={fretY(n)} />
            {dots > 0 && (
              <text className="fret-number" x={LEFT - 10} y={middle + 4} textAnchor="end">
                {n}
              </text>
            )}
          </g>
        );
      })}

      <rect className="nut" x={LEFT} y={TOP - 5} width={NECK_WIDTH} height={6} />

      {STRINGS.map((name, i) => (
        <g key={name}>
          <line
            className="string"
            x1={stringX(i)}
            x2={stringX(i)}
            y1={TOP - 5}
            y2={TOP + NECK_LENGTH}
            strokeWidth={3.2 - i * 0.42}
          />
          <text className="string-name" x={stringX(i)} y={16} textAnchor="middle">
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

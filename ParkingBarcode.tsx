import React from 'react';

interface ParkingBarcodeProps {
  value: string;
  height?: number;
}

// Code 39 patterns. Each character is 9 alternating bar/space elements.
// "w" = wide, "n" = narrow. Start/stop character is *.
const CODE39: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
  'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
  'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
  'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
  'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
  'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
  'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
  '$': 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn',
};

export const ParkingBarcode: React.FC<ParkingBarcodeProps> = ({ value, height = 84 }) => {
  const encodedValue = value.toUpperCase();
  const safeValue = encodedValue
    .split('')
    .filter((char) => CODE39[char])
    .join('');
  const chars = `*${safeValue}*`;

  const narrow = 2;
  const wide = 5;
  const interCharGap = narrow;
  const quietZone = 12;

  let x = quietZone;
  const bars: React.ReactNode[] = [];

  chars.split('').forEach((char, charIndex) => {
    const pattern = CODE39[char];
    pattern.split('').forEach((widthType, elementIndex) => {
      const width = widthType === 'w' ? wide : narrow;
      if (elementIndex % 2 === 0) {
        bars.push(
          <rect
            key={`${charIndex}-${elementIndex}`}
            x={x}
            y={0}
            width={width}
            height={height}
            fill="currentColor"
          />
        );
      }
      x += width;
    });
    x += interCharGap;
  });

  const totalWidth = x + quietZone - interCharGap;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        role="img"
        aria-label={`Barcode for parking place ${safeValue}`}
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full max-w-md h-24 text-black bg-white"
        preserveAspectRatio="xMidYMid meet"
      >
        {bars}
      </svg>
      <div className="text-2xl font-bold tracking-[0.35em] pl-[0.35em]">{safeValue}</div>
      <div className="text-xs text-slate-500">Parking place</div>
    </div>
  );
};

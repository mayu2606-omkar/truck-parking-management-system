import React from 'react';

const CODE39: Record<string, string> = {
  '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw',
  '5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
  'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn',
  'F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
  'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn',
  'P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
  'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn',
  'Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'
};

export const ParkingBarcode: React.FC<{ value: string; className?: string }> = ({ value, className='' }) => {
  const text = value.toUpperCase().replace(/[^0-9A-Z. -]/g, '-');
  const encoded = `*${text}*`;
  const narrow=2, wide=5, gap=2, height=72;
  let x=8;
  const bars: React.ReactNode[]=[];
  encoded.split('').forEach((ch, ci) => {
    const pattern=CODE39[ch] || CODE39['-'];
    pattern.split('').forEach((kind, i) => {
      const width=kind==='w'?wide:narrow;
      if (i%2===0) bars.push(<rect key={`${ci}-${i}`} x={x} y="6" width={width} height={height} fill="black" />);
      x += width;
    });
    x += gap;
  });
  return <div className={`text-center ${className}`}>
    <svg viewBox={`0 0 ${x+8} ${height+12}`} className="w-full max-w-md mx-auto h-24" role="img" aria-label={`Barcode for parking place ${text}`} preserveAspectRatio="xMidYMid meet">{bars}</svg>
    <div className="font-mono text-xl font-bold tracking-widest">{text}</div>
    <div className="text-xs text-slate-500 mt-1">Parking place barcode</div>
  </div>;
};

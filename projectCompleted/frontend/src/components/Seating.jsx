import React from 'react';
export default function Seating({ count, kind, guests, onSeat }) {
 const perTable = kind === 1 ? 6 : kind === 2 ? 8 : 10;
 const tableCount = Math.ceil(count / perTable);
 const height = kind === 1 ? Math.ceil(tableCount / 2) * 150 : tableCount * (kind === 2 ? 190 : 210);
 const seats = [];
 const tables = [];
 for (let table = 0; table < tableCount; table++) {
  const size = Math.min(perTable, count - table * perTable);
  if (kind === 1) {
   const cx = 80 + (table % 2) * 160, cy = 75 + Math.floor(table / 2) * 150;
   tables.push(<circle key={table} cx={cx} cy={cy} r="27" className="table-shape" />);
   for (let i = 0; i < size; i++) {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / size;
    seats.push({ seat: table * perTable + i, x: cx + 52 * Math.cos(angle), y: cy + 52 * Math.sin(angle) });
   }
  } else if (kind === 2) {
   const y = table * 190;
   tables.push(<rect key={table} x="38" y={y + 73} width="244" height="44" rx="4" className="table-shape" />);
   for (let i = 0; i < size; i++) {
    const row = i % 2, col = Math.floor(i / 2);
    seats.push({ seat: table * perTable + i, x: 65 + col * 63, y: y + (row ? 141 : 49) });
   }
  } else {
   const y = table * 210;
   tables.push(<path key={table} d={`M 78 ${y + 38} V ${y + 157} H 242 V ${y + 38}`} className="table-u" />);
   const positions = [[48,38],[272,38],[48,77],[272,77],[48,116],[272,116],[48,155],[272,155],[125,187],[195,187]];
   for (let i = 0; i < size; i++) seats.push({ seat: table * perTable + i, x: positions[i][0], y: y + positions[i][1] });
  }
 }
 return <div className="seating-plan" style={{ aspectRatio: `320 / ${height}` }}>
  <svg viewBox={`0 0 320 ${height}`} aria-hidden="true">{tables}</svg>
  {seats.map(({seat,x,y}) => {
   const guest = guests.find(g => g.seat === seat);
   return <button type="button" title={guest?.name || `Место ${seat + 1}`} aria-label={`Место ${seat + 1}${guest?.name ? ', ' + guest.name : ''}`} className={'chair ' + (guest?.role || '')} style={{left:`${x / 320 * 100}%`,top:`${y / height * 100}%`}} key={seat} onClick={() => onSeat(seat)}>{seat + 1}</button>;
  })}
 </div>;
}

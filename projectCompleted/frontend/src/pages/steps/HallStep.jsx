import React from 'react';
import OptionCard from '../../components/OptionCard';

export default function HallStep({ catalog, data, update, select }) {
  return <>
    <label className="panel">Количество гостей<input type="number" min="1" max="200" value={data.guests_count} onChange={event => update({ guests_count: Math.max(1, Number(event.target.value) || 1), guests: [] })} /></label>
    {catalog.halls.filter(item => item.place_id === data.place_id).map(item =>
      <OptionCard key={item.id} variant="vertical" item={item} description={`До ${item.capacity} человек`} disabled={data.guests_count < 1 || data.guests_count > item.capacity} onSelect={id => select('hall_id', id)} />)}
  </>;
}

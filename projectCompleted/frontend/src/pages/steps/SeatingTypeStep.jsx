import React from 'react';
import OptionCard from '../../components/OptionCard';

export default function SeatingTypeStep({ catalog, select }) {
  return catalog.seatings.map(item => <OptionCard key={item.id} item={item} description={item.description} onSelect={id => select('seating_id', id)} />);
}

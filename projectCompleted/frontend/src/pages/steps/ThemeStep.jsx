import React from 'react';
import OptionCard from '../../components/OptionCard';

export default function ThemeStep({ catalog, select }) {
  return catalog.themes.map(item => <OptionCard key={item.id} item={item} description={item.description} onSelect={id => select('theme_id', id)} />);
}

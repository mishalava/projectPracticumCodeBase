import React from 'react';
import OptionCard from '../../components/OptionCard';

export default function MusicStep({ catalog, select }) {
  return catalog.playlists.map(item => <OptionCard key={item.id} item={item} description={item.description} onSelect={id => select('playlist_id', id)} />);
}

import React from 'react';

export default function PlaceStep({ catalog, select, query, setQuery }) {
  const normalizedQuery = query.trim().toLowerCase();
  const places = catalog.places.filter(item => `${item.city} ${item.name}`.toLowerCase().includes(normalizedQuery));
  return <>
    <label className="search-bar">
      <span className="search-label"><img src="/original/search.svg" alt="" />Поиск</span>
      <input className="search" placeholder="Введите название" value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    {places.map(item => <article className="card card--vertical place-card" key={item.id}>
      <div className="picture" />
      <div className="place-card-heading"><strong>{item.name}</strong><details><summary>Подробнее &gt;</summary><p>{item.city}{item.address ? `, ${item.address}` : ''}</p></details></div>
      <button onClick={() => select('place_id', item.id)}>Выбрать</button>
    </article>)}
    {places.length === 0 && <p className="panel">Места не найдены</p>}
  </>;
}

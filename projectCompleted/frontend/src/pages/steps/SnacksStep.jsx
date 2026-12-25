import React from 'react';
export default function SnacksStep({ catalog, data, update, query, setQuery, next }) {
  const snacks = catalog.snacks.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
  function changeCount(id, amount) { update({ snacks: { ...data.snacks, [id]: Math.max(0, (data.snacks[id] || 0) + amount) } }); }
  return <>
    <label className="search-bar"><span className="search-label"><img src="/original/snack-search.svg" alt="" />Поиск</span><input className="search" placeholder="Введите название" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <div className="snacks-grid">{snacks.map(item => <article className="snack panel" key={item.id}>
      <strong>{item.name}</strong><div className="snack-bottom"><span>{item.price} р.</span>
      <div className="counter">{(data.snacks[item.id] || 0) > 0 && <><button aria-label={`Убрать ${item.name}`} onClick={() => changeCount(item.id, -1)}>−</button><span>{data.snacks[item.id]}</span></>}<button aria-label={`Добавить ${item.name}`} onClick={() => changeCount(item.id, 1)}>+</button></div></div>
    </article>)}</div>
    <button onClick={() => { setQuery(''); next(); }}>Подтвердить</button>
  </>;
}

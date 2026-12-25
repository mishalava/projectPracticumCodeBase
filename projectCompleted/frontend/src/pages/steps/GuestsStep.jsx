import React from 'react';
import Seating from '../../components/Seating';

export default function GuestsStep({ data, update, get, activeGuest, setActiveGuest, next, setError }) {
  function selectSeat(seat) {
    const guests = [...data.guests];
    const occupied = guests.findIndex(guest => guest.seat === seat);
    if (occupied >= 0) {
      guests.splice(occupied, 1);
      setActiveGuest(Math.max(0, Math.min(activeGuest, guests.length - 1)));
    } else if (guests[activeGuest]) {
      guests[activeGuest] = { ...guests[activeGuest], seat };
    } else {
      guests.push({ name: '', role: 'guest', seat });
      setActiveGuest(guests.length - 1);
    }
    update({ guests });
  }
  function updateGuest(index, changes) {
    update({ guests: data.guests.map((guest, i) => i === index ? { ...guest, ...changes } : guest) });
  }
  function confirm() {
    if (data.guests.some(guest => !guest.name.trim())) { setError('Укажите имена выбранных гостей'); return; }
    next();
  }
  return <>
    <details className="panel"><summary>Подсказка</summary><p>Выберите гостя, затем свободное место. Нажмите на занятое место повторно, чтобы убрать гостя.</p><p>Чёрным отмечены главные гости, синим — ведущие, серым — остальные гости.</p></details>
    <div className="guest-layout"><div className="seating-canvas" aria-label={get('seatings', data.seating_id)?.name}><Seating count={data.guests_count} kind={data.seating_id} guests={data.guests} onSeat={selectSeat} /></div>
    <div className="form guests-panel"><h2>Укажите имя и роль</h2>
      {data.guests.map((guest, index) => <div className={'guest ' + (activeGuest === index ? 'active' : '')} key={index} onClick={() => setActiveGuest(index)}>
        <span>{guest.seat + 1}</span>
        <select aria-label={`Роль гостя на месте ${guest.seat + 1}`} value={guest.role} onChange={event => updateGuest(index, { role: event.target.value })}>
          <option value="guest">Гость</option>{data.host_id !== null && <option value="host">Ведущий</option>}<option value="important">Главный гость</option>
        </select>
        <input aria-label={`Имя гостя на месте ${guest.seat + 1}`} placeholder="Имя гостя" value={guest.name} onChange={event => updateGuest(index, { name: event.target.value })} />
      </div>)}
      <button type="button" className="secondary" onClick={() => setActiveGuest(-1)}>+ Добавить ещё одного гостя</button>
      <p>Выберите место на схеме, чтобы добавить гостя.</p>
    </div></div>
    <button onClick={confirm}>Подтвердить</button>
    <button className="secondary" onClick={() => update({ guests: [] })}>Очистить</button>
  </>;
}

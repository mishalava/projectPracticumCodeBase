import React from 'react';
import { Fragment } from 'react';

export default function ConfirmStep({ data, update, get, total, busy, onSubmit, onCancel }) {
  const fields = [
    ['Тематика', get('themes', data.theme_id)?.name], ['Место', get('places', data.place_id)?.name],
    ['Зал', `${get('halls', data.hall_id)?.name}, ${data.guests_count} чел.`],
    ['Дата', `${data.event_date.split('-').reverse().join('.')}, ${data.time_start}–${data.time_end}`],
    ['Ведущий', get('hosts', data.host_id)?.name || 'Без ведущего'], ['Рассадка', get('seatings', data.seating_id)?.name],
    ['Закуски', `${Object.values(data.snacks).reduce((sum, qty) => sum + qty, 0)} шт.`],
    ['Музыка', get('playlists', data.playlist_id)?.name],
    ['Итого за закуски', `${total} руб.`],
  ];
  return <form className="confirmation-wrapper" onSubmit={onSubmit}>
    <div className="form confirmation-form">
      <label>Бронь на имя *<input required placeholder="Введите имя" value={data.name} onChange={event => update({ name: event.target.value })} /></label>
      <label>Телефон *<input required type="tel" pattern="^(\+7|8)\d{10}$" placeholder="+7 999 999 99 99" value={data.phone} onChange={event => update({ phone: event.target.value })} /></label>
      <label>Почта *<input required type="email" placeholder="Введите почту" value={data.email} onChange={event => update({ email: event.target.value })} /></label>
      <h2>Ваша конфигурация</h2>
      <dl>{fields.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
    </div>
    <button disabled={busy}>{busy ? 'Сохранение...' : 'Подтвердить'}</button>
    <button type="button" className="secondary" onClick={onCancel}>Отменить</button>
  </form>;
}

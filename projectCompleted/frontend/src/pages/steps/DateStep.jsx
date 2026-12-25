import React, { useState } from 'react';
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const slots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
const dateValue = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function endOptions(startTime) {
  if (!startTime) return [];
  const startHour = Number(startTime.slice(0, 2));
  const options = [];
  for (let hour = startHour + 1; hour <= 23; hour++) options.push(`${String(hour).padStart(2, '0')}:00`);
  options.push('00:00', '01:00', '02:00');
  return options;
}

export default function DateStep({ data, update, next, setError }) {
  const [month, setMonth] = useState(() => {
    const date = data.event_date ? new Date(`${data.event_date}T12:00:00`) : new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const today = dateValue(new Date());
  const start = (month.getDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - start + 1));
  function handleSubmit(event) {
    event.preventDefault();
    if (!data.event_date || !data.time_start || !data.time_end) { setError('Выберите дату, время начала и окончания'); return; }
    if (!endOptions(data.time_start).includes(data.time_end)) { setError('Время окончания должно быть позже начала'); return; }
    next();
  }
  return <form className="date-panel" onSubmit={handleSubmit}>
    <div className="calendar"><div className="calendar-heading">
      <button type="button" aria-label="Предыдущий месяц" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button>
      <span>{month.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</span>
      <button type="button" aria-label="Следующий месяц" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button>
    </div><div className="calendar-grid">
      {weekdays.map(day => <span className="weekday" key={day}>{day}</span>)}
      {days.map(date => <button type="button" key={dateValue(date)} aria-label={dateValue(date)} aria-current={dateValue(date) === today ? "date" : undefined} aria-pressed={data.event_date === dateValue(date)} className={`${date.getMonth() !== month.getMonth() ? 'outside ' : ''}${data.event_date === dateValue(date) ? 'selected' : ''}`} onClick={() => { update({ event_date: dateValue(date) }); setMonth(new Date(date.getFullYear(), date.getMonth(), 1)); }}>{date.getDate()}</button>)}
    </div></div>
    <div className="selected-datetime">Выбрано: {data.event_date && new Date(`${data.event_date}T12:00:00`).toLocaleDateString('ru-RU')}{data.time_start && (data.event_date ? ', ' : '') + data.time_start}</div>
    <div className="time-grid">{slots.map(time => <button type="button" key={time} aria-pressed={data.time_start === time} className={data.time_start === time ? 'selected' : ''} onClick={() => update({ time_start: time, time_end: endOptions(time).includes(data.time_end) ? data.time_end : '' })}>{time}</button>)}</div>
    <label className="end-time">Время окончания<select required value={data.time_end} onChange={event => update({ time_end: event.target.value })}><option value="" disabled>Выберите время</option>{endOptions(data.time_start).map(time => <option key={time} value={time}>{time}</option>)}</select></label>
    <button>Выбрать</button>
  </form>;
}

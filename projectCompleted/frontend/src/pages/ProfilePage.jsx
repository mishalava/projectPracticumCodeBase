import React from 'react';

function EventList({ title, events }) {
  return <section className="profile-events"><h2>{title}</h2>
    {events.length === 0 ? <p className="profile-empty">Нет мероприятий</p> : events.map(event =>
      <article className="profile-event" key={event.id}>
        <strong>{event.theme.name}</strong>
        <p>{event.event_date}, {event.time_start.slice(0, 5)}–{event.time_end.slice(0, 5)}</p>
        <p>{event.place.name}, {event.hall.name}</p>
        <p>{event.guests_count} гостей · Закуски: {event.total_price} руб.</p>
        <details><summary>Подробнее</summary>
          <p>{event.seating.name} · {event.playlist.name}</p>
          <p>{event.guests.map(guest => `${guest.name} (место ${guest.seat + 1})`).join(', ')}</p>
          <p>{event.snacks.map(snack => `${snack.name} × ${snack.quantity}`).join(', ')}</p>
        </details>
      </article>)}
  </section>;
}
export default function ProfilePage({ auth, events, onBack, onLogout }) {
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  return <main className="wrapper profile-page">
    <header className="info"><button className="back" onClick={onBack}>‹ Назад</button><h1>Личный кабинет</h1></header>
    <div className="profile-content">
      <section className="profile-account"><img src="/figma/avatar.svg" alt="" /><span>{auth?.email}</span><button className="secondary" onClick={onLogout}>Выход</button></section>
      <EventList title="Предстоящие мероприятия" events={events.filter(event => event.event_date >= localToday)} />
      <EventList title="Прошедшие мероприятия" events={events.filter(event => event.event_date < localToday)} />
    </div>
    <footer className="profile-footer"><strong>EVENTPLANNER</strong><p>Политика конфиденциальности</p><p>© EventPlanner 2026</p></footer>
  </main>;
}

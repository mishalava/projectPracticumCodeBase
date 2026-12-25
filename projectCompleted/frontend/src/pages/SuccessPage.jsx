import React from 'react';
export default function SuccessPage({ onProfile, onHome }) {
  return <main className="wrapper success-page">
    <section className="panel success">
      <img src="/original/galochka.svg" width="100" height="100" alt="" />
      <h1>Конфигурация<br /> создана!</h1>
      <p>Заявка сохранена в личном кабинете.</p>
    </section>
    <button onClick={onProfile}>Перейти в личный кабинет</button>
    <button className="secondary" onClick={onHome}>На главную</button>
  </main>;
}

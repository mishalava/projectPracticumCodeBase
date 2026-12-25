import React, { useState, useEffect } from 'react';

export default function HomePage({ auth, onStart, onProfile, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(function () {
    document.body.classList.toggle('menu-opened', menuOpen);
    return function () { document.body.classList.remove('menu-opened'); };
  }, [menuOpen]);

  useEffect(function () {
    function onKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    return function () { document.removeEventListener('keydown', onKeyDown); };
  }, []);

  const displayName = auth ? (auth.name || auth.email) : '';

  return <main className="home">
    <section className="home-hero">
      <div className="home-heading">
        <div className="logo">EVENT<br />PLAN<br />NER</div>
        <button
          className="menu-button"
          aria-label="Меню"
          aria-expanded={menuOpen ? 'true' : 'false'}
          aria-controls="siteMenu"
          onClick={() => setMenuOpen(true)}
        >
          <img src="/original/menu.svg" alt="" />
        </button>
      </div>
      <h1>Сделать праздник быстрее<br />с нами</h1>
      <button onClick={onStart}>Начать</button>
    </section>
    <div className="home-placeholders" aria-hidden="true"><div /><div /><div /></div>
    <footer><strong>EVENTPLANNER</strong></footer>

    <div
      className={'menuOverlay' + (menuOpen ? ' menuOverlay--visible' : '')}
      id="menuOverlay"
      onClick={() => setMenuOpen(false)}
    ></div>

    <aside
      className={'siteMenu' + (menuOpen ? ' siteMenu--open' : '')}
      id="siteMenu"
      aria-hidden={menuOpen ? 'false' : 'true'}
    >
      <div className="siteMenu__head">
        <span>EVENTPLANNER</span>
        <button
          className="siteMenu__close"
          id="menuClose"
          type="button"
          aria-label="Закрыть меню"
          onClick={() => setMenuOpen(false)}
        >
          ×
        </button>
      </div>

      <div className="siteMenu__user" id="menuUser">
        {auth ? (
          <>
            <span className="siteMenu__userName">{displayName}</span>
            <span className="siteMenu__userEmail">{auth.email}</span>
          </>
        ) : (
          <>
            <span className="siteMenu__userName">Гость</span>
            <span className="siteMenu__userEmail">Войдите, чтобы сохранять мероприятия</span>
          </>
        )}
      </div>

      <nav className="siteMenu__nav">
        <a href="/" onClick={() => setMenuOpen(false)}>Главная</a>
        <a href="#" onClick={() => { setMenuOpen(false); onStart(); }}>Начать планирование</a>
        {auth ? (
          <a href="#" onClick={() => { setMenuOpen(false); onProfile(); }}>Личный кабинет</a>
        ) : (
          <a href="#" onClick={() => { setMenuOpen(false); onStart(); }}>Личный кабинет</a>
        )}
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            if (auth) onLogout();
            else onStart();
          }}
        >
          {auth ? 'Выйти' : 'Войти'}
        </a>
      </nav>

      <div className="siteMenu__footer">Сделайте праздник быстрее с нами</div>
    </aside>
  </main>;
}

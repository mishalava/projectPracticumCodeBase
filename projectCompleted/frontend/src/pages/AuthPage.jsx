import React from 'react';
import { useState } from 'react';

export default function AuthPage({ error, onBack, onSubmit }) {
  const [login, setLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  return <main className="wrapper auth-page">
    <header className="info"><button className="back" onClick={onBack}>‹ Назад</button></header>
    <div className="tabs">
      <button className={login ? 'selected' : ''} onClick={() => setLogin(true)}>Войти</button>
      <button className={!login ? 'selected' : ''} onClick={() => setLogin(false)}>Зарегистрироваться</button>
    </div>
    <form className="panel form" onSubmit={event => { event.preventDefault(); onSubmit({ login, email, password, repeat }); }}>
      <h2>{login ? 'Войти в аккаунт' : 'Зарегистрироваться'}</h2>
      <label>Email<input placeholder="Введите email" type="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
      <label>Пароль<span className="password-field"><input placeholder="Введите пароль" type={showPassword ? "text" : "password"} required minLength="5" value={password} onChange={event => setPassword(event.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"} onClick={() => setShowPassword(!showPassword)}><img src="/figma/eye.svg" alt="" /></button></span></label>
      {!login && <label>Повторите пароль<input placeholder="Введите пароль" type="password" required value={repeat} onChange={event => setRepeat(event.target.value)} /></label>}
      {error && <p className="error">{error}</p>}
      <button>{login ? 'Войти' : 'Зарегистрироваться'}</button>
    </form>
  </main>;
}

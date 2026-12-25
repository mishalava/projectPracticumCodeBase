import React from 'react';
export const STEP_TITLES = [
  'Выберите тематику мероприятия', 'Выберите место проведения', 'Выберите зал/стол',
  'Выберите свободную дату и время', 'Выберите возможного ведущего',
  'Выберите возможную расстановку столов', 'Посадите гостей',
  'Выберите закуски сейчас, а оплатите на месте', 'Выберите музыку', 'Подтвердите запись',
];

export default function WizardLayout({ step, error, onBack, children }) {
  return (
    <main className={`wrapper wizard step-${step}`}>
      <div className="progress">{STEP_TITLES.map((_, i) => <span key={i} className={i < step ? 'done' : ''} />)}</div>
      <header className="info">
        <button className="back" onClick={onBack}>‹ Назад</button>
        <h1>{STEP_TITLES[step - 1]}</h1>
      </header>
      {error && <p className="error panel" role="alert">{error}</p>}
      {children}
    </main>
  );
}

import React from 'react';
export default function OptionCard({ item, description, onSelect, disabled = false, variant = "horizontal" }) {
  return (
    <article className={`card card--${variant}`}>
      <div className="picture" />
      <div className="card-content">
        <strong>{item.name}</strong>
        {description && <p>{description}</p>}
        <button disabled={disabled} onClick={() => onSelect(item.id)}>Выбрать</button>
      </div>
    </article>
  );
}

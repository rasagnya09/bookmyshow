import React from 'react';
import './Card.css';
export default function Card({ image, title, subtitle, buttonLabel, onClick }) {
  return (
    <div className="rec-each-card">
      <img src={image} alt={title} className="rec-each-img" />
      <h3 className="rec-each-title">{title}</h3>
      <p className="rec-each-language">{subtitle}</p>
      <button className="rec-each-button" onClick={onClick}>
        {buttonLabel}
      </button>
    </div>
  );
}

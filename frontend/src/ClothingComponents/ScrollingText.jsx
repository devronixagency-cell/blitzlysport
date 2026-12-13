import React from 'react';
import './ScrollingText.css';

export default function ScrollingText() {
const text =
    "★ WEAR YOUR STYLE ★ OWN THE STREET ★ FASHION THAT SPEAKS ";
  return (
    <div className="m-scroll">
      <div className="m-track">
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
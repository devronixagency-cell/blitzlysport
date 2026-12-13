import React from "react";
import "./MotoGearMarquee.css";

export default function MotoGearMarquee() {
  const text =
    "★ PREMIUM RIDING SUITS ★ PROTECTION GLOVES ★ RACING JACKETS ★ MOTOCROSS GEAR ★ CUSTOM MOTORBIKE APPAREL ★ HIGH PERFORMANCE RIDING WEAR ★";

  return (
    <div className="moto-marquee">
      <div className="moto-marquee-track">
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
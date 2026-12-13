import React, { useState } from "react";
import {
  FaInstagram,
  FaFacebookF,
  FaXTwitter,
  FaPinterestP,
  FaLinkedinIn,
  FaChevronRight,
} from "react-icons/fa6";
import "./ClothingSocialBar.css";

const socials = [
  {
    href: "https://www.instagram.com/blitzly.pvt/",
    icon: FaInstagram,
    label: "Instagram",
    color: "#e1306c",
  },
  
  {
    href: "https://www.facebook.com/blitzlySports/",
    icon: FaFacebookF,
    label: "Facebook",
    color: "#1877f2",
  },
  
  {
    href: "https://www.pinterest.com/blitzly/",
    icon: FaPinterestP,
    label: "Pinterest",
    color: "#e1306c",
  },
  
];

export default function ClothingSocialBar() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <>
      {/* Collapsed tab */}
      <button
        className={`sb-tab ${isExpanded ? "sb-tab--hidden" : ""}`}
        onClick={() => setIsExpanded(true)}
        aria-label="Open social links"
      >
        <span className="sb-tab__label">#BLITZLY SPORTS</span>
        <FaChevronRight className="sb-tab__arrow" size={11} />
      </button>

      {/* Main bar */}
      <div
        className={`sb-bar ${isExpanded ? "sb-bar--open" : "sb-bar--closed"}`}
      >
        {/* Collapse arrow */}
        <button
          className="sb-collapse"
          onClick={() => setIsExpanded(false)}
          aria-label="Hide social links"
          title="Hide"
        >
          <FaChevronRight size={12} />
        </button>

        {/* Brand label */}

        {/* Social icons */}
        <div className="sb-icons">
          {socials.map(({ href, icon: Icon, label, color }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="sb-icon"
              aria-label={label}
              style={{ "--brand": color }}
            >
              <Icon />
              <span className="sb-icon__tooltip">{label}</span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}

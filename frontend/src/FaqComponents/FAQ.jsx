import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import './FAQ.css';

const FAQ = () => {
  const [openItems, setOpenItems] = useState({});

  const toggleItem = (index) => {
    setOpenItems(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const faqData = [
    {
      question: "Can I buy directly from Blitzly?",
      answer: "Absolutely! You can purchase directly from Blitzly through our official website, mobile app, or visit our flagship stores. We offer direct sales with comprehensive warranty coverage, dedicated customer support, and exclusive member benefits."
    },
    {
      question: "Does Blitzly ship internationally?",
      answer: "Yes, Blitzly ships worldwide to over 150 countries. We offer multiple shipping options including standard, express, and premium delivery. International shipping costs and delivery times vary by destination. Free shipping is available for orders over $99 in select regions."
    },
    {
      question: "How can I find my nearest Blitzly supplier?",
      answer: "Use our advanced store locator on our website or mobile app. Simply enter your location, and we'll display all authorized Blitzly retailers, service centers, and flagship stores in your area with real-time availability, contact information, and directions."
    },
    {
      question: "What is the warranty period for Blitzly products?",
      answer: "Most Blitzly products come with a comprehensive 2-year warranty, while our premium electronics carry a 3-year warranty. Specialized items like batteries have a 12-month warranty. All warranty claims require proof of purchase. Our warranty covers manufacturing defects and includes free repair or replacement."
    },
    {
      question: "What payment methods does Blitzly accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, Apple Pay, Google Pay, bank transfers, and cryptocurrency payments. We also offer flexible financing options with 0% APR for qualified customers and buy-now-pay-later services."
    },
    {
      question: "How can I track my Blitzly order?",
      answer: "Once your order is processed, you'll receive a tracking number via email and SMS. Track your order in real-time through our website, mobile app, or directly with our shipping partners. You'll receive notifications at every stage of delivery including dispatch, transit, and delivery confirmation."
    },
    {
      question: "Does Blitzly offer technical support?",
      answer: "Yes! We provide 24/7 technical support through multiple channels: live chat, phone support, email, and video consultations. Our certified technicians can help with installation, troubleshooting, maintenance, and product optimization. Premium support is available for enterprise customers."
    },
    {
      question: "What is Blitzly's return and exchange policy?",
      answer: "We offer a 30-day hassle-free return policy for all products. Items must be in original condition with packaging. Returns are free for defective items, while customer-initiated returns may have a small processing fee. Exchanges are processed within 24-48 hours of receiving the returned item."
    },
    {
      question: "Are Blitzly products environmentally friendly?",
      answer: "Sustainability is core to our mission. All Blitzly products are designed with eco-friendly materials, energy-efficient technology, and recyclable packaging. We're carbon-neutral certified and participate in global environmental initiatives. We also offer a product recycling program for end-of-life items."
    },
    {
      question: "How do I become a Blitzly authorized dealer?",
      answer: "We're always looking for quality partners! Visit our 'Become a Partner' page to submit an application. Requirements include business licensing, minimum order quantities, marketing commitments, and customer service standards. Our partnership team will guide you through the qualification process."
    }
  ];

  return (
    <div className="faq-container">
      <div className="faq-header">
        <h1 className="faq-title">Frequently Asked Questions</h1>
        <p className="faq-subtitle">Everything you need to know about Blitzly products, services, and support</p>
      </div>
      
      <div className="faq-list">
        {faqData.map((item, index) => (
          <div 
            key={index} 
            className={`faq-item ${openItems[index] ? 'active' : ''}`}
          >
            <button 
              className="faq-question"
              onClick={() => toggleItem(index)}
              aria-expanded={openItems[index]}
            >
              <span className="question-text">{item.question}</span>
              <span className="faq-icon">
                {openItems[index] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </span>
            </button>
            
            <div className={`faq-answer ${openItems[index] ? 'open' : ''}`}>
              <div className="answer-content">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="faq-footer">
        <p>Still have questions? <a href="#contact" className="contact-link">Get in touch with our expert team</a></p>
      </div>
    </div>
  );
};

export default FAQ;
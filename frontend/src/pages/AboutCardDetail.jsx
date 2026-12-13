import React from 'react';
import { useParams } from 'react-router-dom';

const AboutCardDetail = () => {
  const { id } = useParams();

  // You can add logic here to fetch or display card details based on id
  return (
    <div>
      <h1>Card Detail for ID: {id}</h1>
      <p>This is a placeholder for the card detail page.</p>
    </div>
  );
};

export default AboutCardDetail;
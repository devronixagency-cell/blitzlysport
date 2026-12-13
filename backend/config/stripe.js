// src/config/stripe.js
import { loadStripe } from '@stripe/stripe-js';

// Use your actual publishable key
const stripePublishableKey = 'pk_test_51RkkapGaS5h1q6im5WGKhXBA0b189cPlIsX64hYep6EkD917k6IXlNChdV9FlawwclQa7Qfkl1aHfs1dr3nlmVvB00s6oNT8hA';

console.log('Stripe Key being used:', stripePublishableKey);

export const stripePromise = loadStripe(stripePublishableKey);

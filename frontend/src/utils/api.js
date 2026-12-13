import axios from 'axios';

// Get the base URL from the environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL;

if (!API_BASE_URL) {
    console.error("VITE_API_BASE_URL is not defined!");
}

// 💡 Create an instance of Axios with the base URL configured
const api = axios.create({
  baseURL: API_BASE_URL,
  // You can also add common headers here, like Authorization or Content-Type
  // headers: {
  //   'Content-Type': 'application/json',
  // }
});

export default api;
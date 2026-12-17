import axios from "axios";

const API_BASE_URL = "https://api.themoviedb.org/3";

// Read the TMDB API key from Vite environment variables.
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

if (!API_KEY) {
  throw new Error("TMDB API key is missing. Check your .env.local file.");
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,

  // Common query parameters for every TMDB request.
  params: {
    api_key: API_KEY,
    language: "en-US",
  },

  timeout: 10000,
});

export default axiosInstance;

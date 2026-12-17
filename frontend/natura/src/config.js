// Single place for the backend address. Set REACT_APP_API_URL when building
// (for example REACT_APP_API_URL=https://api.example.com npm run build).
// It is the server root without /api and without a trailing slash.
export const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const API_URL = `${API_BASE_URL}/api`;

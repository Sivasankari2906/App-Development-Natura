import axios from 'axios';

import { API_URL as API_ROOT } from '../config';

const API_URL = `${API_ROOT}/`;

export const axiosConfig = axios.create({
  baseURL: API_URL,
});

export const authHeader = () => {
  const token = localStorage.getItem('accessToken');
  return {
    Authorization: token ? `Bearer ${token}` : '',
  };
};

axiosConfig.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

import axios, { type CreateAxiosDefaults } from 'axios';
// const baseURL = 'http://192.168.100.38:4000/api';
const baseURL = 'http://192.168.1.6:4000/api';
const options: CreateAxiosDefaults = {
  // baseURL: 'http://localhost:4000/api',
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
};

const axiosClassic = axios.create(options);

export { axiosClassic };

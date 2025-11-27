export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user'
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me'
  },
  USERS: {
    BASE: '/api/users',
    BY_ID: (id) => `/api/users/${id}`
  }
};

export const FORM_VALIDATION = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  NAME_MIN_LENGTH: 2
};
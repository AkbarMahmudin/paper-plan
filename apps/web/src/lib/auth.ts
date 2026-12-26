import { createAuthClient } from 'better-auth/react';

const apiBaseURL = import.meta.env.VITE_API_URL ?? '/api';
const authBaseURL = new URL(
  `${apiBaseURL.replace(/\/+$/, '')}/auth`,
  window.location.origin,
).toString();

export const authClient = createAuthClient({ baseURL: authBaseURL });

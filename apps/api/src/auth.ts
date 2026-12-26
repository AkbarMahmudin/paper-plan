import { betterAuth } from 'better-auth';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { db } from './infra/db/database.js';
import * as schema from './infra/db/schema/index.js';

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret || secret.length < 32) {
  throw new Error('BETTER_AUTH_SECRET must be set to a random string of at least 32 characters');
}

const baseURL = process.env.BETTER_AUTH_URL;
if (!baseURL) {
  throw new Error('BETTER_AUTH_URL must be set (for example, http://localhost:3000)');
}

export const auth = betterAuth({
  appName: 'Nx Fullstack Starter',
  baseURL,
  basePath: '/api/auth',
  secret,
  trustedOrigins: [process.env.CORS_ORIGIN ?? 'http://localhost:5173'],
  // Postman and other non-browser clients do not send Origin or Fetch Metadata
  // headers. Keep the CSRF check enabled in production, where browser cookies
  // are exposed to cross-site requests.
  advanced: {
    disableCSRFCheck: process.env.NODE_ENV !== 'production',
  },
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? 'replace-with-google-oauth-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? 'replace-with-google-oauth-client-secret',
      redirectURI: new URL('/api/auth/callback/google', baseURL).toString(),
    },
  },
});

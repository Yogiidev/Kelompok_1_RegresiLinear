import { defineEnvVars } from '@sveltejs/kit/env';
export const variables = defineEnvVars({
  PUBLIC_API_BASE_URL: {
    public: true,
    static: true,
    schema: (value) => {
      const url = new URL(value ?? 'http://localhost:5001');
      if (!['http:', 'https:'].includes(url.protocol))
        throw new Error('PUBLIC_API_BASE_URL must use HTTP(S)');
      return url.toString().replace(/\/$/, '');
    },
  },
});

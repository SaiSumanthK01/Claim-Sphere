import { describe, expect, it, vi } from 'vitest';
describe('production API client', () => {
  it('does not replace a live API network failure with demo data', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/api/v1');
    vi.resetModules();
    try {
      const { api } = await import('../api/client');
      api.defaults.adapter = async (config) => {
        const error = Object.assign(new Error('Network Error'), { config });
        throw error;
      };
      await expect(api.get('/claims')).rejects.toThrow('Network Error');
    }
    finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

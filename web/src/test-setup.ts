import { beforeEach, vi } from 'vitest';
import { forgetPlace } from './region';
import '@testing-library/jest-dom/vitest';

// No test may reach the network. Tests that need answers stub fetch themselves.
beforeEach(() => {
  forgetPlace();
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
});

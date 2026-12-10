const { describe, expect, test } = require('bun:test');
const { clientIp } = require('./client-ip');

describe('clientIp', () => {
  test('prefers the Cloudflare visitor address over the edge address', () => {
    const req = { ip: '172.70.142.211', get: (h) => (h === 'cf-connecting-ip' ? '119.234.68.185' : undefined) };
    expect(clientIp(req)).toBe('119.234.68.185');
  });

  test('falls back to req.ip without Cloudflare', () => {
    expect(clientIp({ ip: '127.0.0.1', get: () => undefined })).toBe('127.0.0.1');
  });
});

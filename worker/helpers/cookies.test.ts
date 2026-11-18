import { describe, expect, it } from 'vitest';

import { readCookie, serializeCookie } from './cookies';

const withCookie = (cookie: string) =>
  new Request('https://demo.test/api/workspace', { headers: { Cookie: cookie } });

describe('readCookie', () => {
  it('finds the cookie among others and decodes it', () => {
    expect(readCookie(withCookie('theme=dark; sf_workspace=ws%3D1; x=y'), 'sf_workspace')).toBe(
      'ws=1',
    );
  });

  it('returns null without the cookie', () => {
    expect(readCookie(withCookie('sf_workspace_old=1'), 'sf_workspace')).toBeNull();
    expect(readCookie(new Request('https://demo.test/'), 'sf_workspace')).toBeNull();
  });
});

describe('serializeCookie', () => {
  it('sets a secure, HTTP-only, same-site cookie for the whole site', () => {
    expect(serializeCookie('sf_workspace', 'ws_1', 3600)).toBe(
      'sf_workspace=ws_1; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Lax',
    );
  });
});

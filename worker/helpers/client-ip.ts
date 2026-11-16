/** Hashed client IP: rate limits do not need the raw address, so it is never stored. */
export const getClientIpHash = async (request: Request): Promise<string> => {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));

  return Array.from(new Uint8Array(digest).slice(0, 12), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
};

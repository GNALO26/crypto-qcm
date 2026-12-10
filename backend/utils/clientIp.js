function isPrivateIp(ip) {
  if (!ip) return true;
  const value = String(ip).replace(/^::ffff:/i, '').trim();

  if (value === '::1' || value === '127.0.0.1') return true;
  if (/^10\./.test(value)) return true;
  if (/^192\.168\./.test(value)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(value)) return true;
  if (/^169\.254\./.test(value)) return true;
  if (/^(fc|fd|fe80:)/i.test(value)) return true;

  return false;
}

function getClientIp(req) {
  if (!req) return null;

  const cloudflareIp = req.headers['cf-connecting-ip'];
  if (typeof cloudflareIp === 'string' && cloudflareIp.trim()) {
    return cloudflareIp.trim();
  }

  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    const candidates = forwarded
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const publicIp = candidates.find((value) => !isPrivateIp(value));
    if (publicIp) return publicIp;
  }

  return req.ip || req.socket?.remoteAddress || 'inconnue';
}

module.exports = { getClientIp, isPrivateIp };

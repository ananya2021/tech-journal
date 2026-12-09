import "server-only";

import { scryptSync, timingSafeEqual } from "node:crypto";

const MAX_SCRYPT_N = 1 << 20;
const EXPECTED_PARTS = 6;

export function verifyPassword(plain: string, storedHash?: string): boolean {
  if (!plain || !storedHash) {
    return false;
  }

  const parts = storedHash.trim().split(":");
  if (parts.length !== EXPECTED_PARTS || parts[0] !== "scrypt") {
    return false;
  }

  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const saltB64 = parts[4];
  const hashB64 = parts[5];

  if (
    !Number.isInteger(n) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    n < 16384 ||
    n > MAX_SCRYPT_N ||
    (n & (n - 1)) !== 0 ||
    r < 1 ||
    p < 1 ||
    !saltB64 ||
    !hashB64
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(saltB64, "base64url");
    const expected = Buffer.from(hashB64, "base64url");
    if (salt.length < 16 || expected.length !== 64) {
      return false;
    }

    const derived = scryptSync(plain, salt, expected.length, {
      N: n,
      r,
      p,
      maxmem: 64 * 1024 * 1024,
    });

    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

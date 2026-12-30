import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_PREFIX = "scrypt$";
const SCRYPT_KEYLEN = 64;

export function encrypt(text: string) {
  return createHmac("sha256", process.env.CRYPTO_SECRET!).update(text).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

function safeEqualHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

export function verifyPassword(
  password: string,
  storedHash: string,
): { valid: boolean; needsUpgrade: boolean } {
  if (storedHash.startsWith(SCRYPT_PREFIX)) {
    const parts = storedHash.slice(SCRYPT_PREFIX.length).split("$");
    if (parts.length !== 2) return { valid: false, needsUpgrade: false };
    const [salt, expectedHex] = parts;
    const actualHex = scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
    return { valid: safeEqualHex(actualHex, expectedHex), needsUpgrade: false };
  }

  // 兼容旧版 HMAC-SHA256 密码哈希，登录成功后自动无感升级
  const legacyHex = encrypt(password);
  const valid = safeEqualHex(legacyHex, storedHash);
  return { valid, needsUpgrade: valid };
}

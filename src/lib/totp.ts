import crypto from "node:crypto";
import { getServerSecret, hmacSign, hmacVerify } from "./security";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const TOTP_PERIOD_SEC = 30;
export const TOTP_DIGITS = 6;
export const TOTP_ISSUER = "Ekokapital CMS";
export const CHALLENGE_2FA_TTL_SEC = 5 * 60; // 5 menit

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32Decode(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/[\s=-]+/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) {
      throw new Error("Invalid Base32 character in TOTP secret.");
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  // 20 bytes = 160-bit secret (RFC 4226 / RFC 6238 recommended minimum)
  return base32Encode(crypto.randomBytes(20));
}

export function formatManualSecret(base32Secret: string): string {
  return base32Secret.replace(/(.{4})(?=.)/g, "$1 ").trim();
}

export function buildOtpAuthUri(
  accountEmail: string,
  secretBase32: string,
  issuer: string = TOTP_ISSUER
): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountEmail)}`;
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: "SHA1",
    digits: String(TOTP_DIGITS),
    period: String(TOTP_PERIOD_SEC),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

export function generateTotpAtStep(secretBase32: string, step: number): string {
  const key = base32Decode(secretBase32);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(step), 0);

  const hmac = crypto.createHmac("sha1", key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binaryCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binaryCode % 10 ** TOTP_DIGITS;
  return String(otp).padStart(TOTP_DIGITS, "0");
}

export function getTotpNowMs(): number {
  const rawOffset = process.env.TOTP_TIME_OFFSET_SEC?.trim();
  const offsetSec = rawOffset ? Number(rawOffset) : 0;
  if (Number.isFinite(offsetSec) && Math.abs(offsetSec) <= 3600) {
    return Date.now() + offsetSec * 1000;
  }
  return Date.now();
}

export function verifyTotpCode(
  secretBase32: string,
  inputCode: string,
  lastUsedStep = 0,
  nowMs: number = getTotpNowMs()
): {
  valid: boolean;
  matchedStep: number | null;
  replayed?: boolean;
  clockSkewDetected?: boolean;
} {
  const normalized = inputCode.replace(/[\s-]+/g, "");
  if (!/^\d{6}$/.test(normalized)) {
    return { valid: false, matchedStep: null };
  }

  const currentStep = Math.floor(nowMs / 1000 / TOTP_PERIOD_SEC);
  const inputBuf = Buffer.from(normalized, "utf8");
  let replayed = false;

  // Toleransi clock skew ±1 window (30 detik sebelum / sesudah)
  for (const offset of [-1, 0, 1]) {
    const candidateStep = currentStep + offset;
    if (candidateStep < 0) continue;

    const expected = generateTotpAtStep(secretBase32, candidateStep);
    const expectedBuf = Buffer.from(expected, "utf8");
    if (
      expectedBuf.length === inputBuf.length &&
      crypto.timingSafeEqual(expectedBuf, inputBuf)
    ) {
      if (candidateStep <= lastUsedStep) {
        replayed = true;
        continue;
      }
      return { valid: true, matchedStep: candidateStep };
    }
  }

  // Diagnostic only (never accepts): detect if device clock is drifted by 1–3 minutes
  let clockSkewDetected = false;
  if (!replayed) {
    for (const offset of [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]) {
      const candidateStep = currentStep + offset;
      if (candidateStep < 0) continue;
      const expected = generateTotpAtStep(secretBase32, candidateStep);
      const expectedBuf = Buffer.from(expected, "utf8");
      if (
        expectedBuf.length === inputBuf.length &&
        crypto.timingSafeEqual(expectedBuf, inputBuf)
      ) {
        clockSkewDetected = true;
        break;
      }
    }
  }

  return { valid: false, matchedStep: null, replayed, clockSkewDetected };
}

function getTotpEncryptionKey(): Buffer {
  return crypto
    .createHash("sha256")
    .update(`${getServerSecret()}:totp-enc-v1`)
    .digest();
}

export function encryptTotpSecret(plaintextBase32: string): string {
  const key = getTotpEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintextBase32, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptTotpSecret(payload: string | null | undefined): string | null {
  if (!payload) return null;
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") return null;

  try {
    const [, ivHex, tagHex, dataHex] = parts;
    const key = getTotpEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const tag = Buffer.from(tagHex, "hex");
    const data = Buffer.from(dataHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const rand = crypto.randomBytes(8);
    let raw = "";
    for (let j = 0; j < 8; j++) {
      raw += RECOVERY_ALPHABET[rand[j] % RECOVERY_ALPHABET.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4)}`);
  }
  return codes;
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function hashRecoveryCode(userId: number, code: string): string {
  const normalized = normalizeRecoveryCode(code);
  return crypto
    .createHmac("sha256", getServerSecret())
    .update(`recovery-v1:${userId}:${normalized}`)
    .digest("hex");
}

export function parseRecoveryHashes(storedHashesJson: string | null | undefined): string[] {
  if (!storedHashesJson) return [];
  try {
    const parsed = JSON.parse(storedHashesJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && /^[a-f0-9]{64}$/i.test(item));
  } catch {
    return [];
  }
}

export function verifyAndConsumeRecoveryCode(
  userId: number,
  inputCode: string,
  storedHashesJson: string | null | undefined
): { valid: boolean; remainingHashesJson: string; remainingCount: number } {
  const hashes = parseRecoveryHashes(storedHashesJson);
  const normalized = normalizeRecoveryCode(inputCode);
  if (hashes.length === 0 || normalized.length < 8) {
    return {
      valid: false,
      remainingHashesJson: JSON.stringify(hashes),
      remainingCount: hashes.length,
    };
  }

  const candidateBuf = Buffer.from(hashRecoveryCode(userId, normalized), "hex");
  let matchIndex = -1;

  for (let i = 0; i < hashes.length; i++) {
    const storedBuf = Buffer.from(hashes[i], "hex");
    if (
      storedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(storedBuf, candidateBuf)
    ) {
      matchIndex = i;
    }
  }

  if (matchIndex === -1) {
    return {
      valid: false,
      remainingHashesJson: JSON.stringify(hashes),
      remainingCount: hashes.length,
    };
  }

  const remaining = hashes.filter((_, idx) => idx !== matchIndex);
  return {
    valid: true,
    remainingHashesJson: JSON.stringify(remaining),
    remainingCount: remaining.length,
  };
}

export function sign2faChallenge(userId: number, ttlSec: number = CHALLENGE_2FA_TTL_SEC): string {
  const expiresAtMs = Date.now() + ttlSec * 1000;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `2fa:${userId}:${expiresAtMs}:${nonce}`;
  const sig = hmacSign(payload);
  return `${payload}.${sig}`;
}

export function verify2faChallenge(token: string | undefined | null): { userId: number } | null {
  if (!token) return null;
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!hmacVerify(payload, sig)) return null;

  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "2fa") return null;

  const userId = Number(parts[1]);
  const expiresAtMs = Number(parts[2]);
  if (!Number.isInteger(userId) || userId <= 0) return null;
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) return null;

  return { userId };
}

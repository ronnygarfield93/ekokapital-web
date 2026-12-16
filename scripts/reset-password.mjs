/**
 * Emergency script to reset an admin account's password (and clear login lockouts).
 * Safe to run via terminal (`npm run reset-password`) on local PC or VPS.
 *
 * Usage:
 *   node scripts/reset-password.mjs
 *   node scripts/reset-password.mjs admin@ekokapital.com "PasswordBaru#2026"
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCRYPT_KEYLEN = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

const configuredPath = process.env.DATABASE_PATH || "./data/ekokapital.db";
const dbPath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.join(process.cwd(), configuredPath);

if (!fs.existsSync(dbPath)) {
  console.error(`[reset-password] Database tidak ditemukan di: ${dbPath}`);
  process.exit(1);
}

const argEmail = (process.argv[2] || "").trim().toLowerCase();
const argPassword = (process.argv[3] || "").trim();

const newPassword =
  argPassword.length >= 10
    ? argPassword
    : `Ek!${crypto.randomBytes(9).toString("base64url")}9A`;

if (argPassword && argPassword.length < 10) {
  console.error("[reset-password] Kata sandi baru minimal 10 karakter.");
  process.exit(1);
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA busy_timeout = 5000;");

const admins = argEmail
  ? db
      .prepare("SELECT id, email, totp_enabled FROM admin_users WHERE lower(email) = ?")
      .all(argEmail)
  : db.prepare("SELECT id, email, totp_enabled FROM admin_users ORDER BY id ASC").all();

if (!admins || admins.length === 0) {
  console.error(
    `[reset-password] Tidak ada akun admin yang ditemukan${argEmail ? ` untuk ${argEmail}` : ""}.`
  );
  db.close();
  process.exit(1);
}

const hash = hashPassword(newPassword);

const mustChange = argPassword ? 0 : 1;

for (const a of admins) {
  db.prepare(
    `UPDATE admin_users
     SET password_hash = ?, must_change_password = ?
     WHERE id = ?`
  ).run(hash, mustChange, a.id);

  // Invalidate old sessions so login starts fresh
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(a.id);

  // Log audit entry
  db.prepare(
    `INSERT INTO audit_logs (admin_email, action, target, ip_address)
     VALUES (?, 'EMERGENCY_RESET_PASSWORD', ?, 'local-script')`
  ).run(a.email, `user:${a.id}`);

  console.log(`[reset-password] BERHASIL reset kata sandi untuk: ${a.email}`);
  if (a.totp_enabled === 1) {
    console.log(
      `[reset-password] Catatan: 2FA Google Authenticator masih AKTIF untuk ${a.email}. Jika lupa/hilang HP, jalankan: node scripts/reset-2fa.mjs ${a.email}`
    );
  }
}

// Clear login rate-limit lockouts if any
db.prepare("DELETE FROM rate_limits WHERE rate_key LIKE 'admin-login:%'").run();

console.log(`[reset-password] Kata sandi sementara baru: ${newPassword}`);
console.log(
  "[reset-password] Segera login di /portal-es-internal lalu ganti kata sandi di tab Keamanan & Audit Log."
);

db.close();

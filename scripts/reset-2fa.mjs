/**
 * Emergency script to disable Google Authenticator 2FA for an admin account.
 * Safe to run via terminal (`npm run reset-2fa`) or cPanel "Run JS script".
 *
 * Usage:
 *   node scripts/reset-2fa.mjs
 *   node scripts/reset-2fa.mjs admin@ekokapital.com
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const configuredPath = process.env.DATABASE_PATH || "./data/ekokapital.db";
const dbPath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.join(process.cwd(), configuredPath);

if (!fs.existsSync(dbPath)) {
  console.error(`[reset-2fa] Database tidak ditemukan di: ${dbPath}`);
  process.exit(1);
}

const targetEmail = (process.argv[2] || process.env.RESET_2FA_EMAIL || "")
  .trim()
  .toLowerCase();

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA busy_timeout = 5000;");

const cols = db.prepare("PRAGMA table_info(admin_users)").all();
if (!cols.some((c) => c.name === "totp_enabled")) {
  console.log("[reset-2fa] Kolom 2FA belum ada di database. Tidak ada yang perlu direset.");
  db.close();
  process.exit(0);
}

let res;
if (targetEmail) {
  res = db
    .prepare(
      `UPDATE admin_users
       SET totp_enabled = 0,
           totp_secret_enc = NULL,
           totp_pending_secret_enc = NULL,
           totp_last_step = 0,
           totp_recovery_hashes = NULL
       WHERE lower(email) = ?`
    )
    .run(targetEmail);
} else {
  res = db
    .prepare(
      `UPDATE admin_users
       SET totp_enabled = 0,
           totp_secret_enc = NULL,
           totp_pending_secret_enc = NULL,
           totp_last_step = 0,
           totp_recovery_hashes = NULL`
    )
    .run();
}

const changed = Number(res.changes ?? 0);
if (changed > 0) {
  db.prepare(
    `INSERT INTO audit_logs (admin_email, action, target, ip_address)
     VALUES (?, 'EMERGENCY_RESET_2FA', ?, 'local-script')`
  ).run(targetEmail || "all-admins", `affected:${changed}`);
  console.log(
    `[reset-2fa] Berhasil menonaktifkan 2FA untuk ${changed} akun admin${
      targetEmail ? ` (${targetEmail})` : ""
    }. Silakan login kembali dengan email & kata sandi lalu aktifkan ulang 2FA jika perlu.`
  );
} else {
  console.log(
    `[reset-2fa] Tidak ada akun admin yang cocok${targetEmail ? ` untuk ${targetEmail}` : ""}.`
  );
}

db.close();

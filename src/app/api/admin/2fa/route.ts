import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";
import {
  getCurrentAdmin,
  getCurrentSessionTokenHash,
  revokeOtherAdminSessions,
} from "@/lib/auth";
import {
  checkPersistentRateLimit,
  clearPersistentRateLimit,
  getDb,
  logAdminAction,
} from "@/lib/db";
import { RATE_LIMITS } from "@/lib/rate-limit-config";
import {
  getClientIp,
  verifyPassword,
  verifySameOrigin,
} from "@/lib/security";
import {
  TOTP_ISSUER,
  buildOtpAuthUri,
  decryptTotpSecret,
  encryptTotpSecret,
  formatManualSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  parseRecoveryHashes,
  verifyAndConsumeRecoveryCode,
  verifyTotpCode,
} from "@/lib/totp";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("setup"),
  }),
  z.object({
    action: z.literal("confirm"),
    currentPassword: z.string().min(6).max(128),
    code: z.string().trim().min(6).max(16),
  }),
  z.object({
    action: z.literal("disable"),
    currentPassword: z.string().min(6).max(128),
    code: z.string().trim().min(6).max(32),
  }),
  z.object({
    action: z.literal("regenerate-recovery"),
    currentPassword: z.string().min(6).max(128),
    code: z.string().trim().min(6).max(16),
  }),
]);

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT totp_enabled, totp_recovery_hashes FROM admin_users WHERE id = ?`
    )
    .get(admin.id) as
    | { totp_enabled: number; totp_recovery_hashes: string | null }
    | undefined;

  return NextResponse.json({
    enabled: Boolean(row?.totp_enabled === 1),
    recoveryRemaining: parseRecoveryHashes(row?.totp_recovery_hashes).length,
    issuer: TOTP_ISSUER,
    account: admin.email,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = actionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Permintaan 2FA tidak valid. Periksa kembali isian Anda." },
      { status: 400 }
    );
  }

  const db = getDb();
  const ip = getClientIp(req);
  const data = parsed.data;

  // Step 1: Generate pending secret & QR code (VAPT-NEW-05: rate-limited 10/5m per admin)
  if (data.action === "setup") {
    const setupKey = `admin_2fa_setup:${admin.id}`;
    const setupLimit = checkPersistentRateLimit(setupKey, 10, 5 * 60 * 1000);
    if (!setupLimit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak permintaan pembuatan QR Code 2FA. Coba lagi dalam ${Math.ceil(
            setupLimit.retryAfterSec / 60
          )} menit.`,
        },
        { status: 429, headers: { "Retry-After": String(setupLimit.retryAfterSec) } }
      );
    }

    const secret = generateTotpSecret();
    const encPending = encryptTotpSecret(secret);
    db.prepare(
      `UPDATE admin_users SET totp_pending_secret_enc = ? WHERE id = ?`
    ).run(encPending, admin.id);

    const otpauthUri = buildOtpAuthUri(admin.email, secret, TOTP_ISSUER);
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0f2342",
        light: "#ffffff",
      },
    });

    logAdminAction(admin.email, "SETUP_2FA_INIT", `user:${admin.id}`, ip);

    return NextResponse.json({
      ok: true,
      qrDataUrl,
      manualKey: formatManualSecret(secret),
      issuer: TOTP_ISSUER,
      account: admin.email,
    });
  }

  // Sensitive actions require rate limiting
  const manageKey = `admin_2fa_manage:${admin.id}`;
  const limit = checkPersistentRateLimit(
    manageKey,
    RATE_LIMITS.adminPasswordChange.maxRequests,
    RATE_LIMITS.adminPasswordChange.windowMs
  );
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan pengaturan 2FA gagal. Coba lagi dalam ${Math.ceil(
          limit.retryAfterSec / 60
        )} menit.`,
        retryAfterSec: limit.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSec),
        },
      }
    );
  }

  const row = db
    .prepare(
      `SELECT password_hash, totp_enabled, totp_secret_enc, totp_pending_secret_enc, totp_last_step, totp_recovery_hashes
       FROM admin_users WHERE id = ?`
    )
    .get(admin.id) as
    | {
        password_hash: string;
        totp_enabled: number;
        totp_secret_enc: string | null;
        totp_pending_secret_enc: string | null;
        totp_last_step: number;
        totp_recovery_hashes: string | null;
      }
    | undefined;

  if (!row || !verifyPassword(data.currentPassword, row.password_hash)) {
    return NextResponse.json(
      { error: "Kata sandi admin saat ini tidak sesuai." },
      { status: 400 }
    );
  }

  // Step 2: Confirm pending TOTP secret & activate 2FA
  if (data.action === "confirm") {
    const pendingSecret = decryptTotpSecret(row.totp_pending_secret_enc);
    if (!pendingSecret) {
      return NextResponse.json(
        {
          error:
            "Sesi setup 2FA belum dimulai atau tidak valid. Klik tombol Aktifkan Google Authenticator terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const check = verifyTotpCode(pendingSecret, data.code, 0);
    if (!check.valid || check.matchedStep === null) {
      return NextResponse.json(
        {
          error: check.clockSkewDetected
            ? "Terdeteksi selisih waktu antara jam komputer/server dan HP Anda (>30 detik). Sinkronkan jam perangkat (Set time automatically) lalu coba lagi."
            : "Kode OTP 6 digit tidak cocok. Pastikan jam perangkat sinkron dan masukkan kode terbaru dari Google Authenticator.",
        },
        { status: 400 }
      );
    }

    const recoveryCodes = generateRecoveryCodes(8);
    const recoveryHashes = recoveryCodes.map((c) => hashRecoveryCode(admin.id, c));
    const encSecret = encryptTotpSecret(pendingSecret);

    db.prepare(
      `UPDATE admin_users
       SET totp_enabled = 1,
           totp_secret_enc = ?,
           totp_pending_secret_enc = NULL,
           totp_last_step = ?,
           totp_recovery_hashes = ?
       WHERE id = ?`
    ).run(encSecret, check.matchedStep, JSON.stringify(recoveryHashes), admin.id);

    clearPersistentRateLimit(manageKey);
    const currentHash = await getCurrentSessionTokenHash();
    const revokedCount = revokeOtherAdminSessions(admin.id, currentHash);

    logAdminAction(
      admin.email,
      "ENABLE_2FA",
      `user:${admin.id} (revoked:${revokedCount})`,
      ip
    );

    return NextResponse.json({
      ok: true,
      enabled: true,
      recoveryCodes,
      recoveryRemaining: recoveryCodes.length,
    });
  }

  // Step 3: Disable 2FA (requires password + valid OTP or backup code)
  if (data.action === "disable") {
    if (row.totp_enabled !== 1 || !row.totp_secret_enc) {
      return NextResponse.json(
        { error: "2FA saat ini sudah dalam keadaan nonaktif." },
        { status: 400 }
      );
    }

    const activeSecret = decryptTotpSecret(row.totp_secret_enc);
    let verified = false;
    if (activeSecret) {
      const totpCheck = verifyTotpCode(activeSecret, data.code, row.totp_last_step);
      if (totpCheck.valid) {
        verified = true;
      }
    }
    if (!verified) {
      const recoveryCheck = verifyAndConsumeRecoveryCode(
        admin.id,
        data.code,
        row.totp_recovery_hashes
      );
      if (recoveryCheck.valid) {
        verified = true;
      }
    }

    if (!verified) {
      return NextResponse.json(
        {
          error:
            "Kode OTP atau Backup Code tidak valid. Masukkan kode 6 digit terbaru atau salah satu Backup Code Anda.",
        },
        { status: 400 }
      );
    }

    db.prepare(
      `UPDATE admin_users
       SET totp_enabled = 0,
           totp_secret_enc = NULL,
           totp_pending_secret_enc = NULL,
           totp_last_step = 0,
           totp_recovery_hashes = NULL
       WHERE id = ?`
    ).run(admin.id);

    clearPersistentRateLimit(manageKey);
    logAdminAction(admin.email, "DISABLE_2FA", `user:${admin.id}`, ip);

    return NextResponse.json({
      ok: true,
      enabled: false,
      recoveryRemaining: 0,
    });
  }

  // Step 4: Regenerate recovery codes (requires password + valid 6-digit OTP)
  if (row.totp_enabled !== 1 || !row.totp_secret_enc) {
    return NextResponse.json(
      { error: "Aktifkan 2FA terlebih dahulu sebelum membuat ulang Backup Code." },
      { status: 400 }
    );
  }

  const activeSecret = decryptTotpSecret(row.totp_secret_enc);
  if (!activeSecret) {
    return NextResponse.json(
      { error: "Kunci 2FA tidak dapat didekripsi." },
      { status: 500 }
    );
  }

  const check = verifyTotpCode(activeSecret, data.code, row.totp_last_step);
  if (!check.valid || check.matchedStep === null) {
    return NextResponse.json(
      {
        error: check.replayed
          ? "Kode OTP ini baru saja digunakan. Tunggu kode 6 digit berikutnya."
          : "Kode OTP 6 digit tidak valid.",
      },
      { status: 400 }
    );
  }

  const recoveryCodes = generateRecoveryCodes(8);
  const recoveryHashes = recoveryCodes.map((c) => hashRecoveryCode(admin.id, c));

  db.prepare(
    `UPDATE admin_users
     SET totp_last_step = ?, totp_recovery_hashes = ?
     WHERE id = ?`
  ).run(check.matchedStep, JSON.stringify(recoveryHashes), admin.id);

  clearPersistentRateLimit(manageKey);
  logAdminAction(admin.email, "REGENERATE_2FA_RECOVERY", `user:${admin.id}`, ip);

  return NextResponse.json({
    ok: true,
    enabled: true,
    recoveryCodes,
    recoveryRemaining: recoveryCodes.length,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  clear2faChallengeCookie,
  get2faChallengeUserId,
  issueAdminSessionForUser,
} from "@/lib/auth";
import {
  checkPersistentRateLimit,
  clearPersistentRateLimit,
  getDb,
  logAdminAction,
} from "@/lib/db";
import { RATE_LIMITS } from "@/lib/rate-limit-config";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import {
  decryptTotpSecret,
  verifyAndConsumeRecoveryCode,
  verifyTotpCode,
} from "@/lib/totp";

const verifySchema = z.object({
  code: z.string().trim().min(6).max(32),
  useRecoveryCode: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  // VAPT-NEW-03: Per-IP rate limit to prevent challenge probing from a single IP
  const ip = getClientIp(req);
  const ipKey = `otp_ip:${ip}`;
  const ipLimit = checkPersistentRateLimit(
    ipKey,
    RATE_LIMITS.adminLoginIp.maxRequests,
    RATE_LIMITS.adminLoginIp.windowMs
  );
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan verifikasi dari jaringan ini. Coba lagi dalam ${Math.ceil(
          ipLimit.retryAfterSec / 60
        )} menit.`,
        retryAfterSec: ipLimit.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(ipLimit.retryAfterSec),
          "X-RateLimit-Limit": String(RATE_LIMITS.adminLoginIp.maxRequests),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  const userId = await get2faChallengeUserId();
  if (!userId) {
    return NextResponse.json(
      {
        error:
          "Sesi verifikasi 2FA telah kedaluwarsa atau tidak ditemukan. Silakan masuk ulang dengan email dan kata sandi.",
        expired: true,
      },
      { status: 401 }
    );
  }

  const otpKey = `login_otp:${userId}`;
  const otpLimit = checkPersistentRateLimit(
    otpKey,
    RATE_LIMITS.adminOtpVerify.maxRequests,
    RATE_LIMITS.adminOtpVerify.windowMs
  );
  if (!otpLimit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan kode OTP salah. Coba lagi dalam ${Math.ceil(
          otpLimit.retryAfterSec / 60
        )} menit.`,
        retryAfterSec: otpLimit.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(otpLimit.retryAfterSec),
          "X-RateLimit-Limit": String(RATE_LIMITS.adminOtpVerify.maxRequests),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  const raw = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Masukkan kode verifikasi yang valid." },
      { status: 400 }
    );
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, email, totp_enabled, totp_secret_enc, totp_last_step, totp_recovery_hashes
       FROM admin_users WHERE id = ?`
    )
    .get(userId) as
    | {
        id: number;
        email: string;
        totp_enabled: number;
        totp_secret_enc: string | null;
        totp_last_step: number;
        totp_recovery_hashes: string | null;
      }
    | undefined;

  if (!row || row.totp_enabled !== 1 || !row.totp_secret_enc) {
    await clear2faChallengeCookie();
    return NextResponse.json(
      {
        error: "Konfigurasi 2FA tidak valid. Silakan login ulang.",
        expired: true,
      },
      { status: 401 }
    );
  }

  const ua = req.headers.get("user-agent") || "";
  const remainingNote =
    otpLimit.remaining > 0
      ? ` Sisa ${otpLimit.remaining} percobaan sebelum dikunci 5 menit.`
      : " Batas 3 kali percobaan tercapai, verifikasi dikunci sementara 5 menit.";

  if (parsed.data.useRecoveryCode) {
    const recovery = verifyAndConsumeRecoveryCode(
      row.id,
      parsed.data.code,
      row.totp_recovery_hashes
    );
    if (!recovery.valid) {
      logAdminAction(row.email, "LOGIN_2FA_FAILED", "recovery_code", ip);
      return NextResponse.json(
        { error: `Backup code tidak valid atau sudah terpakai.${remainingNote}` },
        { status: 401 }
      );
    }

    db.prepare(
      `UPDATE admin_users SET totp_recovery_hashes = ? WHERE id = ?`
    ).run(recovery.remainingHashesJson, row.id);

    clearPersistentRateLimit(otpKey);
    clearPersistentRateLimit(ipKey);
    const user = await issueAdminSessionForUser(
      row.id,
      ip,
      ua,
      "LOGIN_2FA_RECOVERY_SUCCESS"
    );
    return NextResponse.json({
      ok: true,
      user,
      recoveryRemaining: recovery.remainingCount,
    });
  }

  const secret = decryptTotpSecret(row.totp_secret_enc);
  if (!secret) {
    logAdminAction(row.email, "LOGIN_2FA_DECRYPT_ERROR", "admin_portal", ip);
    return NextResponse.json(
      {
        error:
          "Kunci 2FA tidak dapat didekripsi (kemungkinan SESSION_SECRET berubah). Jalankan skrip reset-2fa di server.",
      },
      { status: 500 }
    );
  }

  const check = verifyTotpCode(secret, parsed.data.code, row.totp_last_step);
  if (!check.valid || check.matchedStep === null) {
    logAdminAction(
      row.email,
      "LOGIN_2FA_FAILED",
      check.replayed ? "totp_replayed" : "totp_invalid",
      ip
    );
    const reason = check.replayed
      ? "Kode OTP ini baru saja digunakan. Tunggu kode 6 digit berikutnya di Google Authenticator."
      : check.clockSkewDetected
        ? "Terdeteksi selisih waktu (>30 detik) antara jam perangkat/server dan Google Authenticator."
        : "Kode OTP 6 digit tidak valid atau sudah kedaluwarsa.";
    return NextResponse.json(
      { error: `${reason}${remainingNote}` },
      { status: 401 }
    );
  }

  db.prepare(`UPDATE admin_users SET totp_last_step = ? WHERE id = ?`).run(
    check.matchedStep,
    row.id
  );

  clearPersistentRateLimit(otpKey);
  clearPersistentRateLimit(ipKey);
  const user = await issueAdminSessionForUser(
    row.id,
    ip,
    ua,
    "LOGIN_2FA_SUCCESS"
  );
  return NextResponse.json({ ok: true, user });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  await clear2faChallengeCookie();
  return NextResponse.json({ ok: true });
}

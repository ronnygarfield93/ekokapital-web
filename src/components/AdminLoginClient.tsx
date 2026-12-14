"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, ShieldCheck, Smartphone, Volume2, VolumeX } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function AdminLoginClient() {
  const router = useRouter();
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challengeEmail, setChallengeEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const failAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ek_admin_login_sound");
      if (saved === "off") {
        setSoundEnabled(false);
      }
    } catch {
      // Ignore storage errors
    }
    return () => {
      if (failAudioRef.current) {
        failAudioRef.current.pause();
        failAudioRef.current = null;
      }
    };
  }, []);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next && failAudioRef.current) {
        failAudioRef.current.pause();
        failAudioRef.current.currentTime = 0;
      }
      try {
        localStorage.setItem("ek_admin_login_sound", next ? "on" : "off");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const playLoginFailSound = () => {
    if (!soundEnabled) return;
    try {
      if (!failAudioRef.current) {
        failAudioRef.current = new Audio("/sounds/login-failed.mp3");
      }
      failAudioRef.current.currentTime = 0;
      void failAudioRef.current.play().catch(() => {
        // Ignore browser autoplay restrictions
      });
    } catch {
      // Ignore audio errors
    }
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        playLoginFailSound();
        setError(json.error || "Login gagal.");
      } else if (json.requires2fa) {
        setChallengeEmail(json.email || email);
        setPassword("");
        setOtpCode("");
        setUseRecoveryCode(false);
        setStep("otp");
      } else {
        router.refresh();
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: otpCode,
          useRecoveryCode,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        playLoginFailSound();
        setError(json.error || "Verifikasi 2FA gagal.");
        if (json.expired) {
          setStep("credentials");
          setOtpCode("");
        }
      } else {
        router.refresh();
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCredentials = async () => {
    setError(null);
    setOtpCode("");
    setUseRecoveryCode(false);
    setStep("credentials");
    try {
      await fetch("/api/admin/login/verify-2fa", { method: "DELETE" });
    } catch {
      // Ignore cleanup error
    }
  };

  return (
    <div className="bg-eko-hero flex min-h-screen flex-col items-center justify-center px-4 py-12 text-white">
      <div className="eko-liquid-hero-sheen pointer-events-none fixed inset-0" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo variant="light" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            Admin Management Portal
          </p>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white p-7 text-slate-900 shadow-2xl sm:p-8">
          <div className="flex items-center justify-between gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                {step === "otp" ? (
                  <Smartphone className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
              <div>
                <h1 className="text-lg font-bold text-navy-900">
                  {step === "otp"
                    ? "Verifikasi 2FA (Authenticator)"
                    : "Masuk Panel Admin"}
                </h1>
                <p className="text-xs text-slate-500">
                  {step === "otp"
                    ? `Masukkan kode keamanan untuk ${challengeEmail}`
                    : "Akses khusus staf berwenang PT Ekokapital Sekuritas"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Matikan efek suara" : "Nyalakan efek suara"}
              title={soundEnabled ? "Efek suara: ON (klik untuk matikan)" : "Efek suara: OFF (klik untuk nyalakan)"}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                soundEnabled
                  ? "border-navy-200 bg-navy-50 text-navy-800 hover:bg-navy-100"
                  : "border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-navy-700" />
                  <span>ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                  <span>OFF</span>
                </>
              )}
            </button>
          </div>

          {step === "credentials" ? (
            <form
              onSubmit={handleCredentialsSubmit}
              autoComplete="off"
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="portal-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Email Admin
                </label>
                <input
                  id="portal-email"
                  name="portal_email_entry"
                  type="email"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="portal-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Kata Sandi
                </label>
                <input
                  id="portal-password"
                  name="portal_pass_entry"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-500/20"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-navy-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-700 disabled:opacity-60"
              >
                {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleOtpSubmit}
              autoComplete="off"
              className="mt-6 space-y-4"
            >
              <div className="rounded-xl border border-navy-100 bg-navy-50/60 px-3.5 py-2.5 text-xs text-navy-800">
                {useRecoveryCode ? (
                  <span>
                    Masukkan salah satu <strong>Backup Code</strong> (format{" "}
                    <code className="font-mono font-bold">XXXX-XXXX</code>). Setiap backup code hanya dapat dipakai 1 kali.
                  </span>
                ) : (
                  <span>
                    Buka aplikasi <strong>Google Authenticator</strong> di ponsel Anda dan masukkan kode 6 digit yang tampil.
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="portal-otp"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {useRecoveryCode ? "Backup Code Darurat" : "Kode OTP 6 Digit"}
                </label>
                {useRecoveryCode ? (
                  <input
                    id="portal-otp"
                    name="portal_recovery_entry"
                    type="text"
                    required
                    autoFocus
                    autoComplete="off"
                    maxLength={12}
                    placeholder="XXXX-XXXX"
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-center font-mono text-lg font-bold tracking-[0.2em] text-navy-900 outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-500/20"
                  />
                ) : (
                  <input
                    id="portal-otp"
                    name="portal_otp_entry"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-navy-900 outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-500/20"
                  />
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading ||
                  (!useRecoveryCode && otpCode.length !== 6) ||
                  (useRecoveryCode && otpCode.replace(/-/g, "").length < 8)
                }
                className="w-full rounded-xl bg-navy-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-700 disabled:opacity-60"
              >
                {loading ? "Memverifikasi Kode..." : "Verifikasi & Masuk"}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setUseRecoveryCode((v) => !v);
                    setOtpCode("");
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:text-navy-900"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {useRecoveryCode
                    ? "Gunakan kode Google Authenticator"
                    : "Gunakan Backup Code"}
                </button>

                <button
                  type="button"
                  onClick={handleBackToCredentials}
                  className="font-medium text-slate-500 hover:text-slate-700"
                >
                  Kembali
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Dilindungi enkripsi Scrypt, 2FA Google Authenticator (TOTP), sesi HttpOnly, pembatasan percobaan login, &amp; pencatatan audit.
            </span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-200 transition hover:text-gold-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Website Utama
          </Link>
        </div>
      </div>
    </div>
  );
}

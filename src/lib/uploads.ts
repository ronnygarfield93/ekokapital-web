import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { verifyFileMagicBytes } from "./security";

const BYTES_PER_MB = 1024 * 1024;
const SAMPLE_WINDOW_BYTES = 4096;

function parseEnvLimitMb(raw: string | undefined, fallbackMb: number): number {
  const num = Number(raw?.trim());
  if (!Number.isFinite(num) || num < 1) return fallbackMb;
  return Math.min(Math.floor(num), 2048);
}

export interface UploadLimits {
  maxPdfMb: number;
  maxImageMb: number;
  maxInstallerMb: number;
  maxPdfBytes: number;
  maxImageBytes: number;
  maxInstallerBytes: number;
}

export function getUploadLimits(): UploadLimits {
  const maxPdfMb = parseEnvLimitMb(process.env.MAX_PDF_MB, 20);
  const maxImageMb = parseEnvLimitMb(process.env.MAX_IMAGE_MB, 5);
  const maxInstallerMb = parseEnvLimitMb(process.env.MAX_INSTALLER_MB, 350);

  return {
    maxPdfMb,
    maxImageMb,
    maxInstallerMb,
    maxPdfBytes: maxPdfMb * BYTES_PER_MB,
    maxImageBytes: maxImageMb * BYTES_PER_MB,
    maxInstallerBytes: maxInstallerMb * BYTES_PER_MB,
  };
}

export function getUploadsDir(): string {
  const configured = process.env.UPLOADS_DIR || "./uploads";
  const resolved = path.isAbsolute(configured)
    ? configured
    : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }
  return resolved;
}

export function sanitizeDownloadFilename(
  rawName: string,
  verifiedExt: string
): string {
  const baseOnly = path.basename(rawName || "").trim();
  const withoutExt = baseOnly.replace(/\.[^.]+$/, "");
  const cleaned = withoutExt
    .replace(/[\r\n\t\x00-\x1f<>:"/\\|?*;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
  const safeBase = cleaned || "dokumen-ekokapital";
  return `${safeBase}${verifiedExt}`;
}

function safeUnlink(targetPath: string): void {
  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export async function saveSecureUpload(
  file: File,
  kind: "pdf" | "image" | "installer"
): Promise<{
  filename: string;
  originalFilename: string;
  url: string;
  mime: string;
  ext: string;
  sizeBytes: number;
}> {
  const limits = getUploadLimits();
  const maxBytes =
    kind === "pdf"
      ? limits.maxPdfBytes
      : kind === "installer"
        ? limits.maxInstallerBytes
        : limits.maxImageBytes;
  const maxMb =
    kind === "pdf"
      ? limits.maxPdfMb
      : kind === "installer"
        ? limits.maxInstallerMb
        : limits.maxImageMb;

  const sizeErrorMessage =
    kind === "pdf"
      ? `Ukuran file PDF harus antara 1 byte hingga ${maxMb} MB.`
      : kind === "installer"
        ? `Ukuran file installer harus antara 1 byte hingga ${maxMb} MB.`
        : `Ukuran file gambar harus antara 1 byte hingga ${maxMb} MB.`;

  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(sizeErrorMessage);
  }

  // Stream file directly to temporary file on disk to avoid duplicating 350MB+ buffers in RAM.
  // Keep only the first 4 KB and last 4 KB in memory for magic-byte verification.
  const uploadsDir = getUploadsDir();
  const tmpPath = path.join(
    uploadsDir,
    `.tmp-${Date.now()}-${crypto.randomUUID()}`
  );

  const reader = file.stream().getReader();
  const writeStream = fs.createWriteStream(tmpPath);
  const headChunks: Buffer[] = [];
  let headBytes = 0;
  let tailBuf = Buffer.alloc(0);
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      const chunk = Buffer.from(value.buffer, value.byteOffset, value.byteLength);
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        throw new Error(sizeErrorMessage);
      }

      // Capture first 4 KB
      if (headBytes < SAMPLE_WINDOW_BYTES) {
        const needed = SAMPLE_WINDOW_BYTES - headBytes;
        const slice = chunk.length > needed ? chunk.subarray(0, needed) : chunk;
        headChunks.push(Buffer.from(slice));
        headBytes += slice.length;
      }

      // Maintain rolling last 4 KB
      if (chunk.length >= SAMPLE_WINDOW_BYTES) {
        tailBuf = Buffer.from(chunk.subarray(chunk.length - SAMPLE_WINDOW_BYTES));
      } else {
        const combined = Buffer.concat([tailBuf, chunk]);
        tailBuf =
          combined.length > SAMPLE_WINDOW_BYTES
            ? Buffer.from(combined.subarray(combined.length - SAMPLE_WINDOW_BYTES))
            : combined;
      }

      if (!writeStream.write(chunk)) {
        await new Promise<void>((resolve, reject) => {
          writeStream.once("drain", resolve);
          writeStream.once("error", reject);
        });
      }
    }

    await new Promise<void>((resolve, reject) => {
      writeStream.once("finish", resolve);
      writeStream.once("error", reject);
      writeStream.end();
    });
  } catch (err) {
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel error
    }
    writeStream.destroy();
    safeUnlink(tmpPath);
    throw err;
  }

  if (totalBytes <= 0) {
    safeUnlink(tmpPath);
    throw new Error(sizeErrorMessage);
  }

  const headBuf = Buffer.concat(headChunks);
  const check = verifyFileMagicBytes(headBuf, kind, file.name, tailBuf);

  if (!check.valid) {
    safeUnlink(tmpPath);
    throw new Error(
      kind === "pdf"
        ? "File tidak valid. Hanya dokumen PDF asli yang diizinkan."
        : kind === "installer"
          ? "File tidak valid. Hanya installer .exe, .msi, .zip, .dmg, atau .pkg asli yang diizinkan."
          : "File tidak valid. Hanya gambar PNG, JPG, atau WebP asli yang diizinkan."
    );
  }

  const safeName = `${Date.now()}-${crypto.randomUUID()}${check.ext}`;
  const originalFilename = sanitizeDownloadFilename(file.name, check.ext);
  const fullPath = path.join(uploadsDir, safeName);
  fs.renameSync(tmpPath, fullPath);

  return {
    filename: safeName,
    originalFilename,
    url: `/api/uploads/${safeName}`,
    mime: check.mime,
    ext: check.ext,
    sizeBytes: totalBytes,
  };
}

export function getChunkTempPath(uploadId: string): string | null {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uploadId)) {
    return null;
  }
  const uploadsDir = getUploadsDir();
  const target = path.resolve(uploadsDir, `.chunk-${uploadId.toLowerCase()}`);
  if (!target.startsWith(path.resolve(uploadsDir) + path.sep)) {
    return null;
  }
  return target;
}

export function pruneStaleChunkUploads(maxAgeMs = 30 * 60 * 1000): void {
  const uploadsDir = getUploadsDir();
  const cutoff = Date.now() - maxAgeMs;
  try {
    for (const entry of fs.readdirSync(uploadsDir)) {
      if (!entry.startsWith(".chunk-") && !entry.startsWith(".tmp-")) continue;
      const fullPath = path.join(uploadsDir, entry);
      try {
        const stat = fs.statSync(fullPath);
        if (stat.mtimeMs < cutoff) {
          fs.unlinkSync(fullPath);
        }
      } catch {
        // Ignore individual stat/unlink errors
      }
    }
  } catch {
    // Ignore readdir errors
  }
}

export function countActiveChunkUploads(): number {
  const uploadsDir = getUploadsDir();
  try {
    return fs
      .readdirSync(uploadsDir)
      .filter((entry) => entry.startsWith(".chunk-")).length;
  } catch {
    return 0;
  }
}

export function finalizeChunkedUpload(
  tmpPath: string,
  originalName: string,
  kind: "pdf" | "installer"
): {
  filename: string;
  originalFilename: string;
  url: string;
  mime: string;
  ext: string;
  sizeBytes: number;
} {
  const limits = getUploadLimits();
  const maxBytes = kind === "installer" ? limits.maxInstallerBytes : limits.maxPdfBytes;
  const maxMb = kind === "installer" ? limits.maxInstallerMb : limits.maxPdfMb;
  const sizeErrorMessage =
    kind === "installer"
      ? `Ukuran file installer harus antara 1 byte hingga ${maxMb} MB.`
      : `Ukuran file PDF harus antara 1 byte hingga ${maxMb} MB.`;

  if (!fs.existsSync(tmpPath)) {
    throw new Error("File sementara unggahan tidak ditemukan atau sudah kedaluwarsa. Silakan unggah ulang.");
  }

  let stat: fs.Stats;
  try {
    stat = fs.statSync(tmpPath);
  } catch {
    throw new Error("Gagal membaca file sementara unggahan.");
  }

  const totalBytes = stat.size;
  if (totalBytes <= 0 || totalBytes > maxBytes) {
    safeUnlink(tmpPath);
    throw new Error(sizeErrorMessage);
  }

  // Read ONLY first 4 KB and last 4 KB from disk (8 KB RAM total even for 350 MB file!)
  const headLen = Math.min(SAMPLE_WINDOW_BYTES, totalBytes);
  const tailLen = Math.min(SAMPLE_WINDOW_BYTES, totalBytes);
  const headBuf = Buffer.alloc(headLen);
  const tailBuf = Buffer.alloc(tailLen);

  const fd = fs.openSync(tmpPath, "r");
  try {
    fs.readSync(fd, headBuf, 0, headLen, 0);
    fs.readSync(fd, tailBuf, 0, tailLen, Math.max(0, totalBytes - tailLen));
  } finally {
    fs.closeSync(fd);
  }

  const check = verifyFileMagicBytes(headBuf, kind, originalName, tailBuf);
  if (!check.valid) {
    safeUnlink(tmpPath);
    throw new Error(
      kind === "installer"
        ? "File tidak valid. Hanya installer .exe, .msi, .zip, .dmg, atau .pkg asli yang diizinkan."
        : "File tidak valid. Hanya dokumen PDF asli yang diizinkan."
    );
  }

  const uploadsDir = getUploadsDir();
  const safeName = `${Date.now()}-${crypto.randomUUID()}${check.ext}`;
  const originalFilename = sanitizeDownloadFilename(originalName, check.ext);
  const fullPath = path.join(uploadsDir, safeName);
  fs.renameSync(tmpPath, fullPath);

  return {
    filename: safeName,
    originalFilename,
    url: `/api/uploads/${safeName}`,
    mime: check.mime,
    ext: check.ext,
    sizeBytes: totalBytes,
  };
}

export function resolveSafeUploadPath(filename: string): string | null {
  // Strict allowlist: digits, letters, hyphens, single extension
  if (!/^[a-zA-Z0-9-]+\.(pdf|png|jpg|webp|zip|exe|msi|dmg|pkg)$/.test(filename)) {
    return null;
  }
  const baseDir = getUploadsDir();
  const target = path.resolve(baseDir, filename);
  if (!target.startsWith(path.resolve(baseDir) + path.sep)) {
    return null;
  }
  if (!fs.existsSync(target)) {
    return null;
  }
  return target;
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Network,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type {
  AdminUser,
  AuditLogItem,
  DocumentCategory,
  DocumentItem,
  ExchangeHolidayCategory,
  ExchangeHolidayItem,
  NoticeItem,
  PostCategory,
  PostItem,
  SeasonalThemeKey,
  SeasonalThemeScope,
  SubmissionItem,
  SubmissionStatus,
  WppeStaffItem,
} from "@/lib/types";

type TabKey =
  | "overview"
  | "posts"
  | "documents"
  | "wppe"
  | "org_structure"
  | "seasonal_theme"
  | "notices"
  | "holidays"
  | "submissions"
  | "security";

interface AdminUploadLimits {
  maxPdfMb: number;
  maxImageMb: number;
  maxInstallerMb: number;
}

export function AdminDashboardClient({
  admin,
  uploadLimits = { maxPdfMb: 20, maxImageMb: 5, maxInstallerMb: 350 },
}: {
  admin: AdminUser;
  uploadLimits?: AdminUploadLimits;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [wppe, setWppe] = useState<WppeStaffItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [holidays, setHolidays] = useState<ExchangeHolidayItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Post form state
  const [postCat, setPostCat] = useState<PostCategory>("news");
  const [postTitleId, setPostTitleId] = useState("");
  const [postTitleEn, setPostTitleEn] = useState("");
  const [postExcerptId, setPostExcerptId] = useState("");
  const [postExcerptEn, setPostExcerptEn] = useState("");
  const [postContentId, setPostContentId] = useState("");
  const [postContentEn, setPostContentEn] = useState("");
  const [postDate, setPostDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  // Document form state
  const docFormRef = useRef<HTMLFormElement | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [editingDocCurrentUrl, setEditingDocCurrentUrl] = useState("");
  const [docSaving, setDocSaving] = useState(false);
  const [docUploadProgress, setDocUploadProgress] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [docFilterCat, setDocFilterCat] = useState<"all" | DocumentCategory>("all");
  const [docCat, setDocCat] = useState<DocumentCategory>("financial_report");
  const [docYear, setDocYear] = useState(String(new Date().getFullYear()));
  const [docTitleId, setDocTitleId] = useState("");
  const [docTitleEn, setDocTitleEn] = useState("");
  const [docDescId, setDocDescId] = useState("");
  const [docDescEn, setDocDescEn] = useState("");
  const [docUrl, setDocUrl] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docRemoveFile, setDocRemoveFile] = useState(false);

  // WPPE form state
  const wppeFormRef = useRef<HTMLFormElement | null>(null);
  const wppeFileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingWppeId, setEditingWppeId] = useState<number | null>(null);
  const [wppeSaving, setWppeSaving] = useState(false);
  const [wppeError, setWppeError] = useState<string | null>(null);
  const [wppeName, setWppeName] = useState("");
  const [wppeLicenseType, setWppeLicenseType] = useState("WPPE");
  const [wppeLicense, setWppeLicense] = useState("");
  const [wppePosId, setWppePosId] = useState("Equity Sales");
  const [wppePosEn, setWppePosEn] = useState("Equity Sales");
  const [wppeCurrentPhotoUrl, setWppeCurrentPhotoUrl] = useState<string | null>(null);
  const [wppePhotoFile, setWppePhotoFile] = useState<File | null>(null);
  const [wppePhotoPreviewUrl, setWppePhotoPreviewUrl] = useState<string | null>(null);
  const [wppeRemovePhoto, setWppeRemovePhoto] = useState(false);

  // Notice form state
  const noticeFormRef = useRef<HTMLFormElement | null>(null);
  const noticeFileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingNoticeId, setEditingNoticeId] = useState<number | null>(null);
  const [editingNoticeActive, setEditingNoticeActive] = useState(true);
  const [noticeCurrentImageUrl, setNoticeCurrentImageUrl] = useState<string | null>(null);
  const [noticeRemoveImage, setNoticeRemoveImage] = useState(false);
  const [noticeImageFile, setNoticeImageFile] = useState<File | null>(null);
  const [noticeSaving, setNoticeSaving] = useState(false);
  const [noticeError, setNoticeError] = useState<string | null>(null);
  const [noticeType, setNoticeType] = useState<"fraud_alert" | "announcement">(
    "fraud_alert"
  );
  const [noticeTitleId, setNoticeTitleId] = useState("");
  const [noticeTitleEn, setNoticeTitleEn] = useState("");
  const [noticeBodyId, setNoticeBodyId] = useState("");
  const [noticeBodyEn, setNoticeBodyEn] = useState("");
  const [noticeModal, setNoticeModal] = useState(true);

  // Exchange Holiday form state
  const [editingHolidayId, setEditingHolidayId] = useState<number | null>(null);
  const [holidayDate, setHolidayDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [holidayTitleId, setHolidayTitleId] = useState("");
  const [holidayTitleEn, setHolidayTitleEn] = useState("");
  const [holidayCategory, setHolidayCategory] =
    useState<ExchangeHolidayCategory>("national");
  const [holidayFilterYear, setHolidayFilterYear] = useState<string>("all");
  const [holidaySaving, setHolidaySaving] = useState(false);

  // Org structure chart state
  const orgFileInputRef = useRef<HTMLInputElement | null>(null);
  const [orgImageUrl, setOrgImageUrl] = useState("/images/struktur-organisasi.jpg");
  const [orgIsCustom, setOrgIsCustom] = useState(false);
  const [orgUpdatedAt, setOrgUpdatedAt] = useState<string | null>(null);
  const [orgSelectedFile, setOrgSelectedFile] = useState<File | null>(null);
  const [orgPreviewUrl, setOrgPreviewUrl] = useState<string | null>(null);
  const [orgSaving, setOrgSaving] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);

  // Seasonal theme state
  const [themeKey, setThemeKey] = useState<SeasonalThemeKey>("none");
  const [themeActiveNow, setThemeActiveNow] = useState<SeasonalThemeKey>("none");
  const [themeScope, setThemeScope] = useState<SeasonalThemeScope>("all");
  const [themeGreetingId, setThemeGreetingId] = useState("");
  const [themeGreetingEn, setThemeGreetingEn] = useState("");
  const [themeStartDate, setThemeStartDate] = useState("");
  const [themeEndDate, setThemeEndDate] = useState("");
  const [themeUpdatedAt, setThemeUpdatedAt] = useState<string | null>(null);
  const [themeSaving, setThemeSaving] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // 2FA (Google Authenticator) state
  const [twoFaEnabled, setTwoFaEnabled] = useState(admin.totp_enabled === 1);
  const [recoveryRemaining, setRecoveryRemaining] = useState(0);
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [setupQrDataUrl, setSetupQrDataUrl] = useState<string | null>(null);
  const [setupManualKey, setSetupManualKey] = useState<string | null>(null);
  const [twoFaConfirmPassword, setTwoFaConfirmPassword] = useState("");
  const [twoFaConfirmCode, setTwoFaConfirmCode] = useState("");
  const [newRecoveryCodes, setNewRecoveryCodes] = useState<string[] | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [twoFaManageMode, setTwoFaManageMode] = useState<null | "disable" | "regenerate">(null);
  const [twoFaManagePassword, setTwoFaManagePassword] = useState("");
  const [twoFaManageCode, setTwoFaManageCode] = useState("");
  const [twoFaError, setTwoFaError] = useState<string | null>(null);

  const flash = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setStatusMsg(null);
    } else {
      setStatusMsg(msg);
      setErrorMsg(null);
    }
  };

  const loadAll = useCallback(async () => {
    const [pRes, dRes, wRes, nRes, hRes, oRes, stRes, sRes, lRes, tRes] = await Promise.all([
      fetch("/api/admin/posts"),
      fetch("/api/admin/documents"),
      fetch("/api/admin/wppe"),
      fetch("/api/admin/notices"),
      fetch("/api/admin/holidays"),
      fetch("/api/admin/org-structure"),
      fetch("/api/admin/seasonal-theme"),
      fetch("/api/admin/submissions"),
      fetch("/api/admin/audit-logs"),
      fetch("/api/admin/2fa"),
    ]);

    if (pRes.status === 401) {
      window.location.href = "/portal-es-internal";
      return;
    }

    const [pJ, dJ, wJ, nJ, hJ, oJ, stJ, sJ, lJ, tJ] = await Promise.all([
      pRes.json(),
      dRes.json(),
      wRes.json(),
      nRes.json(),
      hRes.ok ? hRes.json() : Promise.resolve({ holidays: [] }),
      oRes.ok ? oRes.json() : Promise.resolve(null),
      stRes.ok ? stRes.json() : Promise.resolve(null),
      sRes.json(),
      lRes.json(),
      tRes.ok ? tRes.json() : Promise.resolve(null),
    ]);

    setPosts(pJ.posts || []);
    setDocuments(dJ.documents || []);
    setWppe(wJ.staff || []);
    setNotices(nJ.notices || []);
    setHolidays(hJ.holidays || []);
    if (oJ?.image_url) {
      setOrgImageUrl(oJ.image_url);
      setOrgIsCustom(Boolean(oJ.is_custom));
      setOrgUpdatedAt(oJ.updated_at || null);
    }
    if (stJ?.setting) {
      setThemeKey(stJ.setting.theme || "none");
      setThemeActiveNow(stJ.active_theme || "none");
      setThemeScope(stJ.setting.scope || "all");
      setThemeGreetingId(stJ.setting.greeting_id || "");
      setThemeGreetingEn(stJ.setting.greeting_en || "");
      setThemeStartDate(stJ.setting.start_date || "");
      setThemeEndDate(stJ.setting.end_date || "");
      setThemeUpdatedAt(stJ.setting.updated_at || null);
    }
    setSubmissions(sJ.submissions || []);
    setAuditLogs(lJ.logs || []);
    if (tJ) {
      setTwoFaEnabled(Boolean(tJ.enabled));
      setRecoveryRemaining(Number(tJ.recoveryRemaining || 0));
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/portal-es-internal";
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: postCat,
        title_id: postTitleId,
        title_en: postTitleEn || postTitleId,
        excerpt_id: postExcerptId,
        excerpt_en: postExcerptEn || postExcerptId,
        content_id: postContentId,
        content_en: postContentEn || postContentId,
        published: true,
        published_at: postDate,
      }),
    });
    const j = await res.json();
    if (!res.ok) return flash(j.error || "Gagal menyimpan artikel.", true);
    setPostTitleId("");
    setPostTitleEn("");
    setPostExcerptId("");
    setPostExcerptEn("");
    setPostContentId("");
    setPostContentEn("");
    flash("Artikel berhasil dipublikasikan!");
    loadAll();
  };

  const handleDeletePost = async (id: number) => {
    if (!confirm("Hapus artikel ini secara permanen?")) return;
    await fetch(`/api/admin/posts?id=${id}`, { method: "DELETE" });
    flash("Artikel dihapus.");
    loadAll();
  };

  const uploadFormDataWithProgress = (
    url: string,
    method: "POST" | "PUT",
    formData: FormData,
    onProgress?: (loaded: number, total: number) => void
  ): Promise<{ ok: boolean; status: number; data: Record<string, unknown>; errorMessage?: string }> =>
    new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);
      xhr.withCredentials = true;
      xhr.timeout = 15 * 60 * 1000; // 15 menit untuk file installer berukuran besar (hingga 350MB+)

      if (onProgress) {
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            onProgress(evt.loaded, evt.total);
          }
        };
      }

      xhr.onload = () => {
        let parsed: Record<string, unknown> = {};
        try {
          parsed = xhr.responseText ? JSON.parse(xhr.responseText) : {};
        } catch {
          parsed = {};
        }
        const ok = xhr.status >= 200 && xhr.status < 300;
        if (ok) {
          resolve({ ok: true, status: xhr.status, data: parsed });
          return;
        }
        const apiError = typeof parsed.error === "string" ? parsed.error : null;
        let fallback = `Gagal memproses permintaan (HTTP ${xhr.status}).`;
        if (xhr.status === 413) {
          fallback =
            "Ukuran file melebihi batas upload server/hosting (HTTP 413). Pastikan ukuran file sesuai batas server.";
        } else if (xhr.status === 401) {
          fallback =
            "Sesi login admin telah berakhir (HTTP 401). Silakan refresh halaman dan masuk kembali.";
        } else if (xhr.status === 403) {
          fallback =
            "Akses unggah ditolak oleh server atau firewall (HTTP 403). Coba refresh halaman lalu ulangi.";
        } else if (xhr.status >= 500) {
          fallback = `Server mengalami kendala saat memproses file (HTTP ${xhr.status}). Coba ulangi beberapa saat lagi.`;
        }
        resolve({
          ok: false,
          status: xhr.status,
          data: parsed,
          errorMessage: apiError || fallback,
        });
      };

      xhr.onerror = () => {
        resolve({
          ok: false,
          status: 0,
          data: {},
          errorMessage:
            "Gagal terhubung ke server saat mengunggah file. Pastikan server aktif dan koneksi internet stabil, lalu coba lagi.",
        });
      };

      xhr.ontimeout = () => {
        resolve({
          ok: false,
          status: 0,
          data: {},
          errorMessage:
            "Waktu unggah habis (timeout > 15 menit). Periksa koneksi jaringan Anda lalu coba lagi.",
        });
      };

      xhr.onabort = () => {
        resolve({
          ok: false,
          status: 0,
          data: {},
          errorMessage: "Proses unggah dibatalkan.",
        });
      };

      xhr.send(formData);
    });

  const resetDocForm = () => {
    setEditingDocId(null);
    setEditingDocCurrentUrl("");
    setDocCat("financial_report");
    setDocYear(String(new Date().getFullYear()));
    setDocTitleId("");
    setDocTitleEn("");
    setDocDescId("");
    setDocDescEn("");
    setDocUrl("");
    setDocFile(null);
    setDocRemoveFile(false);
    setDocError(null);
    setDocUploadProgress(null);
    if (docFileInputRef.current) {
      docFileInputRef.current.value = "";
    }
  };

  const startEditDoc = (doc: DocumentItem) => {
    setEditingDocId(doc.id);
    setEditingDocCurrentUrl(doc.file_url);
    setDocCat(doc.category);
    setDocYear(doc.year ? String(doc.year) : "");
    setDocTitleId(doc.title_id);
    setDocTitleEn(doc.title_en);
    setDocDescId(doc.description_id || "");
    setDocDescEn(doc.description_en || "");
    setDocUrl(doc.file_url);
    setDocFile(null);
    setDocRemoveFile(false);
    setDocError(null);
    setDocUploadProgress(null);
    if (docFileInputRef.current) {
      docFileInputRef.current.value = "";
    }
    setStatusMsg(null);
    setErrorMsg(null);
    docFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);

    const maxMb =
      docCat === "etop_desktop" ? uploadLimits.maxInstallerMb : uploadLimits.maxPdfMb;
    const maxBytes = maxMb * 1024 * 1024;
    if (docFile && docFile.size > maxBytes) {
      const msg =
        docCat === "etop_desktop"
          ? `Ukuran file terlalu besar (${(docFile.size / (1024 * 1024)).toFixed(1)} MB). Maksimal ${uploadLimits.maxInstallerMb} MB untuk installer.`
          : `Ukuran file PDF terlalu besar (${(docFile.size / (1024 * 1024)).toFixed(1)} MB). Maksimal ${uploadLimits.maxPdfMb} MB.`;
      setDocError(msg);
      flash(msg, true);
      return;
    }

    setDocSaving(true);
    setDocUploadProgress(docFile ? "Menyiapkan unggahan file..." : "Menyimpan perubahan...");
    try {
      const isEdit = editingDocId !== null;
      const CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB per bagian (hemat RAM VPS & anti 502/413)

      if (docFile && docFile.size > CHUNK_SIZE) {
        const uploadId =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now().toString(16).padStart(8, "0")}-0000-4000-8000-${Math.random()
                .toString(16)
                .slice(2, 14)
                .padEnd(12, "0")}`;
        const totalChunks = Math.ceil(docFile.size / CHUNK_SIZE);
        const totalMb = (docFile.size / (1024 * 1024)).toFixed(1);
        const uploadKind = docCat === "etop_desktop" ? "installer" : "pdf";

        const abortChunkSession = async () => {
          try {
            await fetch(
              `/api/admin/documents/upload-chunk?uploadId=${encodeURIComponent(uploadId)}`,
              { method: "DELETE" }
            );
          } catch {
            // Ignore cleanup failure
          }
        };

        for (let idx = 0; idx < totalChunks; idx++) {
          const start = idx * CHUNK_SIZE;
          const end = Math.min(docFile.size, start + CHUNK_SIZE);
          const chunkBlob = docFile.slice(start, end);
          const loadedBeforeMb = (start / (1024 * 1024)).toFixed(1);
          const pctBefore = Math.min(99, Math.round((start / docFile.size) * 100));
          setDocUploadProgress(
            `Mengunggah file... ${pctBefore}% — Bagian ${idx + 1}/${totalChunks} (${loadedBeforeMb} / ${totalMb} MB)`
          );

          const chunkRes = await fetch(
            `/api/admin/documents/upload-chunk?uploadId=${encodeURIComponent(
              uploadId
            )}&index=${idx}&total=${totalChunks}&kind=${uploadKind}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/octet-stream" },
              body: chunkBlob,
            }
          );

          let chunkJson: Record<string, unknown> = {};
          try {
            chunkJson = await chunkRes.json();
          } catch {
            chunkJson = {};
          }

          if (!chunkRes.ok) {
            await abortChunkSession();
            const msg =
              typeof chunkJson.error === "string"
                ? chunkJson.error
                : `Gagal mengunggah bagian ${idx + 1}/${totalChunks} (HTTP ${chunkRes.status}).`;
            setDocError(msg);
            flash(msg, true);
            return;
          }
        }

        setDocUploadProgress(
          `File terkirim (${totalMb} MB), memvalidasi format & menyimpan di server...`
        );

        const parsedYear = docYear.trim() ? Number(docYear.trim()) : null;
        const finishRes = await fetch("/api/admin/documents/upload-chunk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete",
            uploadId,
            fileName: docFile.name,
            id: isEdit ? editingDocId : null,
            category: docCat,
            year: Number.isInteger(parsedYear) ? parsedYear : null,
            title_id: docTitleId,
            title_en: docTitleEn || docTitleId,
            description_id: docDescId,
            description_en: docDescEn || docDescId,
          }),
        });

        let finishJson: Record<string, unknown> = {};
        try {
          finishJson = await finishRes.json();
        } catch {
          finishJson = {};
        }

        if (!finishRes.ok) {
          await abortChunkSession();
          const msg =
            typeof finishJson.error === "string"
              ? finishJson.error
              : `Gagal memvalidasi/menyimpan file di server (HTTP ${finishRes.status}).`;
          setDocError(msg);
          flash(msg, true);
          return;
        }

        resetDocForm();
        flash(
          isEdit
            ? "Data & file baru berhasil diperbarui!"
            : "Dokumen/aplikasi berhasil ditambahkan!"
        );
        loadAll();
        return;
      }

      const fd = new FormData();
      if (isEdit) {
        fd.append("_method", "PUT");
        fd.append("id", String(editingDocId));
      }
      fd.append("category", docCat);
      if (docYear.trim()) fd.append("year", docYear.trim());
      fd.append("title_id", docTitleId);
      fd.append("title_en", docTitleEn || docTitleId);
      fd.append("description_id", docDescId);
      fd.append("description_en", docDescEn || docDescId);
      if (docFile) {
        fd.append("file", docFile);
      } else if (isEdit && docRemoveFile) {
        fd.append("remove_file", "true");
      } else if (docUrl.trim()) {
        fd.append("file_url", docUrl.trim());
      }

      // Gunakan POST (dengan _method=PUT saat edit) agar kompatibel penuh dengan WAF/LiteSpeed cPanel
      const result = await uploadFormDataWithProgress(
        "/api/admin/documents",
        "POST",
        fd,
        docFile
          ? (loaded, total) => {
              const pct = Math.min(100, Math.round((loaded / total) * 100));
              const loadedMb = (loaded / (1024 * 1024)).toFixed(1);
              const totalMb = (total / (1024 * 1024)).toFixed(1);
              setDocUploadProgress(
                pct >= 100
                  ? `File terkirim (${totalMb} MB), memvalidasi & menyimpan di server...`
                  : `Mengunggah file... ${pct}% (${loadedMb} / ${totalMb} MB)`
              );
            }
          : undefined
      );

      if (!result.ok) {
        const msg = result.errorMessage || "Gagal menyimpan dokumen.";
        setDocError(msg);
        flash(msg, true);
        return;
      }

      const hadFile = Boolean(docFile);
      const removedFileOnly = isEdit && docRemoveFile && !hadFile;
      resetDocForm();
      flash(
        isEdit
          ? hadFile
            ? "Data & file baru berhasil diperbarui!"
            : removedFileOnly
              ? "File berhasil dihapus tanpa mengubah judul/deskripsi menu!"
              : "Perubahan dokumen/aplikasi berhasil disimpan!"
          : "Dokumen/aplikasi berhasil ditambahkan!"
      );
      loadAll();
    } catch {
      const msg = "Terjadi kesalahan tidak terduga saat menyimpan dokumen.";
      setDocError(msg);
      flash(msg, true);
    } finally {
      setDocSaving(false);
      setDocUploadProgress(null);
    }
  };

  const handleRemoveDocFile = async (doc: DocumentItem) => {
    if (
      !confirm(
        `Hapus file terunggah untuk "${doc.title_id}" saja?\n\nJudul, kategori, dan deskripsi menu tetap tersimpan dan Anda bisa mengunggah file pengganti kapan saja.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove-file", id: doc.id }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        return flash(j.error || "Gagal menghapus file dokumen.", true);
      }
      if (editingDocId === doc.id) {
        setEditingDocCurrentUrl("");
        setDocUrl("");
        setDocRemoveFile(false);
      }
      flash(`File untuk "${doc.title_id}" berhasil dihapus (isi menu tetap dipertahankan).`);
      loadAll();
    } catch {
      flash("Tidak dapat terhubung ke server saat menghapus file.", true);
    }
  };

  const handleDeleteDoc = async (id: number) => {
    if (!confirm("Hapus seluruh menu dokumen ini beserta filenya secara permanen?")) return;
    await fetch(`/api/admin/documents?id=${id}`, { method: "DELETE" });
    if (editingDocId === id) {
      resetDocForm();
    }
    flash("Dokumen dihapus.");
    loadAll();
  };

  const resetWppeForm = () => {
    setEditingWppeId(null);
    setWppeName("");
    setWppeLicenseType("WPPE");
    setWppeLicense("");
    setWppePosId("Equity Sales");
    setWppePosEn("Equity Sales");
    setWppeCurrentPhotoUrl(null);
    setWppeRemovePhoto(false);
    setWppeError(null);
    if (wppePhotoPreviewUrl) {
      URL.revokeObjectURL(wppePhotoPreviewUrl);
    }
    setWppePhotoFile(null);
    setWppePhotoPreviewUrl(null);
    if (wppeFileInputRef.current) {
      wppeFileInputRef.current.value = "";
    }
  };

  const handleWppePhotoFileChange = (file: File | null) => {
    setWppeError(null);
    if (wppePhotoPreviewUrl) {
      URL.revokeObjectURL(wppePhotoPreviewUrl);
    }
    setWppePhotoFile(file);
    setWppePhotoPreviewUrl(file ? URL.createObjectURL(file) : null);
    if (file) {
      setWppeRemovePhoto(false);
    }
  };

  const startEditWppe = (s: WppeStaffItem) => {
    setEditingWppeId(s.id);
    setWppeName(s.name);
    setWppeLicenseType(s.license_type || "WPPE");
    setWppeLicense(s.license_number === "-" ? "" : s.license_number || "");
    setWppePosId(s.position_id || "");
    setWppePosEn(s.position_en || "");
    setWppeCurrentPhotoUrl(s.photo_url || null);
    setWppeRemovePhoto(false);
    setWppeError(null);
    if (wppePhotoPreviewUrl) {
      URL.revokeObjectURL(wppePhotoPreviewUrl);
    }
    setWppePhotoFile(null);
    setWppePhotoPreviewUrl(null);
    if (wppeFileInputRef.current) {
      wppeFileInputRef.current.value = "";
    }
    setStatusMsg(null);
    setErrorMsg(null);
    wppeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSaveWppe = async (e: React.FormEvent) => {
    e.preventDefault();
    setWppeError(null);
    if (wppePhotoFile && wppePhotoFile.size > uploadLimits.maxImageMb * 1024 * 1024) {
      const msg = `Ukuran foto melebihi batas maksimal ${uploadLimits.maxImageMb} MB.`;
      setWppeError(msg);
      return flash(msg, true);
    }
    setWppeSaving(true);
    try {
      const isEdit = editingWppeId !== null;
      const fd = new FormData();
      if (isEdit) {
        fd.append("_method", "PUT");
        fd.append("id", String(editingWppeId));
      }
      fd.append("name", wppeName);
      fd.append("license_type", wppeLicenseType.trim() || "WPPE");
      fd.append("license_number", wppeLicense.trim());
      fd.append("position_id", wppePosId);
      fd.append("position_en", wppePosEn.trim() || wppePosId);
      fd.append("active", "true");
      if (wppePhotoFile) {
        fd.append("file", wppePhotoFile);
      } else if (wppeRemovePhoto) {
        fd.append("remove_photo", "true");
      }

      const result = await uploadFormDataWithProgress(
        "/api/admin/wppe",
        "POST",
        fd
      );
      if (!result.ok) {
        const msg =
          result.errorMessage ||
          (isEdit
            ? "Gagal memperbarui data karyawan WPPE."
            : "Gagal menambah karyawan WPPE.");
        setWppeError(msg);
        return flash(msg, true);
      }
      resetWppeForm();
      flash(
        isEdit
          ? "Data karyawan WPPE berhasil diperbarui!"
          : "Karyawan WPPE ditambahkan!"
      );
      loadAll();
    } catch {
      const msg = "Tidak dapat terhubung ke server.";
      setWppeError(msg);
      flash(msg, true);
    } finally {
      setWppeSaving(false);
    }
  };

  const handleDeleteWppe = async (id: number) => {
    if (!confirm("Hapus data karyawan WPPE ini?")) return;
    await fetch(`/api/admin/wppe?id=${id}`, { method: "DELETE" });
    if (editingWppeId === id) {
      resetWppeForm();
    }
    flash("Data WPPE dihapus.");
    loadAll();
  };

  const resetNoticeForm = () => {
    setEditingNoticeId(null);
    setEditingNoticeActive(true);
    setNoticeCurrentImageUrl(null);
    setNoticeRemoveImage(false);
    setNoticeImageFile(null);
    setNoticeError(null);
    setNoticeType("fraud_alert");
    setNoticeTitleId("");
    setNoticeTitleEn("");
    setNoticeBodyId("");
    setNoticeBodyEn("");
    setNoticeModal(true);
    if (noticeFileInputRef.current) {
      noticeFileInputRef.current.value = "";
    }
  };

  const startEditNotice = (n: NoticeItem) => {
    setEditingNoticeId(n.id);
    setEditingNoticeActive(n.active === 1);
    setNoticeCurrentImageUrl(n.image_url ?? null);
    setNoticeRemoveImage(false);
    setNoticeImageFile(null);
    setNoticeError(null);
    setNoticeType(n.type);
    setNoticeTitleId(n.title_id);
    setNoticeTitleEn(n.title_en);
    setNoticeBodyId(n.body_id);
    setNoticeBodyEn(n.body_en);
    setNoticeModal(n.show_as_modal === 1);
    if (noticeFileInputRef.current) {
      noticeFileInputRef.current.value = "";
    }
    setStatusMsg(null);
    setErrorMsg(null);
    noticeFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoticeError(null);
    const maxImgBytes = uploadLimits.maxImageMb * 1024 * 1024;
    if (noticeImageFile && noticeImageFile.size > maxImgBytes) {
      const msg = `Ukuran gambar terlalu besar (${(noticeImageFile.size / (1024 * 1024)).toFixed(1)} MB). Maksimal ${uploadLimits.maxImageMb} MB.`;
      setNoticeError(msg);
      flash(msg, true);
      return;
    }
    setNoticeSaving(true);
    try {
      const fd = new FormData();
      if (editingNoticeId !== null) {
        fd.append("id", String(editingNoticeId));
        fd.append("active", String(editingNoticeActive));
      } else {
        fd.append("active", "true");
      }
      fd.append("type", noticeType);
      fd.append("title_id", noticeTitleId);
      fd.append("title_en", noticeTitleEn || noticeTitleId);
      fd.append("body_id", noticeBodyId);
      fd.append("body_en", noticeBodyEn || noticeBodyId);
      fd.append("show_as_modal", String(noticeModal));
      if (noticeImageFile) {
        fd.append("file", noticeImageFile);
      } else if (noticeRemoveImage) {
        fd.append("remove_image", "true");
      }

      const isEdit = editingNoticeId !== null;
      const result = await uploadFormDataWithProgress(
        "/api/admin/notices",
        isEdit ? "PUT" : "POST",
        fd
      );
      if (!result.ok) {
        const msg = result.errorMessage || "Gagal menyimpan pengumuman.";
        setNoticeError(msg);
        flash(msg, true);
        return;
      }
      resetNoticeForm();
      flash(
        isEdit
          ? "Pengumuman / Banner berhasil diperbarui!"
          : "Pengumuman / Banner baru berhasil diaktifkan!"
      );
      loadAll();
    } catch {
      const msg = "Terjadi kesalahan saat menyimpan pengumuman.";
      setNoticeError(msg);
      flash(msg, true);
    } finally {
      setNoticeSaving(false);
    }
  };

  const handleToggleNotice = async (n: NoticeItem) => {
    await fetch("/api/admin/notices", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: n.id,
        type: n.type,
        title_id: n.title_id,
        title_en: n.title_en,
        body_id: n.body_id,
        body_en: n.body_en,
        cta_label_id: n.cta_label_id,
        cta_label_en: n.cta_label_en,
        cta_url: n.cta_url,
        image_url: n.image_url,
        show_as_modal: n.show_as_modal === 1,
        active: n.active !== 1,
      }),
    });
    flash("Status pengumuman diperbarui.");
    loadAll();
  };

  const handleDeleteNotice = async (id: number) => {
    if (!confirm("Hapus pengumuman ini?")) return;
    await fetch(`/api/admin/notices?id=${id}`, { method: "DELETE" });
    if (editingNoticeId === id) {
      resetNoticeForm();
    }
    flash("Pengumuman dihapus.");
    loadAll();
  };

  const resetHolidayForm = () => {
    setEditingHolidayId(null);
    setHolidayDate(new Date().toISOString().slice(0, 10));
    setHolidayTitleId("");
    setHolidayTitleEn("");
    setHolidayCategory("national");
  };

  const startEditHoliday = (h: ExchangeHolidayItem) => {
    setEditingHolidayId(h.id);
    setHolidayDate(h.holiday_date);
    setHolidayTitleId(h.title_id);
    setHolidayTitleEn(h.title_en);
    setHolidayCategory(h.category);
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleSaveHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    setHolidaySaving(true);
    try {
      const isEdit = editingHolidayId !== null;
      const res = await fetch("/api/admin/holidays", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingHolidayId } : {}),
          holiday_date: holidayDate,
          title_id: holidayTitleId,
          title_en: holidayTitleEn || holidayTitleId,
          category: holidayCategory,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        return flash(j.error || "Gagal menyimpan jadwal libur bursa.", true);
      }
      resetHolidayForm();
      flash(
        isEdit
          ? "Jadwal libur bursa berhasil diperbarui!"
          : "Hari libur bursa baru berhasil ditambahkan!"
      );
      loadAll();
    } catch {
      flash("Tidak dapat terhubung ke server.", true);
    } finally {
      setHolidaySaving(false);
    }
  };

  const handleDeleteHoliday = async (id: number) => {
    if (!confirm("Hapus tanggal libur bursa ini?")) return;
    const res = await fetch(`/api/admin/holidays?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return flash(j.error || "Gagal menghapus jadwal libur bursa.", true);
    }
    if (editingHolidayId === id) {
      resetHolidayForm();
    }
    flash("Jadwal libur bursa dihapus.");
    loadAll();
  };

  const handleOrgFileChange = (file: File | null) => {
    setOrgError(null);
    if (orgPreviewUrl) {
      URL.revokeObjectURL(orgPreviewUrl);
    }
    setOrgSelectedFile(file);
    setOrgPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleUploadOrgStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgSelectedFile) {
      setOrgError("Pilih file gambar Struktur Organisasi terlebih dahulu.");
      return;
    }
    if (orgSelectedFile.size > uploadLimits.maxImageMb * 1024 * 1024) {
      const msg = `Ukuran gambar melebihi batas maksimal ${uploadLimits.maxImageMb} MB.`;
      setOrgError(msg);
      flash(msg, true);
      return;
    }

    setOrgSaving(true);
    setOrgError(null);
    try {
      const fd = new FormData();
      fd.append("file", orgSelectedFile);
      const result = await uploadFormDataWithProgress(
        "/api/admin/org-structure",
        "POST",
        fd
      );
      if (!result.ok) {
        const msg =
          result.errorMessage || "Gagal mengunggah gambar Struktur Organisasi.";
        setOrgError(msg);
        flash(msg, true);
        return;
      }
      if (orgPreviewUrl) {
        URL.revokeObjectURL(orgPreviewUrl);
      }
      setOrgSelectedFile(null);
      setOrgPreviewUrl(null);
      if (orgFileInputRef.current) {
        orgFileInputRef.current.value = "";
      }
      flash("Gambar Struktur Organisasi berhasil diperbarui!");
      loadAll();
    } catch {
      const msg = "Terjadi kesalahan saat mengunggah gambar Struktur Organisasi.";
      setOrgError(msg);
      flash(msg, true);
    } finally {
      setOrgSaving(false);
    }
  };

  const handleResetOrgStructure = async () => {
    if (
      !confirm(
        "Kembalikan gambar Struktur Organisasi ke gambar bawaan awal? Gambar yang diunggah sebelumnya akan dihapus."
      )
    ) {
      return;
    }
    setOrgSaving(true);
    setOrgError(null);
    try {
      const res = await fetch("/api/admin/org-structure", { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = j.error || "Gagal mereset gambar Struktur Organisasi.";
        setOrgError(msg);
        return flash(msg, true);
      }
      flash("Struktur Organisasi dikembalikan ke gambar bawaan.");
      loadAll();
    } catch {
      flash("Tidak dapat terhubung ke server.", true);
    } finally {
      setOrgSaving(false);
    }
  };

  const handleUpdateSubmissionStatus = async (
    id: number,
    status: SubmissionStatus,
    adminNotes: string
  ) => {
    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, admin_notes: adminNotes }),
    });
    flash("Status tiket berhasil diperbarui.");
    loadAll();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const j = await res.json();
    if (!res.ok) return flash(j.error || "Gagal mengubah kata sandi.", true);
    setCurrentPassword("");
    setNewPassword("");
    flash("Kata sandi admin berhasil diperbarui!");
    router.refresh();
  };

  const handleCopyText = async (text: string, target: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2000);
    } catch {
      flash("Gagal menyalin ke clipboard. Silakan salin manual.", true);
    }
  };

  const handleStart2faSetup = async () => {
    setTwoFaError(null);
    setTwoFaLoading(true);
    try {
      const res = await fetch("/api/admin/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup" }),
      });
      const j = await res.json();
      if (!res.ok) {
        const msg = j.error || "Gagal memulai pengaturan 2FA.";
        setTwoFaError(msg);
        return flash(msg, true);
      }
      setSetupQrDataUrl(j.qrDataUrl || null);
      setSetupManualKey(j.manualKey || null);
      setTwoFaConfirmPassword("");
      setTwoFaConfirmCode("");
      setNewRecoveryCodes(null);
      flash("QR Code siap! Scan menggunakan aplikasi Google Authenticator lalu masukkan kode 6 digit.");
    } catch {
      setTwoFaError("Tidak dapat terhubung ke server.");
      flash("Tidak dapat terhubung ke server.", true);
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleConfirm2faSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError(null);
    setTwoFaLoading(true);
    try {
      const res = await fetch("/api/admin/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          currentPassword: twoFaConfirmPassword,
          code: twoFaConfirmCode,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        const msg = j.error || "Gagal mengaktifkan 2FA.";
        setTwoFaError(msg);
        return flash(msg, true);
      }
      setTwoFaEnabled(true);
      setRecoveryRemaining(Number(j.recoveryRemaining || 0));
      setNewRecoveryCodes(Array.isArray(j.recoveryCodes) ? j.recoveryCodes : null);
      setSetupQrDataUrl(null);
      setSetupManualKey(null);
      setTwoFaConfirmPassword("");
      setTwoFaConfirmCode("");
      flash("Google Authenticator 2FA berhasil diaktifkan! Simpan 8 Backup Code di bawah ini di tempat aman.");
      loadAll();
      router.refresh();
    } catch {
      setTwoFaError("Tidak dapat terhubung ke server.");
      flash("Tidak dapat terhubung ke server.", true);
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleManage2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFaManageMode) return;
    setTwoFaError(null);
    setTwoFaLoading(true);
    try {
      const action =
        twoFaManageMode === "disable" ? "disable" : "regenerate-recovery";
      const res = await fetch("/api/admin/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          currentPassword: twoFaManagePassword,
          code: twoFaManageCode,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        const msg = j.error || "Gagal memproses pengaturan 2FA.";
        setTwoFaError(msg);
        return flash(msg, true);
      }
      setTwoFaManagePassword("");
      setTwoFaManageCode("");
      setTwoFaManageMode(null);

      if (action === "disable") {
        setTwoFaEnabled(false);
        setRecoveryRemaining(0);
        setNewRecoveryCodes(null);
        flash("Google Authenticator 2FA telah dinonaktifkan.");
      } else {
        setRecoveryRemaining(Number(j.recoveryRemaining || 0));
        setNewRecoveryCodes(Array.isArray(j.recoveryCodes) ? j.recoveryCodes : null);
        flash("8 Backup Code baru berhasil dibuat! Backup code lama sudah tidak berlaku.");
      }
      loadAll();
      router.refresh();
    } catch {
      flash("Tidak dapat terhubung ke server.", true);
    } finally {
      setTwoFaLoading(false);
    }
  };

  const DEFAULT_GREETINGS: Record<
    Exclude<SeasonalThemeKey, "none">,
    { id: string; en: string }
  > = {
    christmas: {
      id: "Selamat Hari Natal 2026 & Menyongsong Tahun Baru 2027 — PT Ekokapital Sekuritas",
      en: "Merry Christmas 2026 & Happy New Year 2027 — PT Ekokapital Sekuritas",
    },
    independence: {
      id: "Dirgahayu Kemerdekaan Republik Indonesia (17 Agustus) — PT Ekokapital Sekuritas",
      en: "Happy Indonesian Independence Day (17 August) — PT Ekokapital Sekuritas",
    },
  };

  const handleSelectThemeCard = (next: SeasonalThemeKey) => {
    setThemeKey(next);
    if (next === "none") return;
    const allDefaultsId = Object.values(DEFAULT_GREETINGS).map((g) => g.id);
    const allDefaultsEn = Object.values(DEFAULT_GREETINGS).map((g) => g.en);
    if (!themeGreetingId.trim() || allDefaultsId.includes(themeGreetingId.trim())) {
      setThemeGreetingId(DEFAULT_GREETINGS[next].id);
    }
    if (!themeGreetingEn.trim() || allDefaultsEn.includes(themeGreetingEn.trim())) {
      setThemeGreetingEn(DEFAULT_GREETINGS[next].en);
    }
  };

  const saveSeasonalThemePayload = async (override?: Partial<{
    theme: SeasonalThemeKey;
    scope: SeasonalThemeScope;
    greeting_id: string;
    greeting_en: string;
    start_date: string;
    end_date: string;
  }>) => {
    setThemeSaving(true);
    try {
      const payload = {
        theme: override?.theme ?? themeKey,
        scope: override?.scope ?? themeScope,
        greeting_id: override?.greeting_id ?? themeGreetingId,
        greeting_en: override?.greeting_en ?? themeGreetingEn,
        start_date: override?.start_date ?? themeStartDate,
        end_date: override?.end_date ?? themeEndDate,
      };
      const res = await fetch("/api/admin/seasonal-theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        flash(json.error || "Gagal menyimpan pengaturan tema musiman.", true);
      } else {
        if (json.setting) {
          setThemeKey(json.setting.theme);
          setThemeActiveNow(json.active_theme);
          setThemeScope(json.setting.scope);
          setThemeGreetingId(json.setting.greeting_id || "");
          setThemeGreetingEn(json.setting.greeting_en || "");
          setThemeStartDate(json.setting.start_date || "");
          setThemeEndDate(json.setting.end_date || "");
          setThemeUpdatedAt(json.setting.updated_at || null);
        }
        flash(
          payload.theme === "none"
            ? "Tema musiman dinonaktifkan — website kembali ke tampilan normal."
            : "Pengaturan Tema Musiman berhasil disimpan dan langsung aktif di website."
        );
      }
    } catch {
      flash("Gagal terhubung ke server saat menyimpan tema musiman.", true);
    } finally {
      setThemeSaving(false);
    }
  };

  const handleSaveSeasonalTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSeasonalThemePayload();
  };

  const unreadCount = submissions.filter((s) => s.status === "new").length;

  const navItems: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { key: "overview", label: "Ringkasan", icon: LayoutDashboard },
    { key: "posts", label: "Berita & Edukasi", icon: FileText },
    { key: "documents", label: "Dokumen & Laporan PDF", icon: FileSpreadsheet },
    { key: "wppe", label: "Karyawan WPPE", icon: Users },
    { key: "org_structure", label: "Struktur Organisasi", icon: Network },
    { key: "seasonal_theme", label: "Tema Musiman", icon: Sparkles },
    { key: "notices", label: "Peringatan & Banner", icon: Bell },
    { key: "holidays", label: "Kalender Libur Bursa", icon: CalendarDays },
    { key: "submissions", label: "Kotak Masuk & WBS", icon: Inbox, badge: unreadCount },
    { key: "security", label: "Keamanan & Audit Log", icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Bar */}
      <header className="bg-eko-bar sticky top-0 z-30 border-b border-navy-800 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" compact />
            <span className="hidden rounded-md bg-gold-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-300 sm:inline-block">
              CMS Admin
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {twoFaEnabled && (
              <span className="hidden items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-emerald-300 sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" />
                2FA Aktif
              </span>
            )}
            <span className="hidden text-navy-200 md:inline">
              {admin.email}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-900 px-3 py-1.5 font-semibold text-white transition hover:border-gold-400"
            >
              Lihat Website
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/90 px-3 py-1.5 font-semibold text-white transition hover:bg-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {admin.must_change_password === 1 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm text-amber-950">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                <strong>Rekomendasi Keamanan:</strong> Anda masih menggunakan kata sandi awal (default). Segera ganti kata sandi di tab{" "}
                <strong>Keamanan &amp; Audit Log</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTab("security")}
              className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
            >
              Ganti Kata Sandi
            </button>
          </div>
        )}

        {statusMsg && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <nav className="space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setTab(item.key);
                      setStatusMsg(null);
                      setErrorMsg(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-navy-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? "text-gold-300" : "text-slate-500"}`} />
                      {item.label}
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-navy-950">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="space-y-6 lg:col-span-9">
            {/* OVERVIEW */}
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Total Artikel", value: posts.length, color: "text-navy-900" },
                    { label: "Dokumen PDF", value: documents.length, color: "text-navy-900" },
                    { label: "Karyawan WPPE", value: wppe.length, color: "text-navy-900" },
                    { label: "Tiket Baru (Kontak/WBS)", value: unreadCount, color: "text-gold-600" },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {c.label}
                      </p>
                      <p className={`mt-2 font-serif text-3xl font-bold ${c.color}`}>
                        {c.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <ShieldCheck className="h-5 w-5" />
                    <h2 className="font-bold text-navy-900">
                      Status Keamanan Platform Modern (Pengganti WordPress)
                    </h2>
                  </div>
                  <ul className="mt-4 grid gap-3 text-xs text-slate-700 sm:grid-cols-2">
                    <li className="rounded-xl bg-slate-50 p-3">
                      ✅ <strong>Zero WordPress / PHP Attack Surface:</strong> Tidak ada `/wp-admin`, `xmlrpc.php`, atau kebocoran user `/wp-json/wp/v2/users`.
                    </li>
                    <li className="rounded-xl bg-slate-50 p-3">
                      ✅ <strong>Validasi Upload PDF Magic-Bytes:</strong> Hanya file PDF asli (`%PDF-`) maksimal {uploadLimits.maxPdfMb}MB yang diterima sistem.
                    </li>
                    <li className="rounded-xl bg-slate-50 p-3">
                      ✅ <strong>HTTP Security Headers Aktif:</strong> CSP, HSTS, X-Frame-Options DENY, Nosniff, &amp; Same-Origin CSRF guard.
                    </li>
                    <li className="rounded-xl bg-slate-50 p-3">
                      ✅ <strong>Audit Trail Otomatis:</strong> Setiap login dan perubahan data dicatat lengkap beserta IP dan waktu.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* POSTS */}
            {tab === "posts" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreatePost}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                    <Plus className="h-5 w-5 text-gold-600" />
                    Tambah Berita / Pengumuman / Edukasi (ID &amp; EN)
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Kategori
                      </label>
                      <select
                        value={postCat}
                        onChange={(e) => setPostCat(e.target.value as PostCategory)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="news">Berita (News)</option>
                        <option value="announcement">Pengumuman (Announcement)</option>
                        <option value="education">Edukasi (Education)</option>
                        <option value="research">Riset (Research)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Tanggal Publikasi
                      </label>
                      <input
                        type="date"
                        required
                        value={postDate}
                        onChange={(e) => setPostDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Judul (Bahasa Indonesia) *
                      </label>
                      <input
                        type="text"
                        required
                        value={postTitleId}
                        onChange={(e) => setPostTitleId(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Title (English)
                      </label>
                      <input
                        type="text"
                        value={postTitleEn}
                        onChange={(e) => setPostTitleEn(e.target.value)}
                        placeholder="Opsional — otomatis mengikuti ID jika kosong"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Ringkasan (ID)
                      </label>
                      <input
                        type="text"
                        value={postExcerptId}
                        onChange={(e) => setPostExcerptId(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Excerpt (EN)
                      </label>
                      <input
                        type="text"
                        value={postExcerptEn}
                        onChange={(e) => setPostExcerptEn(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Isi Artikel (Bahasa Indonesia) *
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={postContentId}
                        onChange={(e) => setPostContentId(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Article Body (English)
                      </label>
                      <textarea
                        rows={5}
                        value={postContentEn}
                        onChange={(e) => setPostContentEn(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700"
                  >
                    Publikasikan Artikel
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-navy-900">
                    Daftar Artikel ({posts.length})
                  </h3>
                  <div className="mt-4 divide-y divide-slate-100">
                    {posts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="rounded bg-navy-50 px-2 py-0.5 font-bold uppercase text-navy-700">
                              {p.category}
                            </span>
                            <span className="text-slate-500">{p.published_at}</span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-navy-900">
                            {p.title_id}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePost(p.id)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* DOCUMENTS */}
            {tab === "documents" && (
              <div className="space-y-6">
                <form
                  ref={docFormRef}
                  onSubmit={handleSaveDoc}
                  className={`space-y-4 rounded-2xl border bg-white p-6 shadow-sm ${
                    editingDocId !== null
                      ? "border-gold-400 ring-1 ring-gold-300"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                      {editingDocId !== null ? (
                        <>
                          <Pencil className="h-5 w-5 text-gold-600" />
                          {docCat === "etop_desktop"
                            ? "Edit Aplikasi e-TOP Desktop & Ganti Installer"
                            : "Edit Dokumen & Ganti File PDF"}
                        </>
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-gold-600" />
                          Unggah Dokumen PDF / Installer e-TOP Desktop
                        </>
                      )}
                    </h2>
                    {editingDocId !== null && (
                      <button
                        type="button"
                        onClick={resetDocForm}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal Edit
                      </button>
                    )}
                  </div>

                  {editingDocId !== null && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                      <p className="font-semibold">
                        Sedang mengedit dokumen #{editingDocId}
                      </p>
                      <p className="mt-1 break-all text-amber-800">
                        File saat ini:{" "}
                        {editingDocCurrentUrl ? (
                          <span className="font-mono">{editingDocCurrentUrl}</span>
                        ) : (
                          <span className="font-semibold text-rose-700">
                            Belum ada file terunggah
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-amber-800">
                        {docCat === "etop_desktop"
                          ? "Pilih file installer baru (.exe / .msi / .zip / .dmg / .pkg) di bawah untuk mengganti/mengunggah file ke server, atau masukkan URL HTTPS."
                          : "Pilih file PDF baru di bawah untuk mengganti/mengunggah file ke server, atau biarkan kosong jika hanya ingin mengubah judul/kategori."}
                      </p>
                      {editingDocCurrentUrl && !docFile && (
                        <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700">
                          <input
                            type="checkbox"
                            checked={docRemoveFile}
                            onChange={(e) => {
                              setDocRemoveFile(e.target.checked);
                              if (e.target.checked) setDocUrl("");
                              else setDocUrl(editingDocCurrentUrl);
                            }}
                          />
                          Hapus file saat ini saja (tanpa mengubah isi kata-kata menu)
                        </label>
                      )}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Kategori Dokumen
                      </label>
                      <select
                        value={docCat}
                        onChange={(e) => setDocCat(e.target.value as DocumentCategory)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="financial_report">Laporan Perusahaan</option>
                        <option value="rups">RUPS</option>
                        <option value="gcg">Tata Kelola (GCG)</option>
                        <option value="form">Formulir Nasabah</option>
                        <option value="etop_manual">Panduan e-TOP (PDF)</option>
                        <option value="etop_desktop">Aplikasi e-TOP Desktop (Installer)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Tahun (Opsional)
                      </label>
                      <input
                        type="number"
                        value={docYear}
                        onChange={(e) => setDocYear(e.target.value)}
                        placeholder="2025"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Judul Dokumen (ID) *
                      </label>
                      <input
                        type="text"
                        required
                        value={docTitleId}
                        onChange={(e) => setDocTitleId(e.target.value)}
                        placeholder="Laporan Perusahaan / Keuangan Auditan 2025"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Document Title (EN)
                      </label>
                      <input
                        type="text"
                        value={docTitleEn}
                        onChange={(e) => setDocTitleEn(e.target.value)}
                        placeholder="Corporate / Audited Financial Report 2025"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Deskripsi Singkat (ID, Opsional)
                      </label>
                      <input
                        type="text"
                        value={docDescId}
                        onChange={(e) => setDocDescId(e.target.value)}
                        placeholder="Keterangan singkat dokumen..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Short Description (EN, Optional)
                      </label>
                      <input
                        type="text"
                        value={docDescEn}
                        onChange={(e) => setDocDescEn(e.target.value)}
                        placeholder="Brief document description..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {docCat === "etop_desktop"
                          ? editingDocId !== null
                            ? `Upload Ulang Installer Baru (.exe/.msi/.zip/.dmg/.pkg, Maks ${uploadLimits.maxInstallerMb}MB)`
                            : `Unggah File Installer (.exe/.msi/.zip/.dmg/.pkg, Maks ${uploadLimits.maxInstallerMb}MB)`
                          : editingDocId !== null
                            ? `Upload Ulang File PDF Baru (Opsional, Maks ${uploadLimits.maxPdfMb}MB)`
                            : `Unggah File PDF (Maks ${uploadLimits.maxPdfMb}MB)`}
                      </label>
                      <input
                        ref={docFileInputRef}
                        type="file"
                        accept={
                          docCat === "etop_desktop"
                            ? ".exe,.msi,.zip,.dmg,.pkg,application/zip,application/octet-stream"
                            : "application/pdf"
                        }
                        onChange={(e) => {
                          setDocFile(e.target.files?.[0] ?? null);
                          if (e.target.files?.[0]) setDocRemoveFile(false);
                        }}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
                      />
                      {docFile && (
                        <p className="mt-1 text-[11px] font-medium text-emerald-700">
                          File dipilih: {docFile.name} ({Math.max(1, Math.round(docFile.size / 1024))} KB)
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {editingDocId !== null
                          ? "URL File Saat Ini / URL HTTPS Pengganti"
                          : docCat === "etop_desktop"
                            ? "Atau URL Download Installer Eksternal (HTTPS)"
                            : "Atau URL PDF Eksternal (HTTPS)"}
                      </label>
                      <input
                        type="text"
                        value={docUrl}
                        onChange={(e) => setDocUrl(e.target.value)}
                        placeholder="https://... atau /api/uploads/..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {docError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                      {docError}
                    </div>
                  )}

                  {docUploadProgress && (
                    <div className="rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-xs font-semibold text-navy-800">
                      {docUploadProgress}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={docSaving}
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60"
                    >
                      {docSaving
                        ? docUploadProgress || "Menyimpan..."
                        : editingDocId !== null
                          ? "Simpan Perubahan Dokumen"
                          : "Simpan Dokumen"}
                    </button>
                    {editingDocId !== null && (
                      <button
                        type="button"
                        onClick={resetDocForm}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-navy-900">
                      Daftar Dokumen &amp; Aplikasi ({documents.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {(
                        [
                          ["all", "Semua"],
                          ["etop_desktop", "e-TOP Desktop"],
                          ["etop_manual", "Panduan e-TOP"],
                          ["financial_report", "Lap. Perusahaan"],
                          ["rups", "RUPS"],
                          ["gcg", "GCG"],
                          ["form", "Formulir"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setDocFilterCat(key)}
                          className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                            docFilterCat === key
                              ? "bg-navy-800 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100">
                    {documents
                      .filter((d) => docFilterCat === "all" || d.category === docFilterCat)
                      .map((d) => {
                      const hasFile = Boolean(d.file_url && d.file_url.trim());
                      const isLocal = hasFile && d.file_url.startsWith("/api/uploads/");
                      const isEditing = editingDocId === d.id;
                      return (
                        <div
                          key={d.id}
                          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl px-2 py-3 transition ${
                            isEditing ? "bg-gold-50/70 ring-1 ring-gold-300" : ""
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`rounded px-2 py-0.5 font-bold uppercase ${
                                  d.category === "etop_desktop"
                                    ? "bg-navy-100 text-navy-800"
                                    : "bg-gold-100 text-gold-800"
                                }`}
                              >
                                {d.category === "financial_report"
                                  ? "Laporan Perusahaan"
                                  : d.category === "etop_desktop"
                                    ? "e-TOP Desktop"
                                    : d.category === "etop_manual"
                                      ? "Panduan e-TOP"
                                      : d.category === "rups"
                                        ? "RUPS"
                                        : d.category === "gcg"
                                          ? "GCG"
                                          : d.category === "form"
                                            ? "Formulir"
                                            : d.category}
                              </span>
                              {d.year && <span className="font-mono">{d.year}</span>}
                              <span className="text-slate-400">{d.file_size}</span>
                              {!hasFile ? (
                                <span className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                                  Belum Ada File
                                </span>
                              ) : isLocal ? (
                                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  File Lokal
                                </span>
                              ) : (
                                <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                  URL Eksternal
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm font-bold text-navy-900">
                              {d.title_id}
                            </p>
                            {d.original_filename && (
                              <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                                Nama unduhan: <span className="font-mono">{d.original_filename}</span>
                              </p>
                            )}
                            {hasFile ? (
                              <p className="mt-0.5 truncate text-[11px] font-mono text-slate-400">
                                {d.file_url}
                              </p>
                            ) : (
                              <p className="mt-0.5 text-[11px] italic text-slate-400">
                                Belum ada file — tidak tampil di halaman publik sampai file baru diunggah.
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditDoc(d)}
                              className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-navy-50/60 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              {hasFile ? "Edit / Ganti File" : "Edit / Unggah File"}
                            </button>
                            {hasFile && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocFile(d)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                                  title="Hapus file saja tanpa menghapus judul & isi menu"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Hapus File
                                </button>
                                <a
                                  href={d.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-slate-50"
                                >
                                  Buka
                                </a>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(d.id)}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                              title="Hapus seluruh menu dokumen"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* WPPE */}
            {tab === "wppe" && (
              <div className="space-y-6">
                <form
                  ref={wppeFormRef}
                  onSubmit={handleSaveWppe}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                      {editingWppeId !== null ? (
                        <Pencil className="h-4 w-4 text-gold-600" />
                      ) : (
                        <Plus className="h-4 w-4 text-gold-600" />
                      )}
                      {editingWppeId !== null
                        ? "Edit Data Karyawan Berizin WPPE"
                        : "Tambah Karyawan Berizin WPPE"}
                    </h2>
                    {editingWppeId !== null && (
                      <button
                        type="button"
                        onClick={resetWppeForm}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal Edit
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        value={wppeName}
                        onChange={(e) => setWppeName(e.target.value)}
                        placeholder="Nama Lengkap *"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Jenis Izin
                      </label>
                      <input
                        type="text"
                        value={wppeLicenseType}
                        onChange={(e) => setWppeLicenseType(e.target.value)}
                        placeholder="WPPE"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Nomor Izin OJK (Opsional — boleh dikosongkan)
                      </label>
                      <input
                        type="text"
                        value={wppeLicense}
                        onChange={(e) => setWppeLicense(e.target.value)}
                        placeholder="Contoh: KEP-... (kosongkan jika tidak ditampilkan)"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Jabatan (ID) *
                      </label>
                      <input
                        type="text"
                        required
                        value={wppePosId}
                        onChange={(e) => setWppePosId(e.target.value)}
                        placeholder="Jabatan (ID)"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Position (EN — Opsional)
                      </label>
                      <input
                        type="text"
                        value={wppePosEn}
                        onChange={(e) => setWppePosEn(e.target.value)}
                        placeholder="Position (EN)"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Profile Photo Upload */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Foto Profil Karyawan (PNG / JPG / WebP, Maks {uploadLimits.maxImageMb} MB — Opsional)
                    </label>
                    <p className="mb-2 text-[11px] text-slate-500">
                      Jika dikosongkan, kartu karyawan otomatis menampilkan avatar bawaan.
                    </p>
                    <input
                      ref={wppeFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        handleWppePhotoFileChange(e.target.files?.[0] ?? null)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                    {wppePhotoPreviewUrl && (
                      <div className="mt-3 flex items-center gap-3">
                        <img
                          src={wppePhotoPreviewUrl}
                          alt="Pratinjau foto baru"
                          className="h-16 w-16 rounded-2xl border border-gold-300 bg-white object-cover object-top"
                        />
                        <div className="text-xs">
                          <p className="font-semibold text-emerald-700">
                            Foto baru dipilih: {wppePhotoFile?.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleWppePhotoFileChange(null);
                              if (wppeFileInputRef.current) {
                                wppeFileInputRef.current.value = "";
                              }
                            }}
                            className="mt-1 font-semibold text-slate-600 underline hover:text-navy-900"
                          >
                            Batal pilih foto
                          </button>
                        </div>
                      </div>
                    )}
                    {wppeCurrentPhotoUrl && !wppeRemovePhoto && !wppePhotoPreviewUrl && (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <img
                          src={wppeCurrentPhotoUrl}
                          alt="Foto saat ini"
                          className="h-16 w-16 rounded-2xl border border-slate-200 bg-white object-cover object-top"
                        />
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-slate-700">
                            Foto profil saat ini terpasang
                          </p>
                          <button
                            type="button"
                            onClick={() => setWppeRemovePhoto(true)}
                            className="font-semibold text-red-600 underline hover:text-red-800"
                          >
                            Hapus foto (kembali ke avatar)
                          </button>
                        </div>
                      </div>
                    )}
                    {wppeRemovePhoto && (
                      <p className="mt-2 text-xs font-semibold text-amber-700">
                        Foto profil akan dihapus saat perubahan disimpan (kembali ke avatar).
                      </p>
                    )}
                  </div>

                  {wppeError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                      {wppeError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={wppeSaving}
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60"
                    >
                      {wppeSaving
                        ? "Menyimpan..."
                        : editingWppeId !== null
                          ? "Simpan Perubahan"
                          : "Tambah WPPE"}
                    </button>
                    {editingWppeId !== null && (
                      <button
                        type="button"
                        onClick={resetWppeForm}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-navy-900">
                    Daftar Karyawan WPPE ({wppe.length})
                  </h3>
                  <div className="mt-4 divide-y divide-slate-100">
                    {wppe.map((s) => {
                      const hasLic = Boolean(
                        s.license_number &&
                          s.license_number.trim() &&
                          s.license_number.trim() !== "-"
                      );
                      const isEditing = editingWppeId === s.id;
                      return (
                        <div
                          key={s.id}
                          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl px-2 py-3 text-sm transition ${
                            isEditing ? "bg-gold-50/70 ring-1 ring-gold-300" : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            {s.photo_url ? (
                              <img
                                src={s.photo_url}
                                alt={s.name}
                                className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-navy-50 text-navy-700">
                                <Users className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-navy-900">{s.name}</p>
                                <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-700">
                                  {s.license_type || "WPPE"}
                                </span>
                                {s.photo_url && (
                                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                    Ada Foto
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {hasLic ? (
                                  <>
                                    <span className="font-mono">{s.license_number}</span> •{" "}
                                  </>
                                ) : (
                                  <span className="italic text-slate-400">
                                    Tanpa nomor izin •{" "}
                                  </span>
                                )}
                                {s.position_id}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditWppe(s)}
                              className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-navy-50/60 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWppe(s.id)}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ORG STRUCTURE */}
            {tab === "org_structure" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleUploadOrgStructure}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                        <Upload className="h-4 w-4 text-gold-600" />
                        Perbarui Gambar Struktur Organisasi
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Unggah gambar bagan terbaru (PNG / JPG / WebP, maksimal{" "}
                        {uploadLimits.maxImageMb} MB). Perubahan langsung tampil di{" "}
                        <Link
                          href="/struktur-organisasi"
                          target="_blank"
                          className="font-semibold text-navy-700 underline hover:text-gold-600"
                        >
                          /struktur-organisasi
                        </Link>
                        .
                      </p>
                    </div>
                    {orgIsCustom && (
                      <button
                        type="button"
                        disabled={orgSaving}
                        onClick={handleResetOrgStructure}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Kembalikan ke Bawaan
                      </button>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Pilih File Gambar Struktur Organisasi (PNG / JPG / WebP) *
                    </label>
                    <input
                      ref={orgFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        handleOrgFileChange(e.target.files?.[0] ?? null)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                    {orgSelectedFile && (
                      <p className="mt-1.5 text-xs font-medium text-emerald-700">
                        File dipilih: {orgSelectedFile.name} (
                        {Math.max(1, Math.round(orgSelectedFile.size / 1024))} KB)
                      </p>
                    )}
                    {orgPreviewUrl && (
                      <div className="mt-4 space-y-2">
                        <p className="text-xs font-semibold text-navy-800">
                          Pratinjau Gambar Baru (belum disimpan):
                        </p>
                        <div className="overflow-hidden rounded-xl border border-gold-300 bg-white p-3">
                          <img
                            src={orgPreviewUrl}
                            alt="Pratinjau struktur organisasi baru"
                            className="mx-auto max-h-80 w-auto object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {orgError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                      {orgError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={orgSaving || !orgSelectedFile}
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-50"
                    >
                      {orgSaving
                        ? "Mengunggah..."
                        : "Simpan & Terbitkan Gambar"}
                    </button>
                    {orgSelectedFile && (
                      <button
                        type="button"
                        onClick={() => {
                          handleOrgFileChange(null);
                          if (orgFileInputRef.current) {
                            orgFileInputRef.current.value = "";
                          }
                        }}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal Pilih
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-navy-900">
                        Gambar Struktur Organisasi Aktif Saat Ini
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            orgIsCustom
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {orgIsCustom ? "Gambar Unggahan Admin" : "Gambar Bawaan"}
                        </span>
                        {orgUpdatedAt && (
                          <span>Diperbarui: {orgUpdatedAt} UTC</span>
                        )}
                      </div>
                    </div>
                    <a
                      href={orgImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                    >
                      Buka Ukuran Penuh
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <img
                      src={orgImageUrl}
                      alt="Struktur Organisasi Aktif"
                      className="mx-auto max-h-[520px] w-auto rounded-xl bg-white object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SEASONAL THEME */}
            {tab === "seasonal_theme" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          themeActiveNow === "christmas"
                            ? "bg-emerald-100 text-emerald-800"
                            : themeActiveNow === "independence"
                              ? "bg-red-100 text-red-800"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {themeActiveNow === "christmas"
                          ? "SEDANG AKTIF — Natal & Tahun Baru"
                          : themeActiveNow === "independence"
                            ? "SEDANG AKTIF — 17 Agustus (HUT RI)"
                            : "NONAKTIF (Tampilan Normal)"}
                      </span>
                      {themeUpdatedAt && (
                        <span className="text-xs text-slate-400">
                          Diperbarui: {themeUpdatedAt}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-serif text-xl font-bold text-navy-900">
                      Pengaturan Tema Musiman Website
                    </h2>
                    <p className="mt-1 text-xs text-slate-600">
                      Tambahkan dekorasi event musiman (Natal &amp; Tahun Baru, 17 Agustus HUT RI, dll.) tanpa mengubah tata letak website. Matikan kapan saja dengan 1 klik.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href="/"
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                    >
                      Lihat Website
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    {themeKey !== "none" && (
                      <button
                        type="button"
                        disabled={themeSaving}
                        onClick={() => saveSeasonalThemePayload({ theme: "none" })}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                      >
                        Matikan Tema Sekarang
                      </button>
                    )}
                  </div>
                </div>

                <form
                  onSubmit={handleSaveSeasonalTheme}
                  className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Pilih Tema Aktif
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => handleSelectThemeCard("none")}
                        className={`rounded-xl border p-4 text-left transition ${
                          themeKey === "none"
                            ? "border-navy-700 bg-navy-50 ring-2 ring-navy-700/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <p className="text-sm font-bold text-navy-900">
                          Nonaktif (Normal)
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          Tampilan korporat standar — 0 KB beban tambahan di hari biasa.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectThemeCard("christmas")}
                        className={`rounded-xl border p-4 text-left transition ${
                          themeKey === "christmas"
                            ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <p className="text-sm font-bold text-navy-900">
                          Natal &amp; Tahun Baru
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          Salju turun, pohon Natal + kado, snowman, lampu hangat, &amp; Santa Claus keliling halaman.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectThemeCard("independence")}
                        className={`rounded-xl border p-4 text-left transition ${
                          themeKey === "independence"
                            ? "border-red-600 bg-red-50/70 ring-2 ring-red-600/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <p className="text-sm font-bold text-navy-900">
                          17 Agustus (HUT RI)
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          Balon Merah-Putih, Monas, kembang api, bendera bunting, Lomba 17-an di Footer, &amp; Helikopter pembawa bendera Indonesia keliling halaman.
                        </p>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Cakupan Halaman
                    </label>
                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-navy-900">
                        <input
                          type="radio"
                          name="seasonal_scope"
                          checked={themeScope === "all"}
                          onChange={() => setThemeScope("all")}
                          className="text-navy-800"
                        />
                        <span>Seluruh Halaman Publik (Penuh di Beranda, Ringkas di Halaman Dalam)</span>
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-navy-900">
                        <input
                          type="radio"
                          name="seasonal_scope"
                          checked={themeScope === "home"}
                          onChange={() => setThemeScope("home")}
                          className="text-navy-800"
                        />
                        <span>Halaman Beranda Saja</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Teks Pita Ucapan (Bahasa Indonesia) — kosongkan jika tanpa pita
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={themeGreetingId}
                        onChange={(e) => setThemeGreetingId(e.target.value)}
                        placeholder="Selamat Hari Natal 2026 & Menyongsong Tahun Baru 2027 — PT Ekokapital Sekuritas"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-navy-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Greeting Ribbon Text (English) — leave blank to hide
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={themeGreetingEn}
                        onChange={(e) => setThemeGreetingEn(e.target.value)}
                        placeholder="Merry Christmas 2026 & Happy New Year 2027 — PT Ekokapital Sekuritas"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-navy-500"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Mulai Otomatis (Opsional — WIB)
                      </label>
                      <input
                        type="date"
                        value={themeStartDate}
                        onChange={(e) => setThemeStartDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-navy-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Berakhir Otomatis (Opsional — WIB)
                      </label>
                      <input
                        type="date"
                        value={themeEndDate}
                        onChange={(e) => setThemeEndDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-navy-500"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Tip: Kosongkan tanggal mulai &amp; berakhir untuk menyalakan/mematikan secara manual. Jika diisi, tema akan otomatis nonaktif setelah tanggal berakhir terlewati.
                  </p>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={themeSaving}
                      className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
                    >
                      {themeSaving ? "Menyimpan..." : "Simpan Pengaturan Tema"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* NOTICES */}
            {tab === "notices" && (
              <div className="space-y-6">
                <form
                  ref={noticeFormRef}
                  onSubmit={handleSaveNotice}
                  className={`space-y-4 rounded-2xl border bg-white p-6 shadow-sm ${
                    editingNoticeId !== null
                      ? "border-gold-400 ring-1 ring-gold-300"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                      {editingNoticeId !== null ? (
                        <>
                          <Pencil className="h-5 w-5 text-gold-600" />
                          Edit Peringatan / Banner Pengumuman
                        </>
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-gold-600" />
                          Buat Peringatan Anti-Penipuan / Banner Pengumuman
                        </>
                      )}
                    </h2>
                    {editingNoticeId !== null && (
                      <button
                        type="button"
                        onClick={resetNoticeForm}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal Edit
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <select
                      value={noticeType}
                      onChange={(e) =>
                        setNoticeType(e.target.value as "fraud_alert" | "announcement")
                      }
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="fraud_alert">Peringatan Penipuan (Fraud Alert)</option>
                      <option value="announcement">Pengumuman Umum</option>
                    </select>
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={noticeModal}
                        onChange={(e) => setNoticeModal(e.target.checked)}
                      />
                      Tampilkan sebagai Popup Modal (hanya 1x saat awal buka website)
                    </label>
                    <input
                      type="text"
                      required
                      value={noticeTitleId}
                      onChange={(e) => setNoticeTitleId(e.target.value)}
                      placeholder="Judul Peringatan / Banner (ID) *"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={noticeTitleEn}
                      onChange={(e) => setNoticeTitleEn(e.target.value)}
                      placeholder="Alert / Banner Title (EN)"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={noticeBodyId}
                    onChange={(e) => setNoticeBodyId(e.target.value)}
                    placeholder="Isi pesan peringatan / pengumuman (Bahasa Indonesia) *"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={noticeBodyEn}
                    onChange={(e) => setNoticeBodyEn(e.target.value)}
                    placeholder="Alert / announcement message (English)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Upload Gambar Banner (PNG / JPG / WebP, Maks {uploadLimits.maxImageMb}MB — Opsional)
                    </label>
                    <input
                      ref={noticeFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        setNoticeImageFile(e.target.files?.[0] ?? null);
                        setNoticeRemoveImage(false);
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                    {noticeImageFile && (
                      <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                        Gambar dipilih: {noticeImageFile.name} (
                        {Math.max(1, Math.round(noticeImageFile.size / 1024))} KB)
                      </p>
                    )}
                    {noticeCurrentImageUrl && !noticeRemoveImage && !noticeImageFile && (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <img
                          src={noticeCurrentImageUrl}
                          alt="Banner saat ini"
                          className="h-16 w-28 rounded-lg border border-slate-200 bg-white object-cover"
                        />
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-slate-700">Gambar banner saat ini terpasang</p>
                          <button
                            type="button"
                            onClick={() => setNoticeRemoveImage(true)}
                            className="font-semibold text-red-600 underline hover:text-red-800"
                          >
                            Hapus gambar ini
                          </button>
                        </div>
                      </div>
                    )}
                    {noticeRemoveImage && (
                      <p className="mt-2 text-xs font-semibold text-amber-700">
                        Gambar banner akan dihapus saat perubahan disimpan.
                      </p>
                    )}
                  </div>

                  {noticeError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                      {noticeError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={noticeSaving}
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60"
                    >
                      {noticeSaving
                        ? "Menyimpan..."
                        : editingNoticeId !== null
                          ? "Simpan Perubahan Banner"
                          : "Simpan Pengumuman"}
                    </button>
                    {editingNoticeId !== null && (
                      <button
                        type="button"
                        onClick={resetNoticeForm}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-navy-900">Pengumuman Aktif &amp; Nonaktif</h3>
                  <div className="mt-4 space-y-3">
                    {notices.map((n) => (
                      <div
                        key={n.id}
                        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition ${
                          editingNoticeId === n.id
                            ? "border-gold-400 bg-gold-50/50"
                            : "border-slate-200"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          {n.image_url && (
                            <img
                              src={n.image_url}
                              alt={n.title_id}
                              className="h-16 w-24 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
                            />
                          )}
                          <div className="min-w-0 max-w-xl">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  n.active === 1
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {n.active === 1 ? "AKTIF" : "NONAKTIF"}
                              </span>
                              {n.image_url && (
                                <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-700">
                                  Ada Gambar
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm font-bold text-navy-900">
                              {n.title_id}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                              {n.body_id}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditNotice(n)}
                            className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-navy-50/60 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit / Gambar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleNotice(n)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
                          >
                            {n.active === 1 ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNotice(n.id)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* EXCHANGE HOLIDAYS */}
            {tab === "holidays" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveHoliday}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="flex items-center gap-2 font-bold text-navy-900">
                        {editingHolidayId !== null ? (
                          <Pencil className="h-4 w-4 text-gold-600" />
                        ) : (
                          <Plus className="h-4 w-4 text-gold-600" />
                        )}
                        {editingHolidayId !== null
                          ? "Edit Jadwal Libur Bursa BEI"
                          : "Tambah Hari Libur Bursa BEI"}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Perubahan langsung tampil di halaman publik{" "}
                        <Link
                          href="/layanan/kalender-bursa"
                          target="_blank"
                          className="font-semibold text-navy-700 underline hover:text-gold-600"
                        >
                          /layanan/kalender-bursa
                        </Link>{" "}
                        dan floating kalender di pojok kanan bawah website.
                      </p>
                    </div>
                    {editingHolidayId !== null && (
                      <button
                        type="button"
                        onClick={resetHolidayForm}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal Edit
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Libur *
                      </label>
                      <input
                        type="date"
                        required
                        value={holidayDate}
                        onChange={(e) => setHolidayDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Kategori Libur *
                      </label>
                      <select
                        value={holidayCategory}
                        onChange={(e) =>
                          setHolidayCategory(e.target.value as ExchangeHolidayCategory)
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="national">Libur Nasional BEI</option>
                        <option value="joint">Cuti Bersama Bursa</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Keterangan (Bahasa Indonesia) *
                      </label>
                      <input
                        required
                        value={holidayTitleId}
                        onChange={(e) => setHolidayTitleId(e.target.value)}
                        placeholder="Contoh: Hari Raya Natal / Cuti Bersama Idulfitri"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Keterangan (English — Opsional)
                      </label>
                      <input
                        value={holidayTitleEn}
                        onChange={(e) => setHolidayTitleEn(e.target.value)}
                        placeholder="Example: Christmas Day / Eid al-Fitr Joint Leave"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={holidaySaving}
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60"
                    >
                      {holidaySaving
                        ? "Menyimpan..."
                        : editingHolidayId !== null
                          ? "Simpan Perubahan"
                          : "Tambah ke Kalender Bursa"}
                    </button>
                    {editingHolidayId !== null && (
                      <button
                        type="button"
                        onClick={resetHolidayForm}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-navy-900">
                      Daftar Jadwal Libur Bursa ({holidays.length} tanggal)
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {["all", ...Array.from(new Set(holidays.map((h) => h.holiday_date.slice(0, 4)))).sort()].map(
                        (yr) => (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setHolidayFilterYear(yr)}
                            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                              holidayFilterYear === yr
                                ? "bg-navy-900 text-white"
                                : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {yr === "all" ? "Semua Tahun" : yr}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="mt-4 divide-y divide-slate-100">
                    {holidays
                      .filter(
                        (h) =>
                          holidayFilterYear === "all" ||
                          h.holiday_date.startsWith(holidayFilterYear)
                      )
                      .map((h) => (
                        <div
                          key={h.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 transition ${
                            editingHolidayId === h.id ? "bg-gold-50/70" : ""
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-navy-800">
                                {h.holiday_date}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  h.category === "joint"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-rose-100 text-rose-800"
                                }`}
                              >
                                {h.category === "joint"
                                  ? "Cuti Bersama Bursa"
                                  : "Libur Nasional BEI"}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold text-navy-900">
                              {h.title_id}
                            </p>
                            {h.title_en && h.title_en !== h.title_id && (
                              <p className="text-xs text-slate-500">{h.title_en}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditHoliday(h)}
                              className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-navy-50/60 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHoliday(h.id)}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUBMISSIONS */}
            {tab === "submissions" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-navy-900">
                  Kotak Masuk: Kontak, Pengaduan Nasabah (POJK) &amp; WBS ({submissions.length})
                </h2>
                {submissions.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Belum ada pesan, pengaduan, atau laporan WBS yang masuk.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {submissions.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-navy-900 px-2.5 py-0.5 font-mono text-xs font-bold text-gold-300">
                              {s.ticket_code}
                            </span>
                            <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                              {s.type}
                            </span>
                            <span className="text-xs text-slate-500">
                              {s.created_at}
                            </span>
                          </div>

                          <select
                            value={s.status}
                            onChange={(e) =>
                              handleUpdateSubmissionStatus(
                                s.id,
                                e.target.value as SubmissionStatus,
                                s.admin_notes || ""
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-navy-900"
                          >
                            <option value="new">Baru (New)</option>
                            <option value="in_review">Sedang Diproses</option>
                            <option value="resolved">Selesai (Resolved)</option>
                            <option value="closed">Ditutup (Closed)</option>
                          </select>
                        </div>

                        <h3 className="mt-3 text-sm font-bold text-navy-900">
                          {s.subject}
                        </h3>
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                          {s.message}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                          <span>
                            Pelapor:{" "}
                            <strong>
                              {s.is_anonymous ? "Anonim / Rahasia" : s.full_name || "-"}
                            </strong>
                          </span>
                          {!s.is_anonymous && s.email && <span>Email: {s.email}</span>}
                          {!s.is_anonymous && s.phone && <span>Telp: {s.phone}</span>}
                          {s.client_code && <span>SID/Kode: {s.client_code}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SECURITY & AUDIT LOGS */}
            {tab === "security" && (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Google Authenticator 2FA Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-lg font-bold text-navy-900">
                            Autentikasi Dua Faktor (2FA)
                          </h2>
                          <p className="text-xs text-slate-500">
                            Google Authenticator / TOTP 6 digit
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          twoFaEnabled
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {twoFaEnabled ? "Aktif" : "Belum Aktif"}
                      </span>
                    </div>

                    {twoFaError && (
                      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                        {twoFaError}
                      </div>
                    )}

                    {/* One-time Backup Codes Display */}
                    {newRecoveryCodes && newRecoveryCodes.length > 0 && (
                      <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-amber-950">
                              Simpan 8 Backup Code Darurat Anda (Ditampilkan 1 Kali Saja)
                            </p>
                            <p className="mt-0.5 text-[11px] text-amber-800">
                              Gunakan salah satu kode di bawah ini jika HP Anda hilang atau tidak bisa membuka Google Authenticator.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNewRecoveryCodes(null)}
                            className="rounded p-1 text-amber-700 hover:bg-amber-100"
                            title="Tutup"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {newRecoveryCodes.map((code) => (
                            <div
                              key={code}
                              className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-center font-mono text-xs font-bold tracking-wider text-navy-900"
                            >
                              {code}
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(
                                newRecoveryCodes.join("\n"),
                                "recovery"
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-800"
                          >
                            {copiedTarget === "recovery" ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Tersalin!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Salin Semua Backup Code
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* State 1: 2FA Disabled */}
                    {!twoFaEnabled && !setupQrDataUrl && (
                      <div className="mt-4 space-y-4">
                        <p className="text-xs leading-relaxed text-slate-600">
                          Lindungi akun admin dengan verifikasi 2 langkah. Setiap kali login, setelah memasukkan email &amp; kata sandi, sistem akan meminta kode OTP 6 digit dari aplikasi{" "}
                          <strong>Google Authenticator</strong> di ponsel Anda.
                        </p>
                        <button
                          type="button"
                          disabled={twoFaLoading}
                          onClick={handleStart2faSetup}
                          className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-60"
                        >
                          <Smartphone className="h-4 w-4" />
                          {twoFaLoading
                            ? "Menyiapkan QR Code..."
                            : "Aktifkan Google Authenticator"}
                        </button>
                      </div>
                    )}

                    {/* State 2: Setup QR Code & Confirm */}
                    {!twoFaEnabled && setupQrDataUrl && (
                      <form
                        onSubmit={handleConfirm2faSetup}
                        className="mt-4 space-y-4"
                      >
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <p className="text-xs font-bold text-navy-900">
                            1. Scan QR Code dengan Google Authenticator
                          </p>
                          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
                            <img
                              src={setupQrDataUrl}
                              alt="QR Code Google Authenticator"
                              width={180}
                              height={180}
                              className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2"
                            />
                            <div className="flex-1 space-y-2 text-xs text-slate-600">
                              <p>
                                Buka <strong>Google Authenticator</strong> → tekan tombol{" "}
                                <strong>+</strong> → pilih{" "}
                                <strong>Pindai kode QR</strong>.
                              </p>
                              {setupManualKey && (
                                <div>
                                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                    Atau masukkan kunci manual (Setup Key):
                                  </p>
                                  <div className="mt-1 flex items-center gap-2">
                                    <code className="block break-all rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold text-navy-900">
                                      {setupManualKey}
                                    </code>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyText(
                                          setupManualKey.replace(/\s+/g, ""),
                                          "manual-key"
                                        )
                                      }
                                      className="shrink-0 rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                                      title="Salin kunci manual"
                                    >
                                      {copiedTarget === "manual-key" ? (
                                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className="text-xs font-bold text-navy-900">
                            2. Konfirmasi Aktivasi 2FA
                          </p>
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={twoFaConfirmPassword}
                            onChange={(e) =>
                              setTwoFaConfirmPassword(e.target.value)
                            }
                            placeholder="Kata sandi admin saat ini"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                          />
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            required
                            autoComplete="one-time-code"
                            value={twoFaConfirmCode}
                            onChange={(e) =>
                              setTwoFaConfirmCode(
                                e.target.value.replace(/\D/g, "").slice(0, 6)
                              )
                            }
                            placeholder="Kode 6 digit dari Google Authenticator"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-base font-bold tracking-[0.3em] text-navy-900"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="submit"
                            disabled={
                              twoFaLoading || twoFaConfirmCode.length !== 6
                            }
                            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                          >
                            {twoFaLoading
                              ? "Memverifikasi..."
                              : "Verifikasi & Aktifkan 2FA"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSetupQrDataUrl(null);
                              setSetupManualKey(null);
                              setTwoFaConfirmPassword("");
                              setTwoFaConfirmCode("");
                            }}
                            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    )}

                    {/* State 3: 2FA Enabled */}
                    {twoFaEnabled && (
                      <div className="mt-4 space-y-4">
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
                          <p className="font-semibold">
                            Akun {admin.email} dilindungi Google Authenticator 2FA.
                          </p>
                          <p className="mt-1 text-emerald-800">
                            Sisa Backup Code darurat:{" "}
                            <strong>{recoveryRemaining} kode</strong>
                          </p>
                        </div>

                        {twoFaManageMode === null ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setTwoFaManageMode("regenerate");
                                setTwoFaManagePassword("");
                                setTwoFaManageCode("");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-navy-50 px-3.5 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Buat Ulang Backup Code
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTwoFaManageMode("disable");
                                setTwoFaManagePassword("");
                                setTwoFaManageCode("");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                            >
                              Nonaktifkan 2FA
                            </button>
                          </div>
                        ) : (
                          <form
                            onSubmit={handleManage2faSubmit}
                            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                          >
                            <p className="text-xs font-bold text-navy-900">
                              {twoFaManageMode === "disable"
                                ? "Konfirmasi Nonaktifkan 2FA"
                                : "Konfirmasi Buat Ulang 8 Backup Code Baru"}
                            </p>
                            <p className="text-[11px] text-slate-600">
                              {twoFaManageMode === "disable"
                                ? "Masukkan kata sandi admin dan kode OTP 6 digit (atau salah satu Backup Code Anda)."
                                : "Backup code lama akan hangus dan diganti dengan 8 kode baru."}
                            </p>
                            <input
                              type="password"
                              required
                              autoComplete="current-password"
                              value={twoFaManagePassword}
                              onChange={(e) =>
                                setTwoFaManagePassword(e.target.value)
                              }
                              placeholder="Kata sandi admin saat ini"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                            />
                            <input
                              type="text"
                              required
                              autoComplete="one-time-code"
                              maxLength={twoFaManageMode === "disable" ? 12 : 6}
                              value={twoFaManageCode}
                              onChange={(e) =>
                                setTwoFaManageCode(
                                  twoFaManageMode === "disable"
                                    ? e.target.value.toUpperCase()
                                    : e.target.value.replace(/\D/g, "").slice(0, 6)
                                )
                              }
                              placeholder={
                                twoFaManageMode === "disable"
                                  ? "Kode OTP 6 digit atau Backup Code (XXXX-XXXX)"
                                  : "Kode OTP 6 digit dari Google Authenticator"
                              }
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm font-bold tracking-wider"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="submit"
                                disabled={twoFaLoading}
                                className={`rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-60 ${
                                  twoFaManageMode === "disable"
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-navy-800 hover:bg-navy-700"
                                }`}
                              >
                                {twoFaLoading
                                  ? "Memproses..."
                                  : twoFaManageMode === "disable"
                                    ? "Ya, Nonaktifkan 2FA"
                                    : "Buat 8 Backup Code Baru"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setTwoFaManageMode(null)}
                                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                Batal
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Change Password Card */}
                  <form
                    onSubmit={handleChangePassword}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <h2 className="text-lg font-bold text-navy-900">
                      Ubah Kata Sandi Admin
                    </h2>
                    <p className="text-xs text-slate-500">
                      Minimal 10 karakter, mengandung huruf besar, huruf kecil, dan angka.
                    </p>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Kata sandi saat ini"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Kata sandi baru yang kuat"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700"
                    >
                      Perbarui Kata Sandi
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-bold text-navy-900">
                    Log Audit Aktivitas Admin Terbaru
                  </h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2.5">Waktu (UTC)</th>
                          <th className="px-3 py-2.5">Admin</th>
                          <th className="px-3 py-2.5">Aksi</th>
                          <th className="px-3 py-2.5">Target</th>
                          <th className="px-3 py-2.5">IP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="px-3 py-2 text-slate-500">
                              {log.created_at}
                            </td>
                            <td className="px-3 py-2 font-semibold text-navy-900">
                              {log.admin_email}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={`rounded px-2 py-0.5 font-bold ${
                                  log.action.includes("FAILED")
                                    ? "bg-red-100 text-red-700"
                                    : "bg-navy-50 text-navy-700"
                                }`}
                              >
                                {log.action}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-slate-600">{log.target}</td>
                            <td className="px-3 py-2 text-slate-500">
                              {log.ip_address}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

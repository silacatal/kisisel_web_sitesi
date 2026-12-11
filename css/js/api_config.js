/* =========================================================
   MERKEZİ BACKEND API BAĞLANTI YAPILANDIRMASI
   Frontend (.html) <-> Laravel 12 Backend (web_sitesi2026_backend)
   ========================================================= */

(function initAycanApiConfig() {
    const rawMeta = document.querySelector('meta[name="backend-url"]')?.getAttribute("content") || "";
    const isLocalPage = /^(127\.0\.0\.1|localhost)$/i.test(window.location.hostname);
    const metaIsLocal = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(rawMeta.trim());
    const defaultBackend = (!isLocalPage && (metaIsLocal || !rawMeta.trim()))
        ? window.location.origin
        : (rawMeta || "http://127.0.0.1:8000");
    const configured = (window.AYCAN_BACKEND_URL || defaultBackend).replace(/\/+$/, "");

    const ROUTE_TO_HTML = {
        "/": "index.html",
        "/hakkimda": "hakkimda.html",
        "/projeler": "projeler.html",
        "/makaleler": "makaleler.html",
        "/careermap": "careermap.html",
        "/tubitak": "tubitak.html",
        "/anketler": "anketler.html",
        "/hikaye": "hikaye.html",
        "/iletisim": "iletisim.html",
        "/kisilik-testi": "kisilik_testi.html",
        "/kariyer-testi": "kariyer_testi.html",
        "/stres-testi": "stres_testi.html",
    };

    const escapeHtml = (str) =>
        String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    const cleanExternalHref = (url) => {
        const trimmed = String(url ?? "").trim();
        if (!trimmed) return "";
        if (/^(javascript|data|vbscript):/i.test(trimmed)) return "#";
        return trimmed;
    };

    const resolveHref = (url) => {
        const trimmed = cleanExternalHref(url);
        if (!trimmed || trimmed === "#" || trimmed.startsWith("#")) return trimmed || "#";
        if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;

        const parts = trimmed.split("#");
        const base = parts[0];
        const hash = parts.length > 1 ? `#${parts[1]}` : "";
        if (ROUTE_TO_HTML[base]) {
            return `${ROUTE_TO_HTML[base]}${hash}`;
        }
        if (/^\/anket\/([a-zA-Z0-9_-]+)$/.test(base)) {
            const slug = base.split("/").pop();
            return `anket_detay.html?slug=${encodeURIComponent(slug)}${hash}`;
        }
        return trimmed;
    };

    const resolveMedia = (url, fallback) => {
        const trimmed = String(url ?? "").trim();
        if (!trimmed) return fallback;
        if (/^(javascript|data|vbscript):/i.test(trimmed)) return fallback;
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        if (trimmed.startsWith("/storage/")) return `${configured}${trimmed}`;
        if (trimmed.startsWith("storage/")) return `${configured}/${trimmed}`;
        if (trimmed.startsWith("/css/")) return trimmed.slice(1);
        if (trimmed.startsWith("css/")) return trimmed;
        return fallback;
    };

    const apiUrl = (path) => {
        const normalized = path.startsWith("/") ? path : `/${path}`;
        return `${configured}${normalized}`;
    };

    const fetchJson = async (path, options = {}) => {
        const headers = {
            Accept: "application/json",
            ...(options.headers || {}),
        };
        const res = await fetch(apiUrl(path), {
            ...options,
            headers,
        });
        const data = await res.json().catch(() => ({}));
        return { ok: res.ok, status: res.status, data };
    };

    window.AycanApi = {
        baseUrl: configured,
        apiUrl,
        fetchJson,
        escapeHtml,
        cleanExternalHref,
        resolveHref,
        resolveMedia,
    };

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll("a[data-admin-login-link]").forEach((a) => {
            a.setAttribute("href", apiUrl("/admin/login"));
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener noreferrer");
        });
    });
})();

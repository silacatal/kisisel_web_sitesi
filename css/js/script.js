/* ==================================================
   ORTAK SAYFA ETKİLEŞİMLERİ, ARAMA VE TEMA MOTORU
================================================== */

(function initSavedTheme() {
    try {
        const savedTheme = localStorage.getItem("aycan_theme");
        if (savedTheme === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
        } else if (savedTheme === "light") {
            document.documentElement.setAttribute("data-theme", "light");
        }
        const savedLang = localStorage.getItem("aycan_lang");
        if (savedLang === "en" || savedLang === "tr") {
            document.documentElement.setAttribute("lang", savedLang);
        }
        const savedA11y = localStorage.getItem("aycan_a11y");
        if (savedA11y) {
            const prefs = JSON.parse(savedA11y);
            if (prefs.fontScale) document.documentElement.setAttribute("data-font-scale", prefs.fontScale);
            if (prefs.highContrast) document.documentElement.setAttribute("data-contrast", "high");
            if (prefs.reduceMotion) document.documentElement.setAttribute("data-reduce-motion", "true");
            if (prefs.underlineLinks) document.documentElement.setAttribute("data-underline-links", "true");
            if (prefs.accentMood && prefs.accentMood !== "lilac") {
                document.documentElement.setAttribute("data-accent", prefs.accentMood);
            }
        }
    } catch (err) {
        // ignore storage access issues
    }
})();

/* ==================================================
   MERKEZİ SOSYAL MEDYA BAĞLANTILARI
   Hesap URL'lerinizi buraya ekleyerek tüm sayfalarda
   tek seferde güncelleyebilirsiniz.
================================================== */
const SOCIAL_PROFILE_URLS = {
    linkedin: "https://www.linkedin.com/in/aycan-pekpazar-980b1431/",
    instagram: "https://www.instagram.com/aycanpekpazar/?hl=tr"
};

document.addEventListener("DOMContentLoaded", () => {
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* 1. NAVBAR SCROLL EFEKTİ */
    const navbar = document.querySelector(".custom-navbar, .test-navbar");

    if (navbar) {
        const handleNavbarScroll = () => {
            if (window.scrollY > 36) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        };

        window.addEventListener("scroll", handleNavbarScroll, { passive: true });
        handleNavbarScroll();
    }

    /* 1B. NAVBAR VE FOOTER'I TÜMDEN DALGALI SARAN GERÇEKÇİ 3 BOYUTLU SARMAŞIK ÇERÇEVESİ */
    const buildRealisticIvyLeaf = (idPrefix, x, y, deg, sc, extraCls = "", withDew = false) => {
        // Dış konumlandırma + iç sapından sallanma katmanı ayrı tutularak gerçekçi rüzgâr hareketi sağlanır
        return `
        <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${sc.toFixed(2)})">
            <g class="ivy-leaf-swing ${extraCls}">
                <path d="M0,-7 C-1,-3.5 0.5,-1 0,1" stroke="url(#ivyStem${idPrefix})" stroke-width="1.35" stroke-linecap="round"/>
                <!-- 5 loblu doğal Hedera helix güneş gören yüz -->
                <path d="M0,0 C-4,-3.5 -13,-3 -16.5,4 C-17,8.5 -12.5,11 -13.5,13.5 C-20.5,14 -24.5,20.5 -18.5,25.5 C-13.5,28 -10,28.5 -11.5,32.5 C-8.5,37 -3.2,40.5 0.4,43 C-0.6,27 -0.8,13 0,0 Z" fill="url(#ivySun${idPrefix})"/>
                <!-- 5 loblu gölge tarafı (3B yaprak katlanması) -->
                <path d="M0,0 C4.5,-2.5 13,-1.5 15,5.5 C15.2,9.5 10.8,11.5 12,13.8 C18.5,14.5 21.5,21 15.8,25.2 C11.2,27.5 8.5,29 9.8,32.8 C7,36.8 3,40 0.4,43 C-0.6,27 -0.8,13 0,0 Z" fill="url(#ivyDark${idPrefix})"/>
                <!-- Doğal mumsu kenar ışıltısı & yaprak içi açık renk dokusu -->
                <path d="M-3.5,-1.8 C-10,-2 -14.2,0.8 -14.8,5.5" stroke="rgba(255,255,255,0.52)" stroke-width="0.9" stroke-linecap="round"/>
                <path d="M-1,-1 C-4,8 -5,17 -2,26 C-6,22 -9,17 -11,18 C-7,15 -5,8 -1,-1 Z" fill="rgba(232,247,216,0.22)"/>
                <!-- 5 kollu palmat damar ağı -->
                <g stroke="var(--ivy-vein)" stroke-linecap="round" fill="none" opacity="0.80">
                    <path d="M0,1 C-0.7,14 -0.4,28 0.3,40.5" stroke-width="1.0"/>
                    <path d="M-0.2,8 C-6,12 -12.5,16 -18.2,21" stroke-width="0.76"/>
                    <path d="M0.1,8 C6,12.5 11.5,16.5 16,20.8" stroke-width="0.72"/>
                    <path d="M-0.1,4.5 C-5.5,2.5 -10,2.5 -13.5,4.2" stroke-width="0.65"/>
                    <path d="M0.1,4.5 C5,2.8 9.2,3 12.2,4.5" stroke-width="0.62"/>
                    <path d="M-0.3,20 C-4.2,24.5 -7.5,28.5 -9.5,31.5" stroke-width="0.54" opacity="0.70"/>
                    <path d="M0,21.5 C3.8,25 6.8,28.5 8.5,31.2" stroke-width="0.52" opacity="0.66"/>
                </g>
                ${withDew ? `<circle cx="-8.2" cy="15.2" r="2.1" fill="url(#ivyDew${idPrefix})"/>` : ""}
            </g>
        </g>`;
    };

    const buildShadowIvyLeaf = (idPrefix, x, y, deg, sc) => `
        <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${sc.toFixed(2)})">
            <path d="M0,0 C-4,-3.5 -13,-3 -16.5,4 C-17,8.5 -12.5,11 -13.5,13.5 C-20.5,14 -24.5,20.5 -18.5,25.5 C-13.5,28 -10,28.5 -11.5,32.5 C-8.5,37 -3.2,40.5 0.4,43 Z" fill="url(#ivyDeep${idPrefix})"/>
            <path d="M0,0 C4.5,-2.5 13,-1.5 15,5.5 C15.2,9.5 10.8,11.5 12,13.8 C18.5,14.5 21.5,21 15.8,25.2 C11.2,27.5 8.5,29 9.8,32.8 C7,36.8 3,40 0.4,43 Z" fill="var(--ivy-shadow-half)"/>
        </g>`;

    const createFullWidthWavyIvySvg = (idPrefix, width, height, zones, isFooter) => {
        const w = Math.max(360, Math.round(width));
        const h = Math.round(height);
        const isCompact = w < 768;

        const getWaveY = (x) => {
            const baseWave = Math.sin(x * 0.020) * 4.2 + Math.cos(x * 0.009) * 2.4;
            if (isFooter) {
                return Math.min(20, Math.max(3, 10.5 + baseWave));
            }
            const inOpenGap = zones.some((z) => x > z.start && x < z.end);
            const isEdgeMargin = x < zones.edgeLeft || x > zones.edgeRight;
            if (isEdgeMargin) return Math.max(3, 12 + baseWave);
            if (inOpenGap && !isCompact) return Math.max(6, 20 + Math.sin(x * 0.032) * 7);
            return Math.max(2.5, 6.8 + baseWave * 0.65);
        };

        const buildWavePath = (yOffset, freqShift = 0) => {
            const pts = [];
            const step = Math.max(22, Math.round(w / 48));
            for (let x = -6; x <= w + step; x += step) {
                const cx = Math.min(w + 6, x);
                const wave = Math.sin((cx + freqShift) * 0.024) * 2.4;
                const y = getWaveY(cx) + yOffset + wave;
                pts.push([cx, y]);
            }
            let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
            for (let i = 1; i < pts.length; i++) {
                const prev = pts[i - 1];
                const cur = pts[i];
                const mx = ((prev[0] + cur[0]) / 2).toFixed(1);
                const my = ((prev[1] + cur[1]) / 2).toFixed(1);
                d += ` Q ${prev[0].toFixed(1)},${prev[1].toFixed(1)} ${mx},${my}`;
            }
            return d;
        };

        const mainWavePath = buildWavePath(0, 0);
        const backWavePath = buildWavePath(2.8, 45);
        const frontWavePath = buildWavePath(-1.2, 95);

        const leftHangPath = isCompact
            ? "M 4,-2 C 8,16 14,32 10,50"
            : "M 6,-2 C 12,24 24,46 18,74 C 14,90 22,102 18,114";
        const rightHangPath = isCompact
            ? `M ${w - 4},-2 C ${w - 8},16 ${w - 14},32 ${w - 10},50`
            : `M ${w - 6},-2 C ${w - 12},24 ${w - 24},46 ${w - 18},74 C ${w - 14},90 ${w - 22},102 ${w - 18},114`;

        const leavesMid = [];
        const leavesBack = [];
        const frontDetails = [];
        const delays = ["", "ivy-delay-1", "ivy-delay-2", "ivy-delay-3", "ivy-delay-4"];

        const nodeStep = isCompact ? 76 : 62;
        let idx = 0;
        for (let x = 24; x <= w - 24; x += nodeStep) {
            const y = getWaveY(x);
            const inOpenGap = zones.some((z) => x > z.start && x < z.end);
            const isEdgeMargin = x < zones.edgeLeft || x > zones.edgeRight;
            const sc = isFooter
                ? (isEdgeMargin ? 0.64 : 0.48 + (idx % 2) * 0.08)
                : isEdgeMargin
                    ? 0.68
                    : inOpenGap
                        ? 0.64
                        : (isCompact ? 0.36 : 0.45);
            const baseDeg = idx % 2 === 0 ? -74 + (idx % 3) * 12 : 76 - (idx % 3) * 12;
            const delay = delays[idx % delays.length];

            leavesMid.push(buildRealisticIvyLeaf(idPrefix, x, y + 1.5, baseDeg, sc, delay, inOpenGap || isEdgeMargin));

            if (idx % 2 === 0) {
                leavesBack.push(buildShadowIvyLeaf(idPrefix, x + 9, y + 3.5, baseDeg * 0.85, sc * 0.86));
            }
            if (inOpenGap || isEdgeMargin || idx % 3 === 1) {
                frontDetails.push(
                    `<circle cx="${(x + 10).toFixed(1)}" cy="${(y + 4.5).toFixed(1)}" r="${(inOpenGap || isEdgeMargin ? 2.6 : 1.9).toFixed(1)}" fill="url(#ivyBud${idPrefix})"/>`
                );
                if (inOpenGap && !isFooter) {
                    frontDetails.push(
                        `<path d="M ${(x - 6).toFixed(1)},${(y + 1).toFixed(1)} C ${(x - 2).toFixed(1)},${(y + 12).toFixed(1)} ${(x + 8).toFixed(1)},${(y + 17).toFixed(1)} ${(x + 3).toFixed(1)},${(y + 22).toFixed(1)} C ${(x - 1).toFixed(1)},${(y + 25).toFixed(1)} ${(x - 4).toFixed(1)},${(y + 20).toFixed(1)} ${(x + 1).toFixed(1)},${(y + 16).toFixed(1)}" stroke="var(--ivy-stem-c)" stroke-width="1.1" stroke-linecap="round" opacity="0.82"/>`
                    );
                }
            }
            idx += 1;
        }

        const cornerNodes = isCompact
            ? [[11, 22, 16, 0.48], [12, 42, -18, 0.40]]
            : [[14, 24, -18, 0.66], [20, 56, 14, 0.60], [18, 86, -22, 0.50]];
        cornerNodes.forEach(([lx, ly, ldeg, lsc], cIdx) => {
            leavesMid.push(buildRealisticIvyLeaf(idPrefix, lx, ly, ldeg, lsc, delays[(cIdx + 1) % delays.length], cIdx === 0));
            leavesMid.push(buildRealisticIvyLeaf(idPrefix, w - lx, ly, -ldeg, lsc, delays[(cIdx + 2) % delays.length], cIdx === 0));
            leavesBack.push(buildShadowIvyLeaf(idPrefix, lx + 4, ly + 8, ldeg + 14, lsc * 0.85));
            leavesBack.push(buildShadowIvyLeaf(idPrefix, w - lx - 4, ly + 8, -ldeg - 14, lsc * 0.85));
        });

        if (!isCompact) {
            frontDetails.push(
                `<path d="M 19,98 C 25,105 21,113 15,112 C 11,111 13,105 18,107" stroke="var(--ivy-stem-c)" stroke-width="1.15" stroke-linecap="round" opacity="0.86"/>`,
                `<path d="M ${w - 19},98 C ${w - 25},105 ${w - 21},113 ${w - 15},112 C ${w - 11},111 ${w - 13},105 ${w - 18},107" stroke="var(--ivy-stem-c)" stroke-width="1.15" stroke-linecap="round" opacity="0.86"/>`,
                `<circle cx="24" cy="68" r="2.8" fill="url(#ivyBud${idPrefix})"/>`,
                `<circle cx="${w - 24}" cy="68" r="2.8" fill="url(#ivyBud${idPrefix})"/>`
            );
        }

        const rootWrap = isFooter ? `transform="translate(0 ${h}) scale(1 -1)"` : "";

        return `
        <svg class="${isFooter ? "footer-ivy-svg" : "nav-ivy-svg"}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="ivyStem${idPrefix}" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="var(--ivy-stem-a)"/>
                    <stop offset="50%" stop-color="var(--ivy-stem-b)"/>
                    <stop offset="100%" stop-color="var(--ivy-stem-a)"/>
                </linearGradient>
                <linearGradient id="ivySun${idPrefix}" x1="0.1" y1="0" x2="0.9" y2="1">
                    <stop offset="0%" stop-color="var(--ivy-sun-a)"/>
                    <stop offset="48%" stop-color="var(--ivy-sun-b)"/>
                    <stop offset="100%" stop-color="var(--ivy-sun-c)"/>
                </linearGradient>
                <linearGradient id="ivyDark${idPrefix}" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="var(--ivy-dark-a)"/>
                    <stop offset="60%" stop-color="var(--ivy-dark-b)"/>
                    <stop offset="100%" stop-color="var(--ivy-dark-c)"/>
                </linearGradient>
                <linearGradient id="ivyDeep${idPrefix}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--ivy-deep-a)"/>
                    <stop offset="100%" stop-color="var(--ivy-deep-b)"/>
                </linearGradient>
                <radialGradient id="ivyBud${idPrefix}" cx="32%" cy="28%" r="72%">
                    <stop offset="0%" stop-color="#FFF7FF"/>
                    <stop offset="46%" stop-color="var(--ivy-bud)"/>
                    <stop offset="100%" stop-color="var(--ivy-bud-deep)"/>
                </radialGradient>
                <radialGradient id="ivyDew${idPrefix}" cx="34%" cy="34%" r="66%">
                    <stop offset="0%" stop-color="rgba(255,255,255,0.96)"/>
                    <stop offset="58%" stop-color="rgba(232,248,238,0.45)"/>
                    <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
                </radialGradient>
            </defs>
            <g ${rootWrap}>
                <g class="ivy-layer ivy-layer-back" opacity="0.72">
                    <path d="${backWavePath}" stroke="var(--ivy-deep-a)" stroke-width="1.35" stroke-linecap="round"/>
                    ${leavesBack.join("")}
                </g>
                <g class="ivy-layer ivy-layer-mid">
                    <path d="${mainWavePath}" stroke="url(#ivyStem${idPrefix})" stroke-width="1.7" stroke-linecap="round"/>
                    <path d="${leftHangPath}" stroke="url(#ivyStem${idPrefix})" stroke-width="1.7" stroke-linecap="round"/>
                    <path d="${rightHangPath}" stroke="url(#ivyStem${idPrefix})" stroke-width="1.7" stroke-linecap="round"/>
                    ${leavesMid.join("")}
                </g>
                <g class="ivy-layer ivy-layer-front">
                    <path d="${frontWavePath}" stroke="var(--ivy-stem-c)" stroke-width="0.95" stroke-linecap="round" opacity="0.68"/>
                    ${frontDetails.join("")}
                </g>
            </g>
        </svg>`;
    };

    const navRoot = document.querySelector(".custom-navbar");
    const footerRoot = document.querySelector(".footer-section, .site-footer, .contact-footer, .story-footer, footer");

    const computeNavbarZones = (rootEl) => {
        const w = rootEl.clientWidth || window.innerWidth || 1280;
        const rootRect = rootEl.getBoundingClientRect();
        const brandEl = rootEl.querySelector(".brand-logo");
        const menuEl = rootEl.querySelector(".nav-menu");
        const toolsEl = rootEl.querySelector(".nav-tools");

        const zones = [];
        let edgeLeft = 36;
        let edgeRight = w - 36;

        if (brandEl) {
            const br = brandEl.getBoundingClientRect();
            edgeLeft = Math.max(24, Math.min(72, br.left - rootRect.left - 8));
            if (menuEl && menuEl.offsetWidth > 0) {
                const mr = menuEl.getBoundingClientRect();
                const gStart = br.right - rootRect.left + 8;
                const gEnd = mr.left - rootRect.left - 8;
                if (gEnd - gStart > 36) zones.push({ start: gStart, end: gEnd });
                if (toolsEl) {
                    const tr = toolsEl.getBoundingClientRect();
                    const g2Start = mr.right - rootRect.left + 8;
                    const g2End = tr.left - rootRect.left - 8;
                    if (g2End - g2Start > 36) zones.push({ start: g2Start, end: g2End });
                    edgeRight = Math.min(w - 24, Math.max(w - 72, tr.right - rootRect.left + 8));
                }
            }
        }
        zones.edgeLeft = edgeLeft;
        zones.edgeRight = edgeRight;
        return zones;
    };

    const renderIvyFrames = () => {
        if (navRoot) {
            const navH = Math.ceil(navRoot.getBoundingClientRect().height || navRoot.offsetHeight || 76);
            document.documentElement.style.setProperty("--site-nav-h", `${navH}px`);

            let garland = navRoot.querySelector(".nav-ivy-garland");
            if (!garland) {
                garland = document.createElement("div");
                garland.className = "nav-ivy-garland";
                garland.setAttribute("aria-hidden", "true");
                navRoot.appendChild(garland);
            }
            const nw = navRoot.clientWidth || window.innerWidth || 1280;
            const nh = nw < 768 ? 82 : 118;
            const zones = computeNavbarZones(navRoot);
            garland.innerHTML = createFullWidthWavyIvySvg("Nav", nw, nh, zones, false);
        }

        if (footerRoot) {
            footerRoot.classList.add("ivy-footer-target");
            let fGarland = footerRoot.querySelector(".footer-ivy-garland");
            if (!fGarland) {
                fGarland = document.createElement("div");
                fGarland.className = "footer-ivy-garland";
                fGarland.setAttribute("aria-hidden", "true");
                footerRoot.appendChild(fGarland);
            }
            const fw = footerRoot.clientWidth || window.innerWidth || 1280;
            const fh = Math.max(96, (footerRoot.offsetHeight || 110) + 14);
            const fZones = [{ start: fw * 0.14, end: fw * 0.34 }, { start: fw * 0.66, end: fw * 0.86 }];
            fZones.edgeLeft = Math.min(72, fw * 0.08);
            fZones.edgeRight = Math.max(fw - 72, fw * 0.92);
            fGarland.innerHTML = createFullWidthWavyIvySvg("Ftr", fw, fh, fZones, true);
        }
    };

    renderIvyFrames();
    requestAnimationFrame(renderIvyFrames);
    window.addEventListener("load", renderIvyFrames);
    let ivyResizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(ivyResizeTimer);
        ivyResizeTimer = setTimeout(renderIvyFrames, 160);
    });
    window.addEventListener("siteLangChanged", () => requestAnimationFrame(renderIvyFrames));

    /* 2. MOBİL MENÜ LİNKİNE TIKLANDIĞINDA MENÜYÜ KAPAT */
    const menuContainer = document.querySelector("#mainMenu, #mainNavbar");

    if (menuContainer && typeof bootstrap !== "undefined") {
        document.querySelectorAll(".nav-link").forEach((link) => {
            link.addEventListener("click", () => {
                if (window.innerWidth < 992 && menuContainer.classList.contains("show")) {
                    const collapse = bootstrap.Collapse.getOrCreateInstance(menuContainer);
                    collapse.hide();
                }
            });
        });
    }

    /* 3. OTOMATİK YIL */
    document.querySelectorAll("#currentYear, [data-current-year]").forEach((el) => {
        el.textContent = new Date().getFullYear();
    });

    /* 4. ÜST SAYFA İLERLEME ÇUBUĞU */
    if (!document.querySelector(".home-progress, .site-progress")) {
        const progress = document.createElement("div");
        progress.className = "site-progress";
        progress.setAttribute("aria-hidden", "true");

        const progressBar = document.createElement("div");
        progressBar.className = "site-progress-bar";

        progress.appendChild(progressBar);
        document.body.appendChild(progress);

        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;
            const percent = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
            progressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
        };

        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);
        updateProgress();
    }

    /* 5. SAYFA GENELİ 3 BOYUTLU KAYDIRMA GEÇİŞLERİ (SCROLL REVEAL) */
    const revealSelectors = [
        ".section-heading",
        ".projects-heading",
        ".career-section-heading",
        ".survey-section-heading",
        ".stats-heading",
        ".timeline-heading",
        ".discovery-card",
        ".research-card",
        ".careermap-box",
        ".about-highlight",
        ".about-preview .col-lg-6",
        ".project-card",
        ".hero-metric-pill",
        ".quick-lab-card",
        ".collab-step",
        ".collab-cta-bar",
        ".career-highlight",
        ".career-test-card",
        ".test-card",
        ".test-detail-card",
        ".tests-info-box",
        ".process-item",
        ".ai-report-box",
        ".disclaimer-content",
        ".survey-intro-box",
        ".survey-card",
        ".survey-bottom-box",
        ".stat-card",
        ".stat-box",
        ".stat-item",
        ".timeline-year",
        ".timeline-item",
        ".timeline-card",
        ".research-item",
        ".academic-content",
        ".profile-visual",
        ".profile-content",
        ".location-card",
        ".contact-info",
        ".contact-form",
        ".story-card",
        ".story-quote-box",
        ".about-ending",
        ".career-ending",
        ".projects-note",
        ".tubitak-closing"
    ];

    const targets = [];
    const seen = new Set();

    revealSelectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el, idx) => {
            if (seen.has(el) || el.classList.contains("js-reveal")) return;
            if (el.closest("main > section:first-child")) return;
            seen.add(el);
            el.classList.add("site-reveal");
            const staggerIndex = idx % 4;
            el.style.setProperty("--reveal-delay", `${staggerIndex * 95}ms`);
            targets.push(el);
        });
    });

    /* 5B. SOSYAL MEDYA BAĞLANTILARINI UYGULA */
    document.querySelectorAll("a[data-social]").forEach((anchor) => {
        const key = anchor.dataset.social;
        const customUrl = key && SOCIAL_PROFILE_URLS[key] ? SOCIAL_PROFILE_URLS[key].trim() : "";
        if (customUrl) {
            anchor.href = customUrl;
        }
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
        targets.forEach((el) => el.classList.add("is-revealed"));
    } else if (targets.length > 0) {
        const revealTarget = (target, observer) => {
            target.classList.add("is-revealed");
            if (observer) observer.unobserve(target);
            setTimeout(() => {
                target.classList.remove("site-reveal", "is-revealed");
                target.style.removeProperty("--reveal-delay");
            }, 1100);
        };

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        revealTarget(entry.target, observer);
                    }
                });
            },
            {
                threshold: 0.04,
                rootMargin: "0px 0px -10px 0px"
            }
        );

        targets.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.98) {
                requestAnimationFrame(() => revealTarget(el, null));
            } else {
                revealObserver.observe(el);
            }
        });
    }

    /* 6. CAREERMAP TEST HUB KAYITLI SONUÇ ROZETLERİ */
    document.querySelectorAll("[data-saved-test]").forEach((badge) => {
        const key = `careermap_result_${badge.dataset.savedTest}`;
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.summary) {
                badge.textContent = `✓ Son Sonuç: ${parsed.summary}`;
                badge.classList.add("is-visible");
            }
        } catch (err) {
            // ignore storage access issues
        }
    });

    /* 7. PROJELER SAYFASI KATEGORİ FİLTRESİ */
    const filterButtons = document.querySelectorAll(".project-filter-btn");
    const emptyStateEl = document.querySelector(".projects-empty-state");

    if (filterButtons.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const chosen = btn.dataset.filter || "all";
                const liveItems = document.querySelectorAll(".project-filter-item");

                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle("is-active", isActive);
                    b.setAttribute("aria-pressed", String(isActive));
                });

                let visibleCount = 0;
                liveItems.forEach((item) => {
                    const cats = (item.dataset.category || "").split(/\s+/);
                    const match = chosen === "all" || cats.includes(chosen);
                    item.classList.toggle("is-hidden", !match);
                    if (match) {
                        visibleCount += 1;
                        item.classList.remove("is-filtering-in");
                        void item.offsetWidth;
                        item.classList.add("is-filtering-in");
                    }
                });

                if (emptyStateEl) {
                    emptyStateEl.hidden = visibleCount > 0;
                }
            });
        });
    }

    /* 7B. CAREERMAP KOMPAKT BİLGİLENDİRME AÇ/KAPAT */
    const disclaimerBtn = document.getElementById("careerDisclaimerBtn");
    const disclaimerBody = document.getElementById("careerDisclaimerBody");
    if (disclaimerBtn && disclaimerBody) {
        disclaimerBtn.addEventListener("click", () => {
            const expanded = disclaimerBtn.getAttribute("aria-expanded") === "true";
            disclaimerBtn.setAttribute("aria-expanded", String(!expanded));
            disclaimerBody.hidden = expanded;
        });
    }

    /* 8. KARANLIK / AYDINLIK MOD VE SİTE İÇİ ARAMA */
    const normalizeTr = (text) =>
        String(text || "")
            .toLocaleLowerCase("tr-TR")
            .replace(/ı/g, "i")
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/â/g, "a")
            .replace(/î/g, "i")
            .replace(/û/g, "u");

    const SITE_SEARCH_ITEMS = [
        {
            title: "Ana Sayfa — Dr. Öğr. Üyesi Aycan Pekpazar",
            cat: "Sayfa",
            desc: "Endüstri Mühendisliği, Kullanıcı Deneyimi (UX), E-Ticaret, Ergonomi ve Psikoloji odaklı akademik portfolyo.",
            url: "index.html",
            icon: "bi-house-door-fill",
            keywords: "ana sayfa aycan pekpazar endustri muhendisligi samsun universitesi ux"
        },
        {
            title: "Hakkımda & Akademik Özgeçmiş",
            cat: "Sayfa",
            desc: "Eğitim geçmişi, doktora çalışması, araştırma alanları ve bilimsel üretim metrikleri.",
            url: "hakkimda.html",
            icon: "bi-person-badge-fill",
            keywords: "hakkimda ozgecmis cv egitim doktora orta dogu teknik odtu gazi samsun"
        },
        {
            title: "Ofis & Kampüs Konumu (Ballıca Kampüsü Haritası)",
            cat: "Kampüs",
            desc: "Samsun Üniversitesi Ballıca Kampüsü · Mühendislik ve Doğa Bilimleri Fakültesi harita ve yol tarifi.",
            url: "iletisim.html#konum",
            icon: "bi-geo-alt-fill",
            keywords: "harita konum ofis adres ballica kampusu 19 mayis samsun muhendislik fakultesi"
        },
        {
            title: "Projeler, Araştırmalar & Keşif Merkezi",
            cat: "Sayfa",
            desc: "TÜBİTAK 2209-A projeleri, CareerMap AI, anket çalışmaları ve bilimsel katkı özeti.",
            url: "projeler.html",
            icon: "bi-layers-fill",
            keywords: "projeler portfoy arastirma istatistik yayin tubitak anketler"
        },
        {
            title: "CareerMap AI — Yapay Zekâ Kariyer ve Test Merkezi",
            cat: "Testler",
            desc: "Kişilik, stres ve kariyer eğilimini bilimsel ölçeklerle ölçen entegre keşif platformu.",
            url: "careermap.html",
            icon: "bi-compass-fill",
            keywords: "careermap ai yapay zeka test kariyer kisilik stres"
        },
        {
            title: "Kişilik Envanteri (IPIP-NEO-120)",
            cat: "Testler",
            desc: "120 maddelik Beş Faktör Kişilik Modeli analizi: Açıklık, Sorumluluk, Dışadönüklük, Uyumluluk, Duygusal Denge.",
            url: "kisilik_testi.html",
            icon: "bi-person-hearts",
            keywords: "kisilik testi ipip neo 120 bes faktor big five envanter"
        },
        {
            title: "Kariyer Eğilimi Testi (RIASEC-60)",
            cat: "Testler",
            desc: "60 soruluk Holland Mesleki Tipoloji analizi ve 3 harfli kariyer profili.",
            url: "kariyer_testi.html",
            icon: "bi-briefcase-fill",
            keywords: "kariyer testi riasec 60 holland meslek egilim ilgi"
        },
        {
            title: "Stres & Psikolojik Sağlamlık Testi (BRS-6)",
            cat: "Testler",
            desc: "6 soruluk Kısa Psikolojik Sağlamlık Ölçeği ile toparlanma kapasitesi analizi.",
            url: "stres_testi.html",
            icon: "bi-heart-pulse-fill",
            keywords: "stres testi brs 6 psikolojik saglamlik dayanaklilik"
        },
        {
            title: "TÜBİTAK 2209-A Projeleri (2022–2025)",
            cat: "TÜBİTAK",
            desc: "Danışmanlığında yürütülen 8 öğrenci araştırma projesinin yıllara göre tam kronolojisi.",
            url: "tubitak.html",
            icon: "bi-award-fill",
            keywords: "tubitak 2209 a ogrenci projeleri 2022 2023 2024 2025"
        },
        {
            title: "Kripto Para Borsalarının Kullanımını Etkileyen Faktörler",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2022) — Teknoloji kabul ve kullanıcı davranışı analizi.",
            url: "tubitak.html",
            icon: "bi-currency-bitcoin",
            keywords: "kripto para borsa tubitak 2022 kullanim faktor"
        },
        {
            title: "Twitch Canlı Yayın Platformunun Kullanımını Etkileyen Faktörler",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2022) — Etkileşimli medya ve izleyici deneyimi incelemesi.",
            url: "tubitak.html",
            icon: "bi-broadcast",
            keywords: "twitch canli yayin medya kullanici deneyimi 2022"
        },
        {
            title: "NFT Borsalarının Kullanımını Etkileyen Faktörler",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2022) — Dijital varlık ve platform güven algısı araştırması.",
            url: "tubitak.html",
            icon: "bi-hexagon-fill",
            keywords: "nft nitelikli fikri tapu dijital borsa 2022"
        },
        {
            title: "Sosyal Medya Kullanımının Sosyal İzolasyon ve Yalnızlık Üzerindeki Rolü",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2023) — Kişilik özelliklerinin dijital yalnızlığa etkisi.",
            url: "tubitak.html",
            icon: "bi-chat-heart-fill",
            keywords: "sosyal medya izolasyon yalnizlik kisilik 2023"
        },
        {
            title: "Türkiye'deki Üniversitelerde ChatGPT Kullanımı (Teknoloji Kabul Modeli)",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2023) — Üretken yapay zekânın yükseköğretimde benimsenmesi.",
            url: "tubitak.html",
            icon: "bi-cpu-fill",
            keywords: "chatgpt yapay zeka teknoloji kabul modeli tam universite 2023"
        },
        {
            title: "Yükseköğretim Yurtlarında Hizmet Kalitesi: Samsun İli Örneği",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2024) — Öğrenci memnuniyeti ve servis kalitesi modellemesi.",
            url: "tubitak.html",
            icon: "bi-building-check",
            keywords: "yurt hizmet kalitesi ogrenci memnuniyeti samsun 2024"
        },
        {
            title: "Sac Metal Üretim Hattında Ergonomik Risklerin İyileştirilmesi",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2025) — Endüstriyel ergonomi, duruş analizi ve İSG saha çalışması.",
            url: "tubitak.html",
            icon: "bi-shield-check",
            keywords: "ergonomi sac metal uretim hatti isg risk 2025"
        },
        {
            title: "Türkiye'de İş Kazalarının Güncel Durumu (2020–2024 Analizi)",
            cat: "TÜBİTAK",
            desc: "TÜBİTAK 2209-A (2025) — Sektörel ve demografik iş sağlığı verileri analizi.",
            url: "tubitak.html",
            icon: "bi-bar-chart-line-fill",
            keywords: "is kazalari isg sektorel demografik analiz 2025"
        },
        {
            title: "Hikâyeler & Yazım İpuçları",
            cat: "Sayfa",
            desc: "Özgün öykü seçkisi (İlahi Komedya: Optimizasyon) ve yazarlık mutfağından etkileşimli ipuçları.",
            url: "hikaye.html",
            icon: "bi-book-half",
            keywords: "hikaye hikayeler ilahi komedya optimizasyon yazim ipuclari oyku"
        },
        {
            title: "Yayınlanan Makaleler ve Bilimsel Eserler (39 Kayıt)",
            cat: "Yayınlar",
            desc: "SCI/SSCI, ESCI, Scopus ve TRDizin makaleleri, Springer kitap bölümleri ve bildiriler arşivi.",
            url: "makaleler.html",
            icon: "bi-journal-richtext",
            keywords: "makale makaleler yayinlar mobile usability ott tv instagram afad weee springer scopus ssci"
        },
        {
            title: "İletişim, Randevu Sistemi & Kampüs Haritası",
            cat: "Sayfa",
            desc: "aycan.pekpazar@samsun.edu.tr, çevrimiçi/ofis görüşme randevusu, LinkedIn, Instagram, akademik profil ve harita.",
            url: "iletisim.html",
            icon: "bi-envelope-paper-fill",
            keywords: "iletisim randevu gorusme takvim eposta mail mesaj linkedin instagram samsun ofis konum harita"
        }
    ];

    const SEARCH_ITEM_EN = {
        "index.html": { title: "Home — Asst. Prof. Dr. Aycan Pekpazar", cat: "Page", desc: "Industrial Engineering, UX, E-Commerce, Ergonomics & Psychology academic portfolio." },
        "hakkimda.html": { title: "About & Academic CV", cat: "Page", desc: "Education history, doctoral background, research fields and scientific metrics." },
        "iletisim.html#konum": { title: "Office & Campus Location (Ballıca Campus Map)", cat: "Campus", desc: "Samsun University Ballıca Campus · Faculty of Engineering and Natural Sciences map & directions." },
        "projeler.html": { title: "Projects, Research & Discovery Hub", cat: "Page", desc: "TÜBİTAK 2209-A projects, CareerMap AI, published works and scientific overview." },
        "makaleler.html": { title: "Published Articles & Scientific Works (39 Records)", cat: "Publications", desc: "Indexed journal articles (SCI/SSCI/ESCI/Scopus/TRDizin), book chapters, and proceedings." },
        "careermap.html": { title: "CareerMap AI — Career & Psychometric Assessment Hub", cat: "Tests", desc: "Integrated discovery platform measuring personality traits, stress resilience and career interests." },
        "kisilik_testi.html": { title: "Personality Inventory (IPIP-NEO-120)", cat: "Tests", desc: "120-item Big Five Personality analysis across 5 domains and 30 facets." },
        "kariyer_testi.html": { title: "Career Interest Inventory (RIASEC-60)", cat: "Tests", desc: "60-item Holland Occupational Typology inventory and 3-letter RIASEC profile." },
        "stres_testi.html": { title: "Stress & Psychological Resilience Test (BRS-6)", cat: "Tests", desc: "6-item Brief Resilience Scale evaluating recovery capacity." },
        "tubitak.html": { title: "TÜBİTAK 2209-A & B Projects (2022–2025)", cat: "TÜBİTAK", desc: "Full chronological archive of 8 supervised student research projects." },
        "hikaye.html": { title: "Stories & Writing Tips", cat: "Page", desc: "Original short stories and an interactive writing craft tips deck." },
        "iletisim.html": { title: "Contact, Appointment Scheduler & Map", cat: "Page", desc: "aycan.pekpazar@samsun.edu.tr, office/online booking scheduler, LinkedIn, Instagram & map." }
    };

    const navContainer = document.querySelector(".custom-navbar > .container");
    let currentLang = document.documentElement.getAttribute("lang") === "en" ? "en" : "tr";

    if (navContainer && !navContainer.querySelector(".nav-tools")) {
        const navTools = document.createElement("div");
        navTools.className = "nav-tools";

        const searchBtn = document.createElement("button");
        searchBtn.type = "button";
        searchBtn.className = "nav-tool-btn nav-search-btn";
        searchBtn.setAttribute("aria-label", "Site içi arama aç");
        searchBtn.setAttribute("title", "Site içi arama");
        searchBtn.innerHTML = `<i class="bi bi-search" aria-hidden="true"></i><span class="nav-tool-label">Ara</span>`;

        const utilCapsule = document.createElement("div");
        utilCapsule.className = "nav-util-capsule";
        utilCapsule.setAttribute("role", "group");
        utilCapsule.setAttribute("aria-label", "Dil ve tema seçimi");

        const langBtn = document.createElement("button");
        langBtn.type = "button";
        langBtn.className = "nav-tool-btn nav-lang-btn";
        langBtn.setAttribute("aria-label", "Dili Türkçe veya İngilizce olarak değiştir");

        const divider = document.createElement("span");
        divider.className = "nav-util-divider";
        divider.setAttribute("aria-hidden", "true");

        const themeBtn = document.createElement("button");
        themeBtn.type = "button";
        themeBtn.className = "nav-tool-btn nav-theme-btn";
        themeBtn.setAttribute("aria-label", "Karanlık ve aydınlık modu değiştir");

        const syncThemeUi = () => {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            themeBtn.setAttribute("aria-pressed", String(isDark));
            if (currentLang === "en") {
                themeBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
                themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
                themeBtn.innerHTML = isDark
                    ? `<i class="bi bi-sun-fill" aria-hidden="true"></i>`
                    : `<i class="bi bi-moon-stars-fill" aria-hidden="true"></i>`;
            } else {
                themeBtn.setAttribute("title", isDark ? "Aydınlık moda geç" : "Karanlık moda geç");
                themeBtn.setAttribute("aria-label", isDark ? "Aydınlık moda geç" : "Karanlık moda geç");
                themeBtn.innerHTML = isDark
                    ? `<i class="bi bi-sun-fill" aria-hidden="true"></i>`
                    : `<i class="bi bi-moon-stars-fill" aria-hidden="true"></i>`;
            }
        };

        const syncLangBtnUi = () => {
            const isEn = currentLang === "en";
            langBtn.setAttribute("aria-pressed", String(isEn));
            langBtn.setAttribute("title", isEn ? "Türkçeye geç" : "Switch to English");
            langBtn.innerHTML = `<i class="bi bi-translate" aria-hidden="true"></i><span class="nav-lang-code">${isEn ? "TR" : "EN"}</span>`;
            searchBtn.setAttribute("title", isEn ? "Search site" : "Site içi arama");
            searchBtn.innerHTML = `<i class="bi bi-search" aria-hidden="true"></i><span class="nav-tool-label">${isEn ? "Search" : "Ara"}</span>`;
            syncThemeUi();
        };

        themeBtn.addEventListener("click", () => {
            const nextIsDark = document.documentElement.getAttribute("data-theme") !== "dark";
            const nextTheme = nextIsDark ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", nextTheme);
            try {
                localStorage.setItem("aycan_theme", nextTheme);
            } catch (err) {
                // ignore storage issues
            }
            syncThemeUi();
        });

        utilCapsule.appendChild(langBtn);
        utilCapsule.appendChild(divider);
        utilCapsule.appendChild(themeBtn);

        navTools.appendChild(searchBtn);
        navTools.appendChild(utilCapsule);

        const toggler = navContainer.querySelector(".navbar-toggler");
        if (toggler) {
            navContainer.insertBefore(navTools, toggler);
        } else {
            navContainer.appendChild(navTools);
        }

        /* Navbar kayan aktif kapsül (Fluid Sliding Indicator) */
        const navMenuEl = navContainer.querySelector(".nav-menu");
        if (navMenuEl && !navMenuEl.querySelector(".nav-fluid-pill")) {
            const fluidPill = document.createElement("span");
            fluidPill.className = "nav-fluid-pill";
            fluidPill.setAttribute("aria-hidden", "true");
            navMenuEl.prepend(fluidPill);
            navMenuEl.classList.add("has-fluid-pill");

            const moveFluidPill = (targetLink) => {
                if (!targetLink || window.innerWidth < 992) {
                    fluidPill.style.opacity = "0";
                    return;
                }
                const menuRect = navMenuEl.getBoundingClientRect();
                const linkRect = targetLink.getBoundingClientRect();
                if (menuRect.width === 0 || linkRect.width === 0) return;
                const x = linkRect.left - menuRect.left;
                fluidPill.style.width = `${linkRect.width.toFixed(1)}px`;
                fluidPill.style.transform = `translateX(${x.toFixed(1)}px)`;
                fluidPill.style.opacity = "1";
            };

            const syncToActiveNav = () => {
                moveFluidPill(navMenuEl.querySelector(".nav-link.active"));
            };

            navMenuEl.querySelectorAll(".nav-link").forEach((link) => {
                link.addEventListener("mouseenter", () => moveFluidPill(link));
                link.addEventListener("focus", () => moveFluidPill(link));
            });
            navMenuEl.addEventListener("mouseleave", syncToActiveNav);
            window.addEventListener("resize", () => requestAnimationFrame(syncToActiveNav));
            window.addEventListener("siteLangChanged", () => requestAnimationFrame(syncToActiveNav));
            requestAnimationFrame(syncToActiveNav);
        }

        /* ARAMA MODALI */
        const backdrop = document.createElement("div");
        backdrop.className = "site-search-backdrop";
        backdrop.setAttribute("hidden", "");
        backdrop.innerHTML = `
            <div class="site-search-modal" role="dialog" aria-modal="true" aria-labelledby="siteSearchTitle">
                <div class="site-search-header">
                    <span class="site-search-title" id="siteSearchTitle">
                        <i class="bi bi-compass-fill" aria-hidden="true"></i> <span data-search-i18n="title">Site İçi Arama</span>
                    </span>
                    <button type="button" class="site-search-close" aria-label="Aramayı kapat">
                        <i class="bi bi-x-lg" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="site-search-input-wrap">
                    <i class="bi bi-search" aria-hidden="true"></i>
                    <input type="search" id="siteSearchInput" class="site-search-input"
                           placeholder="Sayfa, TÜBİTAK projesi, test veya Ballıca Kampüsü ara..." autocomplete="off">
                    <kbd class="site-search-esc">ESC</kbd>
                </div>
                <div class="site-search-cats" role="tablist" aria-label="Arama kategorileri">
                    <button type="button" class="search-cat-pill is-active" data-cat="Tümü">Tümü</button>
                    <button type="button" class="search-cat-pill" data-cat="Sayfa">Sayfalar</button>
                    <button type="button" class="search-cat-pill" data-cat="Testler">Testler</button>
                    <button type="button" class="search-cat-pill" data-cat="TÜBİTAK">TÜBİTAK</button>
                    <button type="button" class="search-cat-pill" data-cat="Kampüs">Kampüs</button>
                </div>
                <div class="site-search-results" id="siteSearchResults" role="listbox"></div>
                <div class="site-search-footer">
                    <span data-search-i18n="hint"><kbd>↑</kbd> <kbd>↓</kbd> Gezin · <kbd>Enter</kbd> Aç</span>
                    <span id="siteSearchCount"></span>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        const searchInput = backdrop.querySelector("#siteSearchInput");
        const resultsEl = backdrop.querySelector("#siteSearchResults");
        const countEl = backdrop.querySelector("#siteSearchCount");
        const closeBtn = backdrop.querySelector(".site-search-close");
        const catPills = backdrop.querySelectorAll(".search-cat-pill");
        const searchTitleSpan = backdrop.querySelector('[data-search-i18n="title"]');
        const searchHintSpan = backdrop.querySelector('[data-search-i18n="hint"]');

        const CAT_LABELS_EN = { "Tümü": "All", "Sayfa": "Pages", "Testler": "Tests", "TÜBİTAK": "TÜBİTAK", "Kampüs": "Campus" };
        const CAT_LABELS_TR = { "Tümü": "Tümü", "Sayfa": "Sayfalar", "Testler": "Testler", "TÜBİTAK": "TÜBİTAK", "Kampüs": "Kampüs" };

        const syncSearchModalLang = () => {
            const isEn = currentLang === "en";
            if (searchTitleSpan) searchTitleSpan.textContent = isEn ? "Site Search" : "Site İçi Arama";
            if (searchInput) {
                searchInput.placeholder = isEn
                    ? "Search pages, TÜBİTAK projects, tests or Ballıca Campus..."
                    : "Sayfa, TÜBİTAK projesi, test veya Ballıca Kampüsü ara...";
            }
            if (searchHintSpan) {
                searchHintSpan.innerHTML = isEn
                    ? `<kbd>↑</kbd> <kbd>↓</kbd> Navigate · <kbd>Enter</kbd> Open`
                    : `<kbd>↑</kbd> <kbd>↓</kbd> Gezin · <kbd>Enter</kbd> Aç`;
            }
            catPills.forEach((p) => {
                const cat = p.dataset.cat;
                p.textContent = isEn ? (CAT_LABELS_EN[cat] || cat) : (CAT_LABELS_TR[cat] || cat);
            });
        };

        let activeCat = "Tümü";
        let activeIdx = 0;
        let currentMatches = [];
        let lastFocused = null;

        const renderSearchResults = () => {
            const rawQ = searchInput.value.trim();
            const q = normalizeTr(rawQ);
            const terms = q.split(/\s+/).filter(Boolean);
            const isEn = currentLang === "en";

            currentMatches = SITE_SEARCH_ITEMS.filter((item) => {
                if (activeCat !== "Tümü" && item.cat !== activeCat) return false;
                if (terms.length === 0) return true;
                const enOver = SEARCH_ITEM_EN[item.url] || {};
                const hay = normalizeTr(`${item.title} ${item.cat} ${item.desc} ${enOver.title || ""} ${enOver.desc || ""} ${item.keywords}`);
                return terms.every((t) => hay.includes(t));
            });

            if (activeIdx >= currentMatches.length) activeIdx = 0;

            countEl.textContent = isEn ? `${currentMatches.length} results` : `${currentMatches.length} sonuç`;

            if (currentMatches.length === 0) {
                resultsEl.innerHTML = `
                    <div class="site-search-empty">
                        <i class="bi bi-search-heart" aria-hidden="true"></i>
                        <p>${isEn ? `No matching page or project found for "${rawQ.replace(/[<>&"]/g, "")}".` : `"${rawQ.replace(/[<>&"]/g, "")}" için eşleşen sayfa veya proje bulunamadı.`}</p>
                    </div>
                `;
                return;
            }

            resultsEl.innerHTML = currentMatches
                .map((item, idx) => {
                    const enOver = isEn && SEARCH_ITEM_EN[item.url];
                    const dispTitle = enOver ? enOver.title : item.title;
                    const dispCat = enOver ? enOver.cat : (isEn ? (CAT_LABELS_EN[item.cat] || item.cat) : item.cat);
                    const dispDesc = enOver ? enOver.desc : item.desc;
                    return `
                <a href="${item.url}" class="site-search-item${idx === activeIdx ? " is-highlighted" : ""}" data-idx="${idx}" role="option" aria-selected="${idx === activeIdx}">
                    <span class="site-search-item-icon"><i class="bi ${item.icon}" aria-hidden="true"></i></span>
                    <span class="site-search-item-body">
                        <span class="site-search-item-top">
                            <strong>${dispTitle}</strong>
                            <span class="site-search-item-cat">${dispCat}</span>
                        </span>
                        <span class="site-search-item-desc">${dispDesc}</span>
                    </span>
                    <i class="bi bi-arrow-right-short site-search-item-arrow" aria-hidden="true"></i>
                </a>`;
                })
                .join("");
        };

        const openSearch = () => {
            lastFocused = document.activeElement;
            backdrop.removeAttribute("hidden");
            document.body.classList.add("search-open");
            activeIdx = 0;
            renderSearchResults();
            requestAnimationFrame(() => searchInput.focus());
        };

        const closeSearch = () => {
            backdrop.setAttribute("hidden", "");
            document.body.classList.remove("search-open");
            if (lastFocused && typeof lastFocused.focus === "function") {
                lastFocused.focus();
            }
        };

        searchBtn.addEventListener("click", openSearch);
        closeBtn.addEventListener("click", closeSearch);
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeSearch();
        });

        catPills.forEach((pill) => {
            pill.addEventListener("click", () => {
                activeCat = pill.dataset.cat || "Tümü";
                catPills.forEach((p) => p.classList.toggle("is-active", p === pill));
                activeIdx = 0;
                renderSearchResults();
                searchInput.focus();
            });
        });

        searchInput.addEventListener("input", () => {
            activeIdx = 0;
            renderSearchResults();
        });

        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                if (currentMatches.length > 0) {
                    activeIdx = (activeIdx + 1) % currentMatches.length;
                    renderSearchResults();
                }
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (currentMatches.length > 0) {
                    activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length;
                    renderSearchResults();
                }
            } else if (e.key === "Enter" && currentMatches[activeIdx]) {
                e.preventDefault();
                window.location.href = currentMatches[activeIdx].url;
            }
        });

        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                if (backdrop.hasAttribute("hidden")) openSearch();
                else closeSearch();
            } else if (
                e.key === "/" &&
                backdrop.hasAttribute("hidden") &&
                !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")
            ) {
                e.preventDefault();
                openSearch();
            } else if (e.key === "Escape" && !backdrop.hasAttribute("hidden")) {
                closeSearch();
            } else if (e.key === "Tab" && !backdrop.hasAttribute("hidden")) {
                const focusables = backdrop.querySelectorAll('button, input, a[href], [tabindex]:not([tabindex="-1"])');
                if (focusables.length > 0) {
                    const first = focusables[0];
                    const last = focusables[focusables.length - 1];
                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        });

        /* 10. ÇİFT DİL (TR / EN) SİSTEMİ */
        const EN_PHRASES = {
            /* Ortak & Navbar & Footer */
            "İçeriğe geç": "Skip to content",
            "Araştırmadan yeniliğe, fikirden geleceğe.": "From research to innovation, from idea to future.",
            "AKADEMİK · PROJELER · YENİLİK": "ACADEMIC · PROJECTS · INNOVATION",
            "Ana Sayfa": "Home",
            "Projeler": "Projects",
            "CareerMap AI": "CareerMap AI",
            "CareerMap AI'ı Keşfet": "Explore CareerMap AI",
            "Makine Öğrenmesi": "Machine Learning",
            "Karar Modelleri": "Decision Models",
            "UX Değerlendirme": "UX Evaluation",
            "Bilişsel Yük": "Cognitive Load",
            "Lojistik Ağlar": "Logistics Networks",
            "Optimizasyon": "Optimization",
            "İstatistik": "Statistics",
            "Tahminleme": "Forecasting",
            "Hakkımda": "About",
            "İletişim": "Contact",
            "Makaleler": "Articles",
            "Anketler": "Surveys",
            "Testler & Anketler": "Tests & Surveys",
            "Bilim, araştırma ve yenilik.": "Science, research and innovation.",
            "Bilim, araştırma ve yenilik": "Science, research and innovation",
            "Tüm hakları saklıdır.": "All rights reserved.",
            "© 2026 Aycan Pekpazar · Tüm hakları saklıdır.": "© 2026 Aycan Pekpazar · All rights reserved.",
            "© 2026 Aycan Pekpazar · CareerMap AI · Tüm hakları saklıdır.": "© 2026 Aycan Pekpazar · CareerMap AI · All rights reserved.",
            "© 2026 Dr. Öğr. Üyesi Aycan Pekpazar | Tüm hakları saklıdır.": "© 2026 Asst. Prof. Dr. Aycan Pekpazar | All rights reserved.",
            "© 2026 Dr. Öğr. Üyesi Aycan Pekpazar. Tüm hakları saklıdır.": "© 2026 Asst. Prof. Dr. Aycan Pekpazar. All rights reserved.",
            "Dr. Öğr. Üyesi Aycan Pekpazar": "Asst. Prof. Dr. Aycan Pekpazar",
            "Samsun Üniversitesi · Endüstri Mühendisliği": "Samsun University · Industrial Engineering",
            /* Ana Sayfa */
            "SAMSUN ÜNİVERSİTESİ · ENDÜSTRİ MÜHENDİSLİĞİ": "SAMSUN UNIVERSITY · INDUSTRIAL ENGINEERING",
            "Bilimle keşfet,": "Discover with science,",
            "geleceği şekillendir.": "shape the future.",
            "Akademik çalışmalar, yenilikçi projeler ve etkileşimli araçlarla bilgiye, araştırmaya ve gelişime açılan bir yolculuk.": "A journey into knowledge, research, and growth through academic studies, innovative projects, and interactive tools.",
            "Projeleri Keşfet": "Explore Projects",
            "Akademik Özgeçmiş": "Academic CV",
            "Fikirden": "From Idea",
            "Geleceğe": "to Future",
            "Veri Analizi": "Data Analytics",
            "Yapay Zekâ": "Artificial Intelligence",
            "Endüstri 4.0": "Industry 4.0",
            "KEŞFETMEYE BAŞLA": "START EXPLORING",
            "Bilgiye açılan iki farklı kapı": "Two gateways to knowledge",
            "Akademik projeleri inceleyin, etkileşimli test ve anketlerle yeni keşifler yapın.": "Browse academic projects and discover new insights through interactive tests and surveys.",
            "01 / PROJELER": "01 / PROJECTS",
            "Fikirden projeye": "From idea",
            "uzanan yolculuk": "to project",
            "Bilimsel araştırmalar, TÜBİTAK çalışmaları ve yenilikçi proje fikirlerini keşfedin.": "Explore scientific research, TÜBİTAK studies, and innovative project ideas.",
            "Projeleri İncele": "View Projects",
            "02 / TESTLER & ANKETLER": "02 / TESTS & SURVEYS",
            "Kendini keşfet,": "Discover yourself,",
            "sonuçlarını öğren": "learn your results",
            "Kişilik, stres ve kariyer eğilimi testleriyle kendiniz hakkında yeni bilgiler edinin.": "Gain fresh insights into yourself through personality, stress, and career interest assessments.",
            "Testleri Keşfet": "Explore Tests",
            "AKADEMİK ÇALIŞMALAR": "ACADEMIC RESEARCH",
            "Araştırmanın farklı boyutları": "Different dimensions of research",
            "Endüstri mühendisliği perspektifiyle teknoloji, analiz ve sistem tasarımını bir araya getiren çalışma alanları.": "Research areas uniting technology, analytics, and system design from an industrial engineering perspective.",
            "Yapay zekâ uygulamaları ve makine öğrenmesi yaklaşımları.": "Artificial intelligence applications and machine learning methodologies.",
            "Kullanılabilirlik": "Usability",
            "Dijital platformlarda kullanıcı deneyimi ve arayüz değerlendirmeleri.": "User experience and interface usability evaluations on digital platforms.",
            "Tedarik Zinciri": "Supply Chain",
            "Tedarik zinciri ağı tasarımı ve lojistik sistemler.": "Supply chain network design and logistics systems.",
            "Veriye dayalı değerlendirme ve karar destek yaklaşımları.": "Data-driven evaluation and decision support approaches.",
            "KARİYERİNİ KEŞFET": "DISCOVER YOUR CAREER",
            "CareerMap AI ile": "Design a new path",
            "kendine yeni bir yol çiz.": "with CareerMap AI.",
            "Kişilik özelliklerini, stres düzeyini ve kariyer eğilimlerini keşfetmeye yönelik testlerle kendini daha yakından tanı.": "Get to know yourself better through scales covering personality traits, stress resilience, and career preferences.",
            "Kişilik Analizi": "Personality Analysis",
            "Kariyer Eğilimi": "Career Interest",
            "Test Sonuçları": "Assessment Results",
            /* Hikâyeler */
            "Projeler Portföyüne Dön": "Back to Projects Portfolio",
            "MİZAH · GÖZLEM · GÜNLÜK YAŞAM": "HUMOR · OBSERVATION · EVERYDAY LIFE",
            "Hayatın içinden,": "Stories from life,",
            "gülümseten hikâyeler.": "that bring a smile.",
            "Yoğun akademik tempo ve gündelik koşturmaca arasında saklı kalan küçük aksilikler, yanlış anlaşılmalar ve tanıdık tebessümler… Kısacık bir kahve molası eşliğinde okuyabileceğiniz kısa öykü seçkisi.": "Tiny mishaps, funny misunderstandings, and familiar smiles tucked inside busy academic days… A curated short story corner to enjoy over a quick coffee break.",
            "Öyküleri Keşfet": "Explore Stories",
            "3 Kısa Öykü": "3 Short Stories",
            "2 dk Okuma": "2 min Read",
            "EDEBİ MOLA": "LITERARY BREAK",
            "Gülümsemek serbesttir": "Smiles welcome",
            "Bazen bilimsel verilerin ötesinde en iyi gözlem, sıradan bir günün küçük sürprizlerinden doğar.": "Beyond charts and data, some of the sharpest observations come from small surprises in an ordinary day.",
            "Kahve Molası": "Coffee Break",
            "Tatlı Mizah": "Gentle Humor",
            "KISA ÖYKÜ SEÇKİSİ": "SHORT STORY SELECTION",
            "Okumak için bir hikâye seçin": "Choose a story to read",
            "Tümü (3)": "All (3)",
            "Günlük Hayat": "Everyday Life",
            "İletişim": "Communication",
            "Aksilikler": "Mishaps",
            "2 dk": "2 min",
            "GÜNLÜK HAYAT": "EVERYDAY LIFE",
            "Beş Dakikaya Hazırım": "Ready in Five Minutes",
            "Herkesin sözlüğünde aynı duran ama zaman algısında hiç aynı akmayan o meşhur beş dakikanın anatomisi.": "The anatomy of those famous “five minutes” that look identical on a clock yet stretch in everyday life.",
            "İLETİŞİM & MİZAH": "COMMUNICATION & HUMOR",
            "Yanlış Kişiye Giden Mesaj": "Message to the Wrong Chat",
            "Tek bir “Gönder” dokunuşunun üç saniyede başlattığı diplomatik kriz ve kahkaha dolu toparlanma hikâyesi.": "How a single tap on Send triggered a three-second crisis followed by collective laughter.",
            "TATLI AKSİLİKLER": "SWEET MISHAPS",
            "Bugün de Böyle Geçti": "That Kind of Day",
            "Planlı başlayan sıradan bir sabahın küçük sürprizlerle bambaşka bir ilham yürüyüşüne dönüşmesi…": "How a tightly scheduled morning wandered through minor detours straight into an unexpected spark of insight.",
            "Öyküyü Oku": "Read Story",
            "Bazen bir olayı eğlenceli kılan o an başımıza gelmesi, bazen de üzerinden birkaç kahvelik zaman geçmesidir.": "Sometimes what makes a moment funny is living through it; other times it just takes a couple of coffees’ distance.",
            "İYİ HİKÂYELERİN HATIRINA · EDİTORYAL SEÇKİ": "FOR THE SAKE OF GOOD STORIES · EDITORIAL SELECTION",
            /* CareerMap */
            "YAPAY ZEKÂ DESTEKLİ KARİYER YOLCULUĞU": "AI-ASSISTED CAREER JOURNEY",
            "✦ YAPAY ZEKÂ DESTEKLİ KARİYER YOLCULUĞU": "AI-ASSISTED CAREER JOURNEY",
            "Geleceğini keşfet,": "Discover your future,",
            "kendini tanı.": "know yourself.",
            "CareerMap AI, kişilik özelliklerini, stres durumunu ve kariyer eğilimlerini keşfetmene yardımcı olmayı amaçlayan bir kariyer yönlendirme projesidir.": "CareerMap AI is a career guidance initiative designed to help you explore your personality traits, stress resilience, and vocational tendencies.",
            "Yolculuğa Başla": "Start Journey",
            "Nasıl Çalışır?": "How It Works?",
            "Kendini tanımak, doğru sorularla başlar.": "Self-discovery begins with the right questions.",
            "Kişilik": "Personality",
            "Kariyer": "Career",
            "Farkındalık": "Awareness",
            "CAREERMAP AI HAKKINDA": "ABOUT CAREERMAP AI",
            "Herkesin kariyer yolculuğu": "Everyone's career journey",
            "kendine özeldir.": "is unique.",
            "Kariyer seçimleri yalnızca mesleklerden ibaret değildir. Kişinin ilgi alanları, kişilik özellikleri, stresle başa çıkma biçimi ve eğilimleri de bu yolculuğun önemli parçalarıdır.": "Career choices go beyond job titles. Personal interests, personality traits, stress-coping patterns, and inclinations all shape the journey.",
            "Kendini keşfetmeye hazır mısın?": "Ready to discover yourself?",
            "CareerMap AI, farklı değerlendirme araçları aracılığıyla kullanıcının kendisi hakkında farkındalık kazanmasını desteklemeyi hedefler.": "CareerMap AI aims to foster self-awareness through scientifically grounded assessment instruments.",
            "Bilgilendirme": "Notice & Scientific Disclaimer",
            "CareerMap AI, kişisel farkındalık ve kariyer yönlendirme amacı taşıyan bir projedir. Test sonuçları profesyonel psikolojik değerlendirme veya kesin mesleki karar yerine geçmez. Kullanıcı yanıtlarının ve sonuçlarının gizliliği, sistemin geliştirme sürecinde dikkate alınması gereken temel konulardandır.": "CareerMap AI is designed for personal reflection and career exploration. Assessment results do not replace professional clinical evaluation or definitive career counseling, and participant privacy remains a core design principle.",
            "KEŞİF ALANLARI": "DISCOVERY MODULES",
            "Senin için üç farklı keşif alanı.": "Three discovery modules tailored for you.",
            "Kendini farklı yönlerden tanımana yardımcı olacak değerlendirme başlıklarını keşfet.": "Explore validated assessment dimensions crafted to help you examine different facets of yourself.",
            "01 / KENDİNİ TANI": "01 / KNOW YOURSELF",
            "Kişilik Testi": "Personality Test",
            "Kişilik özelliklerini ve bireysel eğilimlerini keşfetmeye yönelik sorularla kendini daha yakından tanı.": "Explore your behavioral patterns and Big Five traits through structured reflection items.",
            "Kişilik testine başla ↗": "Start Personality Test ↗",
            "02 / FARKINDALIK KAZAN": "02 / BUILD RESILIENCE",
            "Stres Testi": "Stress & Resilience Test",
            "Günlük yaşam ve çalışma süreçlerindeki stresle ilişkili durumlara yönelik farkındalık kazan.": "Gain insight into how you recover from stressful academic and workplace demands.",
            "Stres testine başla ↗": "Start Stress Test ↗",
            "03 / YOLUNU KEŞFET": "03 / FIND YOUR PATH",
            "Kariyer Eğilimi Testi": "Career Interest Test",
            "İlgi alanların ve tercihlerin doğrultusunda kariyer eğilimlerini değerlendirmeye yönelik sorularla tanış.": "Discover your Holland vocational themes based on activities you genuinely enjoy.",
            "Kariyer testine başla ↗": "Start Career Test ↗",
            "SİSTEMİN İŞLEYİŞİ": "HOW IT WORKS",
            "Bir keşif yolculuğu, dört adım.": "One discovery journey, four steps.",
            "CareerMap AI ile değerlendirme sürecinin temel aşamalarını incele.": "Review the core stages of the CareerMap AI assessment workflow.",
            "Testini Seç": "Choose Your Test",
            "Kişilik, stres veya kariyer eğilimi testlerinden birini seçerek sürece başla.": "Begin by selecting Personality, Stress Resilience, or Career Interest.",
            "Soruları Cevapla": "Answer Prompts",
            "Seçtiğin değerlendirmeye ait soruları yanıtlayarak kendi görüşlerini paylaş.": "Respond candidly to the Likert items for your chosen scale.",
            "Sonuçlarını Gör": "View Analytics",
            "Planlanan değerlendirme sistemiyle cevapların analiz edilerek sonuçlarının sunulması hedeflenir.": "Your responses are scored transparently across scientific sub-dimensions.",
            "Raporunu Keşfet": "Explore Your Report",
            "Yapay zekâ destekli raporlama aşamasında sonuçların daha anlaşılır bir rapor hâline getirilmesi planlanmaktadır.": "Upcoming AI-assisted synthesis aims to organize scores into a narrative roadmap.",
            "YAPAY ZEKÂ DESTEKLİ RAPORLAMA": "AI-ASSISTED REPORTING",
            "Sonuçlarından": "From your scores",
            "anlamlı bir yol haritasına.": "to a meaningful roadmap.",
            "Projenin planlanan raporlama aşamasında yapay zekâ desteğiyle test sonuçlarının daha anlaşılır bir dille sunulması ve kişiye özel bir değerlendirme raporuna dönüştürülmesi hedeflenmektedir.": "The planned AI reporting layer translates quantitative profiles into clear, personalized guidance summaries.",
            "Raporlama özelliği geliştirme aşamasındadır.": "AI reporting feature is under active development.",
            "✧ Raporlama özelliği geliştirme aşamasındadır.": "AI reporting feature is under active development.",
            "KİŞİSEL YOL HARİTASI": "PERSONAL ROADMAP",
            "Geleceğini şekillendirmek": "Shaping your future",
            "kendini tanımakla başlar.": "starts with knowing yourself.",
            "Kendi kariyer yolculuğunu keşfetmek için ilk adımı at.": "Take the first step in mapping your academic and career journey.",
            "Testlere Hemen Başla ↑": "Jump to Tests ↑",
            /* Hakkımda */
            "01 — AKADEMİK YOLCULUK": "01 — ACADEMIC JOURNEY",
            "SAMSUN ÜNİVERSİTESİ": "SAMSUN UNIVERSITY",
            "KISACA BEN": "IN BRIEF",
            "Araştıran,": "Researching,",
            "üreten ve geliştiren.": "creating and advancing.",
            "Akademik çalışmalarını mühendislik, teknoloji ve insan odaklı araştırmaların kesişiminde sürdüren Aycan Pekpazar, farklı disiplinlerden beslenen bir araştırma yaklaşımını benimsemektedir.": "Conducting research at the intersection of engineering, technology, and human-centered studies, Aycan Pekpazar adopts an interdisciplinary scientific perspective.",
            "Endüstri mühendisliği alanındaki akademik birikimini; kullanılabilirlik, insan-bilgisayar etkileşimi ve yapay zekâ gibi çalışma alanlarıyla bir araya getirmektedir. Bu alanlarda yürüttüğü bilimsel çalışmalar, teknoloji ile insan arasındaki etkileşimi ve mühendislik uygulamalarını incelemeye odaklanır.": "She integrates her industrial engineering foundation with usability, human-computer interaction, and artificial intelligence to study how people interact with digital and engineering systems.",
            "Disiplinler arası araştırma, bilimsel üretim ve teknolojik gelişim odağında akademik çalışmalar.": "Academic work focused on interdisciplinary inquiry, scholarly output, and technological innovation.",
            "Üniversite": "University",
            "Fakülte": "Faculty",
            "Mühendislik ve Doğa Bilimleri": "Engineering and Natural Sciences",
            "Bölüm": "Department",
            "Endüstri Mühendisliği": "Industrial Engineering",
            "Unvan": "Title",
            "EĞİTİM GEÇMİŞİ": "EDUCATION",
            "Akademik yolculuk": "Academic background",
            "Bugünkü akademik birikimin temelini oluşturan eğitim süreci.": "Academic milestones shaping her multidisciplinary research portfolio.",
            "LİSANS": "BACHELOR'S DEGREE",
            "Gazi Üniversitesi": "Gazi University",
            "Mühendislik Fakültesi – Endüstri Mühendisliği": "Faculty of Engineering – Industrial Engineering",
            "YÜKSEK LİSANS": "MASTER'S DEGREE",
            "TOBB Ekonomi ve Teknoloji Üniversitesi": "TOBB University of Economics and Technology",
            "Elektrik-Elektronik Mühendisliği": "Electrical and Electronics Engineering",
            "DOKTORA": "PH.D.",
            "İstanbul Teknik Üniversitesi": "Istanbul Technical University",
            "Lisansüstü Eğitim Enstitüsü": "Graduate School",
            "AKADEMİK GÖREV": "ACADEMIC APPOINTMENT",
            "Bilginin üretildiği": "An academic environment",
            "akademik bir ortam.": "where knowledge grows.",
            "2021 yılından itibaren Samsun Üniversitesi Mühendislik ve Doğa Bilimleri Fakültesi, Endüstri Mühendisliği Bölümünde Dr. Öğr. Üyesi olarak görev yapmaktadır.": "Since 2021, she has served as Assistant Professor in the Department of Industrial Engineering at Samsun University.",
            "GÖREV BAŞLANGICI": "APPOINTED SINCE",
            "Günümüz": "Present",
            "BİLİMSEL ÇALIŞMALAR": "SCIENTIFIC FOCUS",
            "Araştırma alanları": "Research areas",
            "Akademik çalışmaların odaklandığı disiplinler.": "Core disciplines explored across her scholarly work.",
            "Sistemlerin, süreçlerin ve mühendislik uygulamalarının incelenmesi.": "Analysis of systems, operational workflows, and engineering applications.",
            "Yapay Zekâ": "Artificial Intelligence",
            "Yapay zekâ ve makine öğrenmesi yöntemlerinin araştırılması.": "Applied machine learning and AI-enabled modeling methods.",
            "İnsan-Bilgisayar Etkileşimi": "Human-Computer Interaction",
            "İnsanların dijital sistemlerle etkileşimlerinin incelenmesi.": "Empirical investigation of human interaction with digital interfaces.",
            "Mühendislik ve Teknoloji": "Engineering & Technology",
            "Mühendislik alanındaki teknolojik gelişmeler ve uygulamalar.": "Emerging engineering methods and technological adoption.",
            "AKADEMİK ÜRETİM": "SCHOLARLY OUTPUT",
            "Bilimsel katkılar": "Scientific contributions",
            "Akademik özgeçmişte paylaşılan bilimsel üretim ve atıf verileri.": "Publication and citation metrics reported in the academic curriculum vitae.",
            "Yayın": "Publications",
            "WoS Atıfı": "WoS Citations",
            "Scopus Atıfı": "Scopus Citations",
            "WoS H-İndeksi": "WoS H-Index",
            "Sayısal bilgiler paylaşılan özgeçmişte yer alan verilerdir.": "Metrics reflect records provided in the academic CV.",
            "OFİS & KAMPÜS KONUMU": "OFFICE & CAMPUS LOCATION",
            "Kampüste nerede bulunuyorum?": "Where can you find me on campus?",
            "Akademik danışmanlık ve yüz yüze görüşmeler için kampüs ve fakülte konum bilgileri.": "Campus address and interactive map directions for office hours and academic meetings.",
            "SAMSUN ÜNİVERSİTESİ · BALLICA KAMPÜSÜ": "SAMSUN UNIVERSITY · BALLICA CAMPUS",
            "Mühendislik ve Doğa Bilimleri Fakültesi": "Faculty of Engineering and Natural Sciences",
            "Endüstri Mühendisliği Bölümü · Dr. Öğr. Üyesi Aycan Pekpazar": "Dept. of Industrial Engineering · Asst. Prof. Dr. Aycan Pekpazar",
            "Açık Adres": "Street Address",
            "İstiklal Mah. Denizevleri Cad. No: 1/3 (Ballıca Kampüsü) · 19 Mayıs / Samsun": "İstiklal Mah. Denizevleri Cad. No: 1/3 (Ballıca Campus) · 19 Mayıs / Samsun, Türkiye",
            "Fakülte Santrali & İletişim": "Faculty Office & Contact",
            "+90 (362) 313 00 55 (Dahili: 2001) · aycan.pekpazar@samsun.edu.tr": "+90 (362) 313 00 55 (Ext: 2001) · aycan.pekpazar@samsun.edu.tr",
            "Google Haritalar'da Yol Tarifi ↗": "Directions in Google Maps ↗",
            "OpenStreetMap'te Aç": "Open in OpenStreetMap",
            "Bilimsel merak,": "Scientific curiosity",
            "sürekli gelişimin başlangıcıdır.": "sparks lifelong growth.",
            "Akademik çalışmaları keşfet": "Explore academic portfolio",
            /* Projeler */
            "AKADEMİK ÜRETİM & DİJİTAL ÇALIŞMALAR": "SCHOLARLY OUTPUT & DIGITAL WORK",
            "✦ AKADEMİK ÜRETİM & DİJİTAL ÇALIŞMALAR": "SCHOLARLY OUTPUT & DIGITAL WORK",
            "Fikirlerden projelere,": "From ideas to projects,",
            "araştırmadan geleceğe.": "from research to the future.",
            "Yapay zekâ destekli kariyer yönlendirme araçlarından TÜBİTAK öğrenci projelerine, çevrim içi saha anketlerinden psikometrik ölçme modüllerine uzanan disiplinler arası çalışmaların bütüncül vitrini.": "An integrated showcase spanning AI career discovery tools, supervised TÜBİTAK student grants, field surveys, and psychometric modules.",
            "Tüm Çalışmaları Gör": "View All Works",
            "Anketlere Katıl": "Join Surveys",
            "Akademik Yayın": "Academic Publications",
            "TÜBİTAK Projesi": "TÜBİTAK Projects",
            "Psikometrik Test": "Psychometric Tests",
            "Araştırma Anketi Modülü": "Research Survey Modules",
            "ÇALIŞMA ALANLARI & ÜRETİM": "WORK & OUTPUTS",
            "Projeler, Anketler ve Araştırmalar": "Projects, Surveys & Research",
            "Farklı soruların bilimsel verilere, etkileşimli araçlara, uygulamalı Ar-Ge çıktılarına ve hakemli makalelere dönüştüğü çalışmalar.": "Work transforming research questions into empirical datasets, interactive modules, applied R&D outcomes, and peer-reviewed articles.",
            "Farklı soruların bilimsel verilere, etkileşimli araçlara ve uygulamalı Ar-Ge çıktılarına dönüştüğü çalışmalar.": "Work transforming research questions into empirical datasets, interactive modules, and applied R&D outcomes.",
            "Tümü": "All",
            "Yapay Zekâ & Testler": "AI & Assessments",
            "TÜBİTAK & Bilim": "TÜBİTAK & Science",
            "Anketler & Kültür": "Surveys & Stories",
            "Aktif Platform": "Active Platform",
            "Projeyi incele": "Explore project",
            "6 Tamamlandı · 2 Devam Ediyor": "6 Completed · 2 Ongoing",
            "TÜBİTAK 2209-A & B Projeleri": "TÜBİTAK 2209-A & B Projects",
            "Proje yolculuğunu incele": "Explore project timeline",
            "4 Araştırma Modülü": "4 Research Modules",
            "Akademik Araştırma Anketleri": "Academic Field Surveys",
            "Anketleri keşfet": "Explore surveys",
            "186 Bilimsel Madde": "186 Scientific Items",
            "Psikometrik Test Ekosistemi": "Psychometric Test Suite",
            "Test modüllerine git": "Open test modules",
            "39 Yayın · 157+ Atıf": "39 Publications · 157+ Citations",
            "Kullanılabilirlik & İBE Araştırmaları": "Usability & HCI Studies",
            "Akademik profili incele": "View academic profile",
            "Okuma Molası": "Reading Break",
            "Günün İçinden Kısa Hikâyeler": "Everyday Short Stories",
            "Hikâyeleri oku": "Read stories",
            "ETKİLEŞİMLİ ARAÇLAR": "INTERACTIVE TOOLS",
            "Doğrudan Deneyimle: Testler & Anketler": "Experience Directly: Tests & Surveys",
            "Teste Başla": "Start Test",
            "Anketlere Git": "Go to Surveys",
            "PROJE ÜRETİM SÜRECİ": "RESEARCH WORKFLOW",
            "Bir fikir nasıl bilimsel projeye dönüşür?": "How does an idea become a research project?",
            "Ortak proje fikrin veya araştırma önerin mi var?": "Have a research proposal or collaboration idea?",
            "İletişime Geç": "Get in Touch",
            "Her proje doğru sorulan bir soruyla başlar.": "Every project starts with asking the right question.",
            /* Anketler */
            "AKADEMİK ARAŞTIRMALAR": "ACADEMIC STUDIES",
            "Fikirlerini paylaş,": "Share your perspective,",
            "araştırmalara katkı sağla.": "contribute to science.",
            "Bilimsel araştırmalar kapsamında hazırlanan anketleri inceleyebilir, görüşlerinizi paylaşarak araştırma süreçlerine katkıda bulunabilirsiniz.": "Browse research surveys and contribute your insights to ongoing scholarly investigations.",
            "Anketleri Keşfet": "Explore Surveys",
            "Görüşlerini paylaş": "Share your insights",
            "Bilime katkı sağla": "Support research",
            "Yeni fikirler keşfet": "Discover new ideas",
            "Aktif Ölçekler ve Planlanan Çalışmalar": "Active Scales & Upcoming Studies",
            "ALAN ARAŞTIRMALARI": "FIELD RESEARCH",
            "Planlanan akademik saha anketleri": "Upcoming thematic field surveys",
            "Hazırlık aşamasında": "In preparation",
            "Dijital Ürün Kullanılabilirliği & UX Ölçeği": "Digital Product Usability & UX Scale",
            "Sosyal Medya ve Dijital İletişim Alışkanlıkları": "Social Media & Digital Communication Habits",
            "Akademik Stres ve Bilişsel Toparlanma Çalışması": "Academic Stress & Cognitive Recovery Study",
            "Üretken Yapay Zekâ Araçlarının Teknoloji Kabulü": "Generative AI Technology Acceptance Survey",
            "Her fikir, yeni bir keşfin başlangıcıdır.": "Every thought is the beginning of discovery.",
            /* İletişim */
            "İLETİŞİM": "CONTACT",
            "Benimle iletişime geçin.": "Get in touch.",
            "Akademik çalışmalar, projeler ve iş birlikleri hakkında iletişim kurmak için aşağıdaki bilgileri kullanabilirsiniz.": "Use the details below to reach out regarding academic research, student projects, or collaborations.",
            "İLETİŞİM BİLGİLERİ": "CONTACT INFORMATION",
            "Size nasıl ulaşabilirim?": "How can we connect?",
            "Sorularınız, akademik çalışmalarınız ve proje önerileriniz için benimle iletişime geçebilirsiniz.": "Feel free to reach out with questions, research inquiries, or project proposals.",
            "E-posta": "Email",
            "Ofis & Fakülte": "Office & Faculty",
            "Haritada Gör ↗": "View on Map ↗",
            "Haritada Gör ↓": "View on Map ↓",
            "Akademik Profil": "Academic Profile",
            "Sosyal Medya & Akademik Hesaplar": "Social Media & Academic Profiles",
            "Sosyal Medya Hesapları": "Social Media Profiles",

            /* Projeler & Kitap & Hikâyeler & AVESİS & Randevu Ek Metinler */
            "Okuma & İpuçları": "Reading & Craft Tips",
            "İlahi Komedya & Yazım İpuçları": "Divine Comedy & Writing Tips",
            "Verimlilik ve optimizasyon kavramlarını kara mizahla anlatan “İlahi Komedya: Optimizasyon” öyküsü ve etkileşimli yazım ipuçları.": "“Divine Comedy: Optimization,” a dark-humor story on productivity and optimization, alongside interactive writing craft tips.",
            "Kara Mizah": "Dark Humor",
            "Yazım İpuçları": "Writing Tips",
            "Yazarlık İpuçları": "Writing Tips",
            "HİKÂYELER": "STORIES",
            "Satır aralarında yeni bir keşif": "A new discovery between the lines",
            "Gündelik hayatın içinden gülümseten hikâyelere ve yazım notlarına dokunmak için tıklayın…": "Click to step into lighthearted stories from everyday life and writing notes…",
            "Hikâyeleri Oku →": "Read Stories →",
            "Yazım Notları": "Writing Notes",
            "Her cümlede farklı bir bakış": "A fresh perspective in every line",
            "Okuma molasına başlamak için kapağa tıklayın…": "Click the cover to begin your reading break…",
            "Süreç Analizi": "Process Analysis",
            "Sistem Tasarımı": "System Design",
            "Arayüz Ergonomisi": "Interface Ergonomics",
            "Etkileşim Tasarımı": "Interaction Design",
            "Dijital Dönüşüm": "Digital Transformation",
            "Bilim, araştırma ve yenilik": "Science, research and innovation",
            "İlahi Komedya: Optimizasyon": "Divine Comedy: Optimization",
            "Optima ekibinin cennet kapısındaki kronometreli kuyruk analizi…": "Team Optima's stopwatch queue analysis at Heaven's gate…",
            "RACI & Cennem v0": "RACI & Cennem v0",
            "Ölçemediğimiz azabı yönetemeyiz…": "We cannot manage torment we cannot measure…",
            "İpuçları": "Tips",
            "Geri": "Previous",
            "İleri": "Next",
            "Toplam Yayın": "Total Publications",
            "Scholar Atıfı": "Scholar Citations",
            "Scholar H-İndeksi": "Scholar H-Index",
            "Sayısal veriler Samsun Üniversitesi AVESİS ve Google Akademik profilinden güncellenmiştir.": "Metrics are updated from the official Samsun University AVESİS and Google Scholar records.",
            "AVESİS · SEÇİLİ DERGİ MAKALELERİ": "AVESİS · SELECTED JOURNAL ARTICLES",
            "Yayınlanmış Hakemli Çalışmalar": "Published Peer-Reviewed Works",
            "Tüm 39 Yayını İncele": "Explore All 39 Publications",
            "39 Yayın · 168 Scopus Atıfı": "39 Publications · 168 Scopus Citations",
            "Endüstri mühendisliği sistemleri, dijital platformların kullanılabilirlik değerlendirmeleri, yapay zekâ ve insan-bilgisayar etkileşimi üzerine yayınlanmış makaleler ve akademik eserler.": "Published articles and scholarly works on industrial engineering systems, digital platform usability evaluation, AI, and HCI.",
            "Akademik Yayınlar": "Academic Publications",
            "AKADEMİK YAYIN ARŞİVİ": "ACADEMIC PUBLICATION ARCHIVE",
            "✦ AKADEMİK YAYIN ARŞİVİ": "✦ ACADEMIC PUBLICATION ARCHIVE",
            "HAKEMLİ ÇALIŞMALAR & BİLİMSEL ESERLER": "PEER-REVIEWED WORKS & SCHOLARLY ARTICLES",
            "Yayınlanan makaleler,": "Published articles,",
            "bilimsel eserler.": "scholarly works.",
            "Endüstri mühendisliği sistemleri, dijital platformların kullanılabilirlik değerlendirmeleri, yapay zekâ ve insan-bilgisayar etkileşimi üzerine yayımlanan makaleler, kitap bölümleri ve bildiriler.": "Published journal articles, book chapters, and conference papers on industrial engineering systems, usability evaluation, AI, and HCI.",
            "Yayınlanan Makaleler ve Bilimsel Eserler": "Published Articles & Scholarly Works",
            "Uluslararası ve ulusal hakemli dergilerde yayımlanan makaleler, kitap bölümleri ve bilimsel bildiriler.": "Peer-reviewed journal articles, international book chapters, and conference papers.",
            "Akademik Profili Gör ↗": "Academic Profile ↗",
            "Yayınları İncele": "Browse Publications",
            "Makaleleri İncele": "Browse Articles",
            "Makaleleri incele": "Browse articles",
            "Tüm Makaleleri İncele": "Explore All Articles",
            "Makaleler & Akademik Yayınlar": "Articles & Academic Publications",
            "MAKALELER & YAYIN": "ARTICLES & PUBLICATIONS",
            "Dergi Makalesi": "Journal Articles",
            "Kitap Bölümü": "Book Chapters",
            "Bildiri": "Proceedings",
            "Projeler ve Araştırmalar": "Projects & Research",
            "Anlatı & Kültür": "Stories & Culture",
            "Hikâyeler & Yazım İpuçları": "Stories & Writing Tips",
            "Mühendislik kavramlarını kara mizah ve kurguyla buluşturan özgün hikâyeler ve etkileşimli yazım ipuçları.": "Original stories blending engineering concepts with dark humor alongside interactive craft tips.",
            "Bilimsel yayın ve atıf göstergeleri güncel akademik indeks verilerine göre düzenlenmiştir.": "Publication and citation metrics reflect up-to-date academic indexing records.",
            "Kişilik & Kariyer Testleri": "Personality & Career Tests",
            "02 / CAREERMAP TESTLERİ": "02 / CAREERMAP TESTS",
            "Doğrudan Deneyimle: Psikometrik Testler": "Experience Directly: Psychometric Scales",
            "Kapsamlı kariyer analiz testlerini ve bilimsel ölçme modüllerini doğrudan çözebilirsiniz.": "Take validated psychometric career scales and measurement modules directly.",
            "Şu Anda Aktif Saha Anketi Bulunmuyor": "No Active Field Surveys Right Now",
            "Yeni bilimsel araştırmalar ve anket formları yayınlandığında burada otomatik olarak listelenecektir. Bu süreçte yukarıdaki CareerMap AI psikometrik ölçeklerini çözebilirsiniz.": "When new empirical research surveys are published, they will appear here automatically. Meanwhile, feel free to explore the CareerMap AI scales above.",
            "Bilgilendirme: Testlerin kapsamı ve veri gizliliği": "Notice: Test scope & data privacy",
            "YAYINLANAN ESERLER": "PUBLISHED WORKS",
            "Hikâyeler": "Stories",
            "Mühendislik kavramlarını tatlı bir kara mizahla buluşturan özgün hikâyeler ve yazım mutfağından ilham veren etkileşimli ipucu kartları. Yeni öyküler tamamlandıkça bu alanda yayınlanacaktır.": "Original stories blending engineering concepts with dark humor alongside interactive writing craft tips. New stories will be published here as they are completed.",
            "Samsun Üniversitesi Akademik Profili ↗": "Samsun University Academic Profile ↗",
            "Tüm Yayınları Projeler Sayfasında İncele": "Explore All Publications on Projects Page",
            "AKADEMİK PROFİL & ÖZGEÇMİŞ": "ACADEMIC PROFILE & CV",
            "Dergi Makaleleri": "Journal Articles",
            "Kitap Bölümleri": "Book Chapters",
            "Bildiriler": "Proceedings",
            "Randevu Planla": "Book Appointment",
            "Görüşme Randevusu Al": "Schedule Appointment",
            "AKADEMİK GÖRÜŞME PLANLAYICI": "ACADEMIC APPOINTMENT SCHEDULER",
            "Ofis & Çevrimiçi Randevu": "Office & Online Appointments",
            "Uygun günü ve saati seçin; randevu kaydınızı oluşturup tek tıkla takviminize ekleyin veya onay e-postası gönderin.": "Choose an available date and time slot, reserve your session, and export it to your calendar or email in one click.",
            "1. Gün Seçimi (Hafta İçi)": "1. Select Date (Weekdays)",
            "2. Uygun Saat Dilimi": "2. Available Time Slot",
            "Görüşme Türü": "Meeting Format",
            "Yüz Yüze (Ofis)": "In-Person (Office)",
            "Çevrimiçi": "Online Meeting",
            "Görüşme Konusu": "Topic",
            "Akademik Danışmanlık / Ders": "Academic Advising / Course",
            "TÜBİTAK 2209 / Araştırma": "TÜBİTAK 2209 / Research",
            "Bitirme Projesi / Tez": "Capstone Project / Thesis",
            "Kurumsal İş Birliği & Diğer": "Collaboration & Other",
            "Kısa Not (İsteğe Bağlı)": "Short Note (Optional)",
            "Randevuyu Oluştur": "Confirm Appointment",
            "Yönetici Girişi": "Admin Login",
            "Aktif · Katılıma Açık": "Active · Open Now",
            "Veri Toplama Tamamlandı": "Data Collection Closed",
            "Ankete Katıl": "Join Survey",
            "Tuhaf fikirlerden karakter ellerine, kara mizahtan son cümleyi aramaya kadar uzanan ilham verici kısa yazım ilkeleri. Önceki, sonraki ya da rastgele butonlarıyla veya kartın üzerine tıklayarak yeni bir ipucu açabilirsiniz.": "Concise craft principles spanning strange sparks, character hands, dark humor, and finding the ending. Use Previous, Next, Shuffle, or click the card to explore more tips.",
            "FİKİR & KURGU": "PREMISE & PLOT",
            "Projeler Portföyüne Dön": "Back to Projects Portfolio",
            "KARA MİZAH · OPTİMİZASYON · YAZIM NOTLARI": "DARK HUMOR · OPTIMIZATION · WRITING NOTES",
            "Bilimin ötesinden,": "Beyond science,",
            "satır arası hikâyeler.": "stories between the lines.",
            "Öyküyü Oku": "Read the Story",
            "1 Yayınlanan Öykü": "1 Published Story",
            "ÖNE ÇIKAN ÖYKÜ · 4 SAYFA": "FEATURED STORY · 4 PAGES",
            "Faz 1 Analizi": "Phase 1 Analysis",
            "Cennem v0": "Cennem v0",
            "“Güzellik bir KPI, yani temel performans göstergesi değil. Ölçemediğimiz şeyi yönetemeyiz.”": "“Beauty isn't a KPI—that is, a Key Performance Indicator. We cannot manage what we cannot measure.”",
            "İLK YAYINLANAN ESER": "FIRST PUBLISHED WORK",
            "Diğer hikâyeler henüz tamamlanmadı · Yakında": "Other stories are still unfinished · Coming soon",
            "01 · YAYINDA": "01 · PUBLISHED",
            "4 Sayfa (~7 dk)": "4 Pages (~7 min)",
            "KARA MİZAH · SÜREÇ YÖNETİMİ": "DARK HUMOR · PROCESS MANAGEMENT",
            "Cennetten Cehenneme Bir Süreç Dönüşümü Hikâyesi": "A Process Transformation Story from Heaven to Hell",
            "Tam Metni Oku (Sayfa 1’den)": "Read Full Text (From Page 1)",
            "YAZIM MUTFAĞINDAN NOTLAR": "NOTES FROM THE WRITING DESK",
            "Rastgele": "Shuffle",
            "Bazen bir olayı eğlenceli kılan o an başımıza gelmesi, bazen de üzerinden birkaç dakikalık mola vermektir.": "Sometimes what makes a moment fun is living through it right then; other times it's taking a brief breather afterward.",
            "İYİ HİKÂYELERİN HATIRINA · EDİTORYAL SEÇKİ": "FOR THE LOVE OF GOOD STORIES · EDITORIAL EDITION",
            "Mühendislik kavramlarını tatlı bir kara mizahla buluşturan ilk öykü": "The debut story blending engineering concepts with dark humor:",
            "“İlahi Komedya: Optimizasyon”": "“Divine Comedy: Optimization”",
            "ve yazım mutfağından ilham veren etkileşimli ipucu kartları. Diğer hikâyeler henüz yazım aşamasındadır.": "paired with interactive craft tips from the writing desk. Other stories are currently in progress.",
            "Optima Verimlilik ve Etkinlik Danışmanlığı’nın üç ortağı Selim, Aylin ve Burak, kendi “yalınlaştırma” başarılarının ardından cennet kapısındaki kuyrukta gözlerini açar. Kronometreler, RACI matrisleri, karbon sayaçlı kazanlar ve": "Three partners of Optima Efficiency & Effectiveness Consulting—Selim, Aylin, and Burak—wake up in Heaven's queue after their own 'lean' triumph. With stopwatches, RACI matrices, carbon-metered cauldrons, and",
            "“Birleşik Ahiret Operasyon Modeli: Cennem v0”": "“Unified Afterlife Operating Model: Heall v0”",
            "sunumuyla evrenin en sıra dışı verimlilik denetimi başlar.": "their presentation kicks off the universe's strangest efficiency audit.",
            "“Şeytan kendi ofisinde bir aksiyon maddeleri listesine bakarak ilk defa yorgun hissetti. Ama bir takip toplantısının takip toplantısına üst üste üçüncü kez girince içinde bir şey kırıldı…”": "“Staring at an action-item list in his office, Satan felt tired for the very first time. Entering his third consecutive follow-up-to-a-follow-up meeting, something inside him finally broke…”",
            "S.1": "P.1",
            "S.2": "P.2",
            "S.3": "P.3",
            "S.4": "P.4",
            "MESAJ GÖNDERİN": "SEND A MESSAGE",
            "Bir mesaj bırakın.": "Leave a message.",
            "Görüş, öneri veya akademik iş birliği taleplerinizi aşağıdaki form aracılığıyla doğrudan iletebilirsiniz.": "Send feedback, questions, or research collaboration requests directly through the form below.",
            "Görüş, öneri veya akademik iş birliği taleplerinizi aşağıdaki form aracılığıyla doğrudan e-posta taslağı olarak hazırlayabilirsiniz.": "Send feedback, questions, or research collaboration requests by generating a pre-filled email draft below.",
            "Ad Soyad": "Full Name",
            "Konu": "Subject",
            "Mesajınız": "Your Message",
            "Mesaj Gönder": "Send Message",
            "Mesajınız doğrudan güvenli gelen kutusuna kaydedilir; dilerseniz e-posta taslağı da açabilirsiniz.": "Your message is stored directly in the secure inbox; you can also open a pre-filled email draft.",
            "Gönder butonuna tıkladığınızda e-posta uygulamanızda ön doldurulmuş taslak açılır.": "Clicking Send opens a pre-filled draft in your default email application.",
            "← Tüm Anketlere Dön": "← Back to All Surveys",
            "Ad Soyad / Rumuz (İsteğe Bağlı)": "Full Name / Alias (Optional)",
            "E-posta (İsteğe Bağlı)": "Email (Optional)",
            "Anket Yanıtını Gönder": "Submit Survey Response",
            /* TÜBİTAK */
            "ARAŞTIRMA • BİLİM • GELİŞİM": "RESEARCH • SCIENCE • GROWTH",
            "Fikirlerden": "From ideas",
            "projelere": "to funded projects",
            "uzanan bir yolculuk.": "a collaborative journey.",
            "Öğrencilerle birlikte yürütülen TÜBİTAK projeleriyle araştırmayı, üretmeyi ve yeni fikirleri hayata geçirmeyi destekliyoruz.": "Empowering undergraduate research, innovation, and scholarly production through TÜBİTAK student grants.",
            "ARAŞTIRMA VE ÜRETİM": "RESEARCH OUTPUT",
            "Proje Yolculuğumuz": "Project Metrics",
            "Toplam Proje": "Total Projects",
            "Tamamlanan Proje": "Completed",
            "Devam Eden Proje": "Ongoing",
            "ARAŞTIRMA ARŞİVİ": "RESEARCH ARCHIVE",
            "Yıllara Yayılan Bir": "A Multi-Year",
            "Proje Yolculuğu": "Project Timeline",
            "2022'den bugüne, öğrencilerle birlikte yürütülen araştırmalar ve bilimsel çalışmalar.": "Supervised student grants and scholarly outputs from 2022 to the present.",
            "İlk Adımlar": "First Milestones",
            "Araştırmalar Derinleşiyor": "Deepening Inquiry",
            "Yeni Perspektifler": "New Perspectives",
            "Devam Eden Çalışmalar": "Ongoing Grants",
            "Tamamlandı": "Completed",
            "Devam Ediyor": "Ongoing",
            "Her fikir, yeni bir araştırmanın başlangıcıdır.": "Every idea sparks a new scientific inquiry.",
            /* Kitap içi ve diğer ek metinler */
            "Bazen beş dakika, hayatın en esnek zaman birimidir…": "Sometimes five minutes is life’s most elastic unit…",
            "Üç saniyede başlayan tatlı telaş…": "Sweet chaos triggered in three seconds…",
            "KELİMELERİN DÜNYASI": "WORLD OF WORDS",
            "ÖYKÜLER": "STORIES",
            "HER HİKÂYE BİR YOLCULUKTUR": "EVERY STORY IS A JOURNEY",
            "Hikâyelerin dünyasına geç": "Step into stories",
            "Akademik profili görüntüle": "View academic profile",
            "Akademik çalışmalar, araştırma ve sürekli gelişim etrafında şekillenen bir yolculuk.": "A journey shaped around academic work, inquiry, and continuous growth.",
            "AKADEMİK PROFİL": "ACADEMIC PROFILE",
            /* Anketler & Projeler Tamamlama */
            "Alan araştırması anketlerinin yanı sıra CareerMap AI kapsamındaki bilimsel ölçekleri şimdi etkileşimli olarak yanıtlayabilirsiniz:": "Alongside field surveys, you can complete the scientific scales inside CareerMap AI interactively right now:",
            "Kişilik Envanteri (IPIP-NEO-120)": "Personality Inventory (IPIP-NEO-120)",
            "Kariyer Eğilimi (RIASEC-60)": "Career Interest (RIASEC-60)",
            "Psikolojik Sağlamlık (BRS-6)": "Stress Resilience (BRS-6)",
            "Araştırma alanlarımız doğrultusunda veri toplama takvimine alınacak tematik anket başlıkları.": "Thematic survey modules scheduled for data collection across our research domains.",
            "Web ve mobil platformlarda kullanıcı deneyimi, bilişsel yük ve etkileşim akıcılığını ölçen yapılandırılmış kullanılabilirlik anketi.": "Structured usability scale evaluating UX quality, cognitive load, and interaction flow across web and mobile apps.",
            "Üniversite öğrencilerinde dijital platform kullanım yoğunluğu ile sosyal bağlılık ve kişilik faktörleri arasındaki ilişkiyi inceleyen saha formu.": "Field questionnaire examining the link between social media usage, social connectedness, and personality traits among students.",
            "Yoğun proje ve sınav dönemlerinde stres algısı, zaman baskısı ve psikolojik sağlamlık stratejilerini değerlendiren araştırma anketi.": "Research survey investigating perceived stress, time pressure, and psychological resilience during exam and project peaks.",
            "Mühendislik eğitiminde yapay zekâ destekli öğrenme ve karar araçlarına yönelik algılanan fayda, kullanım kolaylığı ve güven anketi.": "Survey assessing perceived usefulness, ease of use, and trust in generative AI tools in engineering education.",
            "Akademik araştırmalara katılarak bilgi üretimine ve bilimsel çalışmalara katkıda bulunabilirsiniz.": "Participate in academic surveys to contribute directly to empirical knowledge generation.",
            "Ortalama 6–8 dk": "Approx. 6–8 min",
            "Ortalama 5–7 dk": "Approx. 5–7 min",
            "Ortalama 4–5 dk": "Approx. 4–5 min",
            "Etkileşim & UX": "Interaction & UX",
            "Davranış Bilimi": "Behavioral Science",
            "Ergonomi & Stres": "Ergonomics & Stress",
            "Teknoloji Kabulü": "Technology Acceptance",
            "Yapay Zekâ": "Artificial Intelligence",
            "Kariyer Analizi": "Career Analytics",
            "Kişilik Modelleme": "Personality Modeling",
            "Öğrenci Mentörlüğü": "Student Mentorship",
            "8 Proje": "8 Projects",
            "Anket Modülleri": "Survey Modules",
            "Veri Toplama": "Data Collection",
            "Katılımcı Katkısı": "Participant Insights",
            "Test modüllerine git": "Open test suite",
            "Sistemler": "Systems",
            "Kısa Anlatı": "Short Fiction",
            "Gündelik Gözlem": "Everyday Observation",
            "Motivasyon": "Motivation",
            "Seçili kategoride çalışma bulunamadı.": "No projects match the selected category.",
            "Kapsamlı kariyer analiz testlerini hemen çözebilir veya açık bilimsel anket modüllerine doğrudan geçebilirsin.": "Take comprehensive psychometric career scales directly or explore open research survey modules.",
            "Beş Büyük Faktör ve 30 alt boyut ile karakter profilini keşfet.": "Explore your character profile across Big Five traits and 30 facets.",
            "Psikolojik sağlamlık ve stresle başa çıkma kapasiteni ölç.": "Measure psychological resilience and stress recovery capacity.",
            "Kariyer Eğilimi": "Career Interest",
            "Holland Kodunu hesaplayıp mesleki ilgi haritanı gör.": "Compute your 3-letter Holland Code and vocational map.",
            "Akademik araştırmalar için hazırlanan anket çalışmalarını incele.": "Explore curated field studies prepared for academic research.",
            "Merak & Araştırma Sorusu": "Curiosity & Research Question",
            "İnsan-bilgisayar etkileşimi, mühendislik veya yapay zekâ odağında net bir problem çerçevesi kurulur.": "Clear problem framing across human-computer interaction, industrial engineering, or AI.",
            "Ölçek, Anket & Analiz": "Scale, Survey & Analytics",
            "Geçerli psikometrik ölçekler, kullanıcı deneyimi testleri ve saha anketleriyle nesnel veri toplanır.": "Empirical data collected via validated psychometric scales, usability tests, and surveys.",
            "TÜBİTAK, Yayın & Etki": "TÜBİTAK, Publication & Impact",
            "Elde edilen bulgular öğrenci projelerine, bilimsel makalelere ve dijital araçlara dönüştürülür.": "Insights are transformed into student grants, peer-reviewed papers, and interactive digital tools.",
            "Akademik iş birlikleri, öğrenci projeleri ve anket çalışmaları için iletişime geçebilirsin.": "Reach out for research collaborations, student grants, and survey studies.",
            "Araştırmak, ölçmek, geliştirmek ve yeni fikirleri öğrencilere ilham veren çıktılara dönüştürmek bu yolculuğun merkezindedir.": "Researching, measuring, and turning ideas into inspiring student outcomes stands at the heart of this work.",
            /* TÜBİTAK Proje Başlıkları */
            "3 Proje": "3 Projects",
            "2 Proje": "2 Projects",
            "1 Proje": "1 Project",
            "Kripto Para Borsalarının Kullanımını Etkileyen Faktörler": "Factors Influencing the Adoption of Cryptocurrency Exchanges",
            "Twitch Canlı Yayın Platformunun Kullanımını Etkileyen Faktörler": "Factors Influencing the Usage of Twitch Live Streaming Platform",
            "NFT (Nitelikli Fikri Tapu) Borsalarının Kullanımını Etkileyen Faktörler": "Factors Influencing the Usage of NFT Marketplace Platforms",
            "Sosyal Medya Kullanımının Sosyal İzolasyon ve Yalnızlık Üzerindeki Rolü: Kişilik Özelliklerinin Etkisi": "The Role of Social Media Use on Social Isolation and Loneliness: Moderating Role of Personality Traits",
            "Türkiye’deki Üniversitelerde ChatGPT Kullanımını Etkileyen Faktörlerin Teknoloji Kabul Modeli ile İncelenmesi": "Examining ChatGPT Adoption in Turkish Universities via the Technology Acceptance Model",
            "Yükseköğretim Yurtlarında Hizmet Kalitesi ve Öğrenci Memnuniyeti: Samsun İli Örneği": "Service Quality and Student Satisfaction in Higher Education Dormitories: The Samsun Case",
            "Sac Metal Üretim Hattında Ergonomik Risklerin Belirlenmesi ve İyileştirilmesi": "Identification and Mitigation of Ergonomic Risks in a Sheet Metal Production Line",
            "Türkiye'de İş Kazalarının Güncel Durumu: 2020-2024 Dönemi Sektörel ve Demografik Analizi": "Current State of Occupational Accidents in Türkiye: Sectoral and Demographic Analysis (2020–2024)",
            "Bilimsel merakı destekleyen, araştırmayı teşvik eden ve öğrencilerle birlikte gelişen projeler...": "Projects nurturing scientific curiosity, encouraging inquiry, and growing collaboratively with students...",
            /* Test Sayfaları Hero & Controls */
            "CareerMap Testlerine Dön": "Back to CareerMap Tests",
            "Kişilik Envanteri": "Personality Inventory",
            "Kariyer Eğilimi Testi": "Career Interest Test",
            "Stres Dayanıklılığı Testi": "Stress Resilience Test",
            "Ad Soyad / Kod:": "Name / Participant ID:",
            "Önceki Bölüm": "Previous Section",
            "Sonraki Bölüm": "Next Section",
            "Sonuçları Hesapla": "Calculate Results",
            "Dayanıklılık Puanını Hesapla": "Compute Resilience Score",
            "Holland Kodunu Hesapla": "Compute Holland Code"
        };

        const ATTR_EN = {
            "Adınız ve soyadınız": "Your full name",
            "E-posta adresiniz": "Your email address",
            "Mesajınızın konusu": "Message subject",
            "Mesajınızı buraya yazabilirsiniz...": "Write your message here...",
            "Ad Soyad veya kısa kod (isteğe bağlı)": "Name or participant code (optional)",
            "Örn: TÜBİTAK 2209-A proje taslağı hakkında görüşme": "e.g., Discussion on TÜBİTAK 2209-A project draft",
            "Makale başlığı, dergi, yazar veya yıl ara...": "Filter by title, journal, author or year..."
        };

        const savedTextNodes = new WeakMap();
        const savedAttrs = new WeakMap();

        const collectTextNodes = () => {
            const list = [];
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
            let node;
            while ((node = walker.nextNode())) {
                const parent = node.parentElement;
                if (!parent || parent.closest("script, style, .site-search-backdrop, .story-reader-backdrop, .a11y-popover, .nav-tools, .tips-deck-stage, .tips-controls-row, #avesisPubGrid, #avesisPubCountNote, #avesisPubToggleBtn, #apptDateGrid, #apptTimeGrid, #apptSavedList, #apptFormStatus")) continue;
                list.push(node);
            }
            return list;
        };

        const applyLanguage = (targetLang) => {
            currentLang = targetLang === "en" ? "en" : "tr";
            document.documentElement.setAttribute("lang", currentLang);
            try {
                localStorage.setItem("aycan_lang", currentLang);
            } catch (err) {
                // ignore storage errors
            }

            collectTextNodes().forEach((node) => {
                if (!savedTextNodes.has(node)) {
                    savedTextNodes.set(node, node.nodeValue);
                }
                const orig = savedTextNodes.get(node);
                const clean = orig.replace(/\s+/g, " ").trim();
                if (!clean) return;

                if (currentLang === "en") {
                    const tr = EN_PHRASES[clean];
                    if (tr) {
                        const lead = orig.match(/^\s*/)[0];
                        const trail = orig.match(/\s*$/)[0];
                        node.nodeValue = `${lead}${tr}${trail}`;
                    }
                } else {
                    node.nodeValue = orig;
                }
            });

            document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
                if (el.closest(".site-search-backdrop")) return;
                if (!savedAttrs.has(el)) {
                    savedAttrs.set(el, el.getAttribute("placeholder") || "");
                }
                const origPh = savedAttrs.get(el);
                if (currentLang === "en" && ATTR_EN[origPh]) {
                    el.setAttribute("placeholder", ATTR_EN[origPh]);
                } else {
                    el.setAttribute("placeholder", origPh);
                }
            });

            syncLangBtnUi();
            syncSearchModalLang();
            if (!backdrop.hasAttribute("hidden")) {
                renderSearchResults();
            }
            window.dispatchEvent(new CustomEvent("siteLangChanged", { detail: { lang: currentLang } }));
        };

        langBtn.addEventListener("click", () => {
            applyLanguage(currentLang === "en" ? "tr" : "en");
        });

        window.addEventListener("cmsDomUpdated", () => {
            applyLanguage(currentLang);
        });

        applyLanguage(currentLang);
    }

    /* 9. İLETİŞİM FORMU ETKİLEŞİMİ (LARAVEL BACKEND + MAILTO YEDEĞİ) */
    const contactForm = document.querySelector("#contactForm");
    if (contactForm) {
        const statusEl = contactForm.querySelector(".contact-form-status");
        const submitBtn = contactForm.querySelector(".contact-button");
        const contactEndpoint = window.AycanApi ? window.AycanApi.apiUrl("/api/contact") : "http://127.0.0.1:8000/api/contact";

        const handleContactSubmit = async (e) => {
            if (e) e.preventDefault();
            const nameVal = (document.getElementById("name")?.value || "").trim();
            const emailVal = (document.getElementById("email")?.value || "").trim();
            const subjectVal = (document.getElementById("subject")?.value || "").trim() || "Akademik İletişim Talebi";
            const msgVal = (document.getElementById("message")?.value || "").trim();
            const hpVal = document.getElementById("contactWebsite")?.value || "";
            const isEn = document.documentElement.getAttribute("lang") === "en";

            if (!nameVal || !emailVal || !msgVal) {
                if (statusEl) {
                    statusEl.className = "contact-form-status is-error";
                    statusEl.textContent = isEn
                        ? "Please fill in your name, email address, and message."
                        : "Lütfen ad-soyad, e-posta adresi ve mesaj alanlarını doldurun.";
                }
                return;
            }

            if (submitBtn) submitBtn.disabled = true;
            try {
                const res = await fetch(contactEndpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        name: nameVal,
                        email: emailVal,
                        subject: subjectVal,
                        message: msgVal,
                        website: hpVal
                    })
                });

                const payload = await res.json().catch(() => ({}));
                if (!res.ok) {
                    if (statusEl) {
                        statusEl.className = "contact-form-status is-error";
                        statusEl.textContent = payload.message || (isEn ? "Failed to send message." : "Mesaj gönderilemedi.");
                    }
                    return;
                }

                const contactEmail = window.AycanApi?.liveSettings?.contact_email || "aycan.pekpazar@samsun.edu.tr";
                const bodyText = `Gönderen: ${nameVal} (${emailVal})\n\n${msgVal}`;
                const mailtoUrl = `mailto:${contactEmail}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(bodyText)}`;
                contactForm.reset();

                if (statusEl) {
                    statusEl.className = "contact-form-status is-success";
                    statusEl.innerHTML = isEn
                        ? `<i class="bi bi-check-circle-fill" aria-hidden="true"></i> Message saved directly to the academic inbox. <a href="${mailtoUrl}">Open email draft</a>`
                        : `<i class="bi bi-check-circle-fill" aria-hidden="true"></i> Mesajınız doğrudan akademik gelen kutusuna iletildi. Dilerseniz <a href="${mailtoUrl}">e-posta uygulamasında da açabilirsiniz</a>.`;
                }
            } catch (err) {
                const contactEmail = window.AycanApi?.liveSettings?.contact_email || "aycan.pekpazar@samsun.edu.tr";
                const bodyText = `Gönderen: ${nameVal} (${emailVal})\n\n${msgVal}`;
                const fallbackMailto = `mailto:${contactEmail}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(bodyText)}`;
                if (statusEl) {
                    statusEl.className = "contact-form-status is-error";
                    statusEl.innerHTML = isEn
                        ? `Backend server could not be reached right now. You can still <a href="${fallbackMailto}">send directly via your email app</a>.`
                        : `Sunucuya şu an bağlanılamadı; mesajınızı dilerseniz <a href="${fallbackMailto}">e-posta uygulamanızla doğrudan gönderebilirsiniz</a>.`;
                }
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        };

        contactForm.addEventListener("submit", handleContactSubmit);
        if (submitBtn && submitBtn.type !== "submit") {
            submitBtn.addEventListener("click", handleContactSubmit);
        }
    }

    /* 11. CANLI TOAST BİLDİRİMİ, YUKARI ÇIK VE KOPYALAMA */
    const liveToast = document.createElement("div");
    liveToast.className = "site-live-toast";
    liveToast.setAttribute("role", "status");
    liveToast.setAttribute("aria-live", "polite");
    document.body.appendChild(liveToast);

    let toastTimer = null;
    const showToast = (msg) => {
        liveToast.textContent = msg;
        liveToast.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            liveToast.classList.remove("is-visible");
        }, 2400);
    };
    window.addEventListener("siteToast", (e) => {
        const msg = e.detail?.message;
        if (msg) showToast(msg);
    });

    const backToTopBtn = document.createElement("button");
    backToTopBtn.type = "button";
    backToTopBtn.className = "back-to-top-btn";
    backToTopBtn.setAttribute("aria-label", "Sayfanın en üstüne çık");
    backToTopBtn.setAttribute("title", "Yukarı çık");
    backToTopBtn.innerHTML = `
        <svg class="back-top-ring" viewBox="0 0 48 48" aria-hidden="true">
            <circle class="back-top-track" cx="24" cy="24" r="22"></circle>
            <circle class="back-top-progress" cx="24" cy="24" r="22"></circle>
        </svg>
        <i class="bi bi-arrow-up" aria-hidden="true"></i>
    `;
    document.body.appendChild(backToTopBtn);

    const backTopProgressCircle = backToTopBtn.querySelector(".back-top-progress");
    const ringCircumference = 2 * Math.PI * 22;

    const toggleBackToTop = () => {
        const sy = window.scrollY;
        backToTopBtn.classList.toggle("is-visible", sy > 280);
        if (backTopProgressCircle) {
            const maxDocScroll = document.documentElement.scrollHeight - window.innerHeight;
            const pct = maxDocScroll > 0 ? Math.min(1, Math.max(0, sy / maxDocScroll)) : 0;
            backTopProgressCircle.style.strokeDashoffset = (ringCircumference * (1 - pct)).toFixed(1);
        }
    };
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopBtn.addEventListener("click", () => {
        const reduced =
            reduceMotion || document.documentElement.getAttribute("data-reduce-motion") === "true";
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });

    /* Tek tıkla e-posta ve konum kopyalama butonları */
    const attachCopyButton = (hostEl, textToCopy, labelTr, labelEn) => {
        if (!hostEl || hostEl.querySelector(".copy-inline-btn")) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "copy-inline-btn";
        const updateCopyLabel = (copied) => {
            const isEn = document.documentElement.getAttribute("lang") === "en";
            if (copied) {
                btn.innerHTML = `<i class="bi bi-check2" aria-hidden="true"></i> ${isEn ? "Copied" : "Kopyalandı"}`;
            } else {
                btn.innerHTML = `<i class="bi bi-copy" aria-hidden="true"></i> ${isEn ? labelEn : labelTr}`;
            }
            btn.setAttribute("aria-label", isEn ? `Copy ${textToCopy}` : `${textToCopy} kopyala`);
        };
        updateCopyLabel(false);
        btn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(textToCopy);
                updateCopyLabel(true);
                const isEn = document.documentElement.getAttribute("lang") === "en";
                showToast(isEn ? `Copied: ${textToCopy}` : `Kopyalandı: ${textToCopy}`);
                setTimeout(() => updateCopyLabel(false), 1800);
            } catch (err) {
                // fallback if clipboard unavailable
            }
        });
        window.addEventListener("siteLangChanged", () => updateCopyLabel(false));
        hostEl.appendChild(btn);
    };

    document.querySelectorAll('a[href^="mailto:aycan.pekpazar@samsun.edu.tr"]').forEach((mailLink) => {
        if (mailLink.closest(".contact-item")) {
            attachCopyButton(mailLink.parentElement, "aycan.pekpazar@samsun.edu.tr", "Kopyala", "Copy");
        }
    });

    const addressDetailP = document.querySelector(".location-details .location-detail-row:nth-child(2) p");
    if (addressDetailP) {
        attachCopyButton(
            addressDetailP,
            "İstiklal Mah. Denizevleri Cad. No: 1/3 (Ballıca Kampüsü) 19 Mayıs / Samsun",
            "Adresi Kopyala",
            "Copy Address"
        );
    }

    /* 12. ERİŞİLEBİLİRLİK KONTROL PANELİ (SOL ALT YÜZER DÜĞME + POPOVER) */
    let a11yTrigger = document.querySelector(".nav-a11y-btn");
    if (!a11yTrigger) {
        a11yTrigger = document.createElement("button");
        a11yTrigger.type = "button";
        a11yTrigger.className = "a11y-fab";
        a11yTrigger.setAttribute("aria-label", "Erişilebilirlik ayarları");
        a11yTrigger.setAttribute("aria-expanded", "false");
        a11yTrigger.setAttribute("aria-controls", "a11yPopover");
        a11yTrigger.innerHTML = `<i class="bi bi-universal-access-circle" aria-hidden="true"></i>`;
        document.body.appendChild(a11yTrigger);
    }
    if (a11yTrigger && !document.getElementById("a11yPopover")) {
        const defaultPrefs = { fontScale: "normal", highContrast: false, reduceMotion: false, underlineLinks: false, accentMood: "lilac" };
        let prefs = { ...defaultPrefs };
        try {
            const raw = localStorage.getItem("aycan_a11y");
            if (raw) prefs = { ...defaultPrefs, ...JSON.parse(raw) };
        } catch (err) {
            // ignore storage access issues
        }

        const pop = document.createElement("div");
        pop.id = "a11yPopover";
        pop.className = "a11y-popover";
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-modal", "false");
        pop.setAttribute("hidden", "");
        document.body.appendChild(pop);

        const saveAndApplyA11y = (announceMsg) => {
            const root = document.documentElement;
            if (prefs.fontScale && prefs.fontScale !== "normal") {
                root.setAttribute("data-font-scale", prefs.fontScale);
            } else {
                root.removeAttribute("data-font-scale");
            }
            if (prefs.highContrast) root.setAttribute("data-contrast", "high");
            else root.removeAttribute("data-contrast");

            if (prefs.reduceMotion) root.setAttribute("data-reduce-motion", "true");
            else root.removeAttribute("data-reduce-motion");

            if (prefs.underlineLinks) root.setAttribute("data-underline-links", "true");
            else root.removeAttribute("data-underline-links");

            if (prefs.accentMood && prefs.accentMood !== "lilac") {
                root.setAttribute("data-accent", prefs.accentMood);
            } else {
                root.removeAttribute("data-accent");
            }

            try {
                localStorage.setItem("aycan_a11y", JSON.stringify(prefs));
            } catch (err) {
                // ignore storage errors
            }
            renderA11yPanel();
            if (announceMsg) showToast(announceMsg);
        };

        const renderA11yPanel = () => {
            const isEn = document.documentElement.getAttribute("lang") === "en";
            a11yTrigger.setAttribute("aria-label", isEn ? "Accessibility settings" : "Erişilebilirlik ayarları");
            a11yTrigger.setAttribute("title", isEn ? "Accessibility settings" : "Erişilebilirlik ayarları");
            backToTopBtn.setAttribute("aria-label", isEn ? "Back to top" : "Sayfanın en üstüne çık");
            backToTopBtn.setAttribute("title", isEn ? "Back to top" : "Yukarı çık");

            pop.innerHTML = `
                <div class="a11y-header">
                    <span class="a11y-title">
                        <i class="bi bi-universal-access-circle" aria-hidden="true"></i>
                        ${isEn ? "Accessibility" : "Erişilebilirlik"}
                    </span>
                    <button type="button" class="a11y-close" aria-label="${isEn ? "Close" : "Kapat"}">
                        <i class="bi bi-x-lg" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="a11y-group">
                    <span class="a11y-group-label">${isEn ? "Page Accent" : "Sayfa Rengi"}</span>
                    <div class="a11y-accent-row">
                        <button type="button" class="a11y-accent-btn${prefs.accentMood === "lilac" ? " is-active" : ""}" data-accent-pick="lilac">
                            <span class="accent-swatch-dot swatch-lilac"></span>${isEn ? "Lilac" : "Lila"}
                        </button>
                        <button type="button" class="a11y-accent-btn${prefs.accentMood === "sage" ? " is-active" : ""}" data-accent-pick="sage">
                            <span class="accent-swatch-dot swatch-sage"></span>${isEn ? "Sage" : "Adaçayı"}
                        </button>
                        <button type="button" class="a11y-accent-btn${prefs.accentMood === "rose" ? " is-active" : ""}" data-accent-pick="rose">
                            <span class="accent-swatch-dot swatch-rose"></span>${isEn ? "Rose" : "Gül"}
                        </button>
                    </div>
                </div>
                <div class="a11y-group">
                    <span class="a11y-group-label">${isEn ? "Text Size" : "Yazı Boyutu"}</span>
                    <div class="a11y-scale-row">
                        <button type="button" class="a11y-scale-btn${prefs.fontScale === "normal" ? " is-active" : ""}" data-scale="normal">A</button>
                        <button type="button" class="a11y-scale-btn${prefs.fontScale === "large" ? " is-active" : ""}" data-scale="large">A+</button>
                        <button type="button" class="a11y-scale-btn${prefs.fontScale === "xlarge" ? " is-active" : ""}" data-scale="xlarge">A++</button>
                    </div>
                </div>
                <div class="a11y-group a11y-toggles-col">
                    <button type="button" class="a11y-toggle-btn${prefs.highContrast ? " is-active" : ""}" data-a11y-toggle="highContrast" aria-pressed="${prefs.highContrast}">
                        <span>${isEn ? "High Contrast" : "Yüksek Kontrast"}</span>
                        <i class="bi ${prefs.highContrast ? "bi-check-circle-fill" : "bi-circle"}" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="a11y-toggle-btn${prefs.reduceMotion ? " is-active" : ""}" data-a11y-toggle="reduceMotion" aria-pressed="${prefs.reduceMotion}">
                        <span>${isEn ? "Reduce 3D Motion" : "3B Hareketi Azalt"}</span>
                        <i class="bi ${prefs.reduceMotion ? "bi-check-circle-fill" : "bi-circle"}" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="a11y-toggle-btn${prefs.underlineLinks ? " is-active" : ""}" data-a11y-toggle="underlineLinks" aria-pressed="${prefs.underlineLinks}">
                        <span>${isEn ? "Underline Links" : "Linkleri Vurgula"}</span>
                        <i class="bi ${prefs.underlineLinks ? "bi-check-circle-fill" : "bi-circle"}" aria-hidden="true"></i>
                    </button>
                </div>
                <button type="button" class="a11y-reset-btn" data-a11y-reset>
                    ${isEn ? "Reset Preferences" : "Varsayılana Sıfırla"}
                </button>
            `;

            pop.querySelector(".a11y-close").addEventListener("click", closeA11y);
            pop.querySelectorAll("[data-accent-pick]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    prefs.accentMood = btn.dataset.accentPick;
                    saveAndApplyA11y(isEn ? "Accent palette updated" : "Renk vurgusu güncellendi");
                });
            });
            pop.querySelectorAll("[data-scale]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    prefs.fontScale = btn.dataset.scale;
                    saveAndApplyA11y(isEn ? "Text size updated" : "Yazı boyutu güncellendi");
                });
            });
            pop.querySelectorAll("[data-a11y-toggle]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const key = btn.dataset.a11yToggle;
                    prefs[key] = !prefs[key];
                    saveAndApplyA11y(isEn ? "Accessibility updated" : "Erişilebilirlik güncellendi");
                });
            });
            pop.querySelector("[data-a11y-reset]").addEventListener("click", () => {
                prefs = { ...defaultPrefs };
                saveAndApplyA11y(isEn ? "Accessibility settings reset" : "Erişilebilirlik ayarları sıfırlandı");
            });
        };

        const openA11y = () => {
            pop.removeAttribute("hidden");
            a11yTrigger.setAttribute("aria-expanded", "true");
            renderA11yPanel();
            const closeEl = pop.querySelector(".a11y-close");
            if (closeEl) closeEl.focus();
        };

        const closeA11y = () => {
            if (pop.hasAttribute("hidden")) return;
            pop.setAttribute("hidden", "");
            a11yTrigger.setAttribute("aria-expanded", "false");
            a11yTrigger.focus();
        };

        a11yTrigger.addEventListener("click", () => {
            if (pop.hasAttribute("hidden")) openA11y();
            else closeA11y();
        });

        document.addEventListener("click", (e) => {
            if (!pop.hasAttribute("hidden") && !pop.contains(e.target) && !a11yTrigger.contains(e.target)) {
                pop.setAttribute("hidden", "");
                a11yTrigger.setAttribute("aria-expanded", "false");
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !pop.hasAttribute("hidden")) {
                closeA11y();
            }
        });

        window.addEventListener("siteLangChanged", renderA11yPanel);
        renderA11yPanel();
    }

    /* 13. ÇOK KATMANLI 3 BOYUTLU KART EĞİMİ (TILT + GLARE) VE SAYFA GEÇİŞLERİ */
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const card3dSelectors = [
        ".discovery-card",
        ".research-card",
        ".research-item",
        ".project-card",
        ".quick-lab-card",
        ".career-test-card",
        ".survey-card",
        ".stat-card",
        ".tubitak-project-card",
        ".story-card",
        ".timeline-content",
        ".location-card",
        ".about-highlight"
    ];

    document.querySelectorAll(card3dSelectors.join(",")).forEach((card) => {
        card.classList.add("card-3d");
        if (!card.querySelector(".card-3d-glare")) {
            const glare = document.createElement("span");
            glare.className = "card-3d-glare";
            glare.setAttribute("aria-hidden", "true");
            card.appendChild(glare);
        }
        if (!card.querySelector(".card-3d-border")) {
            const borderGlow = document.createElement("span");
            borderGlow.className = "card-3d-border";
            borderGlow.setAttribute("aria-hidden", "true");
            card.appendChild(borderGlow);
        }

        if (!finePointer) return;

        let rafId = null;
        card.addEventListener("mousemove", (e) => {
            if (reduceMotion || document.documentElement.getAttribute("data-reduce-motion") === "true") {
                return;
            }
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const rx = ((0.5 - py) * 7.5).toFixed(2);
            const ry = ((px - 0.5) * 7.5).toFixed(2);
            const mx = `${(px * 100).toFixed(1)}%`;
            const my = `${(py * 100).toFixed(1)}%`;

            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                card.style.setProperty("--rx", `${rx}deg`);
                card.style.setProperty("--ry", `${ry}deg`);
                card.style.setProperty("--mx", mx);
                card.style.setProperty("--my", my);
            });
        });

        card.addEventListener("mouseleave", () => {
            if (rafId) cancelAnimationFrame(rafId);
            card.style.removeProperty("--rx");
            card.style.removeProperty("--ry");
            card.style.removeProperty("--mx");
            card.style.removeProperty("--my");
        });
    });

    /* 14. 3B KİTAP EĞİMİ, CANLI SCROLL PARALAKSI VE 3B SAYFA GEÇİŞ PERDESİ */
    const bookArea = document.querySelector(".hero-book-area");
    const heroBook = document.getElementById("interactiveHeroBook");
    if (bookArea && heroBook && finePointer) {
        bookArea.addEventListener("mousemove", (e) => {
            if (reduceMotion || document.documentElement.getAttribute("data-reduce-motion") === "true") return;
            const rect = bookArea.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const brx = (4 + (0.5 - py) * 10).toFixed(2);
            const bry = (-18 + (px - 0.5) * 18).toFixed(2);
            heroBook.style.setProperty("--book-rx", `${brx}deg`);
            heroBook.style.setProperty("--book-ry", `${bry}deg`);
        });
        bookArea.addEventListener("mouseleave", () => {
            heroBook.style.removeProperty("--book-rx");
            heroBook.style.removeProperty("--book-ry");
        });
    }

    /* Aşağı inerken canlı derinlik paralaksı */
    const parallaxTargets = document.querySelectorAll(
        ".hero-art, .career-art, .survey-hero-decoration, .story-stage, .hero-book-area"
    );
    if (parallaxTargets.length > 0 && !reduceMotion) {
        let pRaf = null;
        const updateParallax = () => {
            if (document.documentElement.getAttribute("data-reduce-motion") === "true") return;
            const sy = window.scrollY;
            const clampShift = Math.min(36, Math.max(-20, sy * 0.08));
            parallaxTargets.forEach((el) => {
                el.style.translate = `0 ${clampShift.toFixed(1)}px`;
            });
        };
        window.addEventListener(
            "scroll",
            () => {
                if (pRaf) cancelAnimationFrame(pRaf);
                pRaf = requestAnimationFrame(updateParallax);
            },
            { passive: true }
        );
    }

    /* Sayfalar arası hareketli logo & buzlu cam perde geçişi (file:// ve HTTP uyumlu) */
    const curtain = document.createElement("div");
    curtain.className = "site-page-curtain";
    curtain.setAttribute("aria-hidden", "true");
    curtain.innerHTML = `
        <div class="curtain-crest">
            <div class="curtain-logo-stage">
                <span class="curtain-logo-orbit" aria-hidden="true"></span>
                <img src="css/images/logo.png" alt="" class="curtain-logo-img">
            </div>
            <span>Aycan Pekpazar</span>
        </div>
    `;
    document.body.appendChild(curtain);

    const syncCurtainLogoOrigin = () => {
        const navLogo = document.querySelector(".custom-navbar .brand-emblem");
        if (!navLogo) return;
        const rect = navLogo.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const dx = rect.left + rect.width / 2 - window.innerWidth / 2;
        const dy = rect.top + rect.height / 2 - window.innerHeight / 2;
        curtain.style.setProperty("--logo-fly-x", `${dx.toFixed(1)}px`);
        curtain.style.setProperty("--logo-fly-y", `${dy.toFixed(1)}px`);
    };

    let comingFromNav = false;
    try {
        comingFromNav = sessionStorage.getItem("aycan_nav_transition") === "1";
        sessionStorage.removeItem("aycan_nav_transition");
    } catch (err) {
        // ignore storage errors
    }

    if (
        comingFromNav &&
        !reduceMotion &&
        document.documentElement.getAttribute("data-reduce-motion") !== "true"
    ) {
        syncCurtainLogoOrigin();
        curtain.classList.add("is-covering");
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                syncCurtainLogoOrigin();
                curtain.classList.remove("is-covering");
                curtain.classList.add("is-clearing");
                setTimeout(() => curtain.classList.remove("is-clearing"), 440);
            });
        });
    }

    window.addEventListener("pageshow", () => {
        curtain.classList.remove("is-preparing", "is-covering", "is-clearing");
        document.body.classList.remove("page-leaving", "page-entering");
    });

    if (!reduceMotion && document.documentElement.getAttribute("data-reduce-motion") !== "true") {
        document.body.classList.add("page-entering");
        setTimeout(() => document.body.classList.remove("page-entering"), 680);

        document.addEventListener("click", (e) => {
            if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = e.target.closest("a[href]");
            if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
            const rawHref = link.getAttribute("href") || "";
            if (!rawHref || rawHref.startsWith("#") || /^(mailto:|tel:|javascript:)/.test(rawHref)) return;

            let destUrl;
            try {
                destUrl = new URL(rawHref, window.location.href);
            } catch (err) {
                return;
            }
            if (destUrl.protocol !== window.location.protocol) return;
            if (destUrl.protocol !== "file:" && destUrl.origin !== window.location.origin) return;
            if (destUrl.pathname === window.location.pathname && destUrl.hash) return;
            if (document.documentElement.getAttribute("data-reduce-motion") === "true") return;

            e.preventDefault();
            try {
                sessionStorage.setItem("aycan_nav_transition", "1");
            } catch (err) {
                // ignore storage errors
            }
            syncCurtainLogoOrigin();
            curtain.classList.remove("is-clearing", "is-covering");
            curtain.classList.add("is-preparing");
            void curtain.offsetWidth;
            requestAnimationFrame(() => {
                curtain.classList.remove("is-preparing");
                document.body.classList.add("page-leaving");
                curtain.classList.add("is-covering");
            });
            setTimeout(() => {
                window.location.href = destUrl.href;
            }, 340);
        });
    }

    /* 15. PROJEYİ YÜKSELTEN ETKİLEŞİM MOTORU (ORTAM IŞIĞI, SAYAÇLAR, MANYETİK BUTONLAR & SAHNE 3B) */
    const motionDisabled = () =>
        reduceMotion || document.documentElement.getAttribute("data-reduce-motion") === "true";

    /* 15A. Masaüstü Ortam Işık Halesi */
    if (finePointer && !reduceMotion) {
        const aura = document.createElement("div");
        aura.className = "site-cursor-aura";
        aura.setAttribute("aria-hidden", "true");
        document.body.appendChild(aura);

        let auraX = -999;
        let auraY = -999;
        let auraRaf = null;
        document.addEventListener("mousemove", (e) => {
            if (motionDisabled()) {
                aura.classList.remove("is-active");
                return;
            }
            auraX = e.clientX - 210;
            auraY = e.clientY - 210;
            if (!aura.classList.contains("is-active")) aura.classList.add("is-active");
            if (!auraRaf) {
                auraRaf = requestAnimationFrame(() => {
                    aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0)`;
                    auraRaf = null;
                });
            }
        }, { passive: true });
        document.addEventListener("mouseleave", () => aura.classList.remove("is-active"));
    }

    /* 15B. Manyetik Dokunsal Ana Butonlar */
    if (finePointer && !reduceMotion) {
        document.querySelectorAll(
            ".btn-plum, .projects-scroll-btn, .career-primary-btn, .story-primary-btn, .contact-button, .collab-btn"
        ).forEach((btn) => {
            btn.addEventListener("mousemove", (e) => {
                if (motionDisabled()) return;
                const r = btn.getBoundingClientRect();
                const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
                const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
            });
            btn.addEventListener("mouseleave", () => {
                btn.style.removeProperty("transform");
            });
        });
    }

    /* 15C. Canlı Animasyonlu Sayı Sayaçları */
    const counterEls = document.querySelectorAll(
        ".stat-number, .stat-box strong, .tubitak-stat-number, .hero-metric-pill strong"
    );
    if (counterEls.length > 0 && "IntersectionObserver" in window && !reduceMotion) {
        const countObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                obs.unobserve(entry.target);
                if (motionDisabled()) return;

                const el = entry.target;
                const raw = el.textContent.trim();
                const m = raw.match(/^([^0-9]*)(\d+)(.*)$/);
                if (!m) return;

                const prefix = m[1];
                const targetNum = parseInt(m[2], 10);
                const suffix = m[3];
                if (Number.isNaN(targetNum) || targetNum <= 1) return;

                const startNum = targetNum >= 1900 ? Math.max(1980, targetNum - 18) : 0;
                const duration = 900;
                const startTs = performance.now();

                const tick = (now) => {
                    const progress = Math.min(1, (now - startTs) / duration);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const val = Math.round(startNum + (targetNum - startNum) * eased);
                    el.textContent = `${prefix}${val}${suffix}`;
                    if (progress < 1) {
                        requestAnimationFrame(tick);
                    } else {
                        el.textContent = raw;
                    }
                };
                requestAnimationFrame(tick);
            });
        }, { threshold: 0.35 });

        counterEls.forEach((el) => countObserver.observe(el));
    }

    /* 15D. Hero Görsel Sahneleri İçin İmleç Odaklı 3B Derinlik */
    if (finePointer && !reduceMotion) {
        document.querySelectorAll(".hero-art, .career-art, .survey-hero-decoration, .story-stage").forEach((stage) => {
            const floatChips = stage.querySelectorAll(
                ".floating-note, .career-floating, .survey-floating, .hero-center, .career-center, .survey-hero-icon, .story-notebook-card"
            );
            stage.addEventListener("mousemove", (e) => {
                if (motionDisabled()) return;
                const r = stage.getBoundingClientRect();
                const nx = (e.clientX - r.left) / r.width - 0.5;
                const ny = (e.clientY - r.top) / r.height - 0.5;
                floatChips.forEach((chip, i) => {
                    const depth = 6 + (i % 3) * 5;
                    chip.style.translate = `${(nx * depth).toFixed(1)}px ${(ny * depth).toFixed(1)}px`;
                });
            });
            stage.addEventListener("mouseleave", () => {
                floatChips.forEach((chip) => chip.style.removeProperty("translate"));
            });
        });
    }

    /* 15E. Eğitim Zaman Çizelgesi Scroll İlerleme Ekseni */
    const timelineEl = document.querySelector(".education-section .timeline");
    if (timelineEl && !reduceMotion) {
        let tlRaf = null;
        const updateTimelineSpine = () => {
            const rect = timelineEl.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const visible = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / Math.max(1, rect.height)));
            timelineEl.style.setProperty("--timeline-progress", visible.toFixed(3));
        };
        window.addEventListener("scroll", () => {
            if (tlRaf) cancelAnimationFrame(tlRaf);
            tlRaf = requestAnimationFrame(updateTimelineSpine);
        }, { passive: true });
        updateTimelineSpine();
    }

    /* 15F. Masaüstü Sağ Kenar Bölüm İlerleme Rayı */
    const railSections = Array.from(document.querySelectorAll("main > section")).filter((sec) => {
        if (sec.hidden) return false;
        const rect = sec.getBoundingClientRect();
        return rect.height > 80 || sec.querySelector("h1, h2, .section-label");
    });

    if (railSections.length >= 3 && "IntersectionObserver" in window) {
        const railNav = document.createElement("nav");
        railNav.className = "site-section-rail";
        railNav.setAttribute("aria-label", "Sayfa bölümleri");

        const extractLabel = (sec, index) => {
            const heading = sec.querySelector("h1, h2, .section-label, .career-label, .tubitak-label");
            const raw = (heading ? heading.textContent : `Bölüm ${index + 1}`)
                .replace(/✦|✳/g, "")
                .replace(/\s+/g, " ")
                .trim();
            return raw.length > 28 ? `${raw.slice(0, 26)}…` : raw;
        };

        const railButtons = railSections.map((sec, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `section-rail-btn${idx === 0 ? " is-active" : ""}`;
            const label = extractLabel(sec, idx);
            btn.setAttribute("aria-label", label);
            const lblSpan = document.createElement("span");
            lblSpan.className = "section-rail-label";
            lblSpan.textContent = label;
            const dotSpan = document.createElement("span");
            dotSpan.className = "section-rail-dot";
            dotSpan.setAttribute("aria-hidden", "true");
            btn.append(lblSpan, dotSpan);
            btn.addEventListener("click", () => {
                const top = sec.getBoundingClientRect().top + window.scrollY - 76;
                window.scrollTo({ top: Math.max(0, top), behavior: motionDisabled() ? "auto" : "smooth" });
            });
            railNav.appendChild(btn);
            return btn;
        });

        document.body.appendChild(railNav);

        const refreshRailLabels = () => {
            railSections.forEach((sec, idx) => {
                const label = extractLabel(sec, idx);
                const btn = railButtons[idx];
                if (!btn) return;
                btn.setAttribute("aria-label", label);
                const lblEl = btn.querySelector(".section-rail-label");
                if (lblEl) lblEl.textContent = label;
            });
        };
        window.addEventListener("siteLangChanged", () => requestAnimationFrame(refreshRailLabels));

        const railObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const idx = railSections.indexOf(entry.target);
                    if (idx === -1) return;
                    railButtons.forEach((b, bIdx) => b.classList.toggle("is-active", bIdx === idx));
                });
            },
            { rootMargin: "-32% 0px -48% 0px", threshold: 0.05 }
        );
        railSections.forEach((sec) => railObserver.observe(sec));
    }

    /* 15G. ANA SAYFA BAĞLANAN NOKTALAR AĞI ANİMASYONU (CONNECTED CONSTELLATION NODES) */
    const networkTargets = [
        { selector: ".hero-section", count: 28, linkDist: 132, speed: 0.38 },
        { selector: ".discovery-section", count: 18, linkDist: 125, speed: 0.30 },
        { selector: ".research-section", count: 18, linkDist: 120, speed: 0.28 }
    ];

    const isHomeNetworkPage = document.body.querySelector(".hero-section") !== null;
    if (isHomeNetworkPage) {
        networkTargets.forEach((cfg) => {
            const section = document.querySelector(cfg.selector);
            if (!section || section.querySelector(".home-constellation-canvas")) return;

            const canvas = document.createElement("canvas");
            canvas.className = "home-constellation-canvas";
            canvas.setAttribute("aria-hidden", "true");
            section.prepend(canvas);

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            let width = 0;
            let height = 0;
            let dpr = 1;
            let nodes = [];
            let pointer = { x: -9999, y: -9999, active: false };
            let inView = true;
            let rafId = null;

            const readPalette = () => {
                const dark = document.documentElement.getAttribute("data-theme") === "dark";
                const accent = document.documentElement.getAttribute("data-accent") || "lilac";
                if (dark) {
                    return {
                        dots: accent === "sage"
                            ? ["rgba(139, 224, 170, 0.72)", "rgba(198, 155, 242, 0.56)", "rgba(243, 196, 118, 0.58)"]
                            : accent === "rose"
                            ? ["rgba(240, 146, 176, 0.72)", "rgba(198, 155, 242, 0.58)", "rgba(243, 196, 118, 0.58)"]
                            : ["rgba(198, 155, 242, 0.74)", "rgba(139, 224, 170, 0.58)", "rgba(243, 196, 118, 0.58)"],
                        lineRgb: accent === "sage" ? "139, 224, 170" : accent === "rose" ? "240, 146, 176" : "196, 155, 255",
                        accentRgb: "243, 196, 118"
                    };
                }
                return {
                    dots: accent === "sage"
                        ? ["rgba(45, 125, 87, 0.58)", "rgba(110, 52, 184, 0.44)", "rgba(196, 134, 48, 0.54)"]
                        : accent === "rose"
                        ? ["rgba(184, 66, 98, 0.58)", "rgba(110, 52, 184, 0.44)", "rgba(196, 134, 48, 0.54)"]
                        : ["rgba(110, 52, 184, 0.54)", "rgba(52, 134, 96, 0.48)", "rgba(214, 146, 62, 0.54)"],
                    lineRgb: accent === "sage" ? "45, 125, 87" : accent === "rose" ? "184, 66, 98" : "110, 52, 184",
                    accentRgb: "214, 146, 62"
                };
            };

            const initNodes = () => {
                const rect = section.getBoundingClientRect();
                width = Math.max(280, Math.round(rect.width || window.innerWidth));
                height = Math.max(220, Math.round(rect.height || 360));
                dpr = Math.min(2, window.devicePixelRatio || 1);
                canvas.width = Math.round(width * dpr);
                canvas.height = Math.round(height * dpr);
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const palette = readPalette();
                const targetCount = width < 768 ? Math.max(10, Math.round(cfg.count * 0.55)) : cfg.count;
                nodes = Array.from({ length: targetCount }, (_, i) => {
                    const angle = (i * 2.39996) % (Math.PI * 2);
                    const speed = cfg.speed * (0.55 + ((i * 19) % 10) * 0.08);
                    return {
                        x: (((i * 73 + 29) % 100) / 100) * width,
                        y: (((i * 41 + 17) % 100) / 100) * height,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        r: 2.1 + (i % 3) * 0.85,
                        colorIdx: i % palette.dots.length,
                        phase: i * 0.65
                    };
                });
            };

            const renderFrame = (tickTime) => {
                const palette = readPalette();
                ctx.clearRect(0, 0, width, height);

                const animate = !motionDisabled();
                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    if (animate) {
                        n.x += n.vx;
                        n.y += n.vy;
                        if (n.x < 12 || n.x > width - 12) n.vx *= -1;
                        if (n.y < 12 || n.y > height - 12) n.vy *= -1;
                        n.x = Math.max(12, Math.min(width - 12, n.x));
                        n.y = Math.max(12, Math.min(height - 12, n.y));
                    }
                }

                // Yakın noktaları organik bağlantı çizgileriyle birleştir
                const maxD = cfg.linkDist;
                for (let i = 0; i < nodes.length; i++) {
                    const a = nodes[i];
                    for (let j = i + 1; j < nodes.length; j++) {
                        const b = nodes[j];
                        const dx = a.x - b.x;
                        const dy = a.y - b.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq > maxD * maxD) continue;
                        const dist = Math.sqrt(distSq);
                        const ratio = 1 - dist / maxD;
                        ctx.strokeStyle = `rgba(${palette.lineRgb}, ${(ratio * 0.28).toFixed(3)})`;
                        ctx.lineWidth = 0.75 + ratio * 0.9;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }

                    if (pointer.active && animate) {
                        const pdx = a.x - pointer.x;
                        const pdy = a.y - pointer.y;
                        const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
                        if (pDist < maxD * 1.25) {
                            const pr = 1 - pDist / (maxD * 1.25);
                            ctx.strokeStyle = `rgba(${palette.accentRgb}, ${(pr * 0.38).toFixed(3)})`;
                            ctx.lineWidth = 0.9 + pr;
                            ctx.beginPath();
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(pointer.x, pointer.y);
                            ctx.stroke();
                        }
                    }
                }

                // Düğüm noktalarını ve hafif nabız halkalarını çiz
                const tSec = tickTime * 0.0015;
                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    const pulse = 0.5 + 0.5 * Math.sin(tSec + n.phase);
                    const dotColor = palette.dots[n.colorIdx];

                    if (n.colorIdx === 0) {
                        ctx.fillStyle = `rgba(${palette.lineRgb}, ${(0.07 + pulse * 0.08).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.arc(n.x, n.y, n.r * (2.2 + pulse * 0.9), 0, Math.PI * 2);
                        ctx.fill();
                    }

                    ctx.fillStyle = dotColor;
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            };

            const loop = (ts) => {
                renderFrame(ts);
                if (inView && !motionDisabled()) {
                    rafId = requestAnimationFrame(loop);
                } else {
                    rafId = null;
                }
            };

            const startOrDrawOnce = () => {
                if (rafId) cancelAnimationFrame(rafId);
                rafId = null;
                if (motionDisabled()) {
                    renderFrame(0);
                } else if (inView) {
                    rafId = requestAnimationFrame(loop);
                }
            };

            initNodes();
            startOrDrawOnce();

            if (finePointer) {
                section.addEventListener("mousemove", (e) => {
                    const r = section.getBoundingClientRect();
                    pointer.x = e.clientX - r.left;
                    pointer.y = e.clientY - r.top;
                    pointer.active = true;
                }, { passive: true });
                section.addEventListener("mouseleave", () => {
                    pointer.active = false;
                });
            }

            if ("IntersectionObserver" in window) {
                const netObserver = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        inView = entry.isIntersecting;
                        startOrDrawOnce();
                    });
                }, { threshold: 0.02 });
                netObserver.observe(section);
            }

            let netResizeTimer = null;
            window.addEventListener("resize", () => {
                clearTimeout(netResizeTimer);
                netResizeTimer = setTimeout(() => {
                    initNodes();
                    startOrDrawOnce();
                }, 180);
            });
        });
    }
});

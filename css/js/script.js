/* ==================================================
   ORTAK SAYFA ETKİLEŞİMLERİ VE SCROLL ANİMASYONLARI
================================================== */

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

    /* 1B. GERÇEKÇİ 3 BOYUTLU SARMAŞIK MOTORU (NAVBAR & FOOTER) */
    const ivyDefs = (idPrefix, brightFooter) => {
        const stemA = brightFooter ? "#5F8363" : "#435E48";
        const stemB = brightFooter ? "#88AC89" : "#648469";
        const stemC = brightFooter ? "#B0CEB0" : "#89AA8E";
        const litA = brightFooter ? "#D5EBD1" : "#CBE2C9";
        const litB = brightFooter ? "#8DB58D" : "#7FA282";
        const litC = brightFooter ? "#5A805D" : "#537557";
        const drkA = brightFooter ? "#688E6A" : "#56765B";
        const drkB = brightFooter ? "#446447" : "#3E5942";
        const drkC = brightFooter ? "#2E4631" : "#293E2D";
        const depA = brightFooter ? "#4F6F52" : "#445F49";
        const depB = brightFooter ? "#2A3E2D" : "#273B2B";

        return `
            <defs>
                <linearGradient id="${idPrefix}Stem" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${stemA}"/>
                    <stop offset="52%" stop-color="${stemB}"/>
                    <stop offset="100%" stop-color="${stemC}"/>
                </linearGradient>
                <linearGradient id="${idPrefix}Lit" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${litA}"/>
                    <stop offset="52%" stop-color="${litB}"/>
                    <stop offset="100%" stop-color="${litC}"/>
                </linearGradient>
                <linearGradient id="${idPrefix}Drk" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${drkA}"/>
                    <stop offset="58%" stop-color="${drkB}"/>
                    <stop offset="100%" stop-color="${drkC}"/>
                </linearGradient>
                <linearGradient id="${idPrefix}Deep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${depA}"/>
                    <stop offset="100%" stop-color="${depB}"/>
                </linearGradient>
                <radialGradient id="${idPrefix}Bud" cx="35%" cy="30%" r="72%">
                    <stop offset="0%" stop-color="#F6E9FF"/>
                    <stop offset="58%" stop-color="#BE92E6"/>
                    <stop offset="100%" stop-color="#7649A8"/>
                </radialGradient>
            </defs>`;
    };

    const drawRealisticLeaf = (idPrefix, opts) => {
        const {
            x, y, rot = 0, scale = 1, kind = "hedera",
            depth = "mid", swingClass = ""
        } = opts;
        const litFill = depth === "back" ? `url(#${idPrefix}Deep)` : `url(#${idPrefix}Lit)`;
        const drkFill = depth === "back" ? "#243628" : `url(#${idPrefix}Drk)`;
        const veinColor = depth === "back" ? "#6F8B72" : "#E1EFE0";
        const veinOpacity = depth === "back" ? "0.38" : "0.78";

        const body = kind === "sage"
            ? `
                <path d="M0,0 C-7,5 -11,16 -8,28 C-5,36 -2,41 0,46 L0,1 Z" fill="${litFill}"/>
                <path d="M0,0 C8,6 11,17 8,29 C5,37 2,42 0,46 Z" fill="${drkFill}"/>
                <path d="M-2,6 C-6,10 -8,17 -6,23 C-4,19 -2,13 -2,6 Z" fill="rgba(244, 252, 242, 0.28)"/>
                <path d="M0,2 Q-0.5,22 0,43 M0,12 C-4,14 -6,17 -7,20 M0,14 C4,16 6,19 7,22 M0,24 C-3,26 -5,28 -5,31 M0,25 C3,27 5,29 5,32"
                      stroke="${veinColor}" stroke-width="0.95" stroke-linecap="round" opacity="${veinOpacity}"/>
            `
            : `
                <path d="M0,0 C-5,-3 -13,-1 -15,6 C-22,10 -20,20 -13,22 C-17,27 -12,33 -6,35 C-3,40 -1,44 0,48 L0,1 Z" fill="${litFill}"/>
                <path d="M0,0 C6,-3 14,-1 15,7 C22,11 20,21 13,23 C17,27 12,34 6,35 C3,41 1,44 0,48 Z" fill="${drkFill}"/>
                <path d="M-2,5 C-9,7 -13,12 -11,18 C-7,17 -4,11 -2,5 Z" fill="rgba(242, 252, 240, 0.30)"/>
                <path d="M0,2 Q-0.5,23 0,45 M0,11 Q-8,13 -15,15 M0,12 Q8,14 15,16 M0,23 Q-7,26 -11,29 M0,24 Q7,27 11,29 M0,6 Q-6,4 -11,5 M0,7 Q6,5 11,6"
                      stroke="${veinColor}" stroke-width="0.98" stroke-linecap="round" opacity="${veinOpacity}"/>
            `;

        return `
            <g class="${swingClass}" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
                <path d="M0,-7 Q1,-3 0,2" stroke="url(#${idPrefix}Stem)" stroke-width="1.6" stroke-linecap="round"/>
                ${body}
            </g>`;
    };

    const createNavbarGroundIvySvg = () => {
        const id = "gNav";
        const edgeLeaves = [
            { x: 46, y: 12, rot: -26, scale: 0.36, kind: "hedera", depth: "mid" },
            { x: 118, y: 16, rot: 22, scale: 0.38, kind: "sage", depth: "mid" },
            { x: 204, y: 12, rot: -30, scale: 0.34, kind: "hedera", depth: "back" },
            { x: 296, y: 15, rot: 20, scale: 0.36, kind: "hedera", depth: "mid" },
            { x: 392, y: 12, rot: -22, scale: 0.34, kind: "sage", depth: "back" },
            { x: 486, y: 17, rot: 24, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-1" },
            { x: 584, y: 13, rot: -28, scale: 0.34, kind: "sage", depth: "mid" },
            { x: 682, y: 16, rot: 18, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-2" },
            { x: 778, y: 13, rot: -20, scale: 0.35, kind: "sage", depth: "back" },
            { x: 874, y: 16, rot: 24, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing" },
            { x: 968, y: 13, rot: -26, scale: 0.34, kind: "sage", depth: "mid" },
            { x: 1064, y: 17, rot: 20, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-3" },
            { x: 1160, y: 12, rot: -24, scale: 0.34, kind: "hedera", depth: "back" },
            { x: 1252, y: 16, rot: 22, scale: 0.38, kind: "sage", depth: "mid" },
            { x: 1344, y: 12, rot: -22, scale: 0.36, kind: "hedera", depth: "mid" },
            { x: 1406, y: 15, rot: 18, scale: 0.36, kind: "sage", depth: "mid" }
        ];

        const leavesHtml = edgeLeaves.map((l) => drawRealisticLeaf(id, l)).join("");
        return `
        <svg class="nav-ivy-ground-svg" viewBox="0 0 1440 42" preserveAspectRatio="xMidYMin slice" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${ivyDefs(id, false)}
            <!-- Alt Kenar Boyunca Minimal Dalgalı Sarmaşık Hattı -->
            <path d="M-12,8 C110,16 230,4 360,13 C490,19 615,5 745,14 C875,20 1010,4 1145,14 C1265,20 1370,6 1452,12"
                  stroke="rgba(78, 110, 82, 0.44)" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M-12,11 C95,4 215,17 345,9 C480,3 610,16 740,10 C875,4 1005,17 1140,9 C1270,3 1375,16 1452,9"
                  stroke="url(#${id}Stem)" stroke-width="2.1" stroke-linecap="round"/>
            ${leavesHtml}
            <circle cx="342" cy="11" r="2.2" fill="url(#${id}Bud)" opacity="0.82"/>
            <circle cx="726" cy="12" r="2.3" fill="url(#${id}Bud)" opacity="0.82"/>
            <circle cx="1114" cy="12" r="2.2" fill="url(#${id}Bud)" opacity="0.82"/>
        </svg>`;
    };

    const createCornerIvySvg = (side, direction) => {
        const isUp = direction === "up";
        const id = (isUp ? "ftr" : "nav") + (side === "left" ? "L" : "R");
        const flipX = side === "right" ? "translate(186 0) scale(-1 1)" : "";
        const flipY = isUp ? "translate(0 192) scale(1 -1)" : "";
        const rootTransform = [flipY, flipX].filter(Boolean).join(" ");

        const backLeaves = [
            { x: 22, y: 40, rot: -16, scale: 0.92, kind: "hedera", depth: "back" },
            { x: 18, y: 92, rot: 14, scale: 0.86, kind: "sage", depth: "back" },
            { x: 32, y: 138, rot: -10, scale: 0.72, kind: "hedera", depth: "back" }
        ].map((l) => drawRealisticLeaf(id, l)).join("");

        const midLeaves = [
            { x: 20, y: 18, rot: 8, scale: 1.04, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing" },
            { x: 74, y: 50, rot: -38, scale: 0.84, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-1" },
            { x: 96, y: 74, rot: -22, scale: 0.62, kind: "sage", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-2" },
            { x: 28, y: 78, rot: 22, scale: 0.96, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-2" },
            { x: 42, y: 126, rot: -12, scale: 0.78, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-3" },
            { x: 48, y: 162, rot: 10, scale: 0.56, kind: "sage", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-1" }
        ].map((l) => drawRealisticLeaf(id, l)).join("");

        const frontLeaves = [
            { x: 48, y: 42, rot: 12, scale: 0.88, kind: "hedera", depth: "front", swingClass: "ivy-leaf-swing ivy-delay-1" },
            { x: 44, y: 98, rot: -22, scale: 0.76, kind: "sage", depth: "front", swingClass: "ivy-leaf-swing ivy-delay-3" },
            { x: 24, y: 150, rot: 14, scale: 0.60, kind: "hedera", depth: "front", swingClass: "ivy-leaf-swing ivy-delay-2" }
        ].map((l) => drawRealisticLeaf(id, l)).join("");

        return `
        <svg class="${isUp ? "footer-ivy-svg" : "nav-ivy-svg"}" viewBox="0 0 186 192" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${ivyDefs(id, isUp)}
            <g transform="${rootTransform}">
                <g class="ivy-layer ivy-layer-back" opacity="0.90">
                    <path d="M18,-4 C24,40 12,76 22,120 C26,138 34,152 30,170" stroke="${isUp ? "#4A694E" : "#374F3B"}" stroke-width="2.5" stroke-linecap="round"/>
                    ${backLeaves}
                </g>
                <g class="ivy-layer ivy-layer-mid">
                    <path d="M10,-4 C18,28 36,48 27,88 C20,120 40,138 48,168" stroke="url(#${id}Stem)" stroke-width="3.2" stroke-linecap="round"/>
                    <path d="M24,24 C52,32 74,48 96,74" stroke="url(#${id}Stem)" stroke-width="2.2" stroke-linecap="round"/>
                    <path d="M62,40 C70,26 84,26 82,36 C81,43 72,42 74,35" stroke="url(#${id}Stem)" stroke-width="1.3" stroke-linecap="round"/>
                    ${midLeaves}
                    <circle cx="14" cy="14" r="5" fill="url(#${id}Bud)"/>
                    <circle cx="24" cy="22" r="3.6" fill="url(#${id}Bud)" opacity="0.92"/>
                    <circle cx="34" cy="28" r="2.6" fill="#EBD3FF" opacity="0.92"/>
                </g>
                <g class="ivy-layer ivy-layer-front">
                    <path d="M36,-2 C50,26 56,56 44,102 C38,124 22,138 24,158" stroke="url(#${id}Stem)" stroke-width="2.1" stroke-linecap="round"/>
                    <path d="M34,126 C20,130 16,142 25,144 C31,145 31,136 25,137" stroke="url(#${id}Stem)" stroke-width="1.2" stroke-linecap="round"/>
                    ${frontLeaves}
                </g>
            </g>
        </svg>`;
    };

    const createFooterGroundIvySvg = () => {
        const id = "gFtr";
        const runnerLeaves = [
            { x: 64, y: 14, rot: 22, scale: 0.36, kind: "hedera", depth: "mid" },
            { x: 158, y: 17, rot: -20, scale: 0.35, kind: "sage", depth: "mid" },
            { x: 256, y: 13, rot: 24, scale: 0.34, kind: "hedera", depth: "back" },
            { x: 356, y: 17, rot: -18, scale: 0.36, kind: "sage", depth: "mid" },
            { x: 454, y: 14, rot: 18, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-1" },
            { x: 552, y: 17, rot: -22, scale: 0.34, kind: "sage", depth: "mid" },
            { x: 650, y: 13, rot: 16, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-2" },
            { x: 752, y: 16, rot: -18, scale: 0.35, kind: "hedera", depth: "back" },
            { x: 850, y: 14, rot: 20, scale: 0.38, kind: "sage", depth: "mid", swingClass: "ivy-leaf-swing" },
            { x: 948, y: 17, rot: -24, scale: 0.36, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-3" },
            { x: 1044, y: 13, rot: 18, scale: 0.34, kind: "sage", depth: "mid" },
            { x: 1142, y: 17, rot: -22, scale: 0.36, kind: "hedera", depth: "mid" },
            { x: 1240, y: 14, rot: 20, scale: 0.38, kind: "hedera", depth: "mid", swingClass: "ivy-leaf-swing ivy-delay-1" },
            { x: 1336, y: 16, rot: -24, scale: 0.35, kind: "sage", depth: "mid" },
            { x: 1404, y: 13, rot: 18, scale: 0.36, kind: "hedera", depth: "mid" }
        ];
        const leavesHtml = runnerLeaves.map((l) => drawRealisticLeaf(id, l)).join("");
        return `
        <svg class="footer-ivy-ground-svg" viewBox="0 0 1440 42" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${ivyDefs(id, true)}
            <g transform="translate(0 42) scale(1 -1)">
                <path d="M-12,9 C110,16 240,4 375,13 C510,19 645,5 775,14 C910,20 1055,4 1190,14 C1305,20 1390,6 1452,12"
                      stroke="url(#${id}Stem)" stroke-width="2" stroke-linecap="round"/>
                ${leavesHtml}
                <circle cx="496" cy="12" r="2.3" fill="url(#${id}Bud)" opacity="0.86"/>
                <circle cx="994" cy="13" r="2.3" fill="url(#${id}Bud)" opacity="0.86"/>
            </g>
        </svg>`;
    };

    const navRoot = document.querySelector(".custom-navbar");
    if (navRoot && !navRoot.querySelector(".nav-ivy-ground")) {
        const navGround = document.createElement("div");
        navGround.className = "nav-ivy-ground";
        navGround.setAttribute("aria-hidden", "true");
        navGround.innerHTML = createNavbarGroundIvySvg();
        navRoot.appendChild(navGround);

        ["left", "right"].forEach((side) => {
            const ivyWrap = document.createElement("div");
            ivyWrap.className = `nav-ivy nav-ivy-${side}`;
            ivyWrap.setAttribute("aria-hidden", "true");
            ivyWrap.innerHTML = createCornerIvySvg(side, "down");
            navRoot.appendChild(ivyWrap);
        });
    }

    const footerRoot = document.querySelector(".footer-section, .site-footer, .contact-footer, .story-footer, footer");
    if (footerRoot && !footerRoot.querySelector(".footer-ivy-ground")) {
        footerRoot.classList.add("ivy-footer-target");

        const footerGround = document.createElement("div");
        footerGround.className = "footer-ivy-ground";
        footerGround.setAttribute("aria-hidden", "true");
        footerGround.innerHTML = createFooterGroundIvySvg();
        footerRoot.appendChild(footerGround);

        ["left", "right"].forEach((side) => {
            const ivyWrap = document.createElement("div");
            ivyWrap.className = `footer-ivy footer-ivy-${side}`;
            ivyWrap.setAttribute("aria-hidden", "true");
            ivyWrap.innerHTML = createCornerIvySvg(side, "up");
            footerRoot.appendChild(ivyWrap);
        });
    }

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
    const currentYearEl = document.querySelector("#currentYear");
    if (currentYearEl) {
        currentYearEl.textContent = new Date().getFullYear();
    }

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

    /* 5. SAYFA GENELİ YUMUŞAK KAYDIRMA GÖRÜNÜRLÜĞÜ (SCROLL REVEAL) */
    const revealSelectors = [
        ".section-heading",
        ".projects-heading",
        ".career-section-heading",
        ".survey-section-heading",
        ".stats-heading",
        ".timeline-heading",
        ".project-card",
        ".quick-lab-card",
        ".collab-step",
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
        ".stat-item",
        ".timeline-item",
        ".research-item",
        ".academic-content",
        ".profile-visual",
        ".profile-content",
        ".contact-info",
        ".contact-form",
        ".about-ending",
        ".career-ending",
        ".projects-note",
        ".tubitak-closing",
        ".story-note"
    ];

    const targets = [];
    const seen = new Set();

    revealSelectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el, idx) => {
            if (seen.has(el) || el.classList.contains("js-reveal")) return;
            seen.add(el);
            el.classList.add("site-reveal");
            const staggerIndex = idx % 4;
            el.style.setProperty("--reveal-delay", `${staggerIndex * 90}ms`);
            targets.push(el);
        });
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
        targets.forEach((el) => el.classList.add("is-revealed"));
    } else if (targets.length > 0) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const target = entry.target;
                        target.classList.add("is-revealed");
                        observer.unobserve(target);
                        setTimeout(() => {
                            target.classList.remove("site-reveal", "is-revealed");
                            target.style.removeProperty("--reveal-delay");
                        }, 1100);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -30px 0px"
            }
        );

        targets.forEach((el) => revealObserver.observe(el));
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
    const filterItems = document.querySelectorAll(".project-filter-item");
    const emptyStateEl = document.querySelector(".projects-empty-state");

    if (filterButtons.length > 0 && filterItems.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const chosen = btn.dataset.filter || "all";

                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle("is-active", isActive);
                    b.setAttribute("aria-pressed", String(isActive));
                });

                let visibleCount = 0;
                filterItems.forEach((item) => {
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
});

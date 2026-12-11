/* =========================================================
   HİKÂYELER SAYFASI — DİNAMİK CMS & 3B YAZIM İPUÇLARI DESTESİ
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const readJsonScript = (id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        try {
            return JSON.parse(el.textContent || "null");
        } catch (err) {
            return null;
        }
    };

    const escapeHtml = (str) =>
        String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    let STORIES = readJsonScript("cmsStoriesData") || [];
    let WRITING_TIPS = readJsonScript("cmsTipsData") || [];

    window.addEventListener("cmsStoriesUpdated", (e) => {
        if (Array.isArray(e.detail?.stories) && e.detail.stories.length > 0) {
            STORIES = e.detail.stories;
        }
        if (Array.isArray(e.detail?.tips) && e.detail.tips.length > 0) {
            WRITING_TIPS = e.detail.tips;
        }
    });

    const getLang = () =>
        (document.documentElement.getAttribute("lang") || "tr").startsWith("en") ? "en" : "tr";

    /* 1. DİNAMİK ÖYKÜ OKUMA MODALI */
    const backdrop = document.getElementById("storyReaderModal");
    if (backdrop && STORIES.length > 0) {
        const closeBtn = document.getElementById("storyReaderClose");
        const catEl = document.getElementById("storyReaderCat");
        const imgEl = document.getElementById("storyReaderImg");
        const titleEl = document.getElementById("storyReaderTitle");
        const metaEl = document.getElementById("storyReaderMeta");
        const bodyEl = document.getElementById("storyReaderBody");
        const prevBtn = document.getElementById("storyPrevBtn");
        const nextBtn = document.getElementById("storyNextBtn");
        const dotsWrap = document.getElementById("storyChapterDots");
        const contentScrollEl = document.querySelector(".story-reader-content");
        const progressBarEl = document.getElementById("storyReaderProgressBar");

        let activeStoryIdx = 0;
        let activeChapter = 0;
        let lastTrigger = null;

        const syncStoryScrollProgress = () => {
            if (!contentScrollEl || !progressBarEl) return;
            const maxScroll = contentScrollEl.scrollHeight - contentScrollEl.clientHeight;
            const pct = maxScroll > 8 ? Math.min(100, (contentScrollEl.scrollTop / maxScroll) * 100) : 100;
            progressBarEl.style.width = `${pct.toFixed(1)}%`;
        };
        if (contentScrollEl) {
            contentScrollEl.addEventListener("scroll", syncStoryScrollProgress, { passive: true });
        }

        const renderChapter = (idx) => {
            const story = STORIES[activeStoryIdx] || STORIES[0];
            const chapters = story.chapters || [];
            if (chapters.length === 0) return;

            const total = chapters.length;
            activeChapter = ((idx % total) + total) % total;
            const ch = chapters[activeChapter];
            const lang = getLang();
            const copy = ch[lang] || ch.tr;

            catEl.textContent = copy.badge || `${lang === "en" ? "PAGE" : "SAYFA"} ${activeChapter + 1}`;
            titleEl.textContent = story[lang === "en" ? "title_en" : "title_tr"] || story.title_tr || "";
            metaEl.textContent = copy.meta || "";
            const resolvedImg = window.AycanApi
                ? window.AycanApi.resolveMedia(story.image, "css/images/card_ilahi_komedya.jpg")
                : (story.image || "css/images/card_ilahi_komedya.jpg");
            imgEl.src = resolvedImg;
            imgEl.alt = titleEl.textContent;
            bodyEl.innerHTML = (copy.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("");

            if (dotsWrap) {
                dotsWrap.innerHTML = chapters
                    .map((_, i) => `<button type="button" class="chapter-dot${i === activeChapter ? " is-active" : ""}" data-ch="${i}" aria-label="${lang === "en" ? `Page ${i + 1}` : `Sayfa ${i + 1}`}">${i + 1}</button>`)
                    .join("");
                dotsWrap.querySelectorAll(".chapter-dot").forEach((dot) => {
                    dot.addEventListener("click", () => renderChapter(parseInt(dot.dataset.ch, 10)));
                });
            }

            prevBtn.disabled = activeChapter === 0;
            prevBtn.innerHTML =
                lang === "en"
                    ? `<i class="bi bi-arrow-left" aria-hidden="true"></i> Previous Page`
                    : `<i class="bi bi-arrow-left" aria-hidden="true"></i> Önceki Sayfa`;
            nextBtn.innerHTML =
                activeChapter === total - 1
                    ? (lang === "en" ? `Back to Page 1 <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>` : `Başa Dön (Sayfa 1) <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>`)
                    : (lang === "en" ? `Next Page <i class="bi bi-arrow-right" aria-hidden="true"></i>` : `Sonraki Sayfa <i class="bi bi-arrow-right" aria-hidden="true"></i>`);

            if (contentScrollEl) contentScrollEl.scrollTop = 0;
            syncStoryScrollProgress();
        };

        const openModal = (storyIdx, chapterIdx, trigger) => {
            activeStoryIdx = storyIdx >= 0 && storyIdx < STORIES.length ? storyIdx : 0;
            lastTrigger = trigger || document.activeElement;
            renderChapter(chapterIdx || 0);
            backdrop.removeAttribute("hidden");
            document.body.classList.add("story-modal-open");
            closeBtn.focus();
        };

        const closeModal = () => {
            backdrop.setAttribute("hidden", "");
            document.body.classList.remove("story-modal-open");
            if (lastTrigger && typeof lastTrigger.focus === "function") {
                lastTrigger.focus();
            }
        };

        document.addEventListener("click", (e) => {
            const btn = e.target.closest(".story-open-btn, [data-story-chapter]");
            if (!btn) return;
            const storyIdx = parseInt(btn.dataset.storyIndex || "0", 10) || 0;
            const startIdx = parseInt(btn.dataset.storyChapter || "0", 10) || 0;
            openModal(storyIdx, startIdx, btn);
        });

        prevBtn.addEventListener("click", () => renderChapter(activeChapter - 1));
        nextBtn.addEventListener("click", () => renderChapter(activeChapter + 1));
        closeBtn.addEventListener("click", closeModal);
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeModal();
        });

        document.addEventListener("keydown", (e) => {
            if (backdrop.hasAttribute("hidden")) return;
            if (e.key === "Escape") {
                closeModal();
            } else if (e.key === "ArrowRight") {
                renderChapter(activeChapter + 1);
            } else if (e.key === "ArrowLeft" && activeChapter > 0) {
                renderChapter(activeChapter - 1);
            }
        });

        window.addEventListener("siteLangChanged", () => {
            if (!backdrop.hasAttribute("hidden")) {
                renderChapter(activeChapter);
            }
        });
    }

    /* 2. ETKİLEŞİMLİ 3B YAZIM İPUÇLARI KART DESTESİ */
    const tipCard = document.getElementById("writingTipCard");
    const tipPrevBtn = document.getElementById("tipPrevBtn");
    const tipNextBtn = document.getElementById("tipNextBtn");
    const tipShuffleBtn = document.getElementById("tipShuffleBtn");

    if (tipCard && WRITING_TIPS.length > 0) {
        let tipIdx = 0;
        let isAnimating = false;

        const renderTipCardContent = () => {
            const lang = getLang();
            const item = WRITING_TIPS[tipIdx];
            const copy = item[lang] || item.tr;

            tipCard.dataset.tone = item.tone || "lilac";
            const iconEl = document.getElementById("tipCardIcon");
            const watermarkEl = document.getElementById("tipCardWatermarkIcon");
            const tagEl = document.getElementById("tipCardTag");
            const textEl = document.getElementById("tipCardText");
            const hintEl = document.getElementById("tipCardHint");

            if (iconEl) iconEl.className = `bi ${item.icon || "bi-lightbulb-fill"}`;
            if (watermarkEl) watermarkEl.className = `bi ${item.icon || "bi-lightbulb-fill"}`;
            if (tagEl) tagEl.textContent = copy.tag || "";
            if (textEl) textEl.textContent = copy.text || "";
            if (hintEl) {
                hintEl.textContent = lang === "en" ? "Click card for next tip ↻" : "Diğer ipucu için karta tıkla ↻";
            }
            if (tipPrevBtn) {
                tipPrevBtn.setAttribute("aria-label", lang === "en" ? "Previous tip" : "Önceki ipucu");
                const lbl = tipPrevBtn.querySelector("span");
                if (lbl) lbl.textContent = lang === "en" ? "Previous" : "Geri";
            }
            if (tipNextBtn) {
                tipNextBtn.setAttribute("aria-label", lang === "en" ? "Next tip" : "Sonraki ipucu");
                const lbl = tipNextBtn.querySelector("span");
                if (lbl) lbl.textContent = lang === "en" ? "Next" : "İleri";
            }
            if (tipShuffleBtn) {
                const lbl = tipShuffleBtn.querySelector("span");
                if (lbl) lbl.textContent = lang === "en" ? "Shuffle" : "Rastgele";
            }
        };

        const goToTip = (nextIdx, dir = 1) => {
            if (isAnimating || WRITING_TIPS.length <= 1) return;
            const total = WRITING_TIPS.length;
            const target = ((nextIdx % total) + total) % total;
            if (target === tipIdx) return;

            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                document.documentElement.getAttribute("data-reduce-motion") === "true";

            if (reduced) {
                tipIdx = target;
                renderTipCardContent();
                return;
            }

            isAnimating = true;
            tipCard.classList.add(dir >= 0 ? "is-flipping-next" : "is-flipping-prev");
            setTimeout(() => {
                tipIdx = target;
                renderTipCardContent();
                tipCard.classList.remove("is-flipping-next", "is-flipping-prev");
                tipCard.classList.add("is-landing");
                setTimeout(() => {
                    tipCard.classList.remove("is-landing");
                    isAnimating = false;
                }, 260);
            }, 190);
        };

        tipCard.addEventListener("click", () => goToTip(tipIdx + 1, 1));
        tipCard.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
                e.preventDefault();
                goToTip(tipIdx + 1, 1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                goToTip(tipIdx - 1, -1);
            }
        });

        if (tipPrevBtn) tipPrevBtn.addEventListener("click", () => goToTip(tipIdx - 1, -1));
        if (tipNextBtn) tipNextBtn.addEventListener("click", () => goToTip(tipIdx + 1, 1));
        if (tipShuffleBtn) {
            tipShuffleBtn.addEventListener("click", () => {
                let rnd = Math.floor(Math.random() * WRITING_TIPS.length);
                if (rnd === tipIdx) rnd = (tipIdx + 1) % WRITING_TIPS.length;
                goToTip(rnd, 1);
            });
        }

        window.addEventListener("siteLangChanged", renderTipCardContent);
        window.addEventListener("cmsStoriesUpdated", () => {
            if (WRITING_TIPS.length > 0) {
                tipIdx = 0;
                renderTipCardContent();
            }
        });
        renderTipCardContent();
    }
});

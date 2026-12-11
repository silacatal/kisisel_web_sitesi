/* =========================================================
   ÖN YÜZ <-> LARAVEL BACKEND CANLI SENKRONİZASYON KATMANI
   Backend (http://127.0.0.1:8000) çalışıyorken admin panelinden
   eklenen tüm proje, anket, hikâye, ipucu, yayın ve ayarları
   statik HTML sayfalarında otomatik günceller.
   Backend kapalıyken sayfadaki yerleşik statik içerik korunur.
   ========================================================= */

document.addEventListener("DOMContentLoaded", async () => {
    const api = window.AycanApi;
    if (!api) return;

    const { escapeHtml, cleanExternalHref, resolveHref, resolveMedia, fetchJson } = api;

    const syncSurveyVisibility = (count) => {
        const hasSurveys = Number(count) > 0;
        document.querySelectorAll("[data-nav-surveys-item], [data-requires-surveys]").forEach((el) => {
            el.hidden = !hasSurveys;
        });
    };

    const applySettings = (settings = {}) => {
        api.liveSettings = { ...(api.liveSettings || {}), ...settings };
        if (settings.linkedin_url) {
            const href = cleanExternalHref(settings.linkedin_url);
            if (href) {
                document.querySelectorAll('a[data-social="linkedin"]').forEach((a) => {
                    a.href = href;
                });
            }
        }
        if (settings.instagram_url) {
            const href = cleanExternalHref(settings.instagram_url);
            if (href) {
                document.querySelectorAll('a[data-social="instagram"]').forEach((a) => {
                    a.href = href;
                });
            }
        }
        if (settings.avesis_url) {
            const avesisUrl = cleanExternalHref(settings.avesis_url);
            if (avesisUrl) {
                document.querySelectorAll('.footer-social a[title="Akademik Profil"], .footer-social-bar a[title="Akademik Profil"]').forEach((a) => {
                    a.href = avesisUrl;
                });
                const textLink = document.querySelector("[data-cms-avesis-text]");
                if (textLink) {
                    textLink.href = avesisUrl;
                }
            }
        }
        if (settings.contact_email) {
            const email = String(settings.contact_email).trim();
            document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
                if (a.closest(".appt-saved-actions") || a.closest(".appt-confirm-links")) return;
                a.href = `mailto:${email}`;
                if (a.hasAttribute("data-cms-email-link")) {
                    a.textContent = email;
                }
            });
            const phoneEmailEl = document.querySelector("[data-cms-phone-email]");
            if (phoneEmailEl && settings.contact_phone) {
                phoneEmailEl.textContent = `${settings.contact_phone} · ${email}`;
            }
        }

        const textKeys = ["about_lead", "about_body", "campus_address", "story_wip_notice"];
        textKeys.forEach((key) => {
            if (settings[key]) {
                document.querySelectorAll(`[data-cms-text="${key}"]`).forEach((el) => {
                    el.textContent = settings[key];
                });
            }
        });

        const statMap = {
            publications: settings.stat_publications,
            scopus_citations: settings.stat_scopus_citations,
            scholar_citations: settings.stat_scholar_citations,
            scholar_h_index: settings.stat_scholar_h_index,
            tubitak_total: settings.stat_tubitak_total,
        };
        Object.entries(statMap).forEach(([key, val]) => {
            if (val !== undefined && val !== null && String(val).trim() !== "") {
                document.querySelectorAll(`[data-cms-stat="${key}"]`).forEach((el) => {
                    el.textContent = String(val);
                });
            }
        });
    };

    const pageName = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

    try {
        if (pageName === "projeler.html") {
            const { ok, data } = await fetchJson("/api/public/projects");
            if (!ok || !data) return;
            applySettings(data.settings || {});

            if (typeof data.survey_count === "number") {
                syncSurveyVisibility(data.survey_count);
                document.querySelectorAll('[data-cms-stat="surveys_count"]').forEach((el) => {
                    el.textContent = String(data.survey_count);
                });
                const badge = document.querySelector("[data-cms-survey-badge]");
                if (badge) badge.textContent = `${data.survey_count} Modül · Saha`;
            }

            const projects = Array.isArray(data.portfolio_projects) ? data.portfolio_projects : [];
            const grid = document.getElementById("portfolioProjectsGrid");
            if (grid && projects.length > 0) {
                const counts = {
                    all: projects.length,
                    ai: projects.filter((p) => p.category === "ai").length,
                    research: projects.filter((p) => p.category === "research").length,
                    survey: projects.filter((p) => p.category === "survey").length,
                };
                Object.entries(counts).forEach(([key, num]) => {
                    document.querySelectorAll(`[data-filter-count="${key}"]`).forEach((cntEl) => {
                        cntEl.textContent = String(num);
                    });
                });

                grid.innerHTML = projects
                    .map((project, idx) => {
                        let toneClass = idx % 2 === 1 ? "card-tone-gold" : "card-tone-lilac";
                        if (project.category === "research") toneClass = "card-tone-sage";
                        else if (project.category === "survey") toneClass = idx % 2 === 0 ? "card-tone-sage" : "card-tone-lilac";
                        if (project.slug === "kullanilabilirlik-ve-ibe") toneClass = "card-tone-rose";

                        const imgSrc = resolveMedia(project.image_url, "css/images/card_tubitak.jpg");
                        const tagsHtml = (project.tags || [])
                            .map((t) => `<span>${escapeHtml(t)}</span>`)
                            .join("");
                        const href = resolveHref(project.cta_url);
                        const isExternal = /^https?:\/\//i.test(href);
                        const arrow = href.startsWith("#") ? "↓" : "↗";

                        return `
                            <div class="col-lg-6 project-filter-item" data-category="${escapeHtml(project.category)}">
                                <article class="project-card ${toneClass}">
                                    <div class="project-visual">
                                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(project.title)}" class="project-visual-img" loading="lazy">
                                        <span class="visual-number">${String(idx + 1).padStart(2, "0")}</span>
                                        <span class="visual-caption">${escapeHtml(project.badge_label || String(project.category || "").toUpperCase())}</span>
                                    </div>
                                    <div class="project-content">
                                        <div class="project-meta-row">
                                            <span class="project-category">${escapeHtml(project.badge_label || "PROJE")}</span>
                                            ${project.status_label ? `<span class="project-status status-lilac">${escapeHtml(project.status_label)}</span>` : ""}
                                        </div>
                                        <h3>${escapeHtml(project.title)}</h3>
                                        <p>${escapeHtml(project.description)}</p>
                                        ${tagsHtml ? `<div class="project-tags">${tagsHtml}</div>` : ""}
                                        ${project.cta_url ? `
                                            <a href="${escapeHtml(href)}" class="project-link" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}>
                                                ${escapeHtml(project.cta_label || "Projeyi incele")} <span>${arrow}</span>
                                            </a>
                                        ` : ""}
                                    </div>
                                </article>
                            </div>
                        `;
                    })
                    .join("");

                const activeFilterBtn = document.querySelector(".project-filter-btn.is-active");
                if (activeFilterBtn) {
                    activeFilterBtn.click();
                }
            }

            if (Array.isArray(data.publications)) {
                const pubs = data.publications;
                const pubCounts = {
                    all: pubs.length,
                    article: pubs.filter((p) => p.kind === "article").length,
                    chapter: pubs.filter((p) => p.kind === "chapter").length,
                    proceeding: pubs.filter((p) => p.kind === "proceeding").length,
                };
                Object.entries(pubCounts).forEach(([key, num]) => {
                    document.querySelectorAll(`[data-pub-count="${key}"]`).forEach((cntEl) => {
                        cntEl.textContent = String(num);
                    });
                });
                window.dispatchEvent(new CustomEvent("avesisDataUpdated", { detail: { publications: pubs } }));
            }
        } else if (pageName === "makaleler.html") {
            const { ok, data } = await fetchJson("/api/public/projects");
            if (!ok || !data) return;
            applySettings(data.settings || {});

            if (Array.isArray(data.publications)) {
                const pubs = data.publications;
                const pubCounts = {
                    all: pubs.length,
                    article: pubs.filter((p) => p.kind === "article").length,
                    chapter: pubs.filter((p) => p.kind === "chapter").length,
                    proceeding: pubs.filter((p) => p.kind === "proceeding").length,
                };
                Object.entries(pubCounts).forEach(([key, num]) => {
                    document.querySelectorAll(`[data-pub-count="${key}"]`).forEach((cntEl) => {
                        cntEl.textContent = String(num);
                    });
                });
                window.dispatchEvent(new CustomEvent("avesisDataUpdated", { detail: { publications: pubs } }));
            }
        } else if (pageName === "hakkimda.html") {
            const { ok, data } = await fetchJson("/api/public/about");
            if (!ok || !data) return;
            applySettings(data.settings || {});
            if (Array.isArray(data.featured_articles)) {
                window.dispatchEvent(new CustomEvent("avesisDataUpdated", { detail: { publications: data.featured_articles } }));
            }
        } else if (pageName === "tubitak.html") {
            const { ok, data } = await fetchJson("/api/public/tubitak");
            if (!ok || !data) return;
            applySettings(data.settings || {});

            const statNodes = {
                total: document.querySelector('[data-cms-tubitak-stat="total"]'),
                completed: document.querySelector('[data-cms-tubitak-stat="completed"]'),
                ongoing: document.querySelector('[data-cms-tubitak-stat="ongoing"]'),
            };
            if (statNodes.total && data.total_count !== undefined) {
                statNodes.total.dataset.target = String(data.total_count);
                statNodes.total.textContent = String(data.total_count);
            }
            if (statNodes.completed && data.completed_count !== undefined) {
                statNodes.completed.dataset.target = String(data.completed_count);
                statNodes.completed.textContent = String(data.completed_count);
            }
            if (statNodes.ongoing && data.ongoing_count !== undefined) {
                statNodes.ongoing.dataset.target = String(data.ongoing_count);
                statNodes.ongoing.textContent = String(data.ongoing_count);
            }

            const timelineEl = document.getElementById("tubitakTimelineList");
            const groups = Array.isArray(data.grouped_by_year) ? data.grouped_by_year : [];
            if (timelineEl && groups.length > 0) {
                timelineEl.innerHTML = groups
                    .map((group) => {
                        const items = Array.isArray(group.items) ? group.items : [];
                        const isCurrentYear = items.some((x) => String(x.status_label || "").includes("Devam"));
                        let yearHeading = isCurrentYear ? "Devam Eden Çalışmalar" : "Yeni Araştırmalar";
                        if (group.year === 2022) yearHeading = "İlk Adımlar";
                        else if (group.year === 2023) yearHeading = "Araştırmalar Derinleşiyor";
                        else if (group.year === 2024) yearHeading = "Yeni Perspektifler";

                        const cardsHtml = items
                            .map((proj) => {
                                const ongoing = String(proj.status_label || "").includes("Devam");
                                const progClass = proj.category === "2209-B" ? "program-b" : "";
                                const iconCls = String(proj.students || "").includes(",") ? "bi-people" : "bi-person";
                                return `
                                    <article class="timeline-card timeline-visible ${ongoing ? "current-project" : ""}">
                                        <div class="timeline-card-top">
                                            <span class="timeline-program ${progClass}">${escapeHtml(proj.category)}</span>
                                            <span class="timeline-status ${ongoing ? "ongoing" : "completed"}">${escapeHtml(proj.status_label || "Tamamlandı")}</span>
                                        </div>
                                        ${proj.period ? `<span class="timeline-period">${escapeHtml(proj.period)}</span>` : ""}
                                        <h4>${escapeHtml(proj.title)}</h4>
                                        ${proj.project_code ? `<span class="timeline-project-number">${escapeHtml(proj.project_code)}</span>` : ""}
                                        ${proj.students ? `<p class="timeline-student"><i class="bi ${iconCls}"></i> ${escapeHtml(proj.students)}</p>` : ""}
                                    </article>
                                `;
                            })
                            .join("");

                        return `
                            <div class="timeline-year">
                                <div class="timeline-year-marker timeline-visible ${isCurrentYear ? "current-year" : ""}">
                                    <span>${escapeHtml(group.year)}</span>
                                </div>
                                <div class="timeline-year-content">
                                    <div class="timeline-year-heading">
                                        <h3>${yearHeading}</h3>
                                        <span>${items.length} Proje</span>
                                    </div>
                                    <div class="timeline-projects">${cardsHtml}</div>
                                </div>
                            </div>
                        `;
                    })
                    .join("");
            }
        } else if (pageName === "anketler.html") {
            const { ok, data } = await fetchJson("/api/public/surveys");
            if (!ok || !data) return;
            applySettings(data.settings || {});

            const surveys = Array.isArray(data.surveys) ? data.surveys : [];
            syncSurveyVisibility(surveys.length);
            const grid = document.getElementById("surveysListGrid");
            if (grid) {
                if (surveys.length === 0) {
                    grid.innerHTML = `
                        <div class="col-12">
                            <div class="survey-intro-box text-center" style="display:block; padding:34px 24px;">
                                <div class="survey-intro-icon mx-auto mb-3"><i class="bi bi-hourglass-split"></i></div>
                                <h3>Şu Anda Aktif Saha Anketi Bulunmuyor</h3>
                                <p class="mb-0" style="max-width:560px; margin:0 auto;">
                                    Yeni bilimsel araştırmalar ve anket formları yayınlandığında burada otomatik olarak listelenecektir.
                                    Bu süreçte yukarıdaki CareerMap AI psikometrik ölçeklerini çözebilirsiniz.
                                </p>
                            </div>
                        </div>
                    `;
                } else {
                grid.innerHTML = surveys
                    .map((survey, idx) => {
                        const toneMap = {
                            sage: "survey-card-two",
                            gold: "survey-card-three",
                            rose: "survey-card-four",
                        };
                        const toneClass = toneMap[survey.tone] || "survey-card-one";
                        const statusMap = {
                            active: "Aktif · Katılıma Açık",
                            closed: "Veri Toplama Tamamlandı",
                        };
                        const statusText = statusMap[survey.status] || "Hazırlık aşamasında";
                        const imgSrc = resolveMedia(survey.image_url, "css/images/card_surveys.jpg");

                        let actionBtn = "";
                        if (survey.status === "active") {
                            if (survey.external_url) {
                                actionBtn = `
                                    <div class="mb-3">
                                        <a href="${escapeHtml(cleanExternalHref(survey.external_url))}" target="_blank" rel="noopener noreferrer" class="btn btn-plum btn-sm">
                                            Ankete Katıl <i class="bi bi-arrow-up-right"></i>
                                        </a>
                                    </div>`;
                            } else if (survey.has_questions) {
                                actionBtn = `
                                    <div class="mb-3">
                                        <a href="anket_detay.html?slug=${encodeURIComponent(survey.slug)}" class="btn btn-plum btn-sm">
                                            Ankete Katıl <i class="bi bi-arrow-right"></i>
                                        </a>
                                    </div>`;
                            }
                        }

                        return `
                            <div class="col-lg-6">
                                <article class="survey-card ${toneClass}">
                                    <div class="survey-card-top">
                                        <div class="survey-card-icon">
                                            <i class="bi ${escapeHtml(survey.icon_class || "bi-clipboard-data")}"></i>
                                        </div>
                                        <span class="survey-status">
                                            <span class="status-dot"></span>
                                            ${statusText}
                                        </span>
                                    </div>
                                    <div class="survey-card-visual">
                                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(survey.title)}" loading="lazy">
                                    </div>
                                    <span class="survey-number">ARAŞTIRMA ${String(idx + 1).padStart(2, "0")}</span>
                                    <h3>${escapeHtml(survey.title)}</h3>
                                    <p>${escapeHtml(survey.description)}</p>
                                    ${actionBtn}
                                    <div class="survey-card-footer">
                                        <span><i class="bi bi-clock"></i> ${escapeHtml(survey.duration_label || "Ortalama 5–7 dk")}</span>
                                        <span><i class="bi bi-ui-checks"></i> ${escapeHtml(survey.field_tag || "Alan Araştırması")}</span>
                                    </div>
                                    <div class="survey-card-decoration" aria-hidden="true">
                                        <i class="bi ${escapeHtml(survey.icon_class || "bi-journal-check")}"></i>
                                    </div>
                                </article>
                            </div>
                        `;
                    })
                    .join("");
                }
            }
        } else if (pageName === "hikaye.html") {
            const { ok, data } = await fetchJson("/api/public/stories");
            if (!ok || !data) return;
            applySettings(data.settings || {});

            const stories = Array.isArray(data.stories) ? data.stories : [];
            const tips = Array.isArray(data.tips) ? data.tips : [];

            const storiesCountEl = document.querySelector("[data-cms-stories-count]");
            if (storiesCountEl) storiesCountEl.textContent = `${stories.length} Yayınlanan Öykü`;

            const storiesContainer = document.getElementById("storiesCatalogContainer");
            if (storiesContainer && stories.length > 0) {
                storiesContainer.innerHTML = stories
                    .map((story, storyIdx) => {
                        const imgSrc = resolveMedia(story.image, "css/images/card_ilahi_komedya.jpg");
                        const chapters = Array.isArray(story.chapters) ? story.chapters : [];
                        const jumpsHtml = chapters
                            .map((_, pIdx) => `<button type="button" class="chapter-jump-btn" data-story-index="${storyIdx}" data-story-chapter="${pIdx}">S.${pIdx + 1}</button>`)
                            .join("");

                        return `
                            <div class="${storyIdx > 0 ? "mt-5 pt-3" : ""}">
                                <article class="featured-story-card card-3d">
                                    <div class="featured-story-media">
                                        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(story.title_tr)}" loading="lazy">
                                        <span class="story-index-badge">${String(storyIdx + 1).padStart(2, "0")} · YAYINDA</span>
                                        <span class="story-readtime-badge"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> ${escapeHtml(story.read_time_tr || `${chapters.length} Sayfa`)}</span>
                                    </div>
                                    <div class="featured-story-body">
                                        <span class="story-cat-label">${escapeHtml(story.category_tr || "")}</span>
                                        <h3>${escapeHtml(story.title_tr)}</h3>
                                        ${story.subtitle_tr ? `<p class="fw-semibold mb-2">${escapeHtml(story.subtitle_tr)}</p>` : ""}
                                        <p>${escapeHtml(story.summary_tr || "")}</p>
                                        ${story.excerpt_tr ? `<blockquote class="featured-story-excerpt">${escapeHtml(story.excerpt_tr)}</blockquote>` : ""}
                                        <div class="featured-story-actions">
                                            <button type="button" class="story-primary-btn story-open-btn" data-story-index="${storyIdx}" data-story-chapter="0">
                                                <span>Tam Metni Oku (Sayfa 1’den)</span>
                                                <i class="bi bi-book-half" aria-hidden="true"></i>
                                            </button>
                                            <div class="featured-chapter-jumps" role="group" aria-label="Sayfaya hızlı atla">
                                                ${jumpsHtml}
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            </div>
                        `;
                    })
                    .join("");
            }

            window.dispatchEvent(new CustomEvent("cmsStoriesUpdated", { detail: { stories, tips } }));
        } else {
            const { ok, data } = await fetchJson("/api/public/settings");
            if (ok && data?.settings) {
                applySettings(data.settings);
                if (typeof data.counts?.surveys === "number") {
                    syncSurveyVisibility(data.counts.surveys);
                }
            }
        }
        window.dispatchEvent(new CustomEvent("cmsDomUpdated"));
    } catch (err) {
        // Backend sunucusu henüz başlatılmadıysa yerleşik statik içerikler korunur.
    }
});

/* =========================================================
   CAREERMAP AI - ETKİLEŞİMLİ TEST MOTORU VE PUANLAMA
========================================================= */

(function (globalScope) {
    "use strict";

    function roundTo(value, decimals) {
        const factor = Math.pow(10, decimals);
        return Math.round(value * factor) / factor;
    }

    function escapeHtml(text) {
        return String(text || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    /* -----------------------------------------------------
       PUANLAMA MOTORLARI (PDF YÖNERGELERİYLE BİREBİR)
    ----------------------------------------------------- */

    function scoreRiasec60(answers, testConfig) {
        const results = testConfig.types.map((typeObj) => {
            const sum = typeObj.items.reduce((acc, itemNo) => {
                return acc + Number(answers[itemNo] || 0);
            }, 0);
            const avg = sum / typeObj.items.length; // 1..3
            const normalized = ((avg - 1) / 2) * 100; // 0..100
            return {
                code: typeObj.code,
                name: typeObj.name,
                short: typeObj.short,
                careers: typeObj.careers,
                avg: roundTo(avg, 2),
                normalized: Math.round(normalized)
            };
        });

        const sorted = [...results].sort((a, b) => b.normalized - a.normalized || b.avg - a.avg);
        const hollandCode = sorted.slice(0, 3).map((t) => t.code).join("");

        return {
            hollandCode,
            ordered: sorted,
            byCode: results
        };
    }

    function scoreIpip120(answers, testConfig) {
        const domains = testConfig.domains.map((domainObj) => {
            const facetScores = domainObj.facets.map((facet) => {
                const reverseSet = new Set(facet.reverse || []);
                const sum = facet.items.reduce((acc, itemNo) => {
                    const raw = Number(answers[itemNo] || 0);
                    const val = reverseSet.has(itemNo) ? 6 - raw : raw;
                    return acc + val;
                }, 0);
                const avg = sum / facet.items.length; // 1..5
                const normalized = ((avg - 1) / 4) * 100;
                return {
                    code: facet.code,
                    name: facet.name,
                    avg: roundTo(avg, 2),
                    normalized: Math.round(normalized)
                };
            });

            const domainAvg =
                facetScores.reduce((acc, f) => acc + f.avg, 0) / facetScores.length;
            const rawNormalized = Math.round(((domainAvg - 1) / 4) * 100);
            const displayScore = domainObj.invertDisplay
                ? 100 - rawNormalized
                : rawNormalized;

            return {
                code: domainObj.code,
                name: domainObj.name,
                displayLabel: domainObj.displayLabel,
                invertDisplay: domainObj.invertDisplay,
                description: domainObj.description,
                avg: roundTo(domainAvg, 2),
                rawNormalized,
                displayScore,
                facets: facetScores
            };
        });

        return { domains };
    }

    function scoreBrs6(answers, testConfig) {
        const reverseSet = new Set(testConfig.reverseItems || [2, 4, 6]);
        const breakdown = testConfig.items.map((text, idx) => {
            const itemNo = idx + 1;
            const raw = Number(answers[itemNo] || 0);
            const isReverse = reverseSet.has(itemNo);
            const scored = isReverse ? 6 - raw : raw;
            return { itemNo, text, raw, scored, isReverse };
        });

        const total = breakdown.reduce((acc, item) => acc + item.scored, 0); // 6..30
        const avg = roundTo(total / breakdown.length, 2); // 1.00..5.00
        const normalized = Math.round(((avg - 1) / 4) * 100);

        let levelClass = "level-normal";
        let levelTitle = "Normal Dayanıklılık";
        let levelComment =
            "Stresli ve zorlayıcı durumların ardından genel olarak dengeli bir hızla toparlanabiliyorsunuz.";

        if (avg < 3.0) {
            levelClass = "level-low";
            levelTitle = "Düşük Dayanıklılık";
            levelComment =
                "Zorlayıcı olayların ardından toparlanmak sizin için daha fazla zaman ve enerji gerektirebiliyor. Küçük iyileşme rutinleri destekleyici olabilir.";
        } else if (avg > 4.3) {
            levelClass = "level-high";
            levelTitle = "Yüksek Dayanıklılık";
            levelComment =
                "Zorluklar karşısında oldukça hızlı toparlanıyor, baskı ve aksilikler sonrası iç dengenizi güçlü biçimde koruyabiliyorsunuz.";
        }

        return {
            total,
            avg,
            normalized,
            levelClass,
            levelTitle,
            levelComment,
            breakdown
        };
    }

    globalScope.CareerMapScoring = {
        scoreRiasec60,
        scoreIpip120,
        scoreBrs6
    };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = globalScope.CareerMapScoring;
    }

    /* -----------------------------------------------------
       SVG GRAFİK OLUŞTURUCULAR
    ----------------------------------------------------- */

    function createPolygonRadarSvg(labels, values, accentColor) {
        const cx = 140;
        const cy = 140;
        const maxR = 92;
        const count = labels.length;
        const angleOffset = -Math.PI / 2;

        function pointAt(idx, ratio) {
            const angle = angleOffset + (idx * 2 * Math.PI) / count;
            return [
                roundTo(cx + maxR * ratio * Math.cos(angle), 1),
                roundTo(cy + maxR * ratio * Math.sin(angle), 1)
            ];
        }

        const rings = [0.25, 0.5, 0.75, 1].map((r) => {
            const pts = labels.map((_, i) => pointAt(i, r).join(",")).join(" ");
            return `<polygon points="${pts}" fill="none" stroke="rgba(72,39,70,0.12)" stroke-width="1"/>`;
        }).join("");

        const axes = labels.map((_, i) => {
            const [x, y] = pointAt(i, 1);
            return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(72,39,70,0.12)" stroke-width="1"/>`;
        }).join("");

        const dataPoints = values.map((val, i) => pointAt(i, Math.max(0.08, val / 100)));
        const polygonPts = dataPoints.map((p) => p.join(",")).join(" ");

        const dots = dataPoints.map(([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="4.5" fill="${accentColor}" stroke="#FFFFFF" stroke-width="2"/>`
        ).join("");

        const labelNodes = labels.map((lbl, i) => {
            const [x, y] = pointAt(i, 1.2);
            return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="#4A2559" font-size="11.5" font-weight="700" font-family="DM Sans, sans-serif">${escapeHtml(lbl)}</text>`;
        }).join("");

        return `
            <svg viewBox="0 0 280 280" role="img" aria-label="Profil radar grafiği">
                ${rings}
                ${axes}
                <polygon points="${polygonPts}" fill="${accentColor}" fill-opacity="0.22" stroke="${accentColor}" stroke-width="2.4" stroke-linejoin="round"/>
                ${dots}
                ${labelNodes}
            </svg>
        `;
    }

    function createGaugeSvg(percent, avgScore) {
        const radius = 84;
        const circumference = 2 * Math.PI * radius;
        const dashOffset = roundTo(circumference * (1 - percent / 100), 2);
        return `
            <svg viewBox="0 0 220 220" role="img" aria-label="Stres dayanıklılığı puan göstergesi">
                <circle cx="110" cy="110" r="${radius}" fill="none" stroke="#EFE2FA" stroke-width="16"/>
                <circle cx="110" cy="110" r="${radius}" fill="none" stroke="url(#brsGaugeGrad)" stroke-width="16"
                    stroke-linecap="round"
                    stroke-dasharray="${roundTo(circumference, 2)}"
                    stroke-dashoffset="${dashOffset}"
                    transform="rotate(-90 110 110)"/>
                <defs>
                    <linearGradient id="brsGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#4E7A56"/>
                        <stop offset="100%" stop-color="#7C4FB0"/>
                    </linearGradient>
                </defs>
                <text x="110" y="98" text-anchor="middle" fill="#4A2559" font-size="34" font-weight="600" font-family="Playfair Display, serif">${avgScore.toFixed(2)}</text>
                <text x="110" y="124" text-anchor="middle" fill="#6C5D72" font-size="12" font-weight="600" font-family="DM Sans, sans-serif">/ 5.00 BRS Puanı</text>
                <text x="110" y="146" text-anchor="middle" fill="#4E7A56" font-size="13" font-weight="700" font-family="DM Sans, sans-serif">%${percent} Normalize</text>
            </svg>
        `;
    }

    /* -----------------------------------------------------
       ETKİLEŞİMLİ TEST ARAYÜZÜ
    ----------------------------------------------------- */

    if (typeof document === "undefined") return;

    document.addEventListener("DOMContentLoaded", () => {
        const workspace = document.getElementById("testWorkspace");
        if (!workspace || !globalScope.CAREERMAP_TESTS) return;

        const testId = workspace.dataset.testId;
        const testConfig = globalScope.CAREERMAP_TESTS[testId];
        if (!testConfig) return;

        const totalItems = testConfig.items.length;
        const pageSize = testConfig.pageSize || totalItems;
        const totalSteps = Math.ceil(totalItems / pageSize);
        const draftKey = `careermap_draft_${testId}`;
        const resultKey = `careermap_result_${testId}`;

        let state = {
            participant: "",
            answers: {},
            step: 0
        };

        try {
            const saved = localStorage.getItem(draftKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && typeof parsed === "object") {
                    state.participant = parsed.participant || "";
                    state.answers = parsed.answers || {};
                    state.step = Math.min(totalSteps - 1, Math.max(0, Number(parsed.step) || 0));
                }
            }
        } catch (err) {
            // Storage erişilemezse bellek içi devam et
        }

        const participantInput = document.getElementById("participantInput");
        const dateLabel = document.getElementById("testDateLabel");
        const progressCountEl = document.getElementById("progressCount");
        const progressFillEl = document.getElementById("progressFill");
        const stepDotsEl = document.getElementById("stepDots");
        const questionsContainer = document.getElementById("questionsContainer");
        const validationBanner = document.getElementById("validationBanner");
        const prevBtn = document.getElementById("prevStepBtn");
        const nextBtn = document.getElementById("nextStepBtn");
        const submitBtn = document.getElementById("submitTestBtn");
        const formSection = document.getElementById("testFormSection");
        const resultsPanel = document.getElementById("testResultsPanel");

        if (dateLabel) {
            dateLabel.textContent = new Date().toLocaleDateString("tr-TR", {
                day: "2-digit",
                month: "long",
                year: "numeric"
            });
        }

        if (participantInput) {
            participantInput.value = state.participant;
            participantInput.addEventListener("input", () => {
                state.participant = participantInput.value;
                saveDraft();
            });
        }

        function saveDraft() {
            try {
                localStorage.setItem(draftKey, JSON.stringify(state));
            } catch (err) {
                // ignore quota errors
            }
        }

        function getAnsweredCount() {
            return Object.keys(state.answers).length;
        }

        function isStepComplete(stepIdx) {
            const start = stepIdx * pageSize + 1;
            const end = Math.min(totalItems, (stepIdx + 1) * pageSize);
            for (let i = start; i <= end; i++) {
                if (!state.answers[i]) return false;
            }
            return true;
        }

        function updateProgressUI() {
            const answered = getAnsweredCount();
            const pct = Math.round((answered / totalItems) * 100);
            if (progressCountEl) {
                progressCountEl.textContent = `${answered} / ${totalItems} madde (%${pct})`;
            }
            if (progressFillEl) {
                progressFillEl.style.width = `${pct}%`;
            }

            if (stepDotsEl) {
                if (totalSteps <= 1) {
                    stepDotsEl.style.display = "none";
                } else {
                    stepDotsEl.innerHTML = Array.from({ length: totalSteps }, (_, idx) => {
                        const classes = ["step-dot-btn"];
                        if (idx === state.step) classes.push("is-active");
                        if (isStepComplete(idx)) classes.push("is-complete");
                        const start = idx * pageSize + 1;
                        const end = Math.min(totalItems, (idx + 1) * pageSize);
                        return `<button type="button" class="${classes.join(" ")}" data-step="${idx}">${start}–${end}</button>`;
                    }).join("");

                    stepDotsEl.querySelectorAll(".step-dot-btn").forEach((btn) => {
                        btn.addEventListener("click", () => {
                            state.step = Number(btn.dataset.step);
                            hideValidation();
                            renderStep(true);
                        });
                    });
                }
            }
        }

        function hideValidation() {
            if (validationBanner) {
                validationBanner.classList.remove("is-visible");
            }
        }

        function showValidation(message, firstMissingItemNo) {
            if (validationBanner) {
                validationBanner.innerHTML = `<i class="bi bi-exclamation-circle"></i><span>${escapeHtml(message)}</span>`;
                validationBanner.classList.add("is-visible");
            }
            if (firstMissingItemNo) {
                const card = questionsContainer.querySelector(`[data-item="${firstMissingItemNo}"]`);
                if (card) {
                    card.classList.add("is-missing");
                    card.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            }
        }

        function renderStep(shouldScrollTop) {
            const startIdx = state.step * pageSize;
            const endIdx = Math.min(totalItems, startIdx + pageSize);
            const scaleClass = testConfig.scale.length === 3 ? "scale-3" : "scale-5";
            const extraChoiceClass = testConfig.scale.length === 3 ? "scale3-choice" : "";

            let html = "";
            for (let idx = startIdx; idx < endIdx; idx++) {
                const itemNo = idx + 1;
                const itemText = testConfig.items[idx];
                const currentVal = Number(state.answers[itemNo] || 0);
                const answeredClass = currentVal ? "is-answered" : "";

                const choicesHtml = testConfig.scale.map((choice) => {
                    const selected = currentVal === choice.value;
                    return `
                        <label class="choice-pill ${extraChoiceClass} ${selected ? "is-selected" : ""}" data-val="${choice.value}">
                            <input type="radio" name="q_${itemNo}" value="${choice.value}" ${selected ? "checked" : ""}>
                            <span class="choice-score">${choice.value}</span>
                            <span class="choice-label">${escapeHtml(choice.label)}</span>
                        </label>
                    `;
                }).join("");

                html += `
                    <article class="question-card ${answeredClass}" data-item="${itemNo}">
                        <div class="question-header">
                            <span class="question-num">${String(itemNo).padStart(2, "0")}</span>
                            <p class="question-text">${escapeHtml(itemText)}</p>
                        </div>
                        <div class="choices-grid ${scaleClass}" role="radiogroup" aria-label="Madde ${itemNo}">
                            ${choicesHtml}
                        </div>
                    </article>
                `;
            }

            questionsContainer.innerHTML = html;

            questionsContainer.querySelectorAll(".question-card").forEach((card) => {
                const itemNo = Number(card.dataset.item);
                card.querySelectorAll(".choice-pill").forEach((pill) => {
                    const radio = pill.querySelector("input[type='radio']");
                    const selectChoice = () => {
                        const val = Number(pill.dataset.val);
                        state.answers[itemNo] = val;
                        card.classList.add("is-answered");
                        card.classList.remove("is-missing");
                        card.querySelectorAll(".choice-pill").forEach((p) => p.classList.remove("is-selected"));
                        pill.classList.add("is-selected");
                        radio.checked = true;
                        hideValidation();
                        saveDraft();
                        updateProgressUI();
                    };

                    pill.addEventListener("click", (e) => {
                        e.preventDefault();
                        selectChoice();
                    });
                    radio.addEventListener("change", selectChoice);
                });
            });

            if (prevBtn) {
                prevBtn.style.display = totalSteps <= 1 ? "none" : "inline-flex";
                prevBtn.disabled = state.step === 0;
            }
            if (nextBtn) {
                nextBtn.style.display = state.step < totalSteps - 1 ? "inline-flex" : "none";
            }
            if (submitBtn) {
                submitBtn.style.display = state.step === totalSteps - 1 ? "inline-flex" : "none";
            }

            saveDraft();
            updateProgressUI();

            if (shouldScrollTop && formSection) {
                formSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }

        function findFirstMissing(startItem, endItem) {
            for (let i = startItem; i <= endItem; i++) {
                if (!state.answers[i]) return i;
            }
            return null;
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (state.step > 0) {
                    state.step--;
                    hideValidation();
                    renderStep(true);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                const startItem = state.step * pageSize + 1;
                const endItem = Math.min(totalItems, (state.step + 1) * pageSize);
                const missing = findFirstMissing(startItem, endItem);
                if (missing) {
                    showValidation(
                        `Bu adımda yanıtlanmamış madde var (${missing}. madde). Lütfen devam etmeden önce işaretleyin.`,
                        missing
                    );
                    return;
                }
                if (state.step < totalSteps - 1) {
                    state.step++;
                    hideValidation();
                    renderStep(true);
                }
            });
        }

        if (submitBtn) {
            submitBtn.addEventListener("click", () => {
                const firstMissing = findFirstMissing(1, totalItems);
                if (firstMissing) {
                    const targetStep = Math.floor((firstMissing - 1) / pageSize);
                    if (targetStep !== state.step) {
                        state.step = targetStep;
                        renderStep(false);
                    }
                    showValidation(
                        `Sonuçları hesaplayabilmek için tüm maddeleri yanıtlamalısınız (Eksik: ${firstMissing}. madde).`,
                        firstMissing
                    );
                    return;
                }

                renderResults();
            });
        }

        function renderResults() {
            const participantDisplay = state.participant.trim()
                ? `<span class="results-eyebrow"><i class="bi bi-person-check"></i> ${escapeHtml(state.participant.trim())} · ${escapeHtml(dateLabel ? dateLabel.textContent : "")}</span>`
                : `<span class="results-eyebrow"><i class="bi bi-patch-check-fill"></i> CareerMap AI Değerlendirme Özeti</span>`;

            let resultsHtml = "";

            if (testId === "riasec60") {
                const res = scoreRiasec60(state.answers, testConfig);
                try {
                    localStorage.setItem(resultKey, JSON.stringify({
                        completedAt: new Date().toISOString(),
                        summary: `Holland Kodu: ${res.hollandCode}`,
                        data: res
                    }));
                } catch (err) {}

                const radarSvg = createPolygonRadarSvg(
                    res.byCode.map((t) => `${t.code}`),
                    res.byCode.map((t) => t.normalized),
                    "#C08332"
                );

                const barsHtml = res.ordered.map((t, idx) => `
                    <div class="score-bar-row">
                        <div class="score-bar-meta">
                            <span class="score-bar-name">${idx + 1}. ${t.code} — ${escapeHtml(t.name)}</span>
                            <span class="score-bar-value">%${t.normalized} (Ort: ${t.avg.toFixed(2)} / 3.00)</span>
                        </div>
                        <div class="score-bar-track">
                            <div class="score-bar-fill" data-width="${t.normalized}%"></div>
                        </div>
                        <p class="score-bar-desc">${escapeHtml(t.short)} <strong>Öne çıkan alanlar:</strong> ${escapeHtml(t.careers)}</p>
                    </div>
                `).join("");

                resultsHtml = `
                    <div class="results-hero-card">
                        <div class="results-grid-two">
                            <div>
                                ${participantDisplay}
                                <h2 class="results-main-title">Kariyer İlgi Profiliniz Hazır</h2>
                                <p class="results-summary-copy">
                                    60 iş etkinliğine verdiğiniz yanıtlara göre en baskın üç ilgi tipiniz bir araya gelerek
                                    kişisel <strong>Holland Kodunuzu</strong> oluşturdu.
                                </p>
                                <div class="holland-code-badge">
                                    <span>Holland Kodunuz</span>
                                    <strong>${escapeHtml(res.hollandCode)}</strong>
                                </div>
                            </div>
                            <div class="results-chart-box">
                                ${radarSvg}
                            </div>
                        </div>
                    </div>
                    <div class="score-bars-card">
                        <h3>6 RIASEC İlgi Tipi Dağılımı (Yüksekten Düşüğe)</h3>
                        ${barsHtml}
                    </div>
                `;
            } else if (testId === "ipip120") {
                const res = scoreIpip120(state.answers, testConfig);
                const topDomain = [...res.domains].sort((a, b) => b.displayScore - a.displayScore)[0];
                try {
                    localStorage.setItem(resultKey, JSON.stringify({
                        completedAt: new Date().toISOString(),
                        summary: `Öne Çıkan Boyut: ${topDomain.displayLabel} (%${topDomain.displayScore})`,
                        data: res
                    }));
                } catch (err) {}

                const radarSvg = createPolygonRadarSvg(
                    res.domains.map((d) => d.code === "N" ? "Denge" : d.code),
                    res.domains.map((d) => d.displayScore),
                    "#7C4FB0"
                );

                const domainBars = res.domains.map((d) => `
                    <div class="score-bar-row">
                        <div class="score-bar-meta">
                            <span class="score-bar-name">${escapeHtml(d.displayLabel)}</span>
                            <span class="score-bar-value">%${d.displayScore} ${d.invertDisplay ? `(Nevrotiklik: %${d.rawNormalized}, Ort: ${d.avg.toFixed(2)})` : `(Ort: ${d.avg.toFixed(2)} / 5.00)`}</span>
                        </div>
                        <div class="score-bar-track">
                            <div class="score-bar-fill" data-width="${d.displayScore}%"></div>
                        </div>
                        <p class="score-bar-desc">${escapeHtml(d.description)}</p>
                    </div>
                `).join("");

                const facetsHtml = res.domains.map((d) => {
                    const rows = d.facets.map((f) => `
                        <div class="facet-item">
                            <span>${escapeHtml(f.code)} · ${escapeHtml(f.name)}</span>
                            <strong>%${f.normalized} (${f.avg.toFixed(2)})</strong>
                            <div class="facet-mini-bar">
                                <div class="facet-mini-fill" style="width:${f.normalized}%"></div>
                            </div>
                        </div>
                    `).join("");
                    return `
                        <div class="facet-group-card">
                            <h4>${escapeHtml(d.name)}</h4>
                            ${rows}
                        </div>
                    `;
                }).join("");

                resultsHtml = `
                    <div class="results-hero-card">
                        <div class="results-grid-two">
                            <div>
                                ${participantDisplay}
                                <h2 class="results-main-title">Beş Faktör Kişilik Profiliniz</h2>
                                <p class="results-summary-copy">
                                    120 maddelik IPIP-NEO envanterine verdiğiniz yanıtlar 5 ana boyut ve 30 alt boyut
                                    üzerinden ters maddeler dönüştürülerek 0–100 ölçeğine normalize edildi.
                                    En yüksek skorunuz <strong>${escapeHtml(topDomain.displayLabel)} (%${topDomain.displayScore})</strong> boyutundadır.
                                </p>
                            </div>
                            <div class="results-chart-box">
                                ${radarSvg}
                            </div>
                        </div>
                    </div>
                    <div class="score-bars-card">
                        <h3>Beş Ana Kişilik Boyutu (0–100)</h3>
                        ${domainBars}
                    </div>
                    <div class="score-bars-card">
                        <h3>30 Alt Boyut (Facet) Detay Analizi</h3>
                        <div class="facets-grid">${facetsHtml}</div>
                    </div>
                `;
            } else if (testId === "brs6") {
                const res = scoreBrs6(state.answers, testConfig);
                try {
                    localStorage.setItem(resultKey, JSON.stringify({
                        completedAt: new Date().toISOString(),
                        summary: `${res.levelTitle} (${res.avg.toFixed(2)} / 5.00)`,
                        data: res
                    }));
                } catch (err) {}

                const gaugeSvg = createGaugeSvg(res.normalized, res.avg);
                const rowsHtml = res.breakdown.map((b) => `
                    <div class="facet-item">
                        <span>${b.itemNo}. ${escapeHtml(b.text)} ${b.isReverse ? "<em>(Ters Madde)</em>" : ""}</span>
                        <strong>${b.scored} / 5 (Ham: ${b.raw})</strong>
                        <div class="facet-mini-bar">
                            <div class="facet-mini-fill" style="width:${Math.round(((b.scored - 1) / 4) * 100)}%"></div>
                        </div>
                    </div>
                `).join("");

                resultsHtml = `
                    <div class="results-hero-card">
                        <div class="results-grid-two">
                            <div>
                                ${participantDisplay}
                                <h2 class="results-main-title">Stres Dayanıklılığı Sonucunuz</h2>
                                <p class="results-summary-copy">${escapeHtml(res.levelComment)}</p>
                                <div class="resilience-level-pill ${res.levelClass}">
                                    <i class="bi bi-shield-check"></i>
                                    <span>${escapeHtml(res.levelTitle)} · Toplam: ${res.total} / 30</span>
                                </div>
                            </div>
                            <div class="results-chart-box">
                                ${gaugeSvg}
                            </div>
                        </div>
                    </div>
                    <div class="score-bars-card">
                        <h3>Madde Bazlı Puanlama Özeti (Ters Maddeler: 2, 4, 6)</h3>
                        ${rowsHtml}
                    </div>
                `;
            }

            resultsHtml += `
                <div class="results-sync-card is-pending" id="testSyncStatusBox" role="status" aria-live="polite">
                    <div class="results-sync-info">
                        <span class="results-sync-icon" id="testSyncIcon"><i class="bi bi-cloud-arrow-up"></i></span>
                        <div>
                            <strong id="testSyncTitle">Sonuçlarınız backend sistemine aktarılıyor...</strong>
                            <p id="testSyncDesc">Yanıtlarınız ve hesaplanan profil puanlarınız araştırma raporlarına kaydediliyor.</p>
                        </div>
                    </div>
                    <div class="results-sync-actions" id="testSyncActions"></div>
                </div>
                <div class="results-source-box">
                    <strong>Bilimsel Bilgilendirme ve Kaynak:</strong> ${escapeHtml(testConfig.source)}
                    Bu sonuçlar kişisel farkındalık amaçlıdır; klinik veya resmî psikolojik tanı yerine geçmez.
                </div>
                <div class="results-actions-bar">
                    <div class="results-actions-group">
                        <button type="button" class="te-btn te-btn-primary" id="printResultBtn">
                            <i class="bi bi-printer"></i> Sonucu Yazdır / PDF
                        </button>
                        <button type="button" class="te-btn te-btn-secondary" id="restartTestBtn">
                            <i class="bi bi-arrow-counterclockwise"></i> Testi Yeniden Başlat
                        </button>
                    </div>
                    <a href="careermap.html#tests" class="te-btn te-btn-secondary">
                        <i class="bi bi-grid"></i> Tüm Testlere Dön
                    </a>
                </div>
            `;

            resultsPanel.innerHTML = resultsHtml;
            if (formSection) formSection.style.display = "none";
            resultsPanel.classList.add("is-visible");

            requestAnimationFrame(() => {
                resultsPanel.querySelectorAll(".score-bar-fill").forEach((bar) => {
                    bar.style.width = bar.dataset.width || "0%";
                });
            });

            let isSyncedToBackend = false;
            const syncBox = document.getElementById("testSyncStatusBox");
            const syncIcon = document.getElementById("testSyncIcon");
            const syncTitle = document.getElementById("testSyncTitle");
            const syncDesc = document.getElementById("testSyncDesc");
            const syncActions = document.getElementById("testSyncActions");

            const syncResultToBackend = async () => {
                if (isSyncedToBackend || !syncBox) return;

                const api = globalScope.AycanApi;
                syncBox.className = "results-sync-card is-pending";
                if (syncIcon) syncIcon.innerHTML = '<i class="bi bi-cloud-arrow-up"></i>';
                if (syncTitle) syncTitle.textContent = "Sonuçlarınız backend sistemine aktarılıyor...";
                if (syncDesc) syncDesc.textContent = "Yanıtlarınız ve hesaplanan profil puanlarınız araştırma raporlarına kaydediliyor.";
                if (syncActions) syncActions.innerHTML = "";

                if (!api || typeof api.fetchJson !== "function") {
                    syncBox.className = "results-sync-card is-error";
                    if (syncIcon) syncIcon.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i>';
                    if (syncTitle) syncTitle.textContent = "Backend bağlantısı hazır değil";
                    if (syncDesc) syncDesc.textContent = "Sonucunuz yalnızca bu tarayıcıda görüntülendi.";
                    return;
                }

                try {
                    const resp = await api.fetchJson(`/api/tests/${encodeURIComponent(testId)}/submit`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            participant_name: state.participant.trim() || null,
                            answers: state.answers
                        })
                    });

                    if (!resp.ok) {
                        throw new Error(resp.data?.message || `HTTP ${resp.status}`);
                    }

                    isSyncedToBackend = true;
                    syncBox.className = "results-sync-card is-synced";
                    if (syncIcon) syncIcon.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
                    if (syncTitle) syncTitle.textContent = "Test sonucunuz backend sistemine aktarıldı";
                    if (syncDesc) {
                        const subId = resp.data?.submission_id ? `#${resp.data.submission_id}` : "";
                        const totalSolvers = resp.data?.total_submissions_for_test;
                        const countText = totalSolvers ? ` · Bu testi tamamlayan ${totalSolvers}. katılımcısınız.` : ".";
                        syncDesc.textContent = `Kayıt ${subId} yönetici test raporlarına işlendi${countText}`;
                    }
                    if (syncActions) {
                        syncActions.innerHTML = '<span class="results-sync-pill"><i class="bi bi-database-check"></i> Veritabanına Kaydedildi</span>';
                    }
                } catch (err) {
                    syncBox.className = "results-sync-card is-error";
                    if (syncIcon) syncIcon.innerHTML = '<i class="bi bi-wifi-off"></i>';
                    if (syncTitle) syncTitle.textContent = "Backend aktarımı şu an tamamlanamadı";
                    if (syncDesc) {
                        syncDesc.textContent = "Sunucuya (127.0.0.1:8000) ulaşılamadığı için sonucunuz şimdilik tarayıcıda tutuluyor.";
                    }
                    if (syncActions) {
                        syncActions.innerHTML = '<button type="button" class="te-btn te-btn-secondary results-retry-btn" id="retryBackendSyncBtn"><i class="bi bi-arrow-repeat"></i> Tekrar Aktar</button>';
                        const retryBtn = document.getElementById("retryBackendSyncBtn");
                        if (retryBtn) retryBtn.addEventListener("click", syncResultToBackend);
                    }
                }
            };

            syncResultToBackend();

            const printBtn = document.getElementById("printResultBtn");
            if (printBtn) {
                printBtn.addEventListener("click", () => window.print());
            }

            const restartBtn = document.getElementById("restartTestBtn");
            if (restartBtn) {
                restartBtn.addEventListener("click", () => {
                    isSyncedToBackend = false;
                    state.answers = {};
                    state.step = 0;
                    saveDraft();
                    resultsPanel.classList.remove("is-visible");
                    if (formSection) formSection.style.display = "block";
                    renderStep(true);
                });
            }

            resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        renderStep(false);
    });
})(typeof window !== "undefined" ? window : globalThis);

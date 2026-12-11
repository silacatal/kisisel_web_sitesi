/* =========================================================
   DİNAMİK ANKET DETAY SAYFASI (anket_detay.html?slug=...)
   Laravel Backend API (/api/public/surveys/{slug}) ile çalışır.
   ========================================================= */

document.addEventListener("DOMContentLoaded", async () => {
    const api = window.AycanApi;
    if (!api) return;

    const titleEl = document.getElementById("dynSurveyTitle");
    const tagEl = document.getElementById("dynSurveyTag");
    const descEl = document.getElementById("dynSurveyDesc");
    const alertEl = document.getElementById("dynSurveyAlert");
    const formEl = document.getElementById("dynamicSurveyForm");
    const questionsEl = document.getElementById("dynSurveyQuestions");
    const submitBtn = document.getElementById("dynSurveySubmitBtn");
    if (!titleEl || !formEl || !questionsEl) return;

    const getLang = () =>
        (document.documentElement.getAttribute("lang") || "tr").startsWith("en") ? "en" : "tr";

    const params = new URLSearchParams(window.location.search);
    const slug = (params.get("slug") || "").trim();

    const showAlert = (message, type = "danger") => {
        if (!alertEl) return;
        alertEl.className = `alert alert-${type}`;
        alertEl.textContent = message;
        alertEl.classList.remove("d-none");
    };

    if (!slug) {
        const isEn = getLang() === "en";
        titleEl.textContent = isEn ? "No Survey Selected" : "Anket Seçilmedi";
        descEl.textContent = isEn
            ? "Please select an active survey from the Surveys page."
            : "Lütfen Anketler sayfasından katılmak istediğiniz aktif anketi seçin.";
        showAlert(isEn ? "No valid survey link was provided." : "Geçerli bir anket bağlantısı bulunamadı.", "warning");
        return;
    }

    let loadedSurvey = null;

    const syncStaticFormLabels = () => {
        const isEn = getLang() === "en";
        questionsEl.querySelectorAll("[data-likert-hint]").forEach((el) => {
            el.textContent = isEn
                ? "(1 = Strongly Disagree · 5 = Strongly Agree)"
                : "(1 = Kesinlikle Katılmıyorum · 5 = Kesinlikle Katılıyorum)";
        });
        questionsEl.querySelectorAll("textarea[data-open-textarea]").forEach((ta) => {
            ta.placeholder = isEn ? "Share your thoughts..." : "Görüşünüzü yazın...";
        });
    };

    try {
        const { ok, status, data } = await api.fetchJson(`/api/public/surveys/${encodeURIComponent(slug)}`);
        if (!ok || !data?.survey) {
            const isEn = getLang() === "en";
            titleEl.textContent = status === 404
                ? (isEn ? "Survey Not Found" : "Anket Bulunamadı")
                : (isEn ? "Unable to Load Survey" : "Anket Yüklenemedi");
            descEl.textContent = isEn
                ? "This survey may have been unpublished or closed."
                : "Bu anket yayından kaldırılmış veya veri toplamaya kapatılmış olabilir.";
            showAlert(isEn ? "The requested active survey was not found." : "İstediğiniz aktif anket bulunamadı.", "warning");
            return;
        }

        loadedSurvey = data.survey;
        document.title = `${loadedSurvey.title} | Araştırma Anketi`;
        tagEl.textContent = loadedSurvey.field_tag || "ALAN ARAŞTIRMASI";
        titleEl.textContent = loadedSurvey.title;
        descEl.textContent = loadedSurvey.description;

        const questions = Array.isArray(loadedSurvey.questions) ? loadedSurvey.questions : [];
        questionsEl.innerHTML = questions
            .map((q, idx) => {
                const promptText = api.escapeHtml(q.prompt || "");
                if ((q.type || "likert") === "likert") {
                    const radios = [1, 2, 3, 4, 5]
                        .map(
                            (score) => `
                        <div class="form-check">
                            <input class="form-check-input" type="radio"
                                   name="answers[${idx}]"
                                   id="q_${idx}_${score}"
                                   value="${score}" required>
                            <label class="form-check-label" for="q_${idx}_${score}">${score}</label>
                        </div>`
                        )
                        .join("");

                    return `
                        <div class="survey-question-item">
                            <label class="form-label fw-bold mb-2 d-block">${idx + 1}. ${promptText}</label>
                            <div class="d-flex flex-wrap gap-3 align-items-center">
                                ${radios}
                                <small class="text-muted ms-auto" data-likert-hint>(1 = Kesinlikle Katılmıyorum · 5 = Kesinlikle Katılıyorum)</small>
                            </div>
                        </div>`;
                }

                return `
                    <div class="survey-question-item">
                        <label class="form-label fw-bold mb-2 d-block" for="q_txt_${idx}">${idx + 1}. ${promptText}</label>
                        <textarea id="q_txt_${idx}" name="answers[${idx}]" rows="3" class="form-control" data-open-textarea placeholder="Görüşünüzü yazın..."></textarea>
                    </div>`;
            })
            .join("");

        syncStaticFormLabels();
        window.addEventListener("siteLangChanged", syncStaticFormLabels);
        formEl.hidden = false;

        formEl.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (alertEl) alertEl.classList.add("d-none");
            const isEn = getLang() === "en";

            const answers = {};
            questions.forEach((q, idx) => {
                if ((q.type || "likert") === "likert") {
                    const checked = formEl.querySelector(`input[name="answers[${idx}]"]:checked`);
                    answers[idx] = checked ? Number(checked.value) : null;
                } else {
                    const ta = formEl.querySelector(`textarea[name="answers[${idx}]"]`);
                    answers[idx] = ta ? ta.value : "";
                }
            });

            if (submitBtn) submitBtn.disabled = true;

            try {
                const resp = await api.fetchJson(`/api/anket/${encodeURIComponent(slug)}/yanit`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        participant_name: document.getElementById("participant_name")?.value || null,
                        participant_email: document.getElementById("participant_email")?.value || null,
                        website: document.getElementById("dynWebsite")?.value || "",
                        answers,
                    }),
                });

                if (!resp.ok) {
                    showAlert(
                        resp.data?.message || (isEn ? "Please review all fields and try again." : "Lütfen tüm alanları kontrol ederek tekrar deneyin."),
                        "danger"
                    );
                    return;
                }

                formEl.reset();
                showAlert(
                    resp.data?.message || (isEn ? "Your responses have been recorded." : "Yanıtlarınız başarıyla kaydedildi."),
                    "success"
                );
            } catch (err) {
                showAlert(
                    isEn
                        ? "Could not reach the backend server. Please make sure 'php artisan serve' is running inside web_sitesi2026_backend."
                        : "Backend sunucusuna bağlanılamadı. Lütfen web_sitesi2026_backend sunucusunun çalıştığından emin olun.",
                    "danger"
                );
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    } catch (err) {
        const isEn = getLang() === "en";
        titleEl.textContent = isEn ? "Waiting for Backend Server" : "Backend Bağlantı Bekleniyor";
        descEl.textContent = isEn
            ? `The Laravel backend service (${api.baseUrl}) must be running to answer this survey.`
            : `Bu anketi yanıtlamak için Laravel backend servisinin (${api.baseUrl}) çalışıyor olması gerekir.`;
        showAlert(
            isEn
                ? `Could not connect to ${api.baseUrl}. Please start 'php artisan serve' in web_sitesi2026_backend.`
                : `Backend sunucusuna (${api.baseUrl}) ulaşılamadı. Lütfen web_sitesi2026_backend klasöründe 'php artisan serve' çalıştırın.`,
            "warning"
        );
    }
});

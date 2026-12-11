/* =========================================================
   İLETİŞİM SAYFASI — GERÇEK LARAVEL BACKEND RANDEVU SİSTEMİ
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "aycan_appointments_v1";
    const tabBtns = document.querySelectorAll("[data-contact-tab]");
    const tabPanels = document.querySelectorAll("[data-contact-panel]");
    const quickTrigger = document.querySelector("[data-open-appointment]");

    const switchTab = (tabName) => {
        tabBtns.forEach((btn) => {
            const active = btn.dataset.contactTab === tabName;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", String(active));
        });
        tabPanels.forEach((panel) => {
            const active = panel.dataset.contactPanel === tabName;
            panel.hidden = !active;
        });
    };

    tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.contactTab));
    });

    if (quickTrigger) {
        quickTrigger.addEventListener("click", (e) => {
            e.preventDefault();
            switchTab("appointment");
            const card = document.getElementById("contactTabsCard");
            if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    const panel = document.getElementById("appointmentPanel");
    if (!panel) return;

    const getLang = () =>
        (document.documentElement.getAttribute("lang") || "tr").startsWith("en") ? "en" : "tr";

    const apiUrl = (path) =>
        window.AycanApi ? window.AycanApi.apiUrl(path) : `http://127.0.0.1:8000${path}`;
    const TIME_SLOTS = ["09:30", "10:30", "11:30", "13:30", "14:30", "15:30", "16:15"];

    const loadBookings = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    };

    const saveBookings = (list) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (err) {
            // ignore storage errors
        }
    };

    const getUpcomingWeekdays = (count = 8) => {
        const days = [];
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        while (days.length < count) {
            const dow = d.getDay();
            if (dow !== 0 && dow !== 6) {
                days.push(new Date(d.getTime()));
            }
            d.setDate(d.getDate() + 1);
        }
        return days;
    };

    const toDateKey = (dateObj) => {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const day = String(dateObj.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
    };

    const formatDayLabel = (dateObj, lang) => {
        const loc = lang === "en" ? "en-US" : "tr-TR";
        return {
            weekday: new Intl.DateTimeFormat(loc, { weekday: "short" }).format(dateObj),
            dayNum: new Intl.DateTimeFormat(loc, { day: "numeric", month: "short" }).format(dateObj),
            full: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(dateObj)
        };
    };

    const isSlotPastToday = (dateKey, timeStr) => {
        const now = new Date();
        if (dateKey !== toDateKey(now)) return false;
        const [hh, mm] = timeStr.split(":").map(Number);
        const slotTime = new Date(now.getTime());
        slotTime.setHours(hh, mm, 0, 0);
        return slotTime.getTime() <= now.getTime() + 20 * 60 * 1000;
    };

    const daysList = getUpcomingWeekdays(8);
    let selectedDateKey = toDateKey(daysList[0]);
    let selectedTime = "";
    let selectedMode = "office";
    let bookings = loadBookings();
    let serverOccupiedMap = {};

    const dateGridEl = document.getElementById("apptDateGrid");
    const slotGridEl = document.getElementById("apptTimeGrid");
    const modeBtns = panel.querySelectorAll("[data-appt-mode]");
    const topicEl = document.getElementById("apptTopic");
    const nameEl = document.getElementById("apptName");
    const emailEl = document.getElementById("apptEmail");
    const noteEl = document.getElementById("apptNote");
    const honeypotEl = document.getElementById("apptWebsite");
    const formEl = document.getElementById("appointmentForm");
    const submitBtn = formEl?.querySelector("button[type='submit']");
    const statusEl = document.getElementById("apptFormStatus");
    const myBookingsEl = document.getElementById("apptSavedList");

    const isBooked = (dateKey, time) => {
        const serverList = serverOccupiedMap[dateKey] || [];
        return serverList.includes(time) || bookings.some((b) => b.dateKey === dateKey && b.time === time);
    };

    const fetchOccupiedSlots = async (dateKey) => {
        try {
            const res = await fetch(apiUrl(`/api/appointments/slots?date=${encodeURIComponent(dateKey)}`), {
                headers: { "Accept": "application/json" }
            });
            if (!res.ok) return;
            const json = await res.json();
            if (Array.isArray(json.occupied)) {
                serverOccupiedMap[dateKey] = json.occupied;
                if (selectedDateKey === dateKey) {
                    renderTimes();
                }
            }
        } catch (err) {
            // keep graceful local behavior on transient fetch issue
        }
    };

    const buildIcsDataUri = (booking, lang) => {
        const [y, m, d] = booking.dateKey.split("-").map(Number);
        const [hh, mm] = booking.time.split(":").map(Number);
        const pad = (n) => String(n).padStart(2, "0");
        const startStr = `${y}${pad(m)}${pad(d)}T${pad(hh)}${pad(mm)}00`;
        const endDate = new Date(y, m - 1, d, hh, mm + 30, 0);
        const endStr = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
        const locationText =
            booking.mode === "online"
                ? (lang === "en" ? "Online Meeting (Link via Email)" : "Çevrimiçi Görüşme (Bağlantı E-posta ile)")
                : "Samsun Üniversitesi Ballıca Kampüsü · Endüstri Mühendisliği";
        const summary = `Görüşme: Dr. Öğr. Üyesi Aycan Pekpazar (${booking.topic})`;
        const desc = `${booking.name} (${booking.email}) - ${booking.note || booking.topic}`.replace(/\r?\n/g, "\\n");
        const ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Aycan Pekpazar Academic//Appointment//TR",
            "BEGIN:VEVENT",
            `UID:${booking.id}@aycanpekpazar`,
            `DTSTAMP:${startStr}`,
            `DTSTART:${startStr}`,
            `DTEND:${endStr}`,
            `SUMMARY:${summary}`,
            `LOCATION:${locationText}`,
            `DESCRIPTION:${desc}`,
            "END:VEVENT",
            "END:VCALENDAR"
        ].join("\r\n");
        return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    };

    const buildGoogleCalUrl = (booking, lang) => {
        const [y, m, d] = booking.dateKey.split("-").map(Number);
        const [hh, mm] = booking.time.split(":").map(Number);
        const pad = (n) => String(n).padStart(2, "0");
        const startStr = `${y}${pad(m)}${pad(d)}T${pad(hh)}${pad(mm)}00`;
        const endDate = new Date(y, m - 1, d, hh, mm + 30, 0);
        const endStr = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
        const loc = booking.mode === "online"
            ? (lang === "en" ? "Online Video Call" : "Çevrimiçi Görüşme")
            : "Samsun Üniversitesi Ballıca Kampüsü";
        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Akademik Görüşme: Aycan Pekpazar (${booking.topic})`)}&dates=${startStr}/${endStr}&details=${encodeURIComponent(`${booking.name} (${booking.email})\n${booking.note || ""}`)}&location=${encodeURIComponent(loc)}`;
    };

    const buildMailtoUrl = (booking, lang) => {
        const modeTxt = booking.mode === "online"
            ? (lang === "en" ? "Online (Meet/Teams)" : "Çevrimiçi (Google Meet / Teams)")
            : (lang === "en" ? "In-Person (Ballıca Campus Office)" : "Yüz Yüze (Ballıca Kampüsü Ofis)");
        const subj = lang === "en"
            ? `Appointment Request [${booking.referenceCode || ""}]: ${booking.dateLabel} · ${booking.time}`
            : `Görüşme Randevu Talebi [${booking.referenceCode || ""}]: ${booking.dateLabel} · ${booking.time}`;
        const body = lang === "en"
            ? `Hello Asst. Prof. Dr. Aycan Pekpazar,\n\nI reserved an appointment slot:\n• Ref: ${booking.referenceCode || "-"}\n• Date: ${booking.dateLabel}\n• Time: ${booking.time}\n• Mode: ${modeTxt}\n• Topic: ${booking.topic}\n• Name: ${booking.name}\n• Email: ${booking.email}\n• Note: ${booking.note || "-"}\n\nThank you.`
            : `Sayın Dr. Öğr. Üyesi Aycan Pekpazar,\n\nSistem üzerinden randevu talebi oluşturdum:\n• Referans: ${booking.referenceCode || "-"}\n• Tarih: ${booking.dateLabel}\n• Saat: ${booking.time}\n• Görüşme Türü: ${modeTxt}\n• Konu: ${booking.topic}\n• Ad Soyad: ${booking.name}\n• E-posta: ${booking.email}\n• Not: ${booking.note || "-"}\n\nTeşekkür ederim.`;
        const targetEmail = window.AycanApi?.liveSettings?.contact_email || "aycan.pekpazar@samsun.edu.tr";
        return `mailto:${targetEmail}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    };

    const escapeHtml = (str) =>
        String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    const renderDates = () => {
        if (!dateGridEl) return;
        const lang = getLang();
        dateGridEl.innerHTML = daysList
            .map((d) => {
                const key = toDateKey(d);
                const info = formatDayLabel(d, lang);
                const active = key === selectedDateKey;
                return `
                    <button type="button" class="appt-date-pill${active ? " is-active" : ""}" data-appt-date="${key}" aria-pressed="${active}">
                        <span class="appt-day-short">${escapeHtml(info.weekday)}</span>
                        <strong class="appt-day-num">${escapeHtml(info.dayNum)}</strong>
                    </button>
                `;
            })
            .join("");

        dateGridEl.querySelectorAll("[data-appt-date]").forEach((btn) => {
            btn.addEventListener("click", () => {
                selectedDateKey = btn.dataset.apptDate;
                selectedTime = "";
                renderDates();
                renderTimes();
                fetchOccupiedSlots(selectedDateKey);
            });
        });
    };

    const renderTimes = () => {
        if (!slotGridEl) return;
        const lang = getLang();
        const availableTimes = TIME_SLOTS.filter((t) => !isSlotPastToday(selectedDateKey, t) && !isBooked(selectedDateKey, t));
        if (!selectedTime && availableTimes.length > 0) {
            selectedTime = availableTimes[0];
        } else if (selectedTime && !availableTimes.includes(selectedTime)) {
            selectedTime = availableTimes[0] || "";
        }

        slotGridEl.innerHTML = TIME_SLOTS.map((time) => {
            const booked = isBooked(selectedDateKey, time);
            const past = isSlotPastToday(selectedDateKey, time);
            const disabled = booked || past;
            const active = !disabled && selectedTime === time;
            const statusTag = booked
                ? (lang === "en" ? "Booked" : "Dolu")
                : past
                    ? (lang === "en" ? "Passed" : "Geçti")
                    : "";
            return `
                <button type="button" class="appt-time-pill${active ? " is-active" : ""}${disabled ? " is-disabled" : ""}"
                    data-appt-time="${time}" ${disabled ? "disabled" : ""} aria-pressed="${active}">
                    <span>${time}</span>
                    ${statusTag ? `<small>${statusTag}</small>` : ""}
                </button>
            `;
        }).join("");

        slotGridEl.querySelectorAll("[data-appt-time]:not([disabled])").forEach((btn) => {
            btn.addEventListener("click", () => {
                selectedTime = btn.dataset.apptTime;
                renderTimes();
            });
        });
    };

    const renderSavedBookings = () => {
        if (!myBookingsEl) return;
        const lang = getLang();
        if (bookings.length === 0) {
            myBookingsEl.innerHTML = "";
            myBookingsEl.hidden = true;
            return;
        }
        myBookingsEl.hidden = false;
        const heading = lang === "en" ? "Your Scheduled Requests" : "Planlanan Randevularınız";
        myBookingsEl.innerHTML = `
            <div class="appt-saved-head">
                <span><i class="bi bi-calendar2-check-fill" aria-hidden="true"></i> ${heading}</span>
            </div>
            ${bookings
                .map((b) => {
                    const modeLbl = b.mode === "online"
                        ? (lang === "en" ? "Online" : "Çevrimiçi")
                        : (lang === "en" ? "Office" : "Yüz Yüze");
                    return `
                        <div class="appt-saved-card">
                            <div class="appt-saved-info">
                                <strong>${escapeHtml(b.dateLabel)} · ${escapeHtml(b.time)} ${b.referenceCode ? `(${escapeHtml(b.referenceCode)})` : ""}</strong>
                                <span>${escapeHtml(b.topic)} · ${modeLbl}</span>
                            </div>
                            <div class="appt-saved-actions">
                                <a href="${buildIcsDataUri(b, lang)}" download="randevu-${escapeHtml(b.dateKey)}-${escapeHtml(b.time.replace(":", ""))}.ics" class="appt-mini-btn" title=".ics">
                                    <i class="bi bi-calendar-plus" aria-hidden="true"></i> .ics
                                </a>
                                <a href="${buildMailtoUrl(b, lang)}" class="appt-mini-btn" title="E-posta">
                                    <i class="bi bi-envelope" aria-hidden="true"></i>
                                </a>
                            </div>
                        </div>
                    `;
                })
                .join("")}
        `;
    };

    modeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            selectedMode = btn.dataset.apptMode || "office";
            modeBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("is-active", active);
                b.setAttribute("aria-pressed", String(active));
            });
        });
    });

    if (formEl) {
        formEl.addEventListener("submit", async (e) => {
            e.preventDefault();
            const lang = getLang();
            const nameVal = (nameEl?.value || "").trim();
            const emailVal = (emailEl?.value || "").trim();
            const topicVal = (topicEl?.value || "").trim();
            const noteVal = (noteEl?.value || "").trim();

            if (!selectedTime) {
                if (statusEl) {
                    statusEl.className = "contact-form-status is-error";
                    statusEl.textContent = lang === "en"
                        ? "No available time slots left on this day. Please pick another weekday."
                        : "Bu gün için uygun saat kalmadı. Lütfen başka bir iş günü seçin.";
                }
                return;
            }
            if (!nameVal || !emailVal) {
                if (statusEl) {
                    statusEl.className = "contact-form-status is-error";
                    statusEl.textContent = lang === "en"
                        ? "Please enter your name and email address."
                        : "Lütfen ad-soyad ve e-posta alanlarını doldurun.";
                }
                return;
            }

            if (submitBtn) submitBtn.disabled = true;

            try {
                const res = await fetch(apiUrl("/api/appointments"), {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        appointment_date: selectedDateKey,
                        appointment_time: selectedTime,
                        mode: selectedMode,
                        topic: topicVal,
                        name: nameVal,
                        email: emailVal,
                        note: noteVal,
                        website: honeypotEl ? honeypotEl.value : ""
                    })
                });

                const payload = await res.json().catch(() => ({}));
                if (!res.ok) {
                    if (res.status === 409) {
                        fetchOccupiedSlots(selectedDateKey);
                    }
                    if (statusEl) {
                        statusEl.className = "contact-form-status is-error";
                        statusEl.textContent = payload.message || (lang === "en" ? "Could not book slot." : "Randevu kaydedilemedi.");
                    }
                    return;
                }

                const dateObj = daysList.find((d) => toDateKey(d) === selectedDateKey) || new Date(selectedDateKey);
                const dateLabel = formatDayLabel(dateObj, lang).full;
                const refCode = payload.appointment?.reference_code || "";
                const newBooking = {
                    id: `${Date.now()}`,
                    referenceCode: refCode,
                    dateKey: selectedDateKey,
                    dateLabel,
                    time: selectedTime,
                    mode: selectedMode,
                    topic: topicVal,
                    name: nameVal,
                    email: emailVal,
                    note: noteVal
                };

                serverOccupiedMap[selectedDateKey] = [...(serverOccupiedMap[selectedDateKey] || []), selectedTime];
                bookings.unshift(newBooking);
                saveBookings(bookings);
                selectedTime = "";
                renderTimes();
                renderSavedBookings();
                if (noteEl) noteEl.value = "";

                if (statusEl) {
                    statusEl.className = "contact-form-status is-success appt-confirm-box";
                    statusEl.innerHTML = `
                        <div class="appt-confirm-title">
                            <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
                            <strong>${lang === "en" ? "Appointment Reserved!" : "Randevu Talebiniz Kaydedildi!"} ${refCode ? `(${escapeHtml(refCode)})` : ""}</strong>
                        </div>
                        <p class="appt-confirm-meta">${escapeHtml(newBooking.dateLabel)} · ${escapeHtml(newBooking.time)}</p>
                        <div class="appt-confirm-links">
                            <a href="${buildIcsDataUri(newBooking, lang)}" download="randevu-${escapeHtml(newBooking.dateKey)}.ics" class="appt-action-chip">
                                <i class="bi bi-calendar2-plus" aria-hidden="true"></i> ${lang === "en" ? "Download .ics" : "Takvime Ekle (.ics)"}
                            </a>
                            <a href="${buildGoogleCalUrl(newBooking, lang)}" target="_blank" rel="noopener noreferrer" class="appt-action-chip">
                                <i class="bi bi-google" aria-hidden="true"></i> Google Calendar ↗
                            </a>
                            <a href="${buildMailtoUrl(newBooking, lang)}" class="appt-action-chip is-primary">
                                <i class="bi bi-send-fill" aria-hidden="true"></i> ${lang === "en" ? "Send Confirmation Email" : "E-posta ile Onay Gönder"}
                            </a>
                        </div>
                    `;
                }
            } catch (err) {
                if (statusEl) {
                    statusEl.className = "contact-form-status is-error";
                    statusEl.textContent = lang === "en"
                        ? "Network error while saving appointment."
                        : "Randevu kaydedilirken bağlantı hatası oluştu.";
                }
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    const syncStaticLabels = () => {
        renderDates();
        renderTimes();
        renderSavedBookings();
    };

    window.addEventListener("siteLangChanged", syncStaticLabels);
    syncStaticLabels();
    fetchOccupiedSlots(selectedDateKey);
});

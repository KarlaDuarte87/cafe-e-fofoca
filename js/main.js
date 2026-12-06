(() => {
  const event = window.EVENT;
  if (!event) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---- Bind config into DOM ---- */
  const [title1, title2] = splitTitle(event.title);
  const binds = {
    "title-line1": title1,
    "title-line2": title2,
    subtitle: event.subtitle,
    tagline: event.tagline,
    "invite-line": event.inviteLine,
    "year-label": event.yearLabel,
    time: event.timeDisplay,
    weekday: event.weekday,
    day: event.day,
    month: event.month,
    year: event.year,
    "venue-name": event.venueName,
    "venue-address": event.venueAddress,
    "venue-city": event.venueCity,
    "dress-code": event.dressCode,
    "full-date": formatFullDate(event),
    "menu-title": event.menuTitle,
    "menu-promo": event.menuPromo,
    "menu-note": event.menuNote,
    "whistledown-greeting": event.whistledownGreeting,
    "whistledown-body": event.whistledownBody,
    "whistledown-sign": event.whistledownSign,
    "whistledown-name": event.whistledownName,
  };

  $$("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (binds[key] != null) el.textContent = binds[key];
  });

  /* ---- Schedule ---- */
  const scheduleEl = $("#schedule");
  if (scheduleEl && event.schedule?.length) {
    scheduleEl.innerHTML = event.schedule
      .map(
        (item) => `
      <li>
        <span class="time">${escapeHtml(item.time)}</span>
        <span class="dot-col" aria-hidden="true"><span class="dot"></span></span>
        <span class="label">${escapeHtml(item.label)}</span>
      </li>`
      )
      .join("");
  }

  /* ---- Menu ---- */
  const menuEl = $("#menu-list");
  if (menuEl && event.menu?.length) {
    menuEl.innerHTML = event.menu
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");
  }

  const mapsLink = $("#maps-link");
  if (mapsLink) {
    mapsLink.href =
      event.mapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        event.mapsQuery || `${event.venueName} ${event.venueAddress}`
      )}`;
  }

  /* ---- Calendar ---- */
  renderCalendar($("#calendar"), new Date(event.dateISO));

  /* ---- Google Calendar link ---- */
  const cal = $("#add-calendar");
  if (cal) {
    const start = new Date(event.dateISO);
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: event.calendarTitle || event.title,
      dates: `${toCalStamp(start)}/${toCalStamp(end)}`,
      details: `${event.subtitle}\n${event.venueName}\n${event.venueAddress}, ${event.venueCity}\n${event.menuPromo || ""}`,
      location: `${event.venueName}, ${event.venueAddress}, ${event.venueCity}`,
    });
    cal.href = `https://www.google.com/calendar/render?${params.toString()}`;
  }

  /* ---- Envelope open ---- */
  const envelope = $("#envelope");
  const openBtn = $("#btn-open");
  const musicBtn = $("#music-btn");
  document.body.classList.add("is-sealed");
  openBtn?.addEventListener("click", () => {
    envelope?.classList.add("is-open");
    document.body.classList.remove("is-sealed");
    if (musicBtn) musicBtn.hidden = false;
    setTimeout(() => envelope?.setAttribute("hidden", ""), 600);
  });

  /* ---- Countdown ---- */
  const target = new Date(event.dateISO).getTime();
  const countdownRoot = $("#countdown");
  function tick() {
    if (!countdownRoot) return;
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    setUnit("days", days);
    setUnit("hours", hours);
    setUnit("mins", mins);
    setUnit("secs", secs);
  }
  function setUnit(name, value) {
    const el = countdownRoot.querySelector(`[data-unit="${name}"]`);
    if (el) el.textContent = String(value);
  }
  tick();
  setInterval(tick, 1000);

  /* ---- Reveal on scroll ---- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => io.observe(el));
  // Hero visible after open
  openBtn?.addEventListener("click", () => {
    $$(".reveal").slice(0, 1).forEach((el) => el.classList.add("is-visible"));
  });

  /* ---- Confirmação de presença ---- */
  const form = $("#rsvp-form");
  const feedback = $("#rsvp-feedback");
  const STORAGE_KEY = "jantar-fofoca-rsvp";

  const answerLabels = {
    yes: "Recebido com satisfação. Sua presença enobrecerá a mesa — até o jantar.",
    no: "Que pena tão delicada. Sentiremos sua ausência… até a próxima temporada.",
  };

  function showSavedRsvp() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved?.answer || !feedback) return;
      feedback.style.display = "block";
      feedback.textContent = answerLabels[saved.answer] || "Recebido com gratidão.";
    } catch {
      /* ignore */
    }
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const answer = String(data.get("answer") || "");
    if (!answer) return;

    // Nome virá do convite personalizado (query/link) quando o sistema estiver pronto
    const guestName =
      new URLSearchParams(location.search).get("nome") ||
      new URLSearchParams(location.search).get("name") ||
      "";

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ answer, name: guestName, at: Date.now() })
    );

    if (feedback) {
      feedback.style.display = "block";
      feedback.textContent = answerLabels[answer] || "Recebido com gratidão.";
    }

    if (event.rsvpWhatsApp) {
      const status =
        answer === "yes"
          ? "aceito com o maior prazer o convite"
          : "lamento declinar o convite";
      const who = guestName ? `${guestName} ` : "";
      const msg = encodeURIComponent(
        `Querida cronista, ${who}${status} para o ${event.title} (${event.day}/${event.month}/${event.year}).`
      );
      window.open(`https://wa.me/${event.rsvpWhatsApp}?text=${msg}`, "_blank");
    }
  });

  showSavedRsvp();

  /* ---- Music toggle (adicione um MP3 em assets/musica.mp3 se quiser) ---- */
  const audio = $("#bg-music");
  if (audio && !audio.getAttribute("src")) {
    audio.src = "assets/musica.mp3";
  }
  musicBtn?.addEventListener("click", async () => {
    if (!audio) return;
    try {
      if (audio.paused) {
        await audio.play();
        musicBtn.setAttribute("aria-pressed", "true");
        musicBtn.setAttribute("aria-label", "Pausar música");
      } else {
        audio.pause();
        musicBtn.setAttribute("aria-pressed", "false");
        musicBtn.setAttribute("aria-label", "Tocar música");
      }
    } catch {
      // Sem arquivo de áudio ou autoplay bloqueado — botão fica só visual
    }
  });

  /* ---- Helpers ---- */
  function splitTitle(title) {
    if (title.includes("&")) {
      const [a, b] = title.split("&").map((s) => s.trim());
      return [a || "Jantar", b || "Fofoca"];
    }
    const parts = title.split(/\s+/);
    if (parts.length >= 2) return [parts[0], parts.slice(1).join(" ")];
    return [title, ""];
  }

  function formatFullDate(ev) {
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(ev.dateISO));
    } catch {
      return `${ev.day} de ${ev.month.toLowerCase()} de ${ev.year}`;
    }
  }

  function toCalStamp(date) {
    return date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCalendar(root, date) {
    if (!root || Number.isNaN(date.getTime())) return;
    const year = date.getFullYear();
    const month = date.getMonth();
    const eventDay = date.getDate();
    const monthName = new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(date);
    const firstDow = new Date(year, month, 1).getDay(); // 0=Sun
    // Convert to Monday-first
    const offset = (firstDow + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdays = ["Se", "Te", "Qa", "Qi", "Sx", "Sa", "Do"];

    let daysHtml = "";
    for (let i = 0; i < offset; i++) daysHtml += "<span></span>";
    for (let d = 1; d <= daysInMonth; d++) {
      if (d === eventDay) {
        daysHtml += `<span class="event-day"><em>${d}</em></span>`;
      } else {
        daysHtml += `<span>${d}</span>`;
      }
    }

    root.innerHTML = `
      <div class="calendar-head">${capitalize(monthName)}</div>
      <div class="calendar-weekdays">${weekdays.map((w) => `<span>${w}</span>`).join("")}</div>
      <div class="calendar-days">${daysHtml}</div>
    `;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
})();

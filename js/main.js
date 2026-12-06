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

  /* ---- Convite personalizado (?lady=andressa) ---- */
  const guest = resolveGuest(event.ladies || []);
  personalizeForGuest(guest);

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

  /* ---- Envelope open (estilo plataforma-casamento) ---- */
  const envelope = $("#envelope");
  const openBtn = $("#btn-open");
  const fabs = $("#invite-fabs");
  const musicBtn = $("#music-btn");
  const scrollBtn = $("#scroll-btn");
  const audio = $("#bg-music");
  let opening = false;
  let autoScroll = false;
  let autoScrollId = 0;
  let ignoreScrollUntil = 0;
  document.documentElement.classList.add("scroll-smooth");
  document.body.classList.add("is-sealed");

  function setMusicUi(on) {
    musicBtn?.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn?.setAttribute("aria-label", on ? "Desligar música" : "Ligar música");
    const iconOn = musicBtn?.querySelector(".fab-icon-on");
    const iconOff = musicBtn?.querySelector(".fab-icon-off");
    if (iconOn) iconOn.hidden = !on;
    if (iconOff) iconOff.hidden = on;
  }

  function setScrollUi(on) {
    scrollBtn?.setAttribute("aria-pressed", on ? "true" : "false");
    scrollBtn?.setAttribute(
      "aria-label",
      on ? "Desligar auto rolagem" : "Ligar auto rolagem"
    );
  }

  async function playMusic() {
    if (!audio) return;
    try {
      await audio.play();
      setMusicUi(true);
    } catch {
      setMusicUi(false);
    }
  }

  function startAutoScroll() {
    if (autoScrollId) window.clearInterval(autoScrollId);
    autoScroll = true;
    setScrollUi(true);
    document.documentElement.classList.remove("scroll-smooth");
    autoScrollId = window.setInterval(() => {
      const el = document.scrollingElement ?? document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 2) return;
      if (el.scrollTop >= max - 2) {
        stopAutoScroll();
        return;
      }
      el.scrollTop += 1;
    }, 20);
  }

  function stopAutoScroll() {
    autoScroll = false;
    setScrollUi(false);
    if (autoScrollId) {
      window.clearInterval(autoScrollId);
      autoScrollId = 0;
    }
    document.documentElement.classList.add("scroll-smooth");
  }

  function toggleAutoScroll() {
    if (autoScroll) {
      stopAutoScroll();
      return;
    }
    ignoreScrollUntil = Date.now() + 800;
    startAutoScroll();
  }

  function onUserScrollIntent() {
    if (!autoScroll) return;
    if (Date.now() < ignoreScrollUntil) return;
    stopAutoScroll();
  }

  window.addEventListener("wheel", onUserScrollIntent, { passive: true });
  window.addEventListener("touchmove", onUserScrollIntent, { passive: true });
  scrollBtn?.addEventListener("click", toggleAutoScroll);

  openBtn?.addEventListener("click", () => {
    if (opening || envelope?.hidden) return;
    opening = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    envelope?.classList.add("is-opening");
    void playMusic();
    window.setTimeout(() => {
      document.body.classList.remove("is-sealed");
      if (fabs) fabs.hidden = false;
      envelope?.setAttribute("hidden", "");
      $$(".reveal").slice(0, 1).forEach((el) => el.classList.add("is-visible"));
      if (!reduce) {
        ignoreScrollUntil = Date.now() + 800;
        startAutoScroll();
      }
    }, reduce ? 280 : 1450);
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

  /* ---- Confirmação de presença ---- */
  const form = $("#rsvp-form");
  const feedback = $("#rsvp-feedback");
  const submitBtn = $("#rsvp-submit");
  const STORAGE_KEY = guest
    ? `jantar-fofoca-rsvp:${guest.slug}`
    : "jantar-fofoca-rsvp";

  const answerLabels = {
    yes: (title) =>
      `Recebido com satisfação, ${title}. Sua presença enobrecerá a mesa — até o jantar.`,
    no: (title) =>
      `Que pena tão delicada, ${title}. Sentiremos sua ausência… até a próxima temporada.`,
  };

  function showSavedRsvp() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved?.answer || !feedback) return;
      const title = saved.lady || guest?.title || "gentil leitor";
      const fn = answerLabels[saved.answer];
      feedback.style.display = "block";
      feedback.textContent = fn ? fn(title) : "Recebido com gratidão.";
      if (form) form.hidden = true;
    } catch {
      /* ignore */
    }
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!guest) {
      if (feedback) {
        feedback.style.display = "block";
        feedback.textContent =
          "Esta correspondência precisa do link personalizado da Lady (ex.: ?lady=andressa).";
      }
      return;
    }

    const data = new FormData(form);
    const answer = String(data.get("answer") || "");
    if (!answer) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando…";
    }

    const payload = {
      lady: guest.title,
      slug: guest.slug,
      answer,
      userAgent: navigator.userAgent,
      at: new Date().toISOString(),
    };

    let sent = false;
    let sendError = "";
    if (event.googleScriptUrl) {
      try {
        // GET é mais confiável com Apps Script (POST costuma cair em "Acesso negado")
        const url = new URL(event.googleScriptUrl);
        url.searchParams.set("lady", payload.lady);
        url.searchParams.set("answer", payload.answer);
        url.searchParams.set("slug", payload.slug);
        url.searchParams.set("ua", String(payload.userAgent || "").slice(0, 120));

        const res = await fetch(url.toString(), {
          method: "GET",
          redirect: "follow",
        });
        const text = await res.text();
        if (!res.ok || /acesso negado|precisa ter acesso/i.test(text)) {
          sendError = "O Google Script ainda está com acesso restrito.";
        } else {
          try {
            const parsed = JSON.parse(text);
            sent = !!parsed.ok;
            if (!sent) sendError = parsed.error || "Falha ao gravar na planilha.";
          } catch {
            sendError = "Resposta inválida do Google Script. Reimplante o código.";
          }
        }
      } catch (err) {
        sendError = String(err?.message || err);
      }
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ answer, lady: guest.title, slug: guest.slug, at: Date.now(), sent })
    );

    if (feedback) {
      feedback.style.display = "block";
      const fn = answerLabels[answer];
      let msg = fn ? fn(guest.title) : "Recebido com gratidão.";
      if (!event.googleScriptUrl) {
        msg +=
          " (Ainda falta configurar o Google Script — a resposta ficou só neste aparelho.)";
      } else if (!sent) {
        msg += ` (${sendError || "Houve uma falha ao registrar na planilha; tente novamente."})`;
      }
      feedback.textContent = msg;
    }

    if (sent && form) form.hidden = true;

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar resposta";
    }
  });

  showSavedRsvp();

  /* ---- Music toggle ---- */
  musicBtn?.addEventListener("click", async () => {
    if (!audio) return;
    try {
      if (audio.paused) {
        await playMusic();
      } else {
        audio.pause();
        setMusicUi(false);
      }
    } catch {
      // Autoplay bloqueado — usuário pode tocar pelo botão
    }
  });

  /* ---- Helpers ---- */
  function resolveGuest(ladies) {
    const params = new URLSearchParams(location.search);
    const slug = (params.get("lady") || params.get("nome") || params.get("name") || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-");
    if (!slug) return null;
    return (
      ladies.find((l) => l.slug === slug) ||
      ladies.find(
        (l) =>
          l.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") ===
          slug.replace(/-/g, " ")
      ) ||
      null
    );
  }

  function personalizeForGuest(lady) {
    if (!lady) return;

    const summons = $("#guest-summons");
    if (summons) {
      summons.hidden = false;
      summons.textContent = `Convocação oficial — ${lady.title}`;
    }

    const greeting = $("#whistledown-greeting");
    if (greeting) {
      greeting.textContent = `Querida e gentil ${lady.title}…`;
    }

    const body = $("#whistledown-body");
    if (body) {
      body.textContent = `Corre pela sociedade o rumor mais delicioso da temporada: as senhorinhas se reunirão para um jantar de risoto — e, naturalmente, de fofocas impecavelmente selecionadas. Esta cronista, sempre bem informada, tem a honra de convocar especialmente ${lady.title}. Compareça. Observe. E, acima de tudo… digira com elegância.`;
    }

    const prompt = $("#rsvp-prompt");
    if (prompt) {
      prompt.textContent = `${lady.title}, diga-me: terá a bondade de honrar este jantar com sua presença?`;
    }

    const rsvpGuest = $("#rsvp-guest");
    if (rsvpGuest) {
      rsvpGuest.hidden = false;
      rsvpGuest.textContent = lady.title;
    }

    document.title = `${lady.title} — ${event.title}`;

    const hint = $("#invite-hint");
    if (hint) {
      hint.textContent = `Correspondência para ${lady.title} — toque no lacre`;
    }
  }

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

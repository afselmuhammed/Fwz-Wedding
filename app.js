(() => {
  "use strict";

  const config = window.WEDDING_CONFIG || {
    couple: {
      groom: { name: "Mohammed Fawas", family: "", town: "", photo: "" },
      bride: { name: "Risha Parwin", family: "", town: "", photo: "" }
    },
    wedding: {
      date: "2026-12-23", time: "11:00", timeLabel: "11:00 AM",
      timezone: "Asia/Kolkata", venue: "Taj Convention Center", address: "Chemmad"
    },
    location: { mapsUrl: "", qrUrl: "", venueCoordinates: null, routes: [] },
    invitationMessage: "With the blessings of Allah and the love of our families, we joyfully invite you to celebrate our wedding.",
    closingMessage: "Your presence is the greatest gift. We look forward to celebrating with you.",
    music: { src: "", label: "Wedding music" },
    assets: { officialCard: "assets/official-wedding-card.jpeg" },
    theme: { ivory: "#f6f8f2", champagne: "#aa9b65", burgundy: "#2e4839", rose: "#c38493" },
    rsvp: { enabled: false, url: "" },
    social: { siteUrl: "", shareTitle: "" }
  };
  if (!window.WEDDING_CONFIG) console.error("Wedding configuration did not load; using built-in invitation defaults.");

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const intro = $("#intro");
  const openButton = $("#open-invitation");
  const toast = $("#toast");
  let toastTimer;

  const weddingDateParts = config.wedding.date.split("-").map(Number);
  const [year, month, day] = weddingDateParts;
  const [hour, minute] = config.wedding.time.split(":").map(Number);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  const dateLong = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(calendarDate).replace(",", " ·");
  const dateShort = `${String(day).padStart(2, "0")} · ${String(month).padStart(2, "0")} · ${year}`;
  const zonedDate = (dateParts, timeParts, timeZone) => {
    const [targetYear, targetMonth, targetDay] = dateParts;
    const [targetHour, targetMinute] = timeParts;
    const utcGuess = Date.UTC(targetYear, targetMonth - 1, targetDay, targetHour, targetMinute);
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date(utcGuess));
    const parts = Object.fromEntries(formatted.map((part) => [part.type, Number(part.value)]));
    const representedAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    return new Date(utcGuess - (representedAsUtc - utcGuess));
  };
  const targetDate = zonedDate(weddingDateParts, [hour, minute], config.wedding.timezone);

  document.documentElement.style.setProperty("--ivory", config.theme.ivory);
  document.documentElement.style.setProperty("--champagne", config.theme.champagne);
  document.documentElement.style.setProperty("--burgundy", config.theme.burgundy);
  document.documentElement.style.setProperty("--rose", config.theme.rose);
  const cardPreviewButton = $("#preview-card");
  const cardPreview = $("#card-preview");
  const cardPreviewImage = $("#card-preview-image");
  const officialCard = (config.assets && config.assets.officialCard) || "assets/official-wedding-card.jpeg";
  if (cardPreviewButton && cardPreview && cardPreviewImage) {
    cardPreviewImage.src = officialCard;
    cardPreviewButton.addEventListener("click", () => {
      if (typeof cardPreview.showModal === "function") cardPreview.showModal();
      else window.open(officialCard, "_blank", "noopener,noreferrer");
    });
    $("#close-card-preview", cardPreview).addEventListener("click", () => cardPreview.close());
    cardPreview.addEventListener("click", (event) => {
      if (event.target === cardPreview) cardPreview.close();
    });
  }

  $$("[data-name='groom']").forEach((element) => { element.textContent = config.couple.groom.name; });
  $$("[data-name='bride']").forEach((element) => { element.textContent = config.couple.bride.name; });
  $$("[data-family='groom']").forEach((element) => { element.textContent = config.couple.groom.family; });
  $$("[data-family='bride']").forEach((element) => { element.textContent = config.couple.bride.family; });
  $$("[data-town='groom']").forEach((element) => { element.textContent = config.couple.groom.town; });
  $$("[data-town='bride']").forEach((element) => { element.textContent = config.couple.bride.town; });
  $$("[data-initial='groom']").forEach((element) => { element.textContent = config.couple.groom.name.trim().charAt(0); });
  $$("[data-initial='bride']").forEach((element) => { element.textContent = config.couple.bride.name.trim().charAt(0); });
  $$("[data-date-long]").forEach((element) => { element.textContent = dateLong; });
  $$("[data-date-short]").forEach((element) => { element.textContent = dateShort; });
  $$("[data-time]").forEach((element) => { element.textContent = config.wedding.timeLabel; });
  $$("[data-venue]").forEach((element) => {
    element.textContent = element.classList.contains("venue-card__place")
      ? config.wedding.address
      : element.classList.contains("closing-section__details")
        ? `${config.wedding.venue}, ${config.wedding.address.split(",")[0]}`
        : element.closest(".venue-card")
          ? config.wedding.venue
          : `${config.wedding.venue.toUpperCase()} · ${config.wedding.address.split(",")[0].toUpperCase()}`;
  });
  const invitationMessage = config.invitationMessage.replace(
    /Mohammed Fawas/g,
    config.couple.groom.name
  ).replace(/Risha Parwin/g, config.couple.bride.name);
  $(".invitation__message").innerHTML = invitationMessage
    .split(/\n{2,}/)
    .map((paragraph) => `<span>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</span>`)
    .join("<br><br>");

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  const closingSeparator = config.closingMessage.indexOf(".");
  const closingLead = closingSeparator >= 0
    ? config.closingMessage.slice(0, closingSeparator + 1)
    : config.closingMessage;
  const lastLeadSpace = closingLead.lastIndexOf(" ");
  const closingPrefix = closingLead.slice(0, lastLeadSpace);
  const closingEmphasis = closingLead.slice(lastLeadSpace + 1);
  $("#closing-title").innerHTML = `${escapeHtml(closingPrefix)} <em>${escapeHtml(closingEmphasis)}</em>`;
  $(".closing-section__message").textContent = closingSeparator >= 0
    ? config.closingMessage.slice(closingSeparator + 1).trim()
    : "";

  const description = `With the blessings of Allah and the love of our families, celebrate the wedding of ${config.couple.groom.name} and ${config.couple.bride.name} on ${dateLong} at ${config.wedding.venue}, ${config.wedding.address}.`;
  document.title = `${config.couple.groom.name} & ${config.couple.bride.name} — Wedding Invitation`;
  $('meta[name="description"]').content = description;
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = description;
  $('meta[name="twitter:title"]').content = document.title;
  $('meta[name="twitter:description"]').content = description;
  $('meta[name="twitter:image"]').content = $('meta[property="og:image"]').content;
  if (config.social.siteUrl) {
    const siteUrl = config.social.siteUrl.replace(/\/+$/, "");
    const shareImage = (config.assets && config.assets.socialPreview) || "assets/social-banner.png";
    $('meta[property="og:image"]').content = `${siteUrl}/${shareImage.replace(/^\/+/, "")}`;
    $('meta[name="twitter:image"]').content = $('meta[property="og:image"]').content;
    let canonical = $('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = siteUrl;
    let ogUrl = $('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement("meta");
      ogUrl.setAttribute("property", "og:url");
      document.head.append(ogUrl);
    }
    ogUrl.content = siteUrl;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3400);
  }

  const shareText = () => `${config.social.shareTitle || document.title}\n\n${config.couple.groom.name} & ${config.couple.bride.name}\n${dateLong} · ${config.wedding.timeLabel}\n${config.wedding.venue}, ${config.wedding.address}\n\n${config.social.siteUrl || window.location.href}`;
  const shareOnWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };
  $("#share-whatsapp").addEventListener("click", shareOnWhatsApp);
  $("#share-top").addEventListener("click", () => {
    if (navigator.share) {
      navigator.share({ title: document.title, text: shareText(), url: config.social.siteUrl || window.location.href })
        .catch((error) => {
          if (error.name !== "AbortError") shareOnWhatsApp();
        });
    } else {
      shareOnWhatsApp();
    }
  });

  const calendarButton = $("#calendar-button");
  calendarButton.addEventListener("click", () => {
    const startUtc = targetDate.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const escapeIcs = (value) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation//Fawas and Risha//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:fawas-risha-wedding-20261223@invitation.local",
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART:${startUtc}`,
      `SUMMARY:${escapeIcs(`${config.couple.groom.name} & ${config.couple.bride.name} — Wedding`)}`,
      `LOCATION:${escapeIcs(`${config.wedding.venue}, ${config.wedding.address}`)}`,
      `DESCRIPTION:${escapeIcs(shareText())}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const file = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = "mohammed-fawas-risha-parwin-wedding.ics";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    showToast("Your calendar invitation is ready.");
  });

  const rsvpContainer = $("#rsvp-container");
  if (config.rsvp.enabled && config.rsvp.url) {
    $("#rsvp-link").href = config.rsvp.url;
    rsvpContainer.hidden = false;
  } else if (config.rsvp.enabled) {
    rsvpContainer.hidden = false;
    rsvpContainer.innerHTML = '<span class="scratch-status">Add an RSVP link in wedding-config.js to enable replies.</span>';
  }

  function updateCountdown() {
    let remaining = Math.max(0, targetDate.getTime() - Date.now());
    const days = Math.floor(remaining / 86400000);
    remaining %= 86400000;
    const hoursLeft = Math.floor(remaining / 3600000);
    remaining %= 3600000;
    const minutesLeft = Math.floor(remaining / 60000);
    const secondsLeft = Math.floor((remaining % 60000) / 1000);
    $("#days").textContent = String(days);
    $("#hours").textContent = String(hoursLeft).padStart(2, "0");
    $("#minutes").textContent = String(minutesLeft).padStart(2, "0");
    $("#seconds").textContent = String(secondsLeft).padStart(2, "0");
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  function addCouplePhoto(slot, source, name) {
    if (!source) return;
    const container = $(`[data-photo-slot="${slot}"] .portrait-placeholder__art`);
    if (!container) return;
    const image = new Image();
    image.alt = `${name} — wedding portrait`;
    image.loading = "eager";
    image.onload = () => {
      $(".portrait-placeholder__initial", container).hidden = true;
      $(".portrait-placeholder__caption", container).hidden = true;
    };
    image.onerror = () => {
      image.remove();
      showToast(`Could not load the ${slot} photo. Check its path in wedding-config.js.`);
    };
    container.append(image);
    image.src = source;
  }
  addCouplePhoto("groom", config.couple.groom.photo, config.couple.groom.name);
  addCouplePhoto("bride", config.couple.bride.photo, config.couple.bride.name);

  const scratchCanvas = $("#scratch-canvas");
  const scratchContext = scratchCanvas.getContext("2d", { willReadFrequently: true });
  const scratchCard = $("#scratch-card");
  const scratchStatus = $("#scratch-status");
  const continueButton = $("#continue-countdown");
  let isScratching = false;
  let hasRevealed = false;
  let scratchWidth = 0;
  let scratchHeight = 0;

  function drawScratchCover() {
    const bounds = scratchCanvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    scratchWidth = bounds.width;
    scratchHeight = bounds.height;
    scratchCanvas.width = Math.round(scratchWidth * pixelRatio);
    scratchCanvas.height = Math.round(scratchHeight * pixelRatio);
    scratchContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const gradient = scratchContext.createLinearGradient(0, 0, scratchWidth, scratchHeight);
    gradient.addColorStop(0, "#365b45");
    gradient.addColorStop(.42, "#6e896d");
    gradient.addColorStop(.69, "#b4b995");
    gradient.addColorStop(1, "#d6c99a");
    scratchContext.globalCompositeOperation = "source-over";
    scratchContext.fillStyle = gradient;
    scratchContext.fillRect(0, 0, scratchWidth, scratchHeight);
    scratchContext.strokeStyle = "rgba(255,250,231,.55)";
    scratchContext.lineWidth = 1;
    scratchContext.strokeRect(12, 12, scratchWidth - 24, scratchHeight - 24);
    scratchContext.textAlign = "center";
    scratchContext.textBaseline = "middle";
    scratchContext.fillStyle = "rgba(255,250,231,.4)";
    scratchContext.font = `${Math.max(16, Math.min(24, scratchWidth * .052))}px Georgia, serif`;
    scratchContext.fillText("✿", scratchWidth * .12, scratchHeight * .2);
    scratchContext.fillText("✿", scratchWidth * .88, scratchHeight * .8);
    scratchContext.fillStyle = "rgba(255,251,238,.96)";
    scratchContext.font = `${Math.max(10, Math.min(13, scratchWidth * .027))}px Georgia, serif`;
    scratchContext.fillText("A DATE TO REMEMBER", scratchWidth / 2, scratchHeight * .27);
    scratchContext.fillStyle = "rgba(255,251,238,.92)";
    scratchContext.font = `${Math.max(9, Math.min(12, scratchWidth * .025))}px Georgia, serif`;
    scratchContext.fillText("WITH LOVE & DUAS", scratchWidth / 2, scratchHeight * .79);
    for (let index = 0; index < 35; index += 1) {
      const x = ((index * 97 + 23) % 997) / 997 * scratchWidth;
      const y = ((index * 131 + 19) % 991) / 991 * scratchHeight;
      scratchContext.fillStyle = `rgba(255,250,225,${index % 2 ? ".2" : ".38"})`;
      scratchContext.beginPath();
      scratchContext.arc(x, y, index % 5 === 0 ? 1.5 : .7, 0, Math.PI * 2);
      scratchContext.fill();
    }
  }

  function revealDate() {
    if (hasRevealed) return;
    hasRevealed = true;
    scratchCard.classList.add("is-revealed");
    scratchCanvas.setAttribute("aria-label", "Wedding date revealed: " + dateLong);
    scratchStatus.textContent = `The date is revealed: ${dateLong}.`;
    continueButton.hidden = false;
    scatterPetals();
    launchScratchFountains();
    window.setTimeout(() => scratchCanvas.remove(), 1000);
  }

  function scratchPosition(event) {
    const rect = scratchCanvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function scratchAt(event) {
    const point = scratchPosition(event);
    scratchContext.globalCompositeOperation = "destination-out";
    scratchContext.beginPath();
    scratchContext.arc(point.x, point.y, 22, 0, Math.PI * 2);
    scratchContext.fill();
    scratchContext.lineWidth = 44;
    scratchContext.lineCap = "round";
    scratchContext.lineJoin = "round";
    scratchContext.stroke();
  }
  function measureScratched() {
    const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let clearPixels = 0;
    const total = pixels.length / 4;
    for (let index = 3; index < pixels.length; index += 32) {
      if (pixels[index] < 35) clearPixels += 1;
    }
    if (clearPixels / Math.ceil(total / 8) > .36) revealDate();
  }
  scratchCanvas.addEventListener("pointerdown", (event) => {
    if (hasRevealed) return;
    isScratching = true;
    scratchCanvas.setPointerCapture(event.pointerId);
    scratchAt(event);
    event.preventDefault();
  });
  scratchCanvas.addEventListener("pointermove", (event) => {
    if (!isScratching || hasRevealed) return;
    scratchAt(event);
    if (Math.random() < .08) measureScratched();
    event.preventDefault();
  });
  scratchCanvas.addEventListener("pointerup", () => {
    if (!isScratching) return;
    isScratching = false;
    measureScratched();
  });
  scratchCanvas.addEventListener("pointercancel", () => { isScratching = false; });
  scratchCanvas.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") revealDate();
  });
  if ("ResizeObserver" in window) {
    new ResizeObserver(drawScratchCover).observe(scratchCanvas);
  } else {
    window.addEventListener("resize", drawScratchCover);
  }
  drawScratchCover();
  scratchCanvas.dataset.ready = "true";

  function scatterPetals() {
    const roseShades = [
      ["#f8d7de", "#d78c9d"], ["#f6d2da", "#c97c90"], ["#fbe5e4", "#d69ba0"]
    ];
    const flowers = ["\u2740", "\u273f", "\u2741"];
    const autumnLeaves = ["\uD83C\uDF42", "\uD83C\uDF41"];
    for (let index = 0; index < 9; index += 1) {
      const petal = document.createElement("span");
      const motif = index % 3;
      if (motif === 0) {
        petal.className = "petal petal--autumn";
        petal.textContent = autumnLeaves[Math.floor(Math.random() * autumnLeaves.length)];
        petal.style.fontSize = `${17 + Math.random() * 5}px`;
      } else if (motif === 1) {
        petal.className = "petal petal--flower";
        petal.textContent = flowers[Math.floor(Math.random() * flowers.length)];
        petal.style.color = "#d78c9d";
        petal.style.fontSize = `${14 + Math.random() * 5}px`;
      } else {
        petal.className = "petal petal--rose";
        const shade = roseShades[Math.floor(Math.random() * roseShades.length)];
        petal.style.background = `linear-gradient(145deg, ${shade[0]}, ${shade[1]})`;
        petal.style.setProperty("--petal-size", `${10 + Math.random() * 6}px`);
      }
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty("--duration", `${7 + Math.random() * 2}s`);
      petal.style.setProperty("--drift", `${Math.round(Math.random() * 90 - 45)}px`);
      petal.style.animationDelay = `${Math.random() * .8}s`;
      $("#date-reveal").append(petal);
      window.setTimeout(() => petal.remove(), 9500);
    }
  }
  function launchScratchFountains() {
    const layer = document.createElement("div");
    layer.className = "scratch-fountains";
    layer.setAttribute("aria-hidden", "true");
    ["left", "right"].forEach((side) => {
      const fountain = document.createElement("span");
      fountain.className = `scratch-fountain scratch-fountain--${side}`;
      const sparkHues = ["#cf7551", "#d99832", "#cf6683"];
      for (let index = 0; index < 16; index += 1) {
        const spark = document.createElement("i");
        spark.className = "scratch-fountain__spark";
        spark.style.setProperty("--spark-x", `${Math.round(Math.random() * 108 - 54)}px`);
        spark.style.setProperty("--spark-y", `${Math.round(-70 - Math.random() * 80)}px`);
        spark.style.setProperty("--spark-delay", `${Math.random() * .65}s`);
        spark.style.setProperty("--spark-tilt", `${Math.round(Math.random() * 150 - 75)}deg`);
        spark.style.setProperty("--spark-hue", sparkHues[Math.floor(Math.random() * sparkHues.length)]);
        fountain.append(spark);
      }
      layer.append(fountain);
    });
    for (let index = 0; index < 8; index += 1) {
      const sparkle = document.createElement("span");
      sparkle.className = "scratch-fountain__twinkle";
      sparkle.textContent = "\u2726";
      sparkle.style.left = `${12 + Math.random() * 76}%`;
      sparkle.style.top = `${12 + Math.random() * 66}%`;
      sparkle.style.setProperty("--twinkle-delay", `${Math.random() * .65}s`);
      sparkle.style.setProperty("--twinkle-size", `${9 + Math.random() * 8}px`);
      layer.append(sparkle);
    }
    scratchCard.append(layer);
    window.setTimeout(() => layer.remove(), 3100);
  }
  function driftOnePetal() {
    const visibleSections = $$(".section").filter((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top < window.innerHeight && bounds.bottom > 0;
    });
    if (!visibleSections.length) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.textContent = Math.random() > .5 ? "✿" : "❀";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--duration", `${5 + Math.random() * 2}s`);
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 90 - 45)}px`);
    const section = visibleSections[Math.floor(Math.random() * visibleSections.length)];
    section.append(petal);
    window.setTimeout(() => petal.remove(), 7500);
  }

  continueButton.addEventListener("click", () => $("#countdown").scrollIntoView({ behavior: "smooth" }));

  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: .12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
  const progressBar = $("#scroll-progress-bar");
  const backToTop = $("#back-to-top");
  let scrollScheduled = false;
  window.addEventListener("scroll", () => {
    if (scrollScheduled) return;
    scrollScheduled = true;
    window.requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
      backToTop.classList.toggle("is-visible", window.scrollY > 560);
      scrollScheduled = false;
    });
  }, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  let audio = null;
  let fadeTimer = null;
  const musicButton = $("#music-control");
  const musicPreferenceKey = "fawas-risha-music";
  let savedMusicPreference = "off";
  let musicRequestId = 0;
  try {
    savedMusicPreference = sessionStorage.getItem(musicPreferenceKey) || "off";
  } catch (error) {
    console.warn("Music preference could not be restored for this session.", error);
  }
  function saveMusicPreference(value) {
    try {
      sessionStorage.setItem(musicPreferenceKey, value);
    } catch (error) {
      console.warn("Music preference could not be saved for this session.", error);
    }
  }
  const setMusicLabel = (label) => {
    musicButton.setAttribute("aria-label", label);
    musicButton.title = label;
  };
  async function turnMusicOn() {
    const requestId = ++musicRequestId;
    if (!config.music.src) {
      showToast("Add a licensed music file path in wedding-config.js to enable music.");
      return;
    }
    if (!audio) {
      audio = new Audio(config.music.src);
      audio.loop = true;
      audio.volume = 0;
      audio.addEventListener("error", () => {
        audio.pause();
        musicButton.classList.remove("is-playing");
        musicButton.setAttribute("aria-pressed", "false");
        setMusicLabel("Music unavailable");
        showToast("The configured music file could not be loaded.");
      }, { once: true });
    }
    window.clearInterval(fadeTimer);
    musicButton.classList.add("is-playing");
    musicButton.setAttribute("aria-pressed", "true");
    setMusicLabel("Pause music");
    try {
      await audio.play();
      if (requestId !== musicRequestId || audio.paused) return;
      savedMusicPreference = "playing";
      saveMusicPreference(savedMusicPreference);
      fadeTimer = window.setInterval(() => {
        if (!audio) return;
        audio.volume = Math.min(.5, audio.volume + .04);
        if (audio.volume >= .5) window.clearInterval(fadeTimer);
      }, 80);
    } catch (error) {
      if (requestId !== musicRequestId) return;
      musicButton.classList.remove("is-playing");
      musicButton.setAttribute("aria-pressed", "false");
      setMusicLabel("Music unavailable");
      showToast("The music file could not be played. Check its path and format.");
    }
  }
  function turnMusicOff() {
    musicRequestId += 1;
    window.clearInterval(fadeTimer);
    if (audio) audio.pause();
    musicButton.classList.remove("is-playing");
    musicButton.setAttribute("aria-pressed", "false");
    setMusicLabel("Play music");
    savedMusicPreference = "paused";
    saveMusicPreference(savedMusicPreference);
  }
  musicButton.addEventListener("click", () => {
    if (musicButton.getAttribute("aria-pressed") === "true") turnMusicOff();
    else turnMusicOn();
  });
  musicButton.dataset.ready = "true";
  const stopMusicOnExit = () => {
    musicRequestId += 1;
    window.clearInterval(fadeTimer);
    if (audio) audio.pause();
    musicButton.classList.remove("is-playing");
    musicButton.setAttribute("aria-pressed", "false");
    setMusicLabel("Play music");
    savedMusicPreference = "paused";
    saveMusicPreference(savedMusicPreference);
  };
  window.addEventListener("pagehide", stopMusicOnExit);
  window.addEventListener("beforeunload", stopMusicOnExit);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") stopMusicOnExit();
  });

  let invitationOpened = false;
  function openInvitation() {
    if (invitationOpened) return;
    invitationOpened = true;
    openButton.disabled = true;
    if (config.music.src) turnMusicOn();
    intro.classList.add("is-opening");
    window.setTimeout(() => {
      intro.classList.add("is-closing");
      document.body.classList.remove("is-locked");
      window.setTimeout(() => {
        intro.hidden = true;
        $("#invitation").scrollIntoView({ behavior: "smooth", block: "start" });
      }, 360);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.setInterval(() => {
          if (!document.hidden) driftOnePetal();
        }, 14000);
      }
    }, 120);
  }
  openButton.addEventListener("click", openInvitation);
  openButton.dataset.ready = "true";
  intro.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      openButton.focus();
    }
  });
  document.body.classList.add("is-locked");
  document.body.classList.add("js-ready");
  document.addEventListener("DOMContentLoaded", () => {
    window.setTimeout(() => {
      const loader = $("#loader");
      if (loader) {
        loader.classList.add("is-gone");
        window.setTimeout(() => loader.remove(), 600);
      }
      openButton.focus({ preventScroll: true });
    }, 400);
  }, { once: true });
})();

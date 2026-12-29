(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);

  const setText = (id, value) => {
    const el = $(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = String(value);
    }
  };

  const normalizeMapsUrl = (raw) => {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch {
      return "";
    }
    return "";
  };

  let toastTimer = null;
  const showToast = (message) => {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  };

  const copyText = async (text, successMsg) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Couldn’t copy automatically.");
    }
    document.body.removeChild(ta);
  };

  // --------------------------------------------------------------------------
  // 1. Hydrate Invitation Content
  // --------------------------------------------------------------------------
  const coupleFull = `${cfg.couple.partnerOne} & ${cfg.couple.partnerTwo}`;
  document.title = `${coupleFull} — Wedding Invitation`;

  setText("coverEyebrow", cfg.cover.eyebrow);
  const coverMonogramEl = $("coverMonogram");
  if (coverMonogramEl && cfg.couple.monogram) {
    const raw = String(cfg.couple.monogram);
    coverMonogramEl.textContent = "";
    const parts = raw.split("&");
    parts.forEach((part, idx) => {
      coverMonogramEl.appendChild(document.createTextNode(part.trim()));
      if (idx < parts.length - 1) {
        const amp = document.createElement("span");
        amp.className = "monogram-amp";
        amp.textContent = "&";
        coverMonogramEl.appendChild(amp);
      }
    });
  }
  setText("coverShortDate", cfg.event.shortDate);
  setText("sealInitials", cfg.cover.sealInitials);
  setText("coverButtonLabel", cfg.cover.buttonLabel);

  // Apply optional background photos for the seal cover & starting hero section
  const applyBgPhoto = (id, src) => {
    const el = $(id);
    if (!el || typeof src !== "string") return;
    const trimmed = src.trim();
    if (!trimmed) {
      el.classList.remove("has-image");
      el.style.backgroundImage = "";
      return;
    }
    const safeUrl = trimmed.replace(/"/g, '\\"');
    el.style.backgroundImage = `url("${safeUrl}")`;
    el.classList.add("has-image");
  };

  applyBgPhoto("coverBgPhoto", cfg.cover?.backgroundImage);
  applyBgPhoto("heroBgPhoto", cfg.hero?.backgroundImage);

  // Photoshoot photo inside the arched "YOU ARE WARMLY INVITED" card
  const cardImgPath = typeof cfg.cover?.cardImage === "string" ? cfg.cover.cardImage.trim() : "";
  applyBgPhoto("coverCardPhoto", cardImgPath);
  const cardPreview = $("envelopeCardPreview");
  const cardHint = $("coverCardHint");
  if (cardPreview) cardPreview.classList.toggle("has-card-photo", Boolean(cardImgPath));
  if (cardHint) cardHint.hidden = Boolean(cardImgPath);

  setText("hostLine", cfg.couple.hostLine);
  setText("partnerOne", cfg.couple.partnerOne);
  setText("partnerTwo", cfg.couple.partnerTwo);
  setText("scriptTagline", cfg.couple.scriptTagline);
  setText("heroHeadline", cfg.couple.headline);
  setText("displayDate", cfg.event.displayDate);
  setText("displayTime", cfg.event.displayTime);
  setText("cityLabel", cfg.event.cityLabel);

  const featuredImg = $("featuredPhotoImg");
  if (featuredImg && cfg.featuredPhoto) {
    featuredImg.src = cfg.featuredPhoto.src;
    featuredImg.alt = cfg.featuredPhoto.alt || coupleFull;
    setText("featuredPhotoCaption", cfg.featuredPhoto.caption);
  }

  setText("noteEyebrow", cfg.note.eyebrow);
  setText("noteQuote", cfg.note.quote);
  setText("noteBody", cfg.note.body);
  setText("noteClosing", cfg.note.closing);
  setText("noteSignature", coupleFull);

  setText("footerWatermark", cfg.cover.sealInitials);
  setText("footerNames", coupleFull);
  setText("footerDate", cfg.event.shortDate);

  // --------------------------------------------------------------------------
  // 2. Editorial Photo Gallery & Fullscreen Lightbox
  // --------------------------------------------------------------------------
  const allSlots = Array.isArray(cfg.gallery?.photos) ? cfg.gallery.photos : [];
  const viewablePhotos = allSlots.filter((p) => typeof p?.src === "string" && p.src.trim() !== "");
  setText("galleryEyebrow", cfg.gallery?.eyebrow);
  setText("galleryHeading", cfg.gallery?.title);

  const lightbox = $("lightboxDialog");
  const lightboxImg = $("lightboxImg");
  const lightboxCounter = $("lightboxCounter");
  let activeIndex = 0;

  const updateLightbox = (index) => {
    if (!viewablePhotos.length) return;
    activeIndex = (index + viewablePhotos.length) % viewablePhotos.length;
    const item = viewablePhotos[activeIndex];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt || item.caption || coupleFull;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeIndex + 1} / ${viewablePhotos.length}`;
    }
    setText("lightboxCaption", item.caption || "");
    setText("lightboxDate", item.date || "");
  };

  const openLightbox = (src) => {
    if (!viewablePhotos.length || !lightbox) return;
    const idx = viewablePhotos.findIndex((p) => p.src === src);
    updateLightbox(idx >= 0 ? idx : 0);
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    }
  };

  // Hide prev/next arrows if only 1 real photo exists so far
  const prevBtn = $("lightboxPrevBtn");
  const nextBtn = $("lightboxNextBtn");
  if (viewablePhotos.length <= 1) {
    if (prevBtn) prevBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
  }

  // Click featured arch portrait to open lightbox
  const featuredBtn = $("featuredPhotoBtn");
  if (featuredBtn) {
    featuredBtn.addEventListener("click", () => {
      if (cfg.featuredPhoto?.src) {
        if (!viewablePhotos.some((p) => p.src === cfg.featuredPhoto.src)) {
          viewablePhotos.unshift(cfg.featuredPhoto);
        }
        openLightbox(cfg.featuredPhoto.src);
      }
    });
  }

  const createPhotoCard = (photo, slotIndex, variantClass, withOverlay = false) => {
    const hasSrc = typeof photo?.src === "string" && photo.src.trim() !== "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `photo-card ${variantClass}`;
    btn.setAttribute(
      "aria-label",
      hasSrc
        ? `View photo: ${photo.caption || photo.alt || slotIndex + 1}`
        : `Photo placeholder: ${photo.caption || slotIndex + 1}`
    );

    const frame = document.createElement("div");
    frame.className = "photo-frame";

    if (hasSrc) {
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt || photo.caption || "";
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);

      if (withOverlay) {
        const overlay = document.createElement("div");
        overlay.className = "photo-overlay-caption";

        if (photo.caption) {
          const cap = document.createElement("p");
          cap.className = "photo-caption";
          cap.textContent = photo.caption;
          overlay.appendChild(cap);
        }
        if (photo.date) {
          const dt = document.createElement("p");
          dt.className = "photo-date";
          dt.textContent = photo.date;
          overlay.appendChild(dt);
        }
        frame.appendChild(overlay);
      } else {
        if (photo.caption) {
          const cap = document.createElement("p");
          cap.className = "photo-caption";
          cap.textContent = photo.caption;
          frame.appendChild(cap);
        }
        if (photo.date) {
          const dt = document.createElement("p");
          dt.className = "photo-date";
          dt.textContent = photo.date;
          frame.appendChild(dt);
        }
      }

      btn.addEventListener("click", () => openLightbox(photo.src));
    } else {
      // Dreamy dark-red & champagne placeholder keepsake frame
      const ph = document.createElement("div");
      ph.className = "photo-placeholder";

      const ornament = document.createElement("span");
      ornament.className = "placeholder-ornament";
      ornament.setAttribute("aria-hidden", "true");
      ornament.textContent = "✦";

      const title = document.createElement("p");
      title.className = "placeholder-title";
      title.textContent = photo.caption || "Add Photo";

      const hint = document.createElement("p");
      hint.className = "placeholder-hint";
      hint.textContent = "assets/photos/";

      ph.append(ornament, title, hint);
      frame.appendChild(ph);

      if (!withOverlay && photo.caption) {
        const cap = document.createElement("p");
        cap.className = "photo-caption";
        cap.textContent = photo.caption;
        frame.appendChild(cap);
      }
      if (!withOverlay && photo.date) {
        const dt = document.createElement("p");
        dt.className = "photo-date";
        dt.textContent = photo.date;
        frame.appendChild(dt);
      }

      btn.addEventListener("click", () => {
        showToast("Drop a photo in assets/photos/ and add its path in config.js");
      });
    }

    btn.appendChild(frame);
    return btn;
  };

  const showcase = $("galleryShowcase");
  if (showcase && allSlots.length) {
    // 1st photo: grand arched centerpiece
    showcase.appendChild(createPhotoCard(allSlots[0], 0, "photo-card-arch", true));

    // 2nd & 3rd photos: asymmetric tilted Polaroid pair
    if (allSlots.length >= 2) {
      const pair = document.createElement("div");
      pair.className = "gallery-pair";
      pair.appendChild(
        createPhotoCard(allSlots[1], 1, "photo-card-polaroid photo-card-tilt-left", false)
      );
      if (allSlots.length >= 3) {
        pair.appendChild(
          createPhotoCard(allSlots[2], 2, "photo-card-polaroid photo-card-tilt-right", false)
        );
      }
      showcase.appendChild(pair);
    }

    // 4th photo: wide cinematic landscape card
    if (allSlots.length >= 4) {
      showcase.appendChild(createPhotoCard(allSlots[3], 3, "photo-card-wide", true));
    }

    // Any extra photos the user adds flow gracefully in tilted pairs
    for (let i = 4; i < allSlots.length; i += 2) {
      if (i + 1 < allSlots.length) {
        const extraPair = document.createElement("div");
        extraPair.className = "gallery-pair";
        extraPair.appendChild(
          createPhotoCard(allSlots[i], i, "photo-card-polaroid photo-card-tilt-left", false)
        );
        extraPair.appendChild(
          createPhotoCard(allSlots[i + 1], i + 1, "photo-card-polaroid photo-card-tilt-right", false)
        );
        showcase.appendChild(extraPair);
      } else {
        showcase.appendChild(createPhotoCard(allSlots[i], i, "photo-card-wide", true));
      }
    }
  }

  // Lightbox controls & touch swipe
  $("lightboxCloseBtn")?.addEventListener("click", () => lightbox?.close());
  $("lightboxPrevBtn")?.addEventListener("click", () => updateLightbox(activeIndex - 1));
  $("lightboxNextBtn")?.addEventListener("click", () => updateLightbox(activeIndex + 1));

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.open) return;
    if (e.key === "ArrowLeft") updateLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") updateLightbox(activeIndex + 1);
  });

  const stage = $("lightboxStage");
  if (stage) {
    let touchStartX = 0;
    stage.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        const deltaX = (e.changedTouches[0]?.clientX || 0) - touchStartX;
        if (Math.abs(deltaX) > 42) {
          updateLightbox(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      },
      { passive: true }
    );
  }

  // --------------------------------------------------------------------------
  // 3. Venues & Google Maps (Grouped: Engagement & Wedding)
  // --------------------------------------------------------------------------
  const mapDialog = $("mapPlaceholderDialog");

  const createSvgEl = (tag, attrs = {}) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };

  const makeChurchIcon = () => {
    const svg = createSvgEl("svg", {
      width: "24", height: "24", viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", "stroke-width": "1.35",
      "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    ["M12 2v5", "M10 4h4", "M6 12l6-5 6 5", "M5 12v9h14v-9", "M10 21v-4a2 2 0 1 1 4 0v4"].forEach((d) => {
      svg.appendChild(createSvgEl("path", { d }));
    });
    return svg;
  };

  const makeHallIcon = () => {
    const svg = createSvgEl("svg", {
      width: "24", height: "24", viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", "stroke-width": "1.35",
      "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    ["M8 22h8", "M7 10h10", "M12 15v7", "M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"].forEach((d) => {
      svg.appendChild(createSvgEl("path", { d }));
    });
    return svg;
  };

  const makeNavIcon = () => {
    const svg = createSvgEl("svg", {
      width: "15", height: "15", viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", "stroke-width": "1.7",
      "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true",
    });
    svg.appendChild(createSvgEl("polygon", { points: "3 11 22 2 13 21 11 13 3 11" }));
    return svg;
  };

  const makeCopyIcon = () => {
    const svg = createSvgEl("svg", {
      width: "16", height: "16", viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", "stroke-width": "1.6",
      "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true",
    });
    svg.appendChild(createSvgEl("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2" }));
    svg.appendChild(createSvgEl("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }));
    return svg;
  };

  const buildVenueCard = (groupKey, roleKey, venue) => {
    const configPath = `venues.${groupKey}.${roleKey}.mapsUrl`;
    const article = document.createElement("article");
    article.className = "venue-arch-card";
    article.id = `${groupKey}-${roleKey}-card`;

    const crest = document.createElement("div");
    crest.className = "venue-crest";
    crest.setAttribute("aria-hidden", "true");
    crest.appendChild(roleKey === "ceremony" ? makeChurchIcon() : makeHallIcon());

    const eyebrow = document.createElement("p");
    eyebrow.className = "venue-eyebrow";
    eyebrow.textContent = venue.eyebrow || "";

    const name = document.createElement("h4");
    name.className = "venue-name";
    name.textContent = venue.name || "";

    const time = document.createElement("p");
    time.className = "venue-time";
    time.textContent = venue.time || "";

    const rule = document.createElement("div");
    rule.className = "mini-rule";
    rule.setAttribute("aria-hidden", "true");
    const s1 = document.createElement("span");
    const star = document.createElement("i");
    star.textContent = "✦";
    const s2 = document.createElement("span");
    rule.append(s1, star, s2);

    const address = document.createElement("p");
    address.className = "venue-address";
    address.textContent = venue.address || "";

    article.append(crest, eyebrow, name, time, rule, address);

    const validUrl = normalizeMapsUrl(venue.mapsUrl);
    if (!validUrl) {
      const badge = document.createElement("p");
      badge.className = "link-placeholder-badge";
      badge.appendChild(document.createTextNode(`${venue.label || "Venue"} link pending — add in `));
      const code = document.createElement("code");
      code.textContent = configPath;
      badge.appendChild(code);
      article.appendChild(badge);
    }

    const actions = document.createElement("div");
    actions.className = "venue-actions";

    const mapsBtn = document.createElement("a");
    mapsBtn.className = "btn btn-burgundy btn-map";
    mapsBtn.appendChild(makeNavIcon());
    const labelSpan = document.createElement("span");
    labelSpan.textContent = venue.buttonLabel || "Open in Google Maps";
    mapsBtn.appendChild(labelSpan);

    if (validUrl) {
      mapsBtn.href = validUrl;
      mapsBtn.target = "_blank";
      mapsBtn.rel = "noopener noreferrer";
    } else {
      mapsBtn.href = "#section-venues";
      mapsBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setText("mapDialogTitle", `${venue.label || "Venue"} Link Pending`);
        setText(
          "mapDialogText",
          `Paste the Google Maps link for ${venue.name} inside config.js under ${configPath} to enable one-tap directions.`
        );
        setText("mapDialogSnippet", `${configPath}: "https://maps.app.goo.gl/..."`);
        const searchQuery = encodeURIComponent(`${venue.name}, ${venue.address}`);
        const fallbackLink = $("mapDialogSearchFallback");
        if (fallbackLink) {
          fallbackLink.href = `https://www.google.com/maps/search/?api=1&query=${searchQuery}`;
        }
        if (mapDialog && typeof mapDialog.showModal === "function") {
          mapDialog.showModal();
        } else {
          showToast(`Add ${configPath} in config.js`);
        }
      });
    }

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-copy-icon";
    copyBtn.setAttribute("aria-label", `Copy ${venue.label || "venue"} address`);
    copyBtn.title = "Copy address";
    copyBtn.appendChild(makeCopyIcon());
    copyBtn.addEventListener("click", () => {
      copyText(`${venue.name}, ${venue.address}`, `${venue.label || "Venue"} address copied`);
    });

    actions.append(mapsBtn, copyBtn);
    article.appendChild(actions);
    return article;
  };

  const renderVenueGroup = (groupKey, titleId, dateId, stackId) => {
    const group = cfg.venues?.[groupKey];
    const stack = $(stackId);
    if (!group || !stack) return;
    setText(titleId, group.title);
    setText(dateId, group.date);
    if (group.ceremony) stack.appendChild(buildVenueCard(groupKey, "ceremony", group.ceremony));
    if (group.reception) stack.appendChild(buildVenueCard(groupKey, "reception", group.reception));
  };

  renderVenueGroup("engagement", "engagementGroupTitle", "engagementGroupDate", "engagementVenueStack");
  renderVenueGroup("wedding", "weddingGroupTitle", "weddingGroupDate", "weddingVenueStack");

  $("closeMapDialogBtn")?.addEventListener("click", () => mapDialog?.close());
  mapDialog?.addEventListener("click", (e) => {
    if (e.target === mapDialog) mapDialog.close();
  });

  // --------------------------------------------------------------------------
  // 6. Envelope Cover Reveal
  // --------------------------------------------------------------------------
  const cover = $("envelopeCover");
  const openBtn = $("openInvitationBtn");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const openInvitation = () => {
    if (!cover) return;
    cover.classList.add("is-open");
    document.body.classList.remove("envelope-locked");
    themeMeta?.setAttribute("content", "#FCF7F0");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const closeInvitation = () => {
    if (!cover) return;
    cover.classList.remove("is-open");
    document.body.classList.add("envelope-locked");
    themeMeta?.setAttribute("content", "#320912");
    openBtn?.focus();
  };

  openBtn?.addEventListener("click", openInvitation);

  if (window.location.hash && window.location.hash !== "#top") {
    openInvitation();
  }

  // --------------------------------------------------------------------------
  // 7. Live Countdown Timer
  // --------------------------------------------------------------------------
  const targetMs = Date.parse(cfg.event.isoStart);
  const cdGrid = $("countdownGrid");
  const cdStatus = $("countdownStatus");
  const cdHeading = $("countdownHeading");
  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  const updateCountdown = () => {
    if (Number.isNaN(targetMs)) return false;
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (cdGrid) cdGrid.hidden = true;
      if (cdStatus) {
        cdStatus.hidden = false;
        if (Math.abs(diff) / 3600000 < 24) {
          if (cdHeading) cdHeading.textContent = "Today Is the Day";
          cdStatus.textContent = "Our forever begins right now.";
        } else {
          if (cdHeading) cdHeading.textContent = "Happily Ever After";
          cdStatus.textContent = "Thank you for sharing our unforgettable day.";
        }
      }
      return false;
    }

    setText("cdDays", String(Math.floor(diff / 86400000)));
    setText("cdHours", pad((diff % 86400000) / 3600000));
    setText("cdMinutes", pad((diff % 3600000) / 60000));
    setText("cdSeconds", pad((diff % 60000) / 1000));
    return true;
  };

  if (updateCountdown()) {
    window.setInterval(updateCountdown, 1000);
  }

  // --------------------------------------------------------------------------
  // 8. Scroll Reveal & Bottom Pill Nav Active State
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const navLinks = Array.from(document.querySelectorAll(".bottom-nav-link"));
    const sections = ["section-invite", "section-gallery", "section-venues"]
      .map((id) => $(id))
      .filter(Boolean);

    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.nav === id);
      });
    };

    let navTicking = false;
    const updateActiveNav = () => {
      navTicking = false;
      if (!sections.length) return;
      const scrollY = window.scrollY;
      const atBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveNav(sections[sections.length - 1].id);
        return;
      }

      const probeY = scrollY + window.innerHeight * 0.35;
      let currentId = sections[0].id;
      for (const sec of sections) {
        const top = sec.getBoundingClientRect().top + scrollY;
        if (top <= probeY) {
          currentId = sec.id;
        }
      }
      setActiveNav(currentId);
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!navTicking) {
          navTicking = true;
          window.requestAnimationFrame(updateActiveNav);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateActiveNav, { passive: true });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (link.dataset.nav) setActiveNav(link.dataset.nav);
      });
    });
    updateActiveNav();
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();

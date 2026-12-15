/* Full-archive photo portfolio SPA with dynamic pagination, AMap, delete-path flagging, and Magazine Studio integration. */
(function () {
  "use strict";
  const S = window.SITE;
  const P = Object.assign({}, S.photos); // dynamically enriched as pages load
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const bySlug = Object.fromEntries(S.series.map((s) => [s.slug, s]));
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = (zh, en) => `<span data-l="zh" lang="zh-Hans">${esc(zh)}</span><span data-l="en" lang="en">${esc(en ?? zh)}</span>`;
  const isZh = () => root.dataset.lang === "zh";
  const src = (id, size) => `img/${id}_${size === "s" ? "s" : "m"}.webp`;
  const flaggedSet = new Set();
  const hiddenSet = new Set();
  let hiddenCount = 0;

  const CAT_LABELS = {
    "01_风光与航拍": ["风光航拍", "Landscapes"],
    "02_延时摄影": ["延时摄影", "Timelapse"],
    "03_亲子与人像": ["亲子人像", "Portraits"],
    "04_旅行与纪实": ["旅行纪实", "Travel"],
    "05_婚礼与活动": ["婚礼活动", "Events"],
    "06_手机与日常相册": ["手机日常", "Daily"],
  };

  /* ---------- WGS-84 to GCJ-02 conversion for AMap ---------- */
  function wgs2gcj(lat, lon) {
    if (lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271) return [lat, lon];
    const pi = Math.PI, a = 6378245.0, ee = 0.00669342162296594323;
    const x = lon - 105.0, y = lat - 35.0;
    let dLat = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
      + (20 * Math.sin(6 * x * pi) + 20 * Math.sin(2 * x * pi)) * 2 / 3
      + (20 * Math.sin(y * pi) + 40 * Math.sin(y / 3 * pi)) * 2 / 3
      + (160 * Math.sin(y / 12 * pi) + 320 * Math.sin(y * pi / 30)) * 2 / 3;
    let dLon = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
      + (20 * Math.sin(6 * x * pi) + 20 * Math.sin(2 * x * pi)) * 2 / 3
      + (20 * Math.sin(x * pi) + 40 * Math.sin(x / 3 * pi)) * 2 / 3
      + (150 * Math.sin(x / 12 * pi) + 300 * Math.sin(x / 30 * pi)) * 2 / 3;
    const radLat = lat / 180 * pi;
    let magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180) / ((a * (1 - ee)) / (magic * sqrtMagic) * pi);
    dLon = (dLon * 180) / (a / sqrtMagic * Math.cos(radLat) * pi);
    return [lat + dLat, lon + dLon];
  }

  /* ---------- theme & language ---------- */
  (function initPrefs() {
    let pref = null, lang = null;
    try { pref = localStorage.getItem("theme"); lang = localStorage.getItem("lang"); } catch (e) {}
    const sys = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.dataset.theme = pref === "light" || pref === "dark" ? pref : sys;
    root.dataset.lang = lang === "en" || lang === "zh" ? lang : "zh";
  })();
  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    if (window.__map) window.__map.invalidateSize();
  }
  function toggleLang() {
    root.dataset.lang = isZh() ? "en" : "zh";
    root.lang = isZh() ? "zh-Hans" : "en";
    try { localStorage.setItem("lang", root.dataset.lang); } catch (e) {}
    document.title = isZh() ? S.meta.title_zh : S.meta.title_en;
  }

  /* ---------- icons & chrome ---------- */
  const ICON = {
    sun: '<svg class="ic-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="ic-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    play: '<svg class="ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg class="ic-pause" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    zoom: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8v6M8 11h6"/></svg>',
    full: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    mag: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7h8M8 10h5"/></svg>',
    flag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4v17M5 5h12l-2 5 2 5H5"/></svg>',
  };

  function annualCard() {
    const y = S.annualYears[0];
    const imgs = S.annual[y].slice(0, 4).map((id) => `<img src="${src(id, "s")}" alt="" decoding="async">`).join("");
    return `<a class="annual-card" href="#/year/${y}">
      <span class="annual-card-collage" aria-hidden="true">${imgs}</span><span class="annual-card-scrim"></span>
      <span class="annual-card-top"><span class="annual-card-year">${y}</span><span class="annual-card-tag">${L("年度特辑", "Annual")}</span></span>
      <span class="annual-card-foot"><span class="annual-card-title">${L("光影选集", "Year in Light")}</span><span class="annual-card-arrow">→</span></span></a>`;
  }
  function seriesList() {
    let html = "", grp = null;
    for (const s of S.series) {
      if (!(s.count > 0)) continue;
      if (s.group_zh !== grp) { grp = s.group_zh; html += `<li class="grp">${L(s.group_zh, s.group_en)}</li>`; }
      html += `<li><a href="#/s/${s.slug}" data-slug="${s.slug}" data-peek="${src(s.cover, "s")}"><span class="name">${L(s.zh, s.en)}</span><span class="n">${s.count}</span></a></li>`;
    }
    return `<ul class="series-list">${html}</ul>`;
  }
  function pagesNav() {
    return `<nav class="pages">
      <a href="#/" data-page="home">${L("全部系列", "All series")}</a>
      <a href="#/recent" data-page="recent">${L("近期", "Recent")}</a>
      <a href="#/map" data-page="map">${L("地图", "Map")}</a>
      <a href="#/about" data-page="about">${L("关于", "About")}</a>
      <button type="button" data-cinema-all>${L("放映", "Slideshow")}</button>
      <a class="studio-link" href="studio.html">${L("杂志封面工作室", "Cover studio")}</a>
      <a class="studio-link" href="zine.html">${L("电子 Zine 小书", "Zine studio")}</a>
    </nav>`;
  }
  function footRow() {
    return `<div class="row"><span class="copyright">© ${new Date().getFullYear()} ${esc(S.meta.author)}</span>
      <span class="row-ctl"><button class="lang-switch" type="button" data-lang-toggle>${L("English", "中文")}</button>
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="切换明暗">${ICON.sun}${ICON.moon}</button></span></div>`;
  }
  function wordmark() {
    return `<a class="wordmark" href="#/">${esc(S.meta.wordmark)}<small>${L(S.meta.sub_zh, S.meta.sub_en)}</small></a>`;
  }
  function renderChrome() {
    $(".index").innerHTML = `${wordmark()}${annualCard()}
      <nav class="index-series"><a class="index-label" href="#/">${L("系列", "Series")}</a><div class="index-scroll">${seriesList()}</div></nav>
      <div class="index-foot">${pagesNav()}${footRow()}</div>`;
    $(".topbar").innerHTML = `<div class="row">${wordmark()}<button type="button" class="menu-btn" data-side-open aria-label="菜单">${ICON.menu}</button></div>`;
    $(".side").innerHTML = `<div class="side-backdrop" data-side-close></div>
      <div class="side-panel"><div class="row">${wordmark()}<button type="button" class="menu-btn" data-side-close aria-label="关闭">${ICON.x}</button></div>
      ${annualCard()}${pagesNav()}<div>${seriesList()}</div>${footRow()}</div>`;
    document.title = isZh() ? S.meta.title_zh : S.meta.title_en;
  }
  function updateFlagCountUI() {
    const txt = flaggedSet.size ? `(${flaggedSet.size})` : "";
    $$("[data-flag-count]").forEach((el) => (el.textContent = txt));
  }
  function updateHiddenCountUI() {
    const txt = hiddenCount ? `(${hiddenCount})` : "";
    $$("[data-hidden-count]").forEach((el) => (el.textContent = txt));
  }
  async function syncCounts() {
    try {
      const r = await fetch("__disabled_api__/counts");
      if (!r.ok) return;
      const c = await r.json();
      S.meta.stats.photos = c.total;
      hiddenCount = c.hidden || 0;
      updateHiddenCountUI();
      $$("[data-flag-count]").forEach((el) => (el.textContent = c.flagged ? `(${c.flagged})` : ""));
      if (c.series) {
        for (const s of S.series) {
          if (c.series[s.slug] != null) s.count = c.series[s.slug];
        }
        $$(".series-list a[data-slug]").forEach((a) => {
          const n = c.series[a.dataset.slug];
          if (n != null) {
            const span = a.querySelector(".n");
            if (span) span.textContent = n;
            if (a.parentElement) a.parentElement.hidden = n <= 0;
          } else {
            if (a.parentElement) a.parentElement.hidden = true;
          }
        });
      }
    } catch (_) {}
  }
  async function syncFlags() {
    try {
      const r = await fetch("__disabled_api__/flagged");
      if (r.ok) {
        const j = await r.json();
        flaggedSet.clear();
        (j.items || []).forEach((it) => flaggedSet.add(it.id));
        updateFlagCountUI();
      }
    } catch (_) {}
    syncCounts();
  }

  function markCurrent(page, slug) {
    $$(".series-list a").forEach((a) => (a.dataset.slug === slug ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    $$(".pages a[data-page]").forEach((a) => (a.dataset.page === page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    const cur = $(".index .series-list a[aria-current]");
    if (cur) cur.scrollIntoView({ block: "nearest" });
  }

  /* ---------- peek preview ---------- */
  function initPeek() {
    const peek = document.createElement("div");
    peek.className = "peek";
    peek.innerHTML = "<img alt=''>";
    document.body.appendChild(peek);
    const img = peek.firstChild;
    $(".index").addEventListener("mouseover", (e) => {
      const a = e.target.closest("a[data-peek]");
      if (!a) return;
      const r = a.getBoundingClientRect();
      img.src = a.dataset.peek;
      peek.style.height = "150px";
      peek.style.top = Math.max(12, Math.min(innerHeight - 162, r.top + r.height / 2 - 75)) + "px";
      peek.setAttribute("data-on", "");
    });
    $(".index").addEventListener("mouseout", (e) => {
      if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest("a[data-peek]")) peek.removeAttribute("data-on");
    });
  }

  /* ---------- helpers ---------- */
  function setAmb(c) { root.style.setProperty("--amb", c || "transparent"); }
  function onLoaded(scope) {
    $$("img[data-fade]", scope).forEach((im) => {
      if (im.dataset.boundFade) return;
      im.dataset.boundFade = "1";
      if (im.complete && im.naturalWidth) { im.classList.add("is-loaded"); return; }
      im.addEventListener("load", () => im.classList.add("is-loaded"), { once: true });
      im.addEventListener("error", () => {
        const tries = parseInt(im.dataset.tries || "0", 10);
        if (tries < 2) {
          im.dataset.tries = String(tries + 1);
          const base = im.src.split("?")[0];
          setTimeout(() => { im.src = `${base}?r=${tries + 1}`; }, 600 * (tries + 1));
        } else {
          im.classList.add("is-loaded");
        }
      });
    });
  }
  function dateStr(id) { return P[id]?.d ? P[id].d.slice(0, 7).replace("-", ".") : ""; }
  function photoTitle(id) {
    const s = bySlug[P[id]?.s];
    return s ? { zh: s.zh, en: s.en } : { zh: "", en: "" };
  }
  function copyText(txt, btn) {
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    if (btn) { const old = btn.textContent; btn.textContent = "已复制"; setTimeout(() => (btn.textContent = old), 1200); }
  }

  /* ---------- views ---------- */
  const main = () => $("main");
  let lbContext = [];

  function viewHome(filter) {
    const y = S.annualYears[0];
    const bg = S.annual[y].slice(0, 4).map((id) => `<img src="${src(id, "m")}" alt="" decoding="async">`).join("");
    const cats = [["all", "全部", "All"], ...S.groups.map((g) => [g.zh, g.zh, g.en])];
    const list = S.series.filter((s) => (s.count > 0) && (!filter || filter === "all" || s.group_zh === filter));
    main().innerHTML = `
      <a class="review-entry" href="#/year/${y}">
        <div class="review-entry-bg" aria-hidden="true">${bg}</div><div class="review-entry-scrim"></div>
        <div class="review-entry-body">
          <div class="review-entry-top"><span class="review-entry-year">${y}</span><span class="review-entry-kicker">${L(`精选 ${S.annual[y].length} 帧 · 全库 ${S.meta.stats.photos.toLocaleString()} 张`, `${S.annual[y].length} selected · ${S.meta.stats.photos.toLocaleString()} archived`)}</span></div>
          <div class="review-entry-row"><p class="review-entry-quote">${L("光影选集", "Year in Light")}</p><span class="review-entry-cta">${L("翻阅选集", "View selection")} <span class="arrow">→</span></span></div>
        </div></a>
      <div class="filters" role="group">${cats.map(([k, zh, en]) => `<button type="button" data-filter="${esc(k)}" aria-pressed="${(filter || "all") === k}">${L(zh, en)}</button>`).join("")}</div>
      <div class="covers">${list.map((s) => `
        <a class="cover" href="#/s/${s.slug}" data-tint="${P[s.cover]?.t || ""}">
          <div class="ph"><img data-fade src="${src(s.cover, "m")}" alt="${esc(s.zh)}" loading="lazy" decoding="async"></div>
          <div class="t"><span class="name">${L(s.zh, s.en)}</span><span class="n">${s.count} · ${s.years.length > 1 ? s.years[0] + "–" + s.years[s.years.length - 1] : s.years[0]}</span></div>
        </a>`).join("")}</div>`;
    onLoaded(main());
    $$(".cover", main()).forEach((c) => c.addEventListener("mouseenter", () => setAmb(c.dataset.tint)));
    $$("[data-filter]", main()).forEach((b) => b.addEventListener("click", () => viewHome(b.dataset.filter)));
    lbContext = [];
    setAmb(P[S.annual[y][0]]?.t);
  }

  function figure(id, i, total, withTitle) {
    const t = photoTitle(id);
    const meta = P[id] || {};
    const flg = flaggedSet.has(id) ? ' data-flagged="1"' : "";
    return `<figure class="fig" data-pid="${id}" data-tint="${meta.t || ""}"${flg}>
      <img data-fade data-lb="${id}" src="${src(id, "m")}" srcset="${src(id, "m")} 1400w, ${src(id, "l")} 2400w" sizes="(max-width: 900px) 100vw, min(calc(100vw - 330px), 1400px)"
        alt="${esc(t.zh)}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async">
      <figcaption><span class="n">${String(i + 1).padStart(2, "0")} / ${total}</span>${withTitle ? `<a href="#/s/${meta.s}">${L(t.zh, t.en)}</a>` : ""}${meta.x ? `<span>${esc(meta.x)}</span>` : ""}${dateStr(id) ? `<span>${dateStr(id)}</span>` : ""}</figcaption>
    </figure>`;
  }

  function watchAmbient() {
    const figs = $$(".fig", main());
    if (!figs.length) return;
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => { if (e.isIntersecting) setAmb(e.target.dataset.tint); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    figs.forEach((f) => io.observe(f));
    viewCleanup.push(() => io.disconnect());
  }

  function viewSeries(slug) {
    const s = bySlug[slug];
    if (!s) return viewHome();
    const idx = S.series.indexOf(s);
    const prev = S.series[(idx - 1 + S.series.length) % S.series.length];
    const next = S.series[(idx + 1) % S.series.length];
    const yr = s.years.length > 1 ? `${s.years[0]}–${s.years[s.years.length - 1]}` : s.years[0];

    let curCat = "", curYear = "", curMode = s.count > 60 ? "grid" : "flow", curPage = 1, curTotal = s.count, loadedIds = [];

    main().innerHTML = `
      <header class="series-head">
        <h1>${L(s.zh, s.en)}</h1>
        <p class="meta">${L(`共 ${s.count.toLocaleString()} 张`, `${s.count.toLocaleString()} photos`)} · ${yr} · ${L(s.region_zh, s.region_en)}${s.lat ? ` · <a href="#/map/${s.slug}">${L("在高德地图上看", "On AMap")}</a>` : ""}</p>
        ${s.gear.length ? `<p class="gear">${s.gear.map((g) => `<span>${esc(g)}</span>`).join("")}</p>` : ""}
        ${s.desc_zh ? `<p class="desc">${L(s.desc_zh, s.desc_en)}</p>` : ""}
      </header>
      <div class="series-bar">
        <div class="bar-grp" id="sCatBar"></div>
        <div class="bar-grp" id="sModeBar">
          <button type="button" data-mode="flow" aria-pressed="${curMode === "flow"}">${L("画册流", "Editorial")}</button>
          <button type="button" data-mode="grid" aria-pressed="${curMode === "grid"}">${L("网格快览", "Grid")}</button>
        </div>
      </div>
      <div id="seriesBody"></div>
      <div class="load-more-wrap"><button type="button" class="load-more" id="loadMoreBtn" hidden></button></div>
      <nav class="series-foot">
        <a class="prev" href="#/s/${prev.slug}"><span class="k">${L("上一个系列", "Previous")}</span><span>← ${L(prev.zh, prev.en)}</span></a>
        <a class="next" href="#/s/${next.slug}"><span class="k">${L("下一个系列", "Next")}</span><span>${L(next.zh, next.en)} →</span></a>
      </nav>`;

    const catBtns = [["", "全部", "All"], ...(s.cats || []).map((c) => [c, ...(CAT_LABELS[c] || [c, c])])];
    $("#sCatBar").innerHTML = catBtns.map(([c, zh, en]) =>
      `<button type="button" data-cat="${esc(c)}" aria-pressed="${curCat === c}">${L(zh, en)}</button>`
    ).join("");

    async function loadPage(reset) {
      if (reset) { curPage = 1; loadedIds = []; $("#seriesBody").innerHTML = ""; }
      const allIds = (s.photos || []).filter((id) => P[id] && (!curCat || P[id].cat === curCat) && (!curYear || P[id].year === curYear));
      curTotal = allIds.length;
      const pageSize = curMode === "grid" ? 48 : 24;
      const start = (curPage - 1) * pageSize;
      const newIds = allIds.slice(start, start + pageSize);
      const startIdx = loadedIds.length;
      loadedIds.push(...newIds);
      lbContext = loadedIds;
      const body = $("#seriesBody");
      if (curMode === "grid") {
        let grid = body.querySelector(".grid");
        if (!grid) { grid = document.createElement("div"); grid.className = "grid"; body.appendChild(grid); }
        grid.insertAdjacentHTML("beforeend", newIds.map((id) =>
          `<span class="cell" data-pid="${id}"><img data-fade data-lb="${id}" src="${src(id, "s")}" alt="" loading="lazy" decoding="async"></span>`
        ).join(""));
      } else {
        let fl = body.querySelector(".flow");
        if (!fl) { fl = document.createElement("div"); fl.className = "flow"; body.appendChild(fl); }
        fl.insertAdjacentHTML("beforeend", newIds.map((id, k) => figure(id, startIdx + k, curTotal, false)).join(""));
        watchAmbient();
      }
      onLoaded(body);
      const btn = $("#loadMoreBtn");
      if (start + pageSize < curTotal) {
        btn.hidden = false;
        btn.textContent = isZh()
          ? `加载更多（已显示 ${loadedIds.length} / ${curTotal} 张）`
          : `Load more (${loadedIds.length} / ${curTotal})`;
      } else {
        btn.hidden = true;
      }
    }

    $("#sCatBar").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b) return;
      curCat = b.dataset.cat;
      $$("#sCatBar button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      loadPage(true);
    });
    $("#sModeBar").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]");
      if (!b) return;
      curMode = b.dataset.mode;
      $$("#sModeBar button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      loadPage(true);
    });
    $("#loadMoreBtn").onclick = () => { curPage += 1; loadPage(false); };
    setAmb(P[s.cover]?.t);
    loadPage(true);
  }

  function viewYear(y) {
    if (!S.annual[y]) y = S.annualYears[0];
    const ids = S.annual[y];
    main().innerHTML = `
      <header class="series-head">
        <h1>${L(`${y} · 光影选集`, `${y} · Year in Light`)}</h1>
        <p class="meta">${L(`年度精选 ${ids.length} 帧，来自 ${new Set(ids.map((i) => P[i]?.s)).size} 个地点`, `${ids.length} selected frames`)}</p>
      </header>
      <div class="review-switch" role="group" style="justify-content:flex-start;margin:-20px 0 40px">${S.annualYears.map((yy) => `<button type="button" data-year="${yy}" aria-pressed="${yy == y}">${yy}</button>`).join("")}</div>
      <div class="flow">${ids.map((id, i) => figure(id, i, ids.length, true)).join("")}</div>`;
    $$("[data-year]", main()).forEach((b) => b.addEventListener("click", () => (location.hash = `#/year/${b.dataset.year}`)));
    onLoaded(main());
    lbContext = ids.slice();
    watchAmbient();
  }

  async function viewRecent() {
    setAmb("transparent");
    const ids = Object.keys(P).filter((id) => P[id] && P[id].d).sort((a, b) => (P[b].d > P[a].d ? 1 : -1)).slice(0, 120);
    const groups = [];
    for (const id of ids) {
      const k = P[id].d.slice(0, 7);
      if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, ids: [] });
      groups[groups.length - 1].ids.push(id);
    }
    main().innerHTML = `<h1 class="page-title">${L("近期", "Recent")}</h1>
      ${groups.map((g) => `<section class="grid-group"><h2>${g.k.replace("-", " 年 ")} 月</h2><div class="grid">${g.ids.map((id) =>
        `<span class="cell" data-pid="${id}"><img data-fade data-lb="${id}" src="${src(id, "s")}" alt="" loading="lazy" decoding="async"></span>`).join("")}</div></section>`).join("")}`;
    onLoaded(main());
    lbContext = ids;
  }

  async function viewFlagged() {
    main().innerHTML = `<h1 class="page-title">${L("待删照片路径清单", "Flagged for deletion")}</h1><p class="s-hint">${L("正在读取已标记的照片清单...", "Loading...")}</p>`;
    setAmb("transparent");
    const r = await fetch("__disabled_api__/flagged");
    const data = r.ok ? await r.json() : { count: 0, txtPath: "", items: [] };
    flaggedSet.clear();
    data.items.forEach((it) => { flaggedSet.add(it.id); P[it.id] = Object.assign(P[it.id] || {}, it); });
    updateFlagCountUI();
    lbContext = data.items.map((it) => it.id);
    if (!data.items.length) {
      main().innerHTML = `<h1 class="page-title">${L("待删照片路径清单", "Flagged for deletion")}</h1>
        <div class="prose"><p>${L("目前还没有标记任何待删除照片。在任意照片的大图浏览（Lightbox）中点击右上角「标记待删」，即可记录其完整 NAS 存储路径，汇总到这里供您自行删除。", "No photos flagged yet. Click Flag in any photo's Lightbox to record its NAS file path here.")}</p></div>`;
      return;
    }
    main().innerHTML = `<h1 class="page-title">${L(`待删照片路径清单（共 ${data.count} 张）`, `Flagged (${data.count})`)}</h1>
      <div class="prose" style="margin-bottom:22px">
        <p class="m">${L("以下照片仅做路径记录，原文件未被删除。本地汇总文件已自动同步至：", "Paths only — originals are untouched. Synced to:")}<br><code>${esc(data.txtPath)}</code></p>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <a href="__disabled_api__/flagged.txt" download class="load-more" style="display:inline-flex;align-items:center">${L("下载路径清单 (.txt)", "Download paths (.txt)")}</a>
          <button type="button" id="copyAllPaths" class="load-more">${L("复制全部路径", "Copy all paths")}</button>
        </div>
      </div>
      <div class="flagged-list">${data.items.map((it) => `
        <div class="flagged-row" data-frow="${it.id}">
          <img data-lb="${it.id}" src="${src(it.id, "s")}" alt="">
          <div class="f-info">
            <span class="f-loc">${esc(it.zh)} · ${esc(it.cat)} · ${esc(it.year)}</span>
            <code>${esc(it.path)}</code>
          </div>
          <div class="f-act">
            <button type="button" data-reveal="${it.id}">${L("打开文件夹", "Open folder")}</button>
            <button type="button" data-copy-path="${esc(it.path)}">${L("复制路径", "Copy")}</button>
            <button type="button" data-unflag="${it.id}">${L("取消标记", "Unflag")}</button>
            <button type="button" class="del-act" data-del-flagged="${it.id}">${L("直接删除", "Delete")}</button>
          </div>
        </div>`).join("")}</div>`;
    $("#copyAllPaths").onclick = (e) => copyText(data.items.map((it) => it.path).join("\n"), e.currentTarget);
    $$("[data-copy-path]", main()).forEach((b) => (b.onclick = () => copyText(b.dataset.copyPath, b)));
    $$("[data-unflag]", main()).forEach((b) => (b.onclick = async () => {
      await toggleFlag(b.dataset.unflag, false);
      await syncCounts();
      viewFlagged();
    }));
    $$("[data-del-flagged]", main()).forEach((b) => (b.onclick = async () => {
      if (!confirm("确认删除此原片？\n文件将移入 照片归档库\\_回收站 并从网站及待删清单移除。")) return;
      const res = await deletePhotoApi(b.dataset.delFlagged);
      if (res) {
        flaggedSet.delete(b.dataset.delFlagged);
        updateFlagCountUI();
        await syncCounts();
        viewFlagged();
      }
    }));
  }

  async function viewHidden() {
    main().innerHTML = `<h1 class="page-title">${L("已取消显示的照片", "Hidden photos")}</h1><p class="s-hint">${L("正在读取...", "Loading...")}</p>`;
    setAmb("transparent");
    const r = await fetch("__disabled_api__/hidden");
    const data = r.ok ? await r.json() : { count: 0, items: [] };
    hiddenSet.clear();
    data.items.forEach((it) => { hiddenSet.add(it.id); P[it.id] = Object.assign(P[it.id] || {}, it); });
    hiddenCount = data.count || 0;
    updateHiddenCountUI();
    lbContext = data.items.map((it) => it.id);
    if (!data.items.length) {
      main().innerHTML = `<h1 class="page-title">${L("已取消显示的照片", "Hidden photos")}</h1>
        <div class="prose"><p>${L("目前没有取消显示的照片。不想删除但不想展示在网站中的照片，可在大图右上角点击「取消显示」，原片仍完整保留在 NAS 中。", "No hidden photos. Click Hide in Lightbox to remove a photo from the website without deleting the original file.")}</p></div>`;
      return;
    }
    main().innerHTML = `<h1 class="page-title">${L(`已取消显示的照片（共 ${data.count} 张）`, `Hidden (${data.count})`)}</h1>
      <div class="prose" style="margin-bottom:22px"><p class="m">${L("以下照片仅在网站前台隐藏，NAS 原文件完整保留，可随时恢复显示。", "These photos are hidden from the public gallery; original NAS files are untouched.")}</p></div>
      <div class="flagged-list">${data.items.map((it) => `
        <div class="flagged-row">
          <img data-lb="${it.id}" src="${src(it.id, "s")}" alt="">
          <div class="f-info">
            <span class="f-loc">${esc(it.zh)} · ${esc(it.cat)} · ${esc(it.year)}</span>
            <code>${esc(it.path)}</code>
          </div>
          <div class="f-act">
            <button type="button" data-reveal="${it.id}">${L("打开文件夹", "Open folder")}</button>
            <button type="button" data-unhide="${it.id}">${L("恢复显示", "Restore")}</button>
          </div>
        </div>`).join("")}</div>`;
    $$("[data-unhide]", main()).forEach((b) => (b.onclick = async () => {
      const ok = await hidePhotoApi(b.dataset.unhide, false);
      if (ok) { await syncCounts(); viewHidden(); }
    }));
  }

  function viewAbout() {
    const st = S.meta.stats;
    main().innerHTML = `<h1 class="page-title">${L("关于", "About")}</h1>
      <div class="prose">
        <p>${L(S.meta.about_zh, S.meta.about_en)}</p>
        <div class="stats">
          <div><b>${st.photos.toLocaleString()}</b><span>${L("已映射独立照片", "Mapped photos")}</span></div>
          <div><b>${st.videos.toLocaleString()}</b><span>${L("归档视频", "Archived videos")}</span></div>
          <div><b>${S.series.length}</b><span>${L("地点分类", "Locations")}</span></div>
          <div><b>${flaggedSet.size}</b><span>${L("待删标记", "Flagged")}</span></div>
        </div>
        <h2>${L("器材", "Equipment")}</h2>
        <p class="m">${S.meta.gear.map(esc).join(" · ")}</p>
        <h2>${L("杂志封面工作室", "Cover studio")}</h2>
        <p>${L("点击任意照片的大图右上角「做成杂志封面」，即可自动载入该照片进行摄影师风格调色、杂志模板排版与高清导出。", "Open any photo and choose Make a cover to grade and export a magazine cover.")}
        <a href="studio.html">${L("打开工作室", "Open studio")}</a></p>
      </div>`;
    lbContext = [];
    setAmb("transparent");
  }

  /* ---------- AMap (高德地图) using local Leaflet bundle + GCJ-02 correction ---------- */
  function viewMap(focusSlug) {
    main().innerHTML = `<div class="map-page" data-map-type="std">
      <div class="map-canvas" id="map"></div>
      <div class="map-type" role="group">
        <button type="button" data-mt="std" aria-pressed="true">${L("高德标准", "Standard")}</button>
        <button type="button" data-mt="sat" aria-pressed="false">${L("高德卫星", "Satellite")}</button>
      </div>
      <div class="map-panel" id="mapPanel"><header><span id="mpTitle"></span><span><a id="mpLink" href="#/">${L("查看系列", "Open series")}</a>
      <button class="ib" type="button" id="mpClose" style="margin-left:12px">✕</button></span></header><div class="map-strip" id="mpStrip"></div></div></div>`;
    lbContext = [];
    setAmb("transparent");
    const go = () => {
      if (!window.L || !window.L.map) {
        $("#map").innerHTML = `<div class="map-notice">${L("本地地图脚本加载失败，请刷新重试。", "Failed to load map library.")}</div>`;
        return;
      }
      const map = window.L.map("map", { zoomControl: true, attributionControl: true });
      window.__map = map;
      const stdLayer = window.L.tileLayer("https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}", {
        subdomains: ["1", "2", "3", "4"], maxZoom: 18, attribution: "© 高德地图 AutoNavi",
      });
      const satBase = window.L.tileLayer("https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}", {
        subdomains: ["1", "2", "3", "4"], maxZoom: 18, attribution: "© 高德地图卫星影像",
      });
      const satLbl = window.L.tileLayer("https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}", {
        subdomains: ["1", "2", "3", "4"], maxZoom: 18,
      });
      const satGroup = window.L.layerGroup([satBase, satLbl]);
      stdLayer.addTo(map);

      $$("[data-mt]", main()).forEach((b) => {
        b.onclick = () => {
          const sat = b.dataset.mt === "sat";
          $(".map-page").dataset.mapType = sat ? "sat" : "std";
          $$("[data-mt]", main()).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          if (sat) { map.removeLayer(stdLayer); satGroup.addTo(map); }
          else { map.removeLayer(satGroup); stdLayer.addTo(map); }
        };
      });

      const pts = [];
      for (const s of S.series) {
        if (!s.lat || !s.lon) continue;
        const [glat, glon] = wgs2gcj(s.lat, s.lon);
        const icon = window.L.divIcon({
          className: "", iconSize: [46, 46], iconAnchor: [23, 23],
          html: `<div class="pm"><img src="${src(s.cover, "s")}" alt=""><b>${s.count}</b></div>`,
        });
        const m = window.L.marker([glat, glon], { icon, title: s.zh }).addTo(map);
        m.on("click", () => openPanel(s));
        pts.push([glat, glon]);
      }
      if (pts.length) map.fitBounds(pts, { padding: [60, 60] });
      const f = focusSlug && bySlug[focusSlug];
      if (f && f.lat) {
        const [glat, glon] = wgs2gcj(f.lat, f.lon);
        map.setView([glat, glon], 10);
        openPanel(f);
      }
      function openPanel(s) {
        $("#mpTitle").innerHTML = `${L(s.zh, s.en)} (${s.count})`;
        $("#mpLink").href = `#/s/${s.slug}`;
        $("#mpStrip").innerHTML = s.photos.map((id) => `<img data-lb="${id}" src="${src(id, "s")}" alt="">`).join("");
        lbContext = s.photos.slice();
        $("#mapPanel").setAttribute("data-open", "");
      }
      $("#mpClose").onclick = () => $("#mapPanel").removeAttribute("data-open");
      viewCleanup.push(() => { map.remove(); window.__map = null; });
    };
    loadLocalLeaflet(go);
  }
  function loadLocalLeaflet(cb) {
    if (window.L && window.L.map) return cb();
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "assets/leaflet/leaflet.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "assets/leaflet/leaflet.js";
    js.onload = cb; js.onerror = cb;
    document.head.appendChild(js);
  }

  /* ---------- router ---------- */
  let viewCleanup = [];
  function route() {
    viewCleanup.forEach((f) => f()); viewCleanup = [];
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b] = h.split("/").map(decodeURIComponent);
    closeSide();
    if (a === "s") { viewSeries(b); markCurrent("", b); }
    else if (a === "year") { viewYear(b); markCurrent("", ""); }
    else if (a === "recent") { viewRecent(); markCurrent("recent"); }
    else if (a === "map") { viewMap(b); markCurrent("map"); }
    else if (a === "flagged") { viewFlagged(); markCurrent("flagged"); }
    else if (a === "hidden") { viewHidden(); markCurrent("hidden"); }
    else if (a === "about") { viewAbout(); markCurrent("about"); }
    else { viewHome(); markCurrent("home"); }
    window.scrollTo(0, 0);
  }

  /* ---------- flag / hide / delete / move APIs ---------- */
  async function toggleFlag(id, want) {
    const r = await fetch("__disabled_api__/flag", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, flagged: want }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    if (j.flagged) flaggedSet.add(id); else flaggedSet.delete(id);
    updateFlagCountUI();
    $$(`[data-pid="${id}"]`).forEach((el) => {
      if (j.flagged) el.setAttribute("data-flagged", "1");
      else el.removeAttribute("data-flagged");
    });
    return j;
  }
  async function hidePhotoApi(id, want) {
    const r = await fetch("__disabled_api__/hide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, hidden: want }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    if (j.hidden) hiddenSet.add(id); else hiddenSet.delete(id);
    hiddenCount = j.count || 0;
    updateHiddenCountUI();
    return j;
  }
  async function deletePhotoApi(id) {
    const r = await fetch("__disabled_api__/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      alert(err.error || "删除失败");
      return null;
    }
    return await r.json();
  }
  async function movePhotoApi(id, targetSlug, targetCat) {
    const r = await fetch("__disabled_api__/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, targetSlug, targetCat }),
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      alert(err.error || "移动失败");
      return null;
    }
    return await r.json();
  }
  async function revealPhotoApi(id, btn) {
    const r = await fetch("__disabled_api__/reveal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      alert(data.error || "打开文件夹失败");
      return;
    }
    if (data.mode === "nas") {
      const target = data.dir || data.path || "";
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(target);
          copied = true;
        }
      } catch (_) {}
      if (!copied) window.prompt("NAS 共享文件夹路径（复制后在文件资源管理器地址栏粘贴打开）：", target);
      if (btn) {
        const old = btn.innerHTML;
        btn.textContent = "已复制路径";
        setTimeout(() => { btn.innerHTML = old; }, 1400);
      }
      return;
    }
    if (btn) {
      const old = btn.innerHTML;
      btn.textContent = "已打开";
      setTimeout(() => { btn.innerHTML = old; }, 1200);
    }
  }
  function removePhotoFromCurrentView(id) {
    $$(`[data-pid="${id}"]`).forEach((el) => el.remove());
    const idxCtx = lbContext.indexOf(id);
    if (idxCtx !== -1) lbContext.splice(idxCtx, 1);
    const idxLb = lb.ids.indexOf(id);
    if (idxLb !== -1) lb.ids.splice(idxLb, 1);
    if (!lb.ids.length) {
      lbClose();
    } else {
      lb.i = Math.min(lb.i, lb.ids.length - 1);
      lbShow();
    }
    syncCounts();
  }

  /* ---------- lightbox ---------- */
  const lb = { el: null, i: 0, ids: [] };
  function buildMoveOptions() {
    const groups = new Map();
    for (const s of S.series) {
      if (!groups.has(s.group_zh)) groups.set(s.group_zh, []);
      groups.get(s.group_zh).push(s);
    }
    let html = "";
    for (const [g, list] of groups) {
      html += `<optgroup label="${esc(g)}">${list.map((s) => `<option value="${esc(s.slug)}">${esc(s.zh)} (${s.count})</option>`).join("")}</optgroup>`;
    }
    return html;
  }
  function buildLightbox() {
    const el = document.createElement("div");
    el.className = "lb";
    const catOpts = `<option value="">保持原分类</option>` + Object.entries(CAT_LABELS).map(([k, [zh]]) => `<option value="${k}">${zh} (${k})</option>`).join("");
    el.innerHTML = `<div class="lb-bg"></div>
      <div class="lb-stage"><img alt=""><button class="zone prev" type="button" aria-label="上一张">${ICON.prev}</button><button class="zone next" type="button" aria-label="下一张">${ICON.next}</button></div>
      <div class="top-ctl">
        <button class="pill-btn hide-btn" type="button" data-lb-hide>${L("取消显示", "Hide")}</button>
        <button class="pill-btn move-btn" type="button" data-lb-move>${L("移动分类", "Move")}</button>
        <button class="pill-btn flag-btn" type="button" data-lb-flag aria-pressed="false">${ICON.flag}<span>${L("标记待删", "Flag")}</span></button>
        <button class="pill-btn del-btn" type="button" data-lb-del>${L("直接删除", "Delete")}</button>
        <a class="to-studio" href="#">${ICON.mag}${L("做成杂志封面", "Make a cover")}</a>
        <button class="ib" type="button" data-lb-zoom aria-label="放大">${ICON.zoom}</button>
        <button class="ib" type="button" data-lb-play aria-label="放映">${ICON.play}</button>
        <button class="ib" type="button" data-lb-close aria-label="关闭">${ICON.x}</button></div>
      <div class="move-pop" id="lbMovePop">
        <label>${L("移动到地点系列", "Move to location")}<select id="lbMoveSeries">${buildMoveOptions()}</select></label>
        <label>${L("分类（可选）", "Category")}<select id="lbMoveCat">${catOpts}</select></label>
        <div class="mp-act"><button type="button" id="lbMoveCancel">${L("取消", "Cancel")}</button><button type="button" class="primary" id="lbMoveConfirm">${L("确认移动", "Move")}</button></div>
      </div>
      <div class="bar"><span class="t"></span><span class="exif"></span><span class="ctl"><span class="cnt"></span>
        <button class="ib" type="button" data-lb-prev>${ICON.prev}</button><button class="ib" type="button" data-lb-next>${ICON.next}</button></span></div>
      <div class="path-row" hidden><code data-lb-path></code><span class="path-btns"><button type="button" data-lb-reveal>${L("打开所在文件夹", "Open folder")}</button><button type="button" data-lb-copy>${L("复制存储路径", "Copy path")}</button></span></div>`;
    document.body.appendChild(el);
    lb.el = el;
    $(".zone.prev", el).onclick = $("[data-lb-prev]", el).onclick = () => lbGo(-1);
    $(".zone.next", el).onclick = $("[data-lb-next]", el).onclick = () => lbGo(1);
    $("[data-lb-close]", el).onclick = lbClose;
    $(".lb-bg", el).onclick = () => { $("#lbMovePop", el).removeAttribute("data-open"); lbClose(); };
    $("[data-lb-zoom]", el).onclick = () => el.toggleAttribute("data-zoomed");
    $(".lb-stage img", el).onclick = () => el.toggleAttribute("data-zoomed");
    $("[data-lb-play]", el).onclick = () => { const ids = lb.ids, i = lb.i; lbClose(); cinemaOpen(ids, i); };
    $("[data-lb-copy]", el).onclick = (e) => copyText($("[data-lb-path]", el).textContent, e.currentTarget);
    $("[data-lb-reveal]", el).onclick = (e) => revealPhotoApi(lb.ids[lb.i], e.currentTarget);
    $("[data-lb-flag]", el).onclick = async () => {
      const id = lb.ids[lb.i];
      const res = await toggleFlag(id, !flaggedSet.has(id));
      if (res) updateLbFlagBtn(id);
    };
    $("[data-lb-hide]", el).onclick = async () => {
      const id = lb.ids[lb.i];
      const res = await hidePhotoApi(id, true);
      if (res) removePhotoFromCurrentView(id);
    };
    $("[data-lb-del]", el).onclick = async () => {
      const id = lb.ids[lb.i];
      if (!confirm("确认删除此原片？\n文件将移入 照片归档库\\_回收站 并从网站及待删清单移除。")) return;
      const res = await deletePhotoApi(id);
      if (res) {
        flaggedSet.delete(id);
        updateFlagCountUI();
        removePhotoFromCurrentView(id);
      }
    };
    $("[data-lb-move]", el).onclick = () => {
      const pop = $("#lbMovePop", el);
      const id = lb.ids[lb.i];
      if (P[id]?.s) $("#lbMoveSeries", el).value = P[id].s;
      $("#lbMoveCat", el).value = "";
      pop.toggleAttribute("data-open");
    };
    $("#lbMoveCancel", el).onclick = () => $("#lbMovePop", el).removeAttribute("data-open");
    $("#lbMoveConfirm", el).onclick = async () => {
      const id = lb.ids[lb.i];
      const targetSlug = $("#lbMoveSeries", el).value;
      const targetCat = $("#lbMoveCat", el).value;
      const res = await movePhotoApi(id, targetSlug, targetCat);
      if (res) {
        $("#lbMovePop", el).removeAttribute("data-open");
        if (P[id]) { P[id].s = res.newSlug; P[id].cat = res.newCat; P[id].path = res.newPath; }
        if (res.oldSlug !== res.newSlug && location.hash.startsWith("#/s/")) {
          removePhotoFromCurrentView(id);
        } else {
          lbShow();
          syncCounts();
        }
      }
    };
  }
  function updateLbFlagBtn(id) {
    const b = $("[data-lb-flag]", lb.el);
    const on = flaggedSet.has(id);
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span").innerHTML = on ? L("已标记待删", "Flagged") : L("标记待删", "Flag");
  }
  function lbOpen(ids, i) {
    lb.ids = ids.length ? ids : [ids[i]];
    lb.i = i;
    lb.el.setAttribute("data-open", "");
    document.body.setAttribute("data-lb-open", "");
    lbShow();
  }
  async function lbShow() {
    const id = lb.ids[lb.i];
    const img = $(".lb-stage img", lb.el);
    lb.el.removeAttribute("data-zoomed");
    img.classList.add("is-loading");
    img.src = src(id, "m");
    const hi = new Image();
    hi.onload = () => { if (lb.ids[lb.i] === id) { img.src = hi.src; img.classList.remove("is-loading"); } };
    hi.onerror = () => img.classList.remove("is-loading");
    hi.src = src(id, "l");

    $(".to-studio", lb.el).href = `studio.html#photo=${id}`;
    $(".bar .cnt", lb.el).textContent = `${lb.i + 1} / ${lb.ids.length}  `;
    updateLbFlagBtn(id);

    if (lb.ids[lb.i] !== id) return;
    const meta = P[id] || {};
    const t = photoTitle(id);
    $(".bar .t", lb.el).innerHTML = `<a href="#/s/${meta.s || ""}">${L(t.zh, t.en)}</a>`;
    $(".bar .exif", lb.el).innerHTML = [meta.x, meta.m, dateStr(id)].filter(Boolean).map((v) => `<span>${esc(v)}</span>`).join("");
    $("[data-lb-path]", lb.el).textContent = meta.path || "";
    [lb.i - 1, lb.i + 1].forEach((k) => { const n = lb.ids[(k + lb.ids.length) % lb.ids.length]; if (n) new Image().src = src(n, "m"); });
  }
  function lbGo(d) { $("#lbMovePop", lb.el)?.removeAttribute("data-open"); lb.i = (lb.i + d + lb.ids.length) % lb.ids.length; lbShow(); }
  function lbClose() { $("#lbMovePop", lb.el)?.removeAttribute("data-open"); lb.el.removeAttribute("data-open"); document.body.removeAttribute("data-lb-open"); }

  /* ---------- cinema slideshow ---------- */
  const cin = { el: null, ids: [], i: 0, t0: 0, dur: 6000, paused: false, raf: 0, elapsed: 0 };
  function buildCinema() {
    const el = document.createElement("div");
    el.className = "cin"; el.hidden = true; el.tabIndex = -1;
    el.innerHTML = `<div class="cin-stage"></div><div class="cin-cap"><span class="t"></span><span class="m"></span></div>
      <div class="cin-ctl cin-top"><button class="ib" type="button" data-c="fs" aria-label="全屏">${ICON.full}</button><button class="ib" type="button" data-c="close" aria-label="关闭">${ICON.x}</button></div>
      <div class="cin-ctl cin-bottom"><button class="ib" type="button" data-c="prev">${ICON.prev}</button><button class="ib" type="button" data-c="pp">${ICON.pause}${ICON.play}</button><button class="ib" type="button" data-c="next">${ICON.next}</button></div>
      <div class="cin-progress"><i></i></div>`;
    document.body.appendChild(el);
    cin.el = el;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]");
      if (!b) return;
      const c = b.dataset.c;
      if (c === "close") cinemaClose();
      else if (c === "prev") cinStep(-1);
      else if (c === "next") cinStep(1);
      else if (c === "pp") cinPause(!cin.paused);
      else if (c === "fs") { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen && el.requestFullscreen(); }
    });
    let wake;
    el.addEventListener("mousemove", () => { el.setAttribute("data-awake", ""); clearTimeout(wake); wake = setTimeout(() => el.removeAttribute("data-awake"), 1800); });
  }
  function cinemaOpen(ids, start = 0) {
    cin.ids = ids; cin.i = start; cin.paused = false;
    cin.el.hidden = false; cin.el.removeAttribute("data-paused");
    document.body.setAttribute("data-cinema", "");
    $(".cin-stage", cin.el).innerHTML = "";
    cin.el.focus();
    cinShow();
  }
  function cinemaClose() {
    cancelAnimationFrame(cin.raf);
    cin.el.hidden = true;
    document.body.removeAttribute("data-cinema");
    if (document.fullscreenElement) document.exitFullscreen();
  }
  function cinShow() {
    const id = cin.ids[cin.i];
    const stage = $(".cin-stage", cin.el);
    const slide = document.createElement("div");
    slide.className = "cin-slide";
    slide.innerHTML = `<img class="cin-amb" src="${src(id, "s")}" alt=""><img class="cin-ph" src="${src(id, "l")}" alt="">`;
    stage.appendChild(slide);
    const ph = slide.querySelector(".cin-ph");
    const reveal = () => {
      requestAnimationFrame(() => slide.setAttribute("data-on", ""));
      $$(".cin-slide", stage).filter((s) => s !== slide).forEach((o) => { o.removeAttribute("data-on"); setTimeout(() => o.remove(), 1200); });
      const t = photoTitle(id);
      $(".cin-cap .t", cin.el).innerHTML = L(t.zh, t.en);
      $(".cin-cap .m", cin.el).textContent = [P[id]?.x, dateStr(id)].filter(Boolean).join(" · ");
      cin.t0 = performance.now(); cin.elapsed = 0; tick();
      new Image().src = src(cin.ids[(cin.i + 1) % cin.ids.length], "l");
    };
    if (ph.complete) reveal(); else { ph.onload = reveal; ph.onerror = reveal; }
  }
  function tick() {
    cancelAnimationFrame(cin.raf);
    const bar = $(".cin-progress i", cin.el);
    const loop = (now) => {
      if (!cin.paused) {
        const p = Math.min(1, (cin.elapsed + now - cin.t0) / cin.dur);
        bar.style.transform = `scaleX(${p})`;
        if (p >= 1) return cinStep(1);
      }
      cin.raf = requestAnimationFrame(loop);
    };
    cin.raf = requestAnimationFrame(loop);
  }
  function cinStep(d) { cin.i = (cin.i + d + cin.ids.length) % cin.ids.length; cinShow(); }
  function cinPause(p) { if (p) cin.elapsed += performance.now() - cin.t0; else cin.t0 = performance.now(); cin.paused = p; cin.el.toggleAttribute("data-paused", p); }
  function highlights() {
    const ids = [];
    S.series.forEach((s) => ids.push(...s.photos.slice(0, 2)));
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids;
  }

  async function syncNasDeleted(btn) {
    const old = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.textContent = isZh() ? "同步扫描中..." : "Syncing..."; }
    try {
      const r = await fetch("__disabled_api__/sync-deleted", { method: "POST" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        alert(j.error || "同步失败");
        return;
      }
      if (j.removed > 0) {
        alert(`已清理 ${j.removed} 张从 NAS 删除的照片（当前共 ${j.remaining} 张），页面将刷新。`);
        location.reload();
      } else {
        alert(`所有照片均在 NAS 上存在（共 ${j.remaining} 张），无需清理。`);
      }
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  /* ---------- drawer & global events ---------- */
  function openSide() { $(".side").setAttribute("data-open", ""); root.classList.add("no-scroll"); }
  function closeSide() { const s = $(".side"); if (s) s.removeAttribute("data-open"); root.classList.remove("no-scroll"); }
  function bind() {
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("[data-theme-toggle]")) return toggleTheme();
      if (t.closest("[data-lang-toggle]")) return toggleLang();
      if (t.closest("[data-side-open]")) return openSide();
      if (t.closest("[data-side-close]")) return closeSide();
      if (t.closest("[data-cinema-all]")) { closeSide(); return cinemaOpen(lbContext.length ? lbContext : highlights(), 0); }
      const syncBtn = t.closest("[data-sync-nas]");
      if (syncBtn) { closeSide(); return syncNasDeleted(syncBtn); }
      if (t.closest("[data-play-float]")) return cinemaOpen(lbContext.length ? lbContext : highlights(), 0);
      const rev = t.closest("[data-reveal]");
      if (rev) { e.preventDefault(); e.stopPropagation(); return revealPhotoApi(rev.dataset.reveal, rev); }
      const im = t.closest("img[data-lb]");
      if (im && !t.closest(".lb")) {
        const id = im.dataset.lb;
        const ids = lbContext.includes(id) ? lbContext : [id];
        lbOpen(ids, ids.indexOf(id));
      }
    });
    document.addEventListener("keydown", (e) => {
      if (!cin.el.hidden) {
        if (e.key === "Escape") cinemaClose();
        else if (e.key === "ArrowRight") cinStep(1);
        else if (e.key === "ArrowLeft") cinStep(-1);
        else if (e.key === " ") { e.preventDefault(); cinPause(!cin.paused); }
        return;
      }
      if (lb.el.hasAttribute("data-open")) {
        if (e.key === "Escape") lbClose();
        else if (e.key === "ArrowRight") lbGo(1);
        else if (e.key === "ArrowLeft") lbGo(-1);
      }
    });
    window.addEventListener("hashchange", route);
  }

  renderChrome();
  initPeek();
  buildLightbox();
  buildCinema();
  const pf = document.createElement("button");
  pf.className = "play-float"; pf.type = "button"; pf.setAttribute("data-play-float", "");
  pf.innerHTML = `${ICON.play}${L("放映", "Slideshow")}`;
  document.body.appendChild(pf);
  bind();
  route();
})();

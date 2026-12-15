/* Electronic Zine Book Studio (Flipin + WalkColor inspired) */
(function () {
  "use strict";
  const S = window.SITE;
  const P = Object.assign({}, S.photos);
  const bySlug = Object.fromEntries(S.series.map((s) => [s.slug, s]));
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = (zh, en) => `<span data-l="zh" lang="zh-Hans">${esc(zh)}</span><span data-l="en" lang="en">${esc(en ?? zh)}</span>`;
  const isZh = () => root.dataset.lang === "zh";
  const src = (id, size) => (String(id).startsWith("data:") ? id : `img/${id}_${size === "s" ? "s" : "m"}.webp`);

  const ICON = {
    sun: '<svg class="ic-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="ic-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  /* ---------- Shared sidebar chrome ---------- */
  function wordmark() {
    return `<a class="wordmark" href="index.html#/">${esc(S.meta.wordmark)}<small>${L(S.meta.sub_zh, S.meta.sub_en)}</small></a>`;
  }
  function annualCard() {
    const y = S.annualYears[0];
    const imgs = S.annual[y].slice(0, 4).map((id) => `<img src="${src(id, "s")}" alt="" decoding="async">`).join("");
    return `<a class="annual-card" href="index.html#/year/${y}">
      <span class="annual-card-collage" aria-hidden="true">${imgs}</span><span class="annual-card-scrim"></span>
      <span class="annual-card-top"><span class="annual-card-year">${y}</span><span class="annual-card-tag">${L("年度特辑", "Annual")}</span></span>
      <span class="annual-card-foot"><span class="annual-card-title">${L("光影选集", "Year in Light")}</span><span class="annual-card-arrow">→</span></span></a>`;
  }
  function seriesList() {
    let html = "", grp = null;
    for (const s of S.series) {
      if (!(s.count > 0)) continue;
      if (s.group_zh !== grp) { grp = s.group_zh; html += `<li class="grp">${L(s.group_zh, s.group_en)}</li>`; }
      html += `<li><a href="index.html#/s/${s.slug}"><span class="name">${L(s.zh, s.en)}</span><span class="n">${s.count}</span></a></li>`;
    }
    return `<ul class="series-list">${html}</ul>`;
  }
  function pagesNav() {
    return `<nav class="pages">
      <a href="index.html#/">${L("全部系列", "All series")}</a>
      <a href="index.html#/recent">${L("近期", "Recent")}</a>
      <a href="index.html#/map">${L("地图", "Map")}</a>
      <a href="index.html#/about">${L("关于", "About")}</a>
      <a class="studio-link" href="studio.html">${L("杂志封面工作室", "Cover studio")}</a>
      <a class="studio-link" href="zine.html" aria-current="page">${L("电子 Zine 小书", "Zine studio")}</a>
    </nav>`;
  }
  function footRow() {
    return `<div class="row"><span class="copyright">© ${new Date().getFullYear()} ${esc(S.meta.author)}</span>
      <span class="row-ctl"><button class="lang-switch" type="button" data-lang-toggle>${L("English", "中文")}</button>
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="切换明暗">${ICON.sun}${ICON.moon}</button></span></div>`;
  }
  function renderChrome() {
    $(".index").innerHTML = `${wordmark()}${annualCard()}
      <nav class="index-series"><a class="index-label" href="index.html#/">${L("系列", "Series")}</a><div class="index-scroll">${seriesList()}</div></nav>
      <div class="index-foot">${pagesNav()}${footRow()}</div>`;
    $(".topbar").innerHTML = `<div class="row">${wordmark()}<button type="button" class="menu-btn" data-side-open aria-label="菜单">${ICON.menu}</button></div>`;
    $(".side").innerHTML = `<div class="side-backdrop" data-side-close></div>
      <div class="side-panel"><div class="row">${wordmark()}<button type="button" class="menu-btn" data-side-close aria-label="关闭">${ICON.x}</button></div>
      ${annualCard()}${pagesNav()}<div>${seriesList()}</div>${footRow()}</div>`;
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-theme-toggle]")) {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem("theme", root.dataset.theme); } catch (_) {}
      } else if (e.target.closest("[data-lang-toggle]")) {
        root.dataset.lang = isZh() ? "en" : "zh";
        root.lang = isZh() ? "zh-Hans" : "en";
        try { localStorage.setItem("lang", root.dataset.lang); } catch (_) {}
      } else if (e.target.closest("[data-side-open]")) {
        $(".side").setAttribute("data-open", ""); root.classList.add("no-scroll");
      } else if (e.target.closest("[data-side-close]")) {
        $(".side").removeAttribute("data-open"); root.classList.remove("no-scroll");
      }
    });
  }

  /* ---------- Zine Schema & Constants ---------- */
  const ZINE_TPLS = [
    { id: "cover", label: "封面" },
    { id: "full", label: "满版出血" },
    { id: "air", label: "空气留白" },
    { id: "vertical", label: "竖排诗笺" },
    { id: "diptych", label: "双图对望" },
    { id: "polaroid", label: "拍立得拼贴" },
    { id: "contact", label: "三格胶片" },
    { id: "colophon", label: "封底版权" },
  ];
  const PAPERS = [
    { id: "cream", label: "棉白书纸", bg: "#f7f4ec" },
    { id: "snow", label: "雪白铜版", bg: "#ffffff" },
    { id: "kraft", label: "复古牛皮", bg: "#e7dcc8" },
    { id: "obsidian", label: "暗夜黑卡", bg: "#151517" },
  ];
  const DECORS = [
    { id: "none", label: "无装饰" },
    { id: "polka", label: "波点" },
    { id: "stamp", label: "邮戳" },
    { id: "tape", label: "胶带" },
    { id: "grid", label: "标尺线" },
  ];

  const STORAGE_KEY = "sserc_zines_v1";
  const zState = {
    zines: [],
    activeBookId: null,
    activePageIdx: 0,
    activeSlot: 0,
    view: "shelf",
    pickerSeries: S.series[0]?.slug || "",
    flipIdx: 0,
    saveTimer: null,
  };

  function uid() { return "z" + Math.random().toString(36).slice(2, 9); }
  function activeBook() { return zState.zines.find((b) => b.id === zState.activeBookId) || zState.zines[0]; }
  function activePage() {
    const b = activeBook();
    if (!b) return null;
    if (zState.activePageIdx >= b.pages.length) zState.activePageIdx = Math.max(0, b.pages.length - 1);
    return b.pages[zState.activePageIdx];
  }

  function makePage(tpl, photos, title, note, tag, opts) {
    const o = opts || {};
    return {
      id: uid(),
      tpl: tpl || "air",
      paper: o.paper || "cream",
      customBg: o.customBg || "",
      accent: o.accent || "#b45309",
      decor: o.decor || "none",
      font: o.font || "serif",
      vertical: !!o.vertical,
      photos: photos || [],
      title: title || "",
      note: note || "",
      tag: tag || "",
    };
  }

  function buildBookFromIds(title, sub, locTag, ids) {
    const pool = ids.slice(0, 12);
    const pick = (i) => pool[i % Math.max(1, pool.length)] || "";
    const pages = [
      makePage("cover", [pick(0)], title, sub, `ZINE NO.01 · ${locTag}`, { paper: "cream", accent: "#b45309" }),
      makePage("air", [pick(1)], "第一眼的光线", "在抵达的那个下午，风穿过山谷与街道，光线恰好落在安静的角落。", locTag, { paper: "snow", decor: "tape" }),
      makePage("vertical", [pick(2)], "慢下来的时刻", "不赶路，只是静静观看光影如何在地面移动。", locTag, { paper: "cream", vertical: true }),
      makePage("diptych", [pick(3), pick(4)], "远与近的对话", "一张留给辽阔的远景，一张留给触手可及的细节。", locTag, { paper: "cream", decor: "grid" }),
      makePage("full", [pick(5)], "无声的瞬间", "满版画面保留了当时空气里的全部重量。", locTag, { paper: "obsidian", accent: "#facc15" }),
      makePage("polaroid", [pick(6), pick(7)], "随手拍下的纪念", "像把刚冲洗好的相片随意夹进笔记本里。", locTag, { paper: "kraft", decor: "stamp" }),
      makePage("contact", [pick(8), pick(9), pick(10)], "", "", `CONTACT SHEET · ${locTag}`, { paper: "snow", font: "mono" }),
      makePage("colophon", [], title, `摄影 / 编排：${S.meta.author}\n地点：${locTag}\n制作于 电子 Zine 小书`, "FIN · COLOPHON", { paper: "cream" }),
    ];
    return {
      id: uid(),
      title,
      sub,
      createdAt: new Date().toISOString().slice(0, 10),
      pages,
    };
  }

  /* ---------- Persistence (/api/zines + localStorage fallback) ---------- */
  async function loadZines() {
    let loaded = null;
    try {
      const r = { ok: false };
      if (r.ok) {
        const j = await r.json();
        if (Array.isArray(j.zines) && j.zines.length) loaded = j.zines;
      }
    } catch (_) {}
    if (!loaded) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) loaded = parsed;
        }
      } catch (_) {}
    }
    if (!loaded) {
      const y = S.annualYears[0];
      const seedIds = (S.annual[y] || []).slice(0, 12);
      loaded = [buildBookFromIds(`${y} 光影行记`, "年度精选 · 私人电子 Zine 小书", `${y} ARCHIVE`, seedIds)];
    }
    zState.zines = loaded;
    zState.activeBookId = loaded[0]?.id || null;
  }

  function scheduleSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(zState.zines)); } catch (_) {}
    const st = $("#saveStatus");
    if (st) st.textContent = "保存中...";
    clearTimeout(zState.saveTimer);
    zState.saveTimer = setTimeout(async () => {
      try {
        const r = { ok: false };
        if (st) st.textContent = r.ok ? "已同步至 NAS" : "已保存本地";
      } catch (_) {
        if (st) st.textContent = "已保存本地";
      }
    }, 450);
  }

  const TPL_SLOTS = { cover: 1, full: 1, air: 1, vertical: 1, diptych: 2, polaroid: 2, contact: 3, colophon: 0 };
  function getSlotCrop(page, slotIdx) {
    if (!page) return { x: 50, y: 50, z: 1 };
    if (!Array.isArray(page.crops)) page.crops = [];
    const c = page.crops[slotIdx];
    if (!c || typeof c !== "object") {
      page.crops[slotIdx] = { x: 50, y: 50, z: 1 };
    } else {
      if (typeof c.x !== "number") c.x = 50;
      if (typeof c.y !== "number") c.y = 50;
      if (typeof c.z !== "number") c.z = 1;
    }
    return page.crops[slotIdx];
  }

  /* ---------- Zine Page HTML Renderer ---------- */
  function renderPageHtml(page, pageIndex, totalPages, size = "m", opts = {}) {
    const bgStyle = page.customBg ? `background:${esc(page.customBg)};` : "";
    const styleAttr = `style="--z-accent:${esc(page.accent || "#b45309")};${bgStyle}"`;
    const cls = `zp zp-tpl-${esc(page.tpl)} paper-${esc(page.paper)} font-${esc(page.font || "serif")}`;
    const loadAttr = opts.eager ? 'loading="eager" decoding="sync"' : 'loading="lazy"';
    const slotCount = TPL_SLOTS[page.tpl] ?? 1;
    const slotAttrs = (i) => {
      if (!opts.editorMode) return "";
      const act = opts.isActivePage && opts.activeSlot === i ? " is-active-slot" : "";
      return `data-photo-slot="${i}" data-slot-page="${pageIndex}" class="__SLOT_CLS__${act}"`;
    };
    const boxOpen = (i, baseCls) => {
      if (!opts.editorMode) return `<div class="${baseCls}">`;
      const act = opts.isActivePage && opts.activeSlot === i ? " is-active-slot" : "";
      const pill = slotCount >= 2 ? `<span class="slot-pill">图 ${i + 1}</span>` : "";
      return `<div class="${baseCls}${act}" data-photo-slot="${i}" data-slot-page="${pageIndex}">${pill}`;
    };
    const imgTag = (i) => {
      const pid = page.photos[i];
      if (!pid) return `<div class="zp-img" style="display:grid;place-items:center;font-size:2.4cqw;opacity:.45">点击选中后选上方照片</div>`;
      const u = (opts.urlMap && opts.urlMap[pid]) ? opts.urlMap[pid] : src(pid, size);
      const c = getSlotCrop(page, i);
      const imgStyle = `object-position:${c.x}% ${c.y}%;transform:scale(${c.z});transform-origin:${c.x}% ${c.y}%;`;
      return `<img class="zp-img" draggable="false" style="${imgStyle}" src="${esc(u)}" alt="" ${loadAttr}>`;
    };

    let decorHtml = "";
    if (page.decor === "polka") decorHtml = `<div class="zp-decor decor-polka"></div>`;
    else if (page.decor === "grid") decorHtml = `<div class="zp-decor decor-grid"></div>`;
    else if (page.decor === "stamp") decorHtml = `<div class="zp-stamp">${esc(page.tag || "ZINE")}</div>`;
    else if (page.decor === "tape") decorHtml = `<div class="zp-tape"></div>`;

    let body = "";
    if (page.tpl === "cover") {
      body = `<div class="zp-head-row"><span class="zp-tag">${esc(page.tag)}</span><span class="zp-tag">${esc(S.meta.author)}</span></div>
        ${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div>
        <div><h3 class="zp-title">${esc(page.title)}</h3><p class="zp-note" style="margin-top:1.8cqw">${esc(page.note)}</p></div>`;
    } else if (page.tpl === "full") {
      body = `${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div><div class="zp-scrim"></div>
        <div class="zp-overlay-txt"><span class="zp-tag">${esc(page.tag)}</span><h3 class="zp-title">${esc(page.title)}</h3><p class="zp-note">${esc(page.note)}</p></div>`;
    } else if (page.tpl === "air") {
      body = `${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div>
        <div class="zp-txt"><span class="zp-tag">${esc(page.tag)}</span><h3 class="zp-title">${esc(page.title)}</h3><p class="zp-note">${esc(page.note)}</p></div>`;
    } else if (page.tpl === "vertical") {
      const vCls = page.vertical !== false ? "zp-vert" : "";
      body = `${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div>
        <div class="zp-vert-col">
          <h3 class="zp-title ${vCls}">${esc(page.title)}</h3>
          <p class="zp-note ${vCls}">${esc(page.note)}</p>
        </div>`;
    } else if (page.tpl === "diptych") {
      body = `${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div>
        ${boxOpen(1, "zp-photo-box")}${imgTag(1)}</div>
        <div><h3 class="zp-title" style="font-size:4cqw">${esc(page.title)}</h3><p class="zp-note">${esc(page.note)}</p></div>`;
    } else if (page.tpl === "polaroid") {
      const showSecond = opts.editorMode || page.photos[1];
      body = `<div class="zp-pol-stack">
          ${boxOpen(0, "zp-pol")}${imgTag(0)}</div>
          ${showSecond ? `${boxOpen(1, "zp-pol zp-pol-2")}${imgTag(1)}</div>` : ""}
        </div>
        <div><span class="zp-tag">${esc(page.tag)}</span><h3 class="zp-title" style="font-size:4.4cqw;margin-top:1cqw">${esc(page.title)}</h3><p class="zp-note">${esc(page.note)}</p></div>`;
    } else if (page.tpl === "contact") {
      body = `<div class="zp-tag">${esc(page.tag || "CONTACT SHEET")}</div>
        ${boxOpen(0, "zp-photo-box")}${imgTag(0)}</div>
        ${boxOpen(1, "zp-photo-box")}${imgTag(1)}</div>
        ${boxOpen(2, "zp-photo-box")}${imgTag(2)}</div>`;
    } else if (page.tpl === "colophon") {
      body = `<span class="zp-tag">${esc(page.tag || "COLOPHON")}</span>
        <div class="zp-rule"></div>
        <h3 class="zp-title">${esc(page.title)}</h3>
        <p class="zp-note">${esc(page.note)}</p>`;
    }

    const num = pageIndex === 0 ? "COVER" : (pageIndex === totalPages - 1 && page.tpl === "colophon" ? "BACK" : String(pageIndex).padStart(2, "0"));
    return `<div class="${cls}" ${styleAttr}>${decorHtml}${body}<span class="zp-num">${num}</span></div>`;
  }

  /* ---------- WalkColor Smart Palette Extraction ---------- */
  function extractPalette(photoId) {
    const row = $("#smartSwatches");
    if (!row) return;
    row.innerHTML = `<span class="z-hint">智能取色：</span>`;
    if (!photoId) return;
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 24; c.height = 24;
        const ctx = c.getContext("2d");
        ctx.drawImage(im, 0, 0, 24, 24);
        const d = ctx.getImageData(0, 0, 24, 24).data;
        const buckets = {};
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] >> 5, g = d[i + 1] >> 5, b = d[i + 2] >> 5;
          const k = `${r},${g},${b}`;
          if (!buckets[k]) buckets[k] = { r: 0, g: 0, b: 0, n: 0 };
          buckets[k].r += d[i]; buckets[k].g += d[i + 1]; buckets[k].b += d[i + 2]; buckets[k].n++;
        }
        const top = Object.values(buckets).sort((a, b) => b.n - a.n).slice(0, 5);
        top.forEach((bk) => {
          const hex = "#" + [bk.r / bk.n, bk.g / bk.n, bk.b / bk.n].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "swatch-btn";
          btn.style.background = hex;
          btn.title = `设为点缀色 (${hex})`;
          btn.onclick = () => {
            const pg = activePage();
            if (!pg) return;
            pg.accent = hex;
            $("#accentColorInput").value = hex;
            scheduleSave();
            renderSpread();
          };
          row.appendChild(btn);
        });
      } catch (_) {}
    };
    im.src = src(photoId, "s");
  }

  /* ---------- Views ---------- */
  function switchView(v) {
    zState.view = v;
    $("#shelfView").hidden = v !== "shelf";
    $("#editorView").hidden = v !== "editor";
    $$(".zine-tabs [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    if (v === "shelf") renderShelf();
    else renderEditor();
  }

  function renderShelf() {
    const grid = $("#shelfGrid");
    grid.innerHTML = zState.zines.map((b) => {
      const cov = b.pages[0] || makePage("cover", [], b.title, b.sub, "");
      return `<article class="book-card">
        <div class="book-3d-wrap">
          <div class="book-3d" data-open-book="${esc(b.id)}">
            <div class="book-3d-inner">${renderPageHtml(cov, 0, b.pages.length, "s")}</div>
          </div>
        </div>
        <div class="book-meta">
          <h3>${esc(b.title)}</h3>
          <p>${b.pages.length} 页 · ${esc(b.createdAt || "")}</p>
        </div>
        <div class="book-actions">
          <button type="button" class="z-btn z-btn-primary" data-edit-book="${esc(b.id)}">排版编辑</button>
          <button type="button" class="z-btn" data-flip-book="${esc(b.id)}">3D 翻阅</button>
          <button type="button" class="z-btn" data-dup-book="${esc(b.id)}">复制</button>
          <button type="button" class="z-btn" data-del-book="${esc(b.id)}">删除</button>
        </div>
      </article>`;
    }).join("");

    grid.querySelectorAll("[data-open-book], [data-edit-book]").forEach((el) => {
      el.onclick = () => {
        zState.activeBookId = el.dataset.openBook || el.dataset.editBook;
        zState.activePageIdx = 0;
        switchView("editor");
      };
    });
    grid.querySelectorAll("[data-flip-book]").forEach((el) => {
      el.onclick = () => { zState.activeBookId = el.dataset.flipBook; openFlipbook(); };
    });
    grid.querySelectorAll("[data-dup-book]").forEach((el) => {
      el.onclick = () => {
        const orig = zState.zines.find((b) => b.id === el.dataset.dupBook);
        if (!orig) return;
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = uid();
        copy.title += " (副本)";
        copy.pages.forEach((p) => (p.id = uid()));
        zState.zines.unshift(copy);
        scheduleSave();
        renderShelf();
      };
    });
    grid.querySelectorAll("[data-del-book]").forEach((el) => {
      el.onclick = () => {
        if (zState.zines.length <= 1) return alert("书架至少保留一本小书");
        if (!confirm("确定从书架移除这本电子小书？（原照片不受影响）")) return;
        zState.zines = zState.zines.filter((b) => b.id !== el.dataset.delBook);
        if (zState.activeBookId === el.dataset.delBook) zState.activeBookId = zState.zines[0]?.id;
        scheduleSave();
        renderShelf();
      };
    });
  }

  /* ---------- Editor Rendering ---------- */
  function spreadPairFor(idx, total) {
    if (idx === 0) return [null, 0];
    const left = idx % 2 === 1 ? idx : idx - 1;
    const right = left + 1 < total ? left + 1 : null;
    return [left, right];
  }

  function renderSpread() {
    const b = activeBook();
    if (!b) return;
    const [li, ri] = spreadPairFor(zState.activePageIdx, b.pages.length);
    $("#spreadLabel").textContent = li === null
      ? `封面 · 共 ${b.pages.length} 页`
      : `跨页 P${String(li).padStart(2, "0")}${ri !== null ? ` – P${String(ri).padStart(2, "0")}` : ""} · 共 ${b.pages.length} 页`;

    const slotHtml = (idx, side) => {
      if (idx === null) return `<div class="spread-slot ${side}-slot"><div class="spread-blank">书脊左封</div></div>`;
      const pg = b.pages[idx];
      const isAct = zState.activePageIdx === idx;
      return `<div class="spread-slot ${side}-slot ${isAct ? "is-active" : ""}" data-select-page="${idx}">
        ${renderPageHtml(pg, idx, b.pages.length, "m", { editorMode: true, isActivePage: isAct, activeSlot: zState.activeSlot })}
      </div>`;
    };
    $("#spreadStage").innerHTML = slotHtml(li, "left") + slotHtml(ri, "right");

    // Drag-to-pan on photo slots + click-to-select exact slot
    $$("#spreadStage [data-photo-slot]").forEach((box) => {
      box.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const pIdx = parseInt(box.dataset.slotPage, 10);
        const sIdx = parseInt(box.dataset.photoSlot, 10);
        if (zState.activePageIdx !== pIdx || zState.activeSlot !== sIdx) {
          zState.activePageIdx = pIdx;
          zState.activeSlot = sIdx;
          renderEditorFields();
          renderPageStrip();
          $$("#spreadStage .spread-slot").forEach((sl) => {
            sl.classList.toggle("is-active", parseInt(sl.dataset.selectPage, 10) === pIdx);
          });
          $$("#spreadStage [data-photo-slot]").forEach((el) => {
            const match = parseInt(el.dataset.slotPage, 10) === pIdx && parseInt(el.dataset.photoSlot, 10) === sIdx;
            el.classList.toggle("is-active-slot", match);
          });
        }
        const pg = b.pages[pIdx];
        if (!pg || !pg.photos[sIdx]) return;
        const img = box.querySelector("img.zp-img");
        if (!img) return;
        const crop = getSlotCrop(pg, sIdx);
        const startX = e.clientX, startY = e.clientY;
        const origX = crop.x, origY = crop.y;
        const rect = box.getBoundingClientRect();
        let moved = false;
        box.setPointerCapture(e.pointerId);

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) < 3) return;
          moved = true;
          crop.x = Math.round(Math.max(0, Math.min(100, origX - (dx / Math.max(40, rect.width)) * 100)));
          crop.y = Math.round(Math.max(0, Math.min(100, origY - (dy / Math.max(40, rect.height)) * 100)));
          img.style.objectPosition = `${crop.x}% ${crop.y}%`;
          img.style.transformOrigin = `${crop.x}% ${crop.y}%`;
          $("#cropXInput").value = crop.x; $("#cropXVal").textContent = crop.x + "%";
          $("#cropYInput").value = crop.y; $("#cropYVal").textContent = crop.y + "%";
        };
        const onUp = () => {
          box.removeEventListener("pointermove", onMove);
          box.removeEventListener("pointerup", onUp);
          box.removeEventListener("pointercancel", onUp);
          if (moved) scheduleSave();
        };
        box.addEventListener("pointermove", onMove);
        box.addEventListener("pointerup", onUp);
        box.addEventListener("pointercancel", onUp);
      });
    });

    $$("#spreadStage [data-select-page]").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-photo-slot]")) return;
        zState.activePageIdx = parseInt(el.dataset.selectPage, 10);
        renderEditorFields();
        renderSpread();
        renderPageStrip();
      };
    });
  }

  function renderPageStrip() {
    const b = activeBook();
    if (!b) return;
    $("#pageStrip").innerHTML = b.pages.map((pg, i) => {
      const label = i === 0 ? "封面" : (i === b.pages.length - 1 && pg.tpl === "colophon" ? "封底" : `P${String(i).padStart(2, "0")}`);
      const thumb = pg.photos[0] ? `<img src="${src(pg.photos[0], "s")}" alt="">` : `<span style="font-size:10px;color:#78716c">${esc(pg.tpl)}</span>`;
      return `<button type="button" class="p-chip" data-chip-idx="${i}" aria-pressed="${zState.activePageIdx === i}">
        <span class="p-chip-box">${thumb}</span>
        <span>${label}</span>
      </button>`;
    }).join("");
    $$("#pageStrip [data-chip-idx]").forEach((el) => {
      el.onclick = () => {
        zState.activePageIdx = parseInt(el.dataset.chipIdx, 10);
        renderEditorFields();
        renderSpread();
        renderPageStrip();
      };
    });
  }

  function syncCropFields() {
    const pg = activePage();
    const maxSlots = pg ? (TPL_SLOTS[pg.tpl] ?? 1) : 1;
    if (maxSlots === 0) {
      $("#cropSec").hidden = true;
      $$(".slot-seg [data-slot]").forEach((b) => (b.hidden = true));
      return;
    }
    $("#cropSec").hidden = false;
    if (zState.activeSlot >= maxSlots) zState.activeSlot = 0;
    $$(".slot-seg [data-slot]").forEach((b) => {
      const idx = parseInt(b.dataset.slot, 10);
      b.hidden = idx >= maxSlots;
      b.setAttribute("aria-pressed", String(idx === zState.activeSlot));
    });
    const c = getSlotCrop(pg, zState.activeSlot);
    $("#cropSlotLabel").textContent = `照片位置与缩放（图 ${zState.activeSlot + 1}）`;
    $("#cropXInput").value = c.x; $("#cropXVal").textContent = c.x + "%";
    $("#cropYInput").value = c.y; $("#cropYVal").textContent = c.y + "%";
    $("#cropZInput").value = c.z; $("#cropZVal").textContent = Number(c.z).toFixed(2) + "x";
  }

  function renderEditorFields() {
    const b = activeBook();
    const pg = activePage();
    if (!b || !pg) return;
    $("#activeBookBadge").textContent = `正在排版：《${b.title}》（${b.pages.length} 页）`;
    $("#bookTitleInput").value = b.title;
    $("#bookSubInput").value = b.sub || "";
    $("#pageTitleInput").value = pg.title || "";
    $("#pageNoteInput").value = pg.note || "";
    $("#pageTagInput").value = pg.tag || "";
    $("#pageFontSel").value = pg.font || "serif";
    $("#inVerticalText").checked = !!pg.vertical;
    $("#accentColorInput").value = pg.accent || "#b45309";
    $("#customBgInput").value = pg.customBg || (PAPERS.find((p) => p.id === pg.paper)?.bg || "#f7f4ec");

    syncCropFields();

    $("#tplButtons").innerHTML = ZINE_TPLS.map((t) =>
      `<button type="button" data-tpl="${t.id}" aria-pressed="${pg.tpl === t.id}">${t.label}</button>`
    ).join("");
    $$("#tplButtons [data-tpl]").forEach((btn) => {
      btn.onclick = () => { pg.tpl = btn.dataset.tpl; scheduleSave(); renderEditorFields(); renderSpread(); renderPageStrip(); };
    });

    $("#paperButtons").innerHTML = PAPERS.map((p) =>
      `<button type="button" data-paper="${p.id}" aria-pressed="${pg.paper === p.id}">${p.label}</button>`
    ).join("");
    $$("#paperButtons [data-paper]").forEach((btn) => {
      btn.onclick = () => { pg.paper = btn.dataset.paper; pg.customBg = ""; scheduleSave(); renderEditorFields(); renderSpread(); };
    });

    $("#decorButtons").innerHTML = DECORS.map((d) =>
      `<button type="button" data-decor="${d.id}" aria-pressed="${(pg.decor || "none") === d.id}">${d.label}</button>`
    ).join("");
    $$("#decorButtons [data-decor]").forEach((btn) => {
      btn.onclick = () => { pg.decor = btn.dataset.decor; scheduleSave(); renderEditorFields(); renderSpread(); };
    });

    extractPalette(pg.photos[0]);
  }

  async function loadPickerPhotos(slug) {
    zState.pickerSeries = slug;
    const s = bySlug[slug];
    if (!s) return;
    let ids = s.photos.slice();
    try {
      const r = { ok: false };
      if (r.ok) {
        const j = await r.json();
        ids = j.items.map((it) => { P[it.id] = Object.assign(P[it.id] || {}, it); return it.id; });
      }
    } catch (_) {}
    $("#zinePhotoStrip").innerHTML = ids.map((id) =>
      `<button type="button" class="z-thumb" data-zpick="${id}"><img src="${src(id, "s")}" alt="" loading="lazy"></button>`
    ).join("");
    $$("#zinePhotoStrip [data-zpick]").forEach((btn) => {
      btn.onclick = () => {
        const pg = activePage();
        if (!pg) return;
        pg.photos[zState.activeSlot] = btn.dataset.zpick;
        scheduleSave();
        renderSpread();
        renderPageStrip();
        if (zState.activeSlot === 0) extractPalette(btn.dataset.zpick);
      };
    });
  }

  function renderEditor() {
    renderEditorFields();
    renderSpread();
    renderPageStrip();
    if ($("#zinePhotoStrip").children.length === 0 && zState.pickerSeries) {
      loadPickerPhotos(zState.pickerSeries);
    }
  }

  /* ---------- 3D Flipbook Reader ---------- */
  function openFlipbook() {
    const b = activeBook();
    if (!b) return;
    $("#flipBookTitle").textContent = b.title;
    const book = $("#flipBook");
    const sheets = [];
    // Pair pages into physical double-sided sheets: [0,1], [2,3], ...
    for (let i = 0; i < b.pages.length; i += 2) {
      const front = b.pages[i];
      const back = b.pages[i + 1] || makePage("colophon", [], "", "", "", { paper: front.paper });
      const sIdx = sheets.length;
      sheets.push(`<div class="flip-sheet" data-sheet="${sIdx}" style="z-index:${b.pages.length - sIdx}">
        <div class="flip-face front">${renderPageHtml(front, i, b.pages.length, "m")}</div>
        <div class="flip-face back">${renderPageHtml(back, i + 1, b.pages.length, "m")}</div>
      </div>`);
    }
    book.innerHTML = sheets.join("");
    zState.flipIdx = 0;
    updateFlipSheets();
    $("#flipOverlay").hidden = false;
    $$("#flipBook .flip-sheet").forEach((sh) => {
      sh.onclick = () => {
        const idx = parseInt(sh.dataset.sheet, 10);
        if (idx >= zState.flipIdx) flipStep(1);
        else flipStep(-1);
      };
    });
  }

  function updateFlipSheets() {
    const sheets = $$("#flipBook .flip-sheet");
    sheets.forEach((sh, i) => {
      const flipped = i < zState.flipIdx;
      sh.classList.toggle("flipped", flipped);
      sh.style.zIndex = flipped ? (10 + i) : (100 - i);
    });
    $("#flipCounter").textContent = `${zState.flipIdx} / ${sheets.length} 张书页`;
  }

  function flipStep(delta) {
    const total = $$("#flipBook .flip-sheet").length;
    zState.flipIdx = Math.max(0, Math.min(total, zState.flipIdx + delta));
    updateFlipSheets();
  }

  /* ---------- Print-Ready PDF & High-Res Spread PNG Export ---------- */
  async function printZinePdf() {
    const b = activeBook();
    if (!b) return;
    const btn = $("#printPdfBtn");
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "准备图片中..."; }

    const uniqueIds = [];
    const seen = new Set();
    for (const pg of b.pages) {
      for (const pid of (pg.photos || [])) {
        if (pid && !seen.has(pid)) { seen.add(pid); uniqueIds.push(pid); }
      }
    }

    const urlMap = {};
    const createdUrls = [];
    let done = 0;
    await Promise.all(uniqueIds.map(async (pid) => {
      if (String(pid).startsWith("data:")) {
        urlMap[pid] = pid;
      } else {
        try {
          let r = await fetch(src(pid, "l"));
          if (!r.ok) r = await fetch(src(pid, "m"));
          if (r.ok) {
            const blob = await r.blob();
            const objUrl = URL.createObjectURL(blob);
            urlMap[pid] = objUrl;
            createdUrls.push(objUrl);
          }
        } catch (_) {}
      }
      done++;
      if (btn) btn.textContent = `准备图片中 (${done}/${uniqueIds.length})...`;
    }));

    const withCrop = $("#inCropMarks").checked;
    const crops = withCrop
      ? `<span class="crop-mark crop-tl"></span><span class="crop-mark crop-tr"></span><span class="crop-mark crop-bl"></span><span class="crop-mark crop-br"></span>`
      : "";
    const pc = $("#printContainer");
    pc.innerHTML = b.pages.map((pg, i) =>
      `<div class="print-page ${withCrop ? "with-crop" : ""}">${crops}${renderPageHtml(pg, i, b.pages.length, "l", { eager: true, urlMap })}</div>`
    ).join("");
    pc.classList.add("is-preparing");

    const imgs = $$("img", pc);
    await Promise.all(imgs.map((im) => new Promise((resolve) => {
      const fin = () => {
        if (im.decode) im.decode().catch(() => {}).finally(resolve);
        else resolve();
      };
      if (im.complete && im.naturalWidth > 0) return fin();
      im.onload = fin;
      im.onerror = resolve;
    })));

    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 100)));
    if (btn) { btn.disabled = false; btn.textContent = oldTxt; }

    const cleanup = () => {
      pc.classList.remove("is-preparing");
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 60000);
  }

  function loadCanvasImg(id) {
    return new Promise((resolve) => {
      if (!id) return resolve(null);
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src(id, "l");
    });
  }

  function drawCoverFit(ctx, im, x, y, w, h, crop) {
    if (!im) { ctx.fillStyle = "rgba(128,128,128,0.18)"; ctx.fillRect(x, y, w, h); return; }
    const c = crop || { x: 50, y: 50, z: 1 };
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const sc = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (c.z || 1);
    const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
    const dx = x + (w - dw) * (c.x / 100);
    const dy = y + (h - dh) * (c.y / 100);
    ctx.drawImage(im, dx, dy, dw, dh);
    ctx.restore();
  }

  async function paintPageToCanvas(ctx, pg, ox, oy, pw, ph, idx, total) {
    const paperMap = { cream: ["#f7f4ec", "#1f1e1b"], snow: ["#ffffff", "#18181b"], kraft: ["#e7dcc8", "#2b2318"], obsidian: ["#151517", "#f4f2ed"] };
    const [defBg, fg] = paperMap[pg.paper] || paperMap.cream;
    ctx.save();
    ctx.beginPath(); ctx.rect(ox, oy, pw, ph); ctx.clip();
    ctx.fillStyle = pg.customBg || defBg;
    ctx.fillRect(ox, oy, pw, ph);
    const imgs = await Promise.all([0, 1, 2].map((i) => loadCanvasImg(pg.photos[i])));
    const pad = pw * 0.09;
    if (pg.tpl === "full") {
      drawCoverFit(ctx, imgs[0], ox, oy, pw, ph, getSlotCrop(pg, 0));
      const g = ctx.createLinearGradient(0, oy + ph * 0.5, 0, oy + ph);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.75)");
      ctx.fillStyle = g; ctx.fillRect(ox, oy + ph * 0.5, pw, ph * 0.5);
      ctx.fillStyle = "#ffffff"; ctx.font = `600 ${Math.round(pw * 0.052)}px "Microsoft YaHei", serif`;
      ctx.fillText(pg.title || "", ox + pad, oy + ph - pad * 1.4, pw - pad * 2);
      ctx.font = `400 ${Math.round(pw * 0.028)}px "Microsoft YaHei", sans-serif`;
      ctx.fillText(pg.note || "", ox + pad, oy + ph - pad * 0.85, pw - pad * 2);
    } else if (pg.tpl === "diptych") {
      drawCoverFit(ctx, imgs[0], ox + pad, oy + pad, pw - pad * 2, ph * 0.36, getSlotCrop(pg, 0));
      drawCoverFit(ctx, imgs[1], ox + pad, oy + pad + ph * 0.39, pw - pad * 2, ph * 0.36, getSlotCrop(pg, 1));
      ctx.fillStyle = fg; ctx.font = `600 ${Math.round(pw * 0.04)}px "Microsoft YaHei", serif`;
      ctx.fillText(pg.title || "", ox + pad, oy + ph - pad * 1.1, pw - pad * 2);
    } else if (pg.tpl === "contact") {
      for (let k = 0; k < 3; k++) drawCoverFit(ctx, imgs[k], ox + pad, oy + pad + k * (ph * 0.27), pw - pad * 2, ph * 0.24, getSlotCrop(pg, k));
    } else if (pg.tpl === "colophon") {
      ctx.fillStyle = fg; ctx.textAlign = "center";
      ctx.font = `600 ${Math.round(pw * 0.05)}px "Microsoft YaHei", serif`;
      ctx.fillText(pg.title || "", ox + pw / 2, oy + ph * 0.45, pw - pad * 2);
      ctx.font = `400 ${Math.round(pw * 0.028)}px "Microsoft YaHei", sans-serif`;
      ctx.fillText((pg.note || "").replace(/\n/g, " · "), ox + pw / 2, oy + ph * 0.54, pw - pad * 2);
    } else {
      drawCoverFit(ctx, imgs[0], ox + pad, oy + pad * 1.1, pw - pad * 2, ph * 0.66, getSlotCrop(pg, 0));
      if (pg.tpl === "polaroid" && imgs[1]) {
        drawCoverFit(ctx, imgs[1], ox + pw * 0.46, oy + ph * 0.36, pw * 0.42, ph * 0.36, getSlotCrop(pg, 1));
      }
      ctx.fillStyle = pg.accent || "#b45309"; ctx.font = `600 ${Math.round(pw * 0.025)}px sans-serif`;
      ctx.fillText(pg.tag || "", ox + pad, oy + ph * 0.81, pw - pad * 2);
      ctx.fillStyle = fg; ctx.font = `600 ${Math.round(pw * 0.048)}px "Microsoft YaHei", serif`;
      ctx.fillText(pg.title || "", ox + pad, oy + ph * 0.87, pw - pad * 2);
      ctx.font = `400 ${Math.round(pw * 0.028)}px "Microsoft YaHei", sans-serif`;
      ctx.fillText((pg.note || "").slice(0, 42), ox + pad, oy + ph * 0.92, pw - pad * 2);
    }
    ctx.fillStyle = fg; ctx.globalAlpha = 0.45; ctx.textAlign = "right";
    ctx.font = `500 ${Math.round(pw * 0.022)}px monospace`;
    ctx.fillText(idx === 0 ? "COVER" : String(idx).padStart(2, "0"), ox + pw - pad * 0.6, oy + ph - pad * 0.4);
    ctx.restore();
  }

  async function exportSpreadPng() {
    const b = activeBook();
    if (!b) return;
    const [li, ri] = spreadPairFor(zState.activePageIdx, b.pages.length);
    const canvas = document.createElement("canvas");
    canvas.width = 2400; canvas.height = 1600;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e5e2da"; ctx.fillRect(0, 0, 2400, 1600);
    if (li !== null) await paintPageToCanvas(ctx, b.pages[li], 0, 0, 1200, 1600, li, b.pages.length);
    if (ri !== null) await paintPageToCanvas(ctx, b.pages[ri], 1200, 0, 1200, 1600, ri, b.pages.length);
    const g = ctx.createLinearGradient(1176, 0, 1224, 0);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,0.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(1176, 0, 48, 1600);
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = `zine_${b.title}_spread_${Date.now()}.png`;
      a.href = url; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }, "image/png");
  }

  /* ---------- Event Wiring ---------- */
  function bindEvents() {
    $$(".zine-tabs [data-view]").forEach((b) => {
      b.onclick = () => switchView(b.dataset.view);
    });
    $("#openFlipBtn").onclick = openFlipbook;
    $("#flipCloseBtn").onclick = () => ($("#flipOverlay").hidden = true);
    $("#flipPrevBtn").onclick = () => flipStep(-1);
    $("#flipNextBtn").onclick = () => flipStep(1);
    document.addEventListener("keydown", (e) => {
      if ($("#flipOverlay").hidden) return;
      if (e.key === "Escape") $("#flipOverlay").hidden = true;
      else if (e.key === "ArrowLeft") flipStep(-1);
      else if (e.key === "ArrowRight") flipStep(1);
    });

    $("#quickLocSelect").innerHTML = S.series.map((s) => `<option value="${esc(s.slug)}">${esc(s.zh)} (${s.count}张)</option>`).join("");
    $("#pickerSeriesSel").innerHTML = S.series.map((s) => `<option value="${esc(s.slug)}">${esc(s.zh)}</option>`).join("");
    $("#pickerSeriesSel").onchange = (e) => loadPickerPhotos(e.target.value);

    $("#quickGenBtn").onclick = async () => {
      const slug = $("#quickLocSelect").value;
      const s = bySlug[slug];
      if (!s) return;
      let ids = s.photos.slice();
      try {
        const r = { ok: false };
        if (r.ok) { const j = await r.json(); ids = j.items.map((it) => it.id); }
      } catch (_) {}
      const book = buildBookFromIds(`${s.zh} · 旅途小书`, `${s.group_zh} · ${s.en}`, s.zh, ids);
      zState.zines.unshift(book);
      zState.activeBookId = book.id;
      zState.activePageIdx = 0;
      scheduleSave();
      switchView("editor");
    };

    $("#newBlankZineBtn").onclick = () => {
      const book = {
        id: uid(), title: "未命名电子小书", sub: "私人图文手账", createdAt: new Date().toISOString().slice(0, 10),
        pages: [makePage("cover", [], "未命名电子小书", "记录此刻的光线与心情", "ZINE ISSUE"), makePage("air", [], "第一页", "写下这段记忆...", "NOTE")],
      };
      zState.zines.unshift(book);
      zState.activeBookId = book.id;
      zState.activePageIdx = 0;
      scheduleSave();
      switchView("editor");
    };

    $$(".slot-seg [data-slot]").forEach((b) => {
      b.onclick = () => {
        zState.activeSlot = parseInt(b.dataset.slot, 10);
        syncCropFields();
        renderSpread();
      };
    });

    const updateCrop = (key, val, labelId, suffix) => {
      const pg = activePage();
      if (!pg) return;
      const c = getSlotCrop(pg, zState.activeSlot);
      c[key] = val;
      $(labelId).textContent = key === "z" ? Number(val).toFixed(2) + suffix : val + suffix;
      const box = $(`#spreadStage .is-active [data-photo-slot="${zState.activeSlot}"] img.zp-img`);
      if (box) {
        box.style.objectPosition = `${c.x}% ${c.y}%`;
        box.style.transform = `scale(${c.z})`;
        box.style.transformOrigin = `${c.x}% ${c.y}%`;
      }
      scheduleSave();
    };
    $("#cropXInput").oninput = (e) => updateCrop("x", parseInt(e.target.value, 10), "#cropXVal", "%");
    $("#cropYInput").oninput = (e) => updateCrop("y", parseInt(e.target.value, 10), "#cropYVal", "%");
    $("#cropZInput").oninput = (e) => updateCrop("z", parseFloat(e.target.value), "#cropZVal", "x");
    $("#resetCropBtn").onclick = () => {
      const pg = activePage();
      if (!pg) return;
      pg.crops = pg.crops || [];
      pg.crops[zState.activeSlot] = { x: 50, y: 50, z: 1 };
      syncCropFields();
      renderSpread();
      scheduleSave();
    };

    $("#zineLocalFile").onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const pg = activePage();
        if (!pg) return;
        pg.photos[zState.activeSlot] = ev.target.result;
        scheduleSave(); renderSpread(); renderPageStrip();
      };
      reader.readAsDataURL(f);
    };

    $("#prevSpreadBtn").onclick = () => {
      zState.activePageIdx = Math.max(0, zState.activePageIdx - 2);
      renderEditorFields(); renderSpread(); renderPageStrip();
    };
    $("#nextSpreadBtn").onclick = () => {
      const b = activeBook();
      if (!b) return;
      zState.activePageIdx = Math.min(b.pages.length - 1, zState.activePageIdx + 2);
      renderEditorFields(); renderSpread(); renderPageStrip();
    };

    $("#addPageBtn").onclick = () => {
      const b = activeBook();
      if (!b) return;
      const pg = makePage("air", [], "新的内页", "点击上方照片填入画面，或记录此刻的文字。", "PAGE NOTE");
      b.pages.splice(zState.activePageIdx + 1, 0, pg);
      zState.activePageIdx++;
      scheduleSave(); renderEditorFields(); renderSpread(); renderPageStrip();
    };
    $("#movePageLeftBtn").onclick = () => {
      const b = activeBook();
      if (!b || zState.activePageIdx <= 0) return;
      const i = zState.activePageIdx;
      [b.pages[i - 1], b.pages[i]] = [b.pages[i], b.pages[i - 1]];
      zState.activePageIdx = i - 1;
      scheduleSave(); renderEditorFields(); renderSpread(); renderPageStrip();
    };
    $("#movePageRightBtn").onclick = () => {
      const b = activeBook();
      if (!b || zState.activePageIdx >= b.pages.length - 1) return;
      const i = zState.activePageIdx;
      [b.pages[i], b.pages[i + 1]] = [b.pages[i + 1], b.pages[i]];
      zState.activePageIdx = i + 1;
      scheduleSave(); renderEditorFields(); renderSpread(); renderPageStrip();
    };
    $("#delPageBtn").onclick = () => {
      const b = activeBook();
      if (!b || b.pages.length <= 2) return alert("小书至少保留 2 页");
      b.pages.splice(zState.activePageIdx, 1);
      zState.activePageIdx = Math.max(0, zState.activePageIdx - 1);
      scheduleSave(); renderEditorFields(); renderSpread(); renderPageStrip();
    };

    $("#bookTitleInput").oninput = (e) => { activeBook().title = e.target.value; scheduleSave(); $("#activeBookBadge").textContent = `正在排版：《${e.target.value}》`; };
    $("#bookSubInput").oninput = (e) => { activeBook().sub = e.target.value; scheduleSave(); };
    $("#pageTitleInput").oninput = (e) => { activePage().title = e.target.value; scheduleSave(); renderSpread(); };
    $("#pageNoteInput").oninput = (e) => { activePage().note = e.target.value; scheduleSave(); renderSpread(); };
    $("#pageTagInput").oninput = (e) => { activePage().tag = e.target.value; scheduleSave(); renderSpread(); };
    $("#pageFontSel").onchange = (e) => { activePage().font = e.target.value; scheduleSave(); renderSpread(); };
    $("#inVerticalText").onchange = (e) => { activePage().vertical = e.target.checked; scheduleSave(); renderSpread(); };
    $("#accentColorInput").oninput = (e) => { activePage().accent = e.target.value; scheduleSave(); renderSpread(); };
    $("#customBgInput").oninput = (e) => { activePage().customBg = e.target.value; scheduleSave(); renderSpread(); };
    $("#clearCustomBgBtn").onclick = () => { activePage().customBg = ""; scheduleSave(); renderEditorFields(); renderSpread(); };
    $("#applyPaperAllBtn").onclick = () => {
      const b = activeBook(), cur = activePage();
      if (!b || !cur) return;
      b.pages.forEach((p) => { p.paper = cur.paper; p.customBg = cur.customBg; p.accent = cur.accent; });
      scheduleSave(); renderSpread();
    };

    $("#exportSpreadBtn").onclick = exportSpreadPng;
    $("#printPdfBtn").onclick = printZinePdf;
  }

  /* ---------- Boot ---------- */
  async function boot() {
    renderChrome();
    await loadZines();
    bindEvents();
    renderShelf();
  }
  boot();
})();

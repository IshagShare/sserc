/* Integrated Magazine Cover Studio powered by window.SITE + RAW parser + 10-photographer grading engine */
(function () {
  "use strict";
  const S = window.SITE;
  const P = Object.assign({}, S.photos);
  const bySlug = Object.fromEntries(S.series.map((s) => [s.slug, s]));
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = (zh, en) => `<span data-l="zh" lang="zh-Hans">${esc(zh)}</span><span data-l="en" lang="en">${esc(en ?? zh)}</span>`;
  const isZh = () => root.dataset.lang === "zh";
  const src = (id, size) => `img/${id}_${size === "s" ? "s" : "m"}.webp`;

  const ICON = {
    sun: '<svg class="ic-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="ic-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  /* ---------- shared sidebar chrome ---------- */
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
      html += `<li><a href="#series=${s.slug}" data-studio-series="${s.slug}"><span class="name">${L(s.zh, s.en)}</span><span class="n">${s.count}</span></a></li>`;
    }
    return `<ul class="series-list">${html}</ul>`;
  }
  function pagesNav() {
    return `<nav class="pages">
      <a href="index.html#/">${L("全部系列", "All series")}</a>
      <a href="index.html#/recent">${L("近期", "Recent")}</a>
      <a href="index.html#/map">${L("地图", "Map")}</a>
      <a href="index.html#/about">${L("关于", "About")}</a>
      <a class="studio-link" href="studio.html" aria-current="page">${L("杂志封面工作室", "Cover studio")}</a>
      <a class="studio-link" href="zine.html">${L("电子 Zine 小书", "Zine studio")}</a>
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
      } else if (e.target.closest("[data-studio-series]")) {
        e.preventDefault();
        const slug = e.target.closest("[data-studio-series]").dataset.studioSeries;
        $(".side").removeAttribute("data-open"); root.classList.remove("no-scroll");
        selectSeriesInStudio(slug, true);
      }
    });
  }

  /* ---------- Studio definitions ---------- */
  const TEMPLATES = [
    { id: "natgeo", label: "国家地理" },
    { id: "vogue", label: "VOGUE 时尚" },
    { id: "kinfolk", label: "Kinfolk 极简" },
    { id: "monocle", label: "Monocle 纪行" },
    { id: "astro", label: "星空探索" },
    { id: "popeye", label: "POPEYE 少年感", jp: true },
    { id: "brutus", label: "BRUTUS 竖排专题", jp: true },
    { id: "andpremium", label: "&Premium 空气感", jp: true },
  ];

  const PHOTOGRAPHER_META = {
    none: { name: "原片真实色彩", tag: "ORIGINAL" },
    fuji_air: { name: "日系空气感 · 富士胶片", tag: "日系空气感" },
    popeye_film: { name: "日杂街拍 · 复古胶片暖绿", tag: "日杂胶片暖绿" },
    thomas: { name: "托马斯 (Thomas看看世界)", tag: "雪山通透冷暖" },
    qingshan: { name: "B站青山摄影", tag: "青绿山水电影" },
    brookeholm: { name: "Brooke Holm", tag: "极简矿物几何" },
    hannes: { name: "Hannes Becker", tag: "德系暗调阿尔卑斯" },
    esseiva: { name: "Jennifer Esseiva", tag: "瑞士冷雾诗意" },
    jakob: { name: "Jakob Lilja-Ruiz", tag: "Portra 400 胶片" },
    zanini: { name: "Sara Zanini", tag: "意式暖阳画册" },
    samalive: { name: "samalive", tag: "都市电影质感" },
    adrian: { name: "Adrian Vila (aows)", tag: "极简黑白银盐" },
    thaddaeus: { name: "Thaddäus Biberauer", tag: "梦幻柔光童话" },
  };

  const RECIPES = {
    none: null,
    fuji_air: { exp: 0.14, con: -0.06, fade: 0.045, roll: 0.96, temp: -0.04, shad: [-0.01, 0.02, 0.04], high: [0.02, 0.025, 0.04], sat: 0.80, bloom: 0.18 },
    popeye_film: { exp: 0.06, con: 0.12, fade: 0.035, roll: 0.96, temp: 0.08, tint: -0.02, shad: [-0.02, 0.025, 0.01], high: [0.05, 0.03, -0.02], sat: 0.92, greenShift: [0.10, 0.75], vig: 0.14 },
    thomas: { exp: 0.08, con: 0.20, temp: -0.04, shad: [-0.03, 0.01, 0.05], high: [0.05, 0.02, -0.03], sat: 1.12, vig: 0.14 },
    qingshan: { exp: 0.02, con: 0.14, fade: 0.02, shad: [-0.03, 0.025, 0.03], high: [0.025, 0.02, -0.01], sat: 0.92, greenShift: [0.16, 0.72], vig: 0.16 },
    brookeholm: { exp: 0.12, con: 0.05, fade: 0.03, roll: 0.97, temp: 0.04, shad: [0.01, 0.01, 0.02], high: [0.03, 0.01, 0.0], sat: 0.78, blueFade: 0.65 },
    hannes: { exp: -0.08, con: 0.16, fade: 0.035, roll: 0.95, shad: [-0.03, 0.01, 0.04], high: [0.045, 0.03, -0.025], sat: 0.86, greenShift: [-0.14, 0.52], vig: 0.24 },
    esseiva: { exp: -0.04, con: 0.10, temp: -0.08, shad: [-0.03, 0.0, 0.05], high: [0.04, 0.01, 0.03], sat: 0.82, bloom: 0.14, vig: 0.18 },
    jakob: { exp: 0.09, con: -0.04, fade: 0.045, roll: 0.96, temp: 0.12, tint: 0.03, shad: [0.02, 0.01, -0.01], high: [0.05, 0.03, -0.03], sat: 0.94, greenShift: [-0.08, 0.65] },
    zanini: { exp: 0.08, con: 0.08, fade: 0.02, temp: 0.10, tint: 0.02, shad: [0.02, 0.0, -0.01], high: [0.05, 0.03, -0.02], sat: 1.02, greenShift: [-0.12, 0.72] },
    samalive: { exp: 0.02, con: 0.16, fade: 0.04, roll: 0.96, shad: [-0.03, 0.02, 0.04], high: [0.04, 0.02, -0.02], sat: 0.90, greenShift: [0.14, 0.68], vig: 0.20 },
    adrian: { exp: -0.04, con: 0.24, mono: [0.38, 0.48, 0.14], monoTint: [0.01, 0.008, 0.002], vig: 0.20 },
    thaddaeus: { exp: 0.06, con: -0.04, fade: 0.03, temp: 0.05, shad: [-0.01, 0.02, 0.03], high: [0.05, 0.03, 0.01], sat: 0.95, bloom: 0.24, vig: 0.12 },
  };

  const state = {
    activeId: null,
    img: null,
    photoMeta: { name: "", place: "", exifText: "", scene: "snow_alpine", recs: ["thomas", "hannes", "esseiva"], reason: "" },
    gradedCanvas: null,
    gradeTimer: null,
    style: "natgeo",
    filter: "thomas",
    intensity: 70,
    exp: 0, con: 0, sat: 0, temp: 0,
    masthead: "QILIAN GEOGRAPHIC",
    title: "海拔四千米：高原群峰的黄金黎明",
    sub: "雪山通透冷暖 · 高原地理影像档案",
    tag: "SPECIAL ISSUE",
    credit: "山山而川Sserc",
    zoom: 1, panX: 0, panY: 0,
    barcode: true,
    grain: true,
    copyVariant: 0,
  };

  const els = {
    groupTabs: $("#groupTabs"),
    seriesTabs: $("#seriesTabs"),
    pickerStrip: $("#pickerStrip"),
    styleButtons: $("#styleButtons"),
    activePhotoInfo: $("#activePhotoInfo"),
    rawBadge: $("#rawBadge"),
    recPills: $("#recPills"),
    aiStatusLine: $("#aiStatusLine"),
    aiRegenBtn: $("#aiRegenBtn"),
    inMasthead: $("#inMasthead"),
    inTitle: $("#inTitle"),
    inSub: $("#inSub"),
    inTag: $("#inTag"),
    inCredit: $("#inCredit"),
    inFilter: $("#inFilter"),
    inIntensity: $("#inIntensity"), valIntensity: $("#valIntensity"),
    inExp: $("#inExp"), valExp: $("#valExp"),
    inCon: $("#inCon"), valCon: $("#valCon"),
    inSat: $("#inSat"), valSat: $("#valSat"),
    inTemp: $("#inTemp"), valTemp: $("#valTemp"),
    inZoom: $("#inZoom"), valZoom: $("#valZoom"),
    inPanX: $("#inPanX"), valPanX: $("#valPanX"),
    inPanY: $("#inPanY"), valPanY: $("#valPanY"),
    inBarcode: $("#inBarcode"),
    inGrain: $("#inGrain"),
    canvas: $("#coverCanvas"),
    fileInput: $("#fileInput"),
    exportFormat: $("#exportFormat"),
    exportBtn: $("#exportBtn"),
    resetFrameBtn: $("#resetFrameBtn"),
    resetToneBtn: $("#resetToneBtn"),
    geminiKeyInput: $("#geminiKeyInput"),
  };

  /* ---------- RAW preview + EXIF parser ---------- */
  function parseExifMeta(bytes) {
    const meta = { orientation: 1, model: "", date: "" };
    try {
      let tiffOff = -1;
      if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
        let p = 2;
        while (p + 4 < Math.min(bytes.length, 65536)) {
          if (bytes[p] !== 0xFF) break;
          const mk = bytes[p + 1];
          if (mk === 0xDA) break;
          const len = (bytes[p + 2] << 8) | bytes[p + 3];
          if (mk === 0xE1 && bytes[p + 4] === 0x45 && bytes[p + 5] === 0x78) { tiffOff = p + 10; break; }
          p += 2 + len;
        }
      } else if ((bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2A) || (bytes[0] === 0x4D && bytes[1] === 0x4D && bytes[2] === 0x00)) {
        tiffOff = 0;
      }
      if (tiffOff < 0 || tiffOff + 8 >= bytes.length) return meta;
      const le = bytes[tiffOff] === 0x49;
      const u16 = (o) => le ? (bytes[o] | (bytes[o + 1] << 8)) : ((bytes[o] << 8) | bytes[o + 1]);
      const u32 = (o) => le
        ? (bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24)) >>> 0
        : ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
      const strAt = (o, cnt) => {
        let s = "";
        for (let i = 0; i < cnt - 1 && o + i < bytes.length; i++) {
          const c = bytes[o + i];
          if (c === 0) break;
          if (c >= 32 && c < 127) s += String.fromCharCode(c);
        }
        return s.trim();
      };
      const ifd0 = tiffOff + u32(tiffOff + 4);
      if (ifd0 + 2 >= bytes.length) return meta;
      const n = u16(ifd0);
      for (let i = 0; i < Math.min(n, 64); i++) {
        const e = ifd0 + 2 + i * 12;
        if (e + 12 > bytes.length) break;
        const tag = u16(e), cnt = u32(e + 4), val = u32(e + 8);
        if (tag === 0x0112) meta.orientation = u16(e + 8) || 1;
        if (tag === 0x0110 && cnt > 4 && tiffOff + val < bytes.length) meta.model = strAt(tiffOff + val, cnt);
        if (tag === 0x0132 && cnt > 4 && tiffOff + val < bytes.length) meta.date = strAt(tiffOff + val, cnt);
      }
    } catch (_) {}
    return meta;
  }

  function getJpegDims(bytes, start, end) {
    let p = start + 2;
    while (p + 8 < end) {
      if (bytes[p] !== 0xFF) break;
      const mk = bytes[p + 1];
      if (mk === 0xDA || mk === 0xD9) break;
      if (mk === 0xD8 || mk === 0x01 || (mk >= 0xD0 && mk <= 0xD7)) { p += 2; continue; }
      const len = (bytes[p + 2] << 8) | bytes[p + 3];
      if (mk >= 0xC0 && mk <= 0xC3 && p + 8 < end) {
        return { h: (bytes[p + 5] << 8) | bytes[p + 6], w: (bytes[p + 7] << 8) | bytes[p + 8] };
      }
      if (len < 2) break;
      p += 2 + len;
    }
    return { w: 0, h: 0 };
  }

  async function extractRawPreview(file) {
    const buf = await file.slice(0, Math.min(file.size, 20 * 1024 * 1024)).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const rawExif = parseExifMeta(bytes);
    let bestBlob = null, bestArea = 0, bestExif = rawExif;
    for (let i = 0; i < bytes.length - 4; i++) {
      if (bytes[i] === 0xFF && bytes[i + 1] === 0xD8 && bytes[i + 2] === 0xFF &&
          (bytes[i + 3] === 0xE1 || bytes[i + 3] === 0xE0 || bytes[i + 3] === 0xDB)) {
        const dims = getJpegDims(bytes, i, Math.min(bytes.length, i + 96000));
        if (dims.w >= 480 && dims.h >= 320) {
          let eoi = -1;
          for (let j = i + 20000; j < Math.min(bytes.length - 1, i + 8 * 1024 * 1024); j++) {
            if (bytes[j] === 0xFF && bytes[j + 1] === 0xD9) { eoi = j + 2; break; }
          }
          const end = eoi > i ? eoi : Math.min(bytes.length, i + 5 * 1024 * 1024);
          if (dims.w * dims.h > bestArea) {
            bestArea = dims.w * dims.h;
            const sub = bytes.subarray(i, end);
            bestBlob = new Blob([sub], { type: "image/jpeg" });
            const jExif = parseExifMeta(sub);
            if (!rawExif.model && jExif.model) bestExif.model = jExif.model;
            if (!rawExif.date && jExif.date) bestExif.date = jExif.date;
          }
          i = end - 2;
        }
      }
    }
    if (!bestBlob) throw new Error("未能从该 RAW 文件解析出内置预览图");
    return { blob: bestBlob, exif: bestExif };
  }

  /* ---------- Visual analysis & photographer matching ---------- */
  function analyzePhotoAndRecommend(img, label, exif, placeZh) {
    const c = document.createElement("canvas");
    c.width = 96; c.height = 96;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, 96, 96);
    const data = ctx.getImageData(0, 0, 96, 96).data;
    let sumLum = 0, blueCount = 0, greenCount = 0, earthWarmCount = 0, darkCount = 0, brightCount = 0;
    const N = 96 * 96;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumLum += lum;
      if (lum < 0.20) darkCount++;
      if (lum > 0.78) brightCount++;
      if (b > r + 0.06 && b > g) blueCount++;
      if (g > r + 0.04 && g > b + 0.04) greenCount++;
      if (r > g + 0.05 && g > b + 0.03) earthWarmCount++;
    }
    const darkRatio = darkCount / N, brightRatio = brightCount / N;
    const blueRatio = blueCount / N, greenRatio = greenCount / N, warmRatio = earthWarmCount / N;
    const isPortrait = img.naturalHeight > img.naturalWidth;
    const fn = ((label || "") + " " + (placeZh || "")).toLowerCase();

    let scene = "landscape", recs = ["thomas", "hannes", "qingshan"], reason = "自然风光画面，推荐通透冷暖或青绿电影色调";
    if (fn.includes("夜") || fn.includes("星") || fn.includes("北京") || fn.includes("成都") || fn.includes("重庆") || darkRatio > 0.55) {
      scene = darkRatio > 0.55 && blueRatio < 0.12 ? "night_city" : "astro_night";
      recs = ["samalive", "esseiva", "adrian"];
      reason = "暗调夜色/都市画幅，推荐 samalive 都市电影感或 Jennifer 冷调";
    } else if (fn.includes("人像") || fn.includes("生活") || (isPortrait && warmRatio > 0.2)) {
      scene = "portrait_fashion";
      recs = ["zanini", "thaddaeus", "jakob"];
      reason = "人像与日常纪实构图，推荐 Sara Zanini 意式暖阳或 Portra 400 胶片";
    } else if (fn.includes("冰川") || fn.includes("雪") || fn.includes("岗什卡") || fn.includes("牛心山") || (brightRatio > 0.35 && blueRatio > 0.15)) {
      scene = "snow_alpine";
      recs = ["thomas", "esseiva", "adrian"];
      reason = "高海拔雪峰晴空画面，高度契合托马斯雪山通透风格与瑞士冷雾色调";
    } else if (greenRatio > 0.25) {
      scene = "forest_meadow";
      recs = ["qingshan", "hannes", "thaddaeus"];
      reason = "青绿草甸与山林层次丰富，适合 B站青山青绿电影或 Hannes 德系暗调";
    } else if (fn.includes("张掖") || fn.includes("丹霞") || warmRatio > 0.35) {
      scene = "warm_earth";
      recs = ["jakob", "brookeholm", "zanini"];
      reason = "暖调大地与丹霞肌理突出，推荐 Jakob Portra 400 或 Brooke Holm 矿物极简";
    } else if (fn.includes("厦门") || fn.includes("湖") || blueRatio > 0.25) {
      scene = "coastal_aerial";
      recs = ["brookeholm", "zanini", "thomas"];
      reason = "清澈蓝调与水域构图，适合 Brooke Holm 极简矿物或意式暖阳对比";
    }
    return {
      name: label || "自定义照片",
      place: placeZh || "",
      exifText: [exif?.model, exif?.date].filter(Boolean).join(" · "),
      scene, recs, reason, isPortrait, avgLum: sumLum / N,
    };
  }

  /* ---------- Pixel-accurate color grading engine ---------- */
  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 + 1e-6)));
    return t * t * (3 - 2 * t);
  }
  function rebuildGradedLayer(maxDim = 1100) {
    if (!state.img) return;
    const s = Math.min(1, maxDim / Math.max(state.img.naturalWidth, state.img.naturalHeight));
    const w = Math.max(1, Math.round(state.img.naturalWidth * s));
    const h = Math.max(1, Math.round(state.img.naturalHeight * s));
    const off = document.createElement("canvas");
    off.width = w; off.height = h;
    const ctx = off.getContext("2d");
    ctx.drawImage(state.img, 0, 0, w, h);

    const recipe = RECIPES[state.filter];
    const intensity = state.intensity / 100;
    const hasBasic = state.exp !== 0 || state.con !== 0 || state.sat !== 0 || state.temp !== 0;

    if ((recipe && intensity > 0) || hasBasic) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const evMult = Math.pow(2, state.exp);
      const userCon = state.con / 100, userSat = 1 + state.sat / 100, userTemp = state.temp / 200;
      let blurData = null;
      if (recipe && recipe.bloom && intensity > 0) {
        const bc = document.createElement("canvas");
        bc.width = w; bc.height = h;
        const bctx = bc.getContext("2d");
        bctx.filter = "blur(8px)";
        bctx.drawImage(off, 0, 0);
        blurData = bctx.getImageData(0, 0, w, h).data;
      }
      const rExp = recipe ? Math.pow(2, recipe.exp || 0) : 1;
      const rTemp = recipe ? (recipe.temp || 0) : 0, rTint = recipe ? (recipe.tint || 0) : 0;
      const rCon = recipe ? (recipe.con || 0) : 0, rFade = recipe ? (recipe.fade || 0) : 0;
      const rRoll = recipe ? (recipe.roll || 1) : 1, rSat = recipe ? (recipe.sat ?? 1) : 1;
      const rVig = recipe ? (recipe.vig || 0) : 0, rBloom = recipe ? (recipe.bloom || 0) : 0;
      const shad = recipe?.shad || [0, 0, 0], high = recipe?.high || [0, 0, 0];
      const mono = recipe?.mono || null, monoTint = recipe?.monoTint || [0, 0, 0];
      const greenShift = recipe?.greenShift || null, blueFade = recipe?.blueFade || null;

      for (let i = 0; i < d.length; i += 4) {
        const or = d[i] / 255, og = d[i + 1] / 255, ob = d[i + 2] / 255;
        let r = or, g = og, b = ob;
        if (recipe && intensity > 0) {
          r *= rExp; g *= rExp; b *= rExp;
          if (rTemp !== 0 || rTint !== 0) {
            r *= (1 + rTemp * 0.4 + rTint * 0.15);
            g *= (1 - rTint * 0.3);
            b *= (1 - rTemp * 0.4 + rTint * 0.15);
          }
          if (blurData && rBloom > 0) {
            const br = blurData[i] / 255, bg = blurData[i + 1] / 255, bb = blurData[i + 2] / 255;
            r = r * (1 - rBloom) + (1 - (1 - Math.min(1, r)) * (1 - br)) * rBloom;
            g = g * (1 - rBloom) + (1 - (1 - Math.min(1, g)) * (1 - bg)) * rBloom;
            b = b * (1 - rBloom) + (1 - (1 - Math.min(1, b)) * (1 - bb)) * rBloom;
          }
          r = Math.max(0, Math.min(1, r)); g = Math.max(0, Math.min(1, g)); b = Math.max(0, Math.min(1, b));
          if (rCon !== 0) {
            r += rCon * Math.sin(2 * Math.PI * r) * -0.15;
            g += rCon * Math.sin(2 * Math.PI * g) * -0.15;
            b += rCon * Math.sin(2 * Math.PI * b) * -0.15;
          }
          if (rFade > 0 || rRoll < 1) {
            const span = rRoll - rFade;
            r = rFade + r * span; g = rFade + g * span; b = rFade + b * span;
          }
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          const ws = 1 - smoothstep(0.05, 0.55, lum), wh = smoothstep(0.45, 0.95, lum);
          r += ws * shad[0] + wh * high[0]; g += ws * shad[1] + wh * high[1]; b += ws * shad[2] + wh * high[2];
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b), satPx = mx - mn;
          if (satPx > 0.05) {
            const sGate = smoothstep(0.05, 0.18, satPx);
            if (greenShift && g > r && g > b) {
              const shift = greenShift[0] * sGate, sMult = 1 + (greenShift[1] - 1) * sGate;
              b += shift * 0.25; r -= shift * 0.15;
              const gl = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              r = gl + (r - gl) * sMult; g = gl + (g - gl) * sMult; b = gl + (b - gl) * sMult;
            }
            if (blueFade && b > r && b >= g) {
              const sMult = 1 + (blueFade - 1) * sGate;
              const bl = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              r = bl + (r - bl) * sMult; g = bl + (g - bl) * sMult; b = bl + (b - bl) * sMult;
            }
          }
          if (mono) {
            let m = Math.max(0, Math.min(1, r * mono[0] + g * mono[1] + b * mono[2]));
            m = Math.max(0, Math.min(1, m + 0.18 * Math.sin(2 * Math.PI * m) * -0.15));
            r = m + monoTint[0]; g = m + monoTint[1]; b = m + monoTint[2];
          } else if (rSat !== 1) {
            const gl = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            r = gl + (r - gl) * rSat; g = gl + (g - gl) * rSat; b = gl + (b - gl) * rSat;
          }
          if (rVig > 0) {
            const px = (i / 4) % w, py = Math.floor((i / 4) / w);
            const nx = (px - w / 2) / (w / 2), ny = (py - h / 2) / (h / 2);
            const vm = 1 - rVig * Math.max(0, Math.min(1, (nx * nx + ny * ny - 0.35) / 1.2));
            r *= vm; g *= vm; b *= vm;
          }
          r = or * (1 - intensity) + r * intensity;
          g = og * (1 - intensity) + g * intensity;
          b = ob * (1 - intensity) + b * intensity;
        }
        if (hasBasic) {
          r *= evMult; g *= evMult; b *= evMult;
          if (userTemp !== 0) { r *= (1 + userTemp * 0.45); b *= (1 - userTemp * 0.45); }
          r = Math.max(0, Math.min(1, r)); g = Math.max(0, Math.min(1, g)); b = Math.max(0, Math.min(1, b));
          if (userCon !== 0) {
            r += userCon * Math.sin(2 * Math.PI * r) * -0.18;
            g += userCon * Math.sin(2 * Math.PI * g) * -0.18;
            b += userCon * Math.sin(2 * Math.PI * b) * -0.18;
          }
          if (userSat !== 1) {
            const gl = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            r = gl + (r - gl) * userSat; g = gl + (g - gl) * userSat; b = gl + (b - gl) * userSat;
          }
        }
        d[i] = Math.max(0, Math.min(255, Math.round(r * 255)));
        d[i + 1] = Math.max(0, Math.min(255, Math.round(g * 255)));
        d[i + 2] = Math.max(0, Math.min(255, Math.round(b * 255)));
      }
      ctx.putImageData(imgData, 0, 0);
    }
    state.gradedCanvas = off;
  }
  function scheduleGradeAndDraw() {
    clearTimeout(state.gradeTimer);
    state.gradeTimer = setTimeout(() => { rebuildGradedLayer(); draw(els.canvas, 1); }, 20);
  }

  /* ---------- AI cover copy synthesizer ---------- */
  const COPY_BANK = {
    natgeo: {
      snow_alpine: [
        ["QILIAN GEOGRAPHIC", "雪线之上：风吹过高原冰川脊梁", "从黎明微光到日照金山的高原地理档案", "SPECIAL ISSUE"],
        ["ALPINE EXPEDITION", "高海拔晨光：群峰苏醒的瞬间", "冰雪脊线与山谷晨雾间的荒野探索实录", "FIELD REPORT"],
        ["PEAK & GLACIER", "极寒之境：四千米上的冰雪史诗", "云海翻涌与凛冽天际线之间的地理纪实", "WINTER ARCHIVE"],
        ["HIGHLAND ATLAS", "山脊线以北：沉默雪峰的四季更迭", "记录西部高原最纯粹的冰雪纹理与晨昏光影", "COLLECTOR ED."],
      ],
      forest_meadow: [
        ["QILIAN GEOGRAPHIC", "穿云破雾：群峰怀抱中的青绿山谷", "高空视角下的森林、草原与溪谷脉络", "AERIAL SPECIAL"],
        ["EARTH & VALLEY", "绿野山河：高原夏季的生机与秩序", "云杉林海、蜿蜒溪流与游牧草场的自然画卷", "NATURE REPORT"],
        ["WILD HIGHLANDS", "风过草甸：云影掠过青绿山坡", "在群山褶皱间记录高原最舒展的呼吸", "SUMMER ISSUE"],
        ["GEOGRAPHIC FIELD", "秘境森林：海拔三千米的夏日牧歌", "镜头深入山谷腹地，见证生命与山川共生", "FIELD EDITION"],
      ],
      warm_earth: [
        ["GEOGRAPHIC ATLAS", "赤陶与大河：西北高原的地质褶皱", "千万年风蚀岩壁与旷野交汇处的色彩诗篇", "GEOLOGY ISSUE"],
        ["TERRA WESTERN", "丹霞余晖：大地裂谷里的炽热肌理", "落日斜照下的红岩丘陵与苍茫丝路回响", "LANDSCAPE VOL."],
        ["DESERT & CANYON", "旷野行记：穿越荒原与彩色丘陵", "在风沙与光影雕刻出的大地线条中前行", "EXPEDITION"],
        ["SILK ROAD FIELD", "大漠孤烟与河谷红岩的时空对话", "以航拍与长焦重构西北大地的壮阔尺度", "SPECIAL REPORT"],
      ],
      portrait_fashion: [
        ["HUMAN & LAND", "高原阳光里的人间烟火与面孔", "成长瞬间与自然山河的温柔对话", "HUMANITY ISSUE"],
        ["PEOPLE OF WEST", "群山之下：小城光阴与真实表情", "定格高原日常中最松弛、最动人的微光", "PORTRAIT VOL."],
        ["LIVING ARCHIVE", "风与日光：行走在天地间的人们", "以纪实之眼记录平凡生活里的生命温度", "DOCUMENTARY"],
        ["STORYTELLER", "人间草木：镜头里的相逢与欢笑", "把山川作背景，留住不可复制的当下", "ANNUAL ISSUE"],
      ],
      coastal_aerial: [
        ["BLUE HORIZON", "蓝调水域：旷野湖泊与海岸线条", "天光水色交汇处的地理静谧时刻", "WATER ISSUE"],
        ["SHORE & SKY", "水天一色：镜面湖泊与海风回响", "在澄澈蓝调里感受大地最开阔的留白", "OCEAN & LAKE"],
        ["AZURE ATLAS", "湛蓝秘境：水岸边的时间静止时刻", "航拍与平视交织的水域地理视觉档案", "BLUE EDITION"],
        ["COASTAL FIELD", "风从水面来：波纹、礁石与远山", "记录每一道光线落入水面时的细微震颤", "FIELD REPORT"],
      ],
      default: [
        ["QILIAN GEOGRAPHIC", "山河行记：镜头里的西部光影档案", "摄影师眼中的自然地理与人文日常", "SPECIAL EDITION"],
        ["LIGHT & TERRAIN", "远方来信：跨越山海的视觉田野笔记", "在光影流转中重新认识我们脚下的大地", "ANNUAL ARCHIVE"],
        ["TERRA JOURNAL", "天地留白：高原与远方的四季切片", "从黎明到暮色，收藏每一帧真实山河", "ISSUE 2026"],
        ["FRONTIER GEO", "行者视界：山川、云雾与人间烟火", "用快门丈量海拔与经纬度的个人影像志", "COLLECTOR ED."],
      ],
    },
    vogue: {
      portrait_fashion: [
        ["VOGUE EDITORIAL", "风中的自然感：高原阳光与人物肖像", "自然底色与生命力交织的当代纪实大片", "COLLECTOR ISSUE"],
        ["VOGUE PORTRAIT", "日光叙事：无需修饰的纯粹瞬间", "在开阔天地间捕捉最具呼吸感的人物情绪", "SPRING / SUMMER"],
        ["VOGUE LIFE", "旷野诗意：把光影与微风穿在身上", "以时装画册的凝视重构日常人像美学", "NEW SEASON"],
        ["VOGUE CHINA", "真实即高级：镜头里的温柔与锋芒", "每一束自然光都是最好的秀场追光灯", "EDITION 2026"],
      ],
      warm_earth: [
        ["VOGUE TRAVEL", "日落荒野与胶片里的自由温度", "在开阔天地间捕捉最具松弛感的生活瞬间", "GOLDEN HOUR"],
        ["VOGUE ESCAPE", "金色地平线：驶向落日深处的公路美学", "尘土、余晖与极简线条构筑的旷野大片", "AUTUMN VOL."],
        ["VOGUE HORIZON", "赤色山丘：热烈大地的复古胶片质感", "在最原始的色彩里寻找摩登视觉张力", "STYLE ISSUE"],
        ["VOGUE JOURNEY", "向西而行：阳光雕刻出的时间轮廓", "一场关于远方、色彩与自由灵魂的视觉漫游", "SPECIAL ED."],
      ],
      snow_alpine: [
        ["VOGUE WINTER", "雪境极简：冷冽空气里的山峦轮廓", "冬日山巅的纯净光影与静谧力量", "WINTER EDITION"],
        ["VOGUE ALPINE", "银白之巅：高海拔的克制与锋利美学", "极寒光线下的高级灰调与立体山脊", "COUTURE ICE"],
        ["VOGUE NORDIC", "云端之上：风雪与晨曦的冷暖碰撞", "把宏大雪山拍成一幅静止的当代雕塑", "COLLECTOR VOL."],
        ["VOGUE SILENCE", "纯白留白：在四千米雪线听见风声", "冬日高原最具辨识度的冷调视觉宣言", "SEASON 2026"],
      ],
      default: [
        ["VOGUE CHINA", "光影画册：定格旅途里的高光时刻", "在自然与城市之间寻找克制的视觉张力", "EDITION 2026"],
        ["VOGUE VISUAL", "流动的盛宴：每一帧都是私人视觉大片", "以编辑部视角重新编排旅途中的惊艳瞬间", "ARCHIVE ISSUE"],
        ["VOGUE STYLE", "色度与轮廓：当山海成为天然布景", "纯粹构图与电影影调交汇的当代影像志", "SPECIAL VOL."],
        ["VOGUE ART", "凝视远方：光线落下的那一秒", "用极具个性的审美语言重塑个人摄影集", "ART EDITION"],
      ],
    },
    kinfolk: {
      portrait_fashion: [
        ["KINFOLK", "慢下来，在阳光与微风里散步", "无需修饰的日常时光与自然胶片质感", "ISSUE 14"],
        ["KINFOLK", "午后光线里，一次安静的相逢", "保留呼吸感与温度的克制人像记录", "VOLUME 52"],
        ["KINFOLK", "与风同行：高原草坡上的慢生活", "在辽阔背景前，让情绪自然而然地发生", "AUTUMN VOL."],
        ["KINFOLK", "温柔日常：把平凡时刻留成纸上诗", "柔和影调与细腻留白里的生活美学", "SLOW LIVING"],
      ],
      snow_alpine: [
        ["KINFOLK", "等待群峰慢慢苏醒的清晨", "凛冽空气里的远山、雪地与默契同行", "OUTDOOR LIFE"],
        ["KINFOLK", "雪山与热茶：高海拔的安静仪式感", "在纯白世界里找回内心最平静的节拍", "WINTER ISSUE"],
        ["KINFOLK", "远山如黛：冬日清晨的第一缕光", "用极简构图收藏雪峰沉默而温和的侧面", "QUIET NORTH"],
        ["KINFOLK", "山谷有雾：在雪线旁度过缓慢的一天", "不追赶风景，只安静等待光线抵达", "VOLUME 2026"],
      ],
      warm_earth: [
        ["KINFOLK", "公路尽头的落日余温与旷野诗意", "与自然同频呼吸的慢旅行记录", "SLOW TRAVEL"],
        ["KINFOLK", "夕阳落在山谷：大地色的温柔层次", "在温暖黄昏里写给远方的一封无字长信", "GOLDEN VOL."],
        ["KINFOLK", "荒原慢行：风吹过草尖与砂石的声音", "克制的暖调里藏着旅途最松弛的记忆", "EARTH ISSUE"],
        ["KINFOLK", "暮色四合：在开阔之地安放目光", "远离喧嚣，让自然纹理填满画幅的呼吸", "FIELD NOTES"],
      ],
      default: [
        ["KINFOLK", "光影留白：与自然相处的日常美学", "朴素、克制且富有温度的个人影像画册", "VOLUME 2026"],
        ["KINFOLK", "安静观看：一帧画面里的慢时间", "在留白与质感之间寻找最耐久的耐看度", "QUIET EDITION"],
        ["KINFOLK", "远行手记：收集路上的风、云与光线", "不喧哗、不堆砌，只留下最打动人心的瞬间", "JOURNAL NO.9"],
        ["KINFOLK", "四季流转：山海与小城的温柔注脚", "像翻阅一本纸质画册那样重温旧日旅途", "COLLECTOR VOL."],
      ],
    },
    monocle: {
      night_city: [
        ["MONOCLE", "流光都市：长夜车轨与建筑几何", "城市动脉的节奏感与深夜街角观察", "CITY REPORT"],
        ["MONOCLE", "不眠夜色：霓虹、高架与城市切面", "以冷静克制的镜头解码现代都市秩序", "NIGHT DISPATCH"],
        ["MONOCLE", "午夜巡游：在楼宇光影间读懂一座城", "建筑线条、灯火层次与流动的人群节拍", "URBAN ISSUE"],
        ["MONOCLE", "城中纪事：华灯初上时的街头映画", "兼具纪实锐度与电影质感的都市夜拍志", "ISSUE 198"],
      ],
      coastal_aerial: [
        ["MONOCLE", "海岸与湖岸：舒展的蓝调地平线", "城市边缘与自然水域之间的空间秩序", "DESIGN ISSUE"],
        ["MONOCLE", "水岸观察：海风、步道与明亮建筑", "清朗视野下的滨水生活与地理美学", "COASTAL BRIEF"],
        ["MONOCLE", "蓝色边界：从高空重绘湖海轮廓", "极简构图呈现水体与陆地的优雅交界", "TRAVEL REPORT"],
        ["MONOCLE", "岛屿与湖泊：慢节奏的水岸行旅", "记录蓝调时刻里最舒展的空间呼吸感", "SUMMER BRIEF"],
      ],
      default: [
        ["MONOCLE", "行旅观察：一座城与一片山的切面", "以冷静克制的纪实视角重构旅行记忆", "ISSUE 196"],
        ["MONOCLE", "公路手记：穿越山谷与城镇的视觉简报", "精准构图与通透影调记录真实在地风物", "ROAD DISPATCH"],
        ["MONOCLE", "在地风物：地理、建筑与日常的交叉点", "像国际期刊特派摄影师一样记录每一次出发", "GLOBAL BRIEF"],
        ["MONOCLE", "西部来信：山川尺度下的现代行旅志", "兼顾美学克制与纪实信息量的视觉专题", "ANNUAL REPORT"],
      ],
    },
    astro: {
      astro_night: [
        ["DISCOVERY", "零光害荒原上的银河守望", "高原夜空下直立天穹的璀璨星河", "NIGHT EDITION"],
        ["DISCOVERY", "深空来信：在雪峰之上仰望银心", "长曝光定格肉眼难见的星云与暗夜微光", "DEEP SPACE"],
        ["DISCOVERY", "暗夜漫游：星轨划过高原无人区", "在静谧午夜记录地球自转留下的光之轨迹", "ASTRO ARCHIVE"],
        ["DISCOVERY", "苍穹之下：流星、银河与沉默山影", "高海拔极致通透度下的宇宙级视觉现场", "COSMOS VOL."],
      ],
      snow_alpine: [
        ["DISCOVERY", "星辰与雪峰：无人之境的冰川拂晓", "突破高海拔夜色的极境探索视觉报告", "EXPEDITION"],
        ["DISCOVERY", "蓝调极境：黎明前最深邃的冰雪天际", "记录日出前二十分钟冰川与天光的冷峻对话", "POLAR LIGHT"],
        ["DISCOVERY", "高空探索：深入四千米雪域的视觉坐标", "极端海拔与纯净空气造就的震撼画幅", "FRONTIER VOL."],
        ["DISCOVERY", "山巅守夜：等待第一束光刺破寒夜", "从星光隐去到雪峰点亮的完整时刻", "FIELD MISSION"],
      ],
      default: [
        ["DISCOVERY", "追光者手记：当夜幕降临荒野与城市", "长曝光下肉眼难见的星轨与微光奇迹", "DEEP SPACE"],
        ["DISCOVERY", "探索未知：镜头指向最辽阔的天地边界", "以科学纪实般的锐利眼光捕捉自然奇观", "EXPLORER ED."],
        ["DISCOVERY", "光年之外与脚下山河的时空交汇", "在暗调与高光之间定格最具史诗感的瞬间", "SPECIAL ISSUE"],
        ["DISCOVERY", "极境光影：超越日常尺度的视觉现场", "每一次按下快门，都是对世界的新一次发现", "DISCOVERY 2026"],
      ],
    },
    popeye: {
      snow_alpine: [
        ["POPEYE", "冬の山と散歩：雪线旁的城市少年漫游", "City Boy 的冬日户外装备与雪山日常记录", "特集 · CITY BOY"],
        ["POPEYE", "山行きのスタイル：在四千米雪坡喝热咖啡", "凛冽空气与暖调胶片里的随性山野时刻", "ISSUE 928"],
        ["POPEYE", "SNOW & WALK：雪原上的街头感构图", "高反差复古印刷质感与轻松户外步调", "WINTER GUIDE"],
        ["POPEYE", "My Standard：冬日高原的十件随身好物", "不追赶风雪，只按自己的节奏出发", "SPECIAL ISSUE"],
      ],
      night_city: [
        ["POPEYE", "Tokyo-ish Night：午夜街角的霓虹漫步", "深夜便利店、立交桥与City Boy的城市切面", "CITY NIGHT"],
        ["POPEYE", "夜更かし散歩：城市灯光下的胶片抓拍", "复古暖绿影调里的真实街头呼吸感", "ISSUE 931"],
        ["POPEYE", "ALL NIGHT LONG：不眠街区的日常美学", "把普通夜晚拍成一本值得反复翻阅的杂志", "NIGHT REPORT"],
        ["POPEYE", "街の記憶：拐角路灯与晚风里的背影", "看似随性却暗藏秩序的街头摄影笔记", "CITY ISSUE"],
      ],
      default: [
        ["POPEYE", "日々の散歩：属于我的城市与山野漫游指南", "City Boy 风格的日常抓拍与胶片色彩记录", "特集 · 2026"],
        ["POPEYE", "GOOD PLACE：在平凡路口遇见好光线", "复古印刷质感与明快色块里的松弛瞬间", "ISSUE 930"],
        ["POPEYE", "A to Z：关于旅行、光线与自在生活的笔记", "不刻意摆拍，把真实的温度留给纸面", "SPECIAL VOL."],
        ["POPEYE", "MY FAVORITE：镜头里那些闪闪发光的日常", "随手定格的好心情与胶片颗粒感", "LIFE STYLE"],
      ],
    },
    brutus: {
      snow_alpine: [
        ["BRUTUS", "雪山という宇宙：在无人之境直面群峰", "深度专题 · 高海拔冰川与沉默山脊的视觉档案", "特集 · No.1024"],
        ["BRUTUS", "静寂の境界：冬日高原上的硬核美学", "严丝合缝的网格与竖排文字里的自然尺度", "SPECIAL ISSUE"],
        ["BRUTUS", "山の肖像：当第一束晨光切开寒夜", "以纸媒专题的严肃视角记录壮阔山河", "No.1028"],
        ["BRUTUS", "白と黒の美学：雪线之上最克制的构图", "超越风景照的当代影像叙事实验", "ARCHIVE VOL."],
      ],
      default: [
        ["BRUTUS", "旅の思想：一次关于远方与光线的深度专题", "从街头到旷野，重构私人视觉观察体系", "特集 · No.1026"],
        ["BRUTUS", "風景の解体：用竖排文字与留白重读山海", "兼具建筑秩序与人文温度的纸面摄影志", "SPECIAL ISSUE"],
        ["BRUTUS", "光と影の記録：那些值得被装订成册的瞬间", "克制、锐利且耐人寻味的编辑器视角", "No.1030"],
        ["BRUTUS", "世界の見方：如何拍出一张有故事的封面", "深度视觉专题 · 献给认真观看世界的人", "CULTURE VOL."],
      ],
    },
    andpremium: {
      snow_alpine: [
        ["&Premium", "静かな冬：在雪山与雾气里慢下来", "空气感低饱和影调与极致留白的冬日散步", "日々の美学"],
        ["&Premium", "冬の光と空気：窗外远山带来的安静时刻", "柔和清透的富士胶片质感与温柔日常", "ISSUE 138"],
        ["&Premium", "しろい朝：等待天色微亮的一杯热茶", "安静的奢华 · 把凛冽寒风拍出治愈呼吸感", "BETTER LIFE"],
        ["&Premium", "山のある暮らし：与辽阔自然相处的日常", "不喧哗的构图里藏着最耐久的平和", "QUIET ISSUE"],
      ],
      default: [
        ["&Premium", "心地よい時間：收集阳光、微风与温柔日常", "极致留白与空气感影调里的慢生活摄影集", "日々の美学"],
        ["&Premium", "光と暮らす：在平凡风景里发现微小诗意", "清冷原木与柔和胶片交织的治愈视觉", "ISSUE 140"],
        ["&Premium", "静かな旅：不赶路的下午与远处的云", "The guide to a better Life · 私人影像手记", "QUIET LIFE"],
        ["&Premium", "季節の便り：把这一刻的空气封存进纸张", "低饱和空气感 · 像翻阅画册般安静观看", "SPECIAL VOL."],
      ],
    },
  };

  async function regenerateCopyWithAI() {
    const tpl = state.style;
    const scene = state.photoMeta.scene || "default";
    const place = state.photoMeta.place;
    const pStyle = PHOTOGRAPHER_META[state.filter]?.name || "原片色彩";
    const geminiKey = els.geminiKeyInput.value.trim();

    if (geminiKey && state.img) {
      els.aiStatusLine.textContent = "正在调用 Gemini Vision 分析画面并生成专属文案...";
      try {
        const thumb = document.createElement("canvas");
        thumb.width = 512; thumb.height = Math.round(512 * state.img.naturalHeight / state.img.naturalWidth);
        thumb.getContext("2d").drawImage(state.img, 0, 0, thumb.width, thumb.height);
        const b64 = thumb.toDataURL("image/jpeg", 0.8).split(",")[1];
        const prompt = `你是一位顶级杂志封面艺术总监。请结合这张实拍照片（拍摄地：${place || "未知"}），为「${TEMPLATES.find((t) => t.id === tpl)?.label}」模板与「${pStyle}」风格，生成一组不同于「${state.title}」的全新中文杂志封面文案。返回纯JSON：{"masthead":"英文刊头(全大写)","title":"中文主标题(10-16字)","sub":"中文副标题(12-20字)","tag":"英文短徽标(2-3词)"}`;
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: b64 } }] }] }),
        });
        if (resp.ok) {
          const j = await resp.json();
          const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const m = txt.match(/\{[\s\S]*\}/);
          if (m) {
            const obj = JSON.parse(m[0]);
            state.masthead = obj.masthead || state.masthead;
            state.title = obj.title || state.title;
            state.sub = obj.sub || state.sub;
            state.tag = obj.tag || state.tag;
            syncInputs(); draw(els.canvas, 1);
            els.aiStatusLine.textContent = "已由 Gemini Vision 结合当前画面生成新文案";
            return;
          }
        }
      } catch (_) {}
    }

    const bank = COPY_BANK[tpl] || COPY_BANK.natgeo;
    // Combine scene-specific pool + default pool so every template always has >= 4-8 distinct variants
    const primary = bank[scene] || [];
    const fallback = bank.default || [];
    const list = primary.length >= 3 ? primary : [...primary, ...fallback];
    let nextIdx = (state.copyVariant + 1) % list.length;
    if (list.length > 1) {
      const candidateTitle = place ? `${place}：${list[nextIdx][1].replace(/^[^：]+：/, "")}` : list[nextIdx][1];
      if (candidateTitle === state.title) nextIdx = (nextIdx + 1) % list.length;
    }
    state.copyVariant = nextIdx;
    const [mast, rawTitle, rawSub, tag] = list[state.copyVariant];
    state.masthead = mast;
    state.title = place ? `${place}：${rawTitle.replace(/^[^：]+：/, "")}` : rawTitle;
    state.sub = `${PHOTOGRAPHER_META[state.filter]?.tag || "精选影调"} · ${rawSub}`;
    state.tag = tag;
    state.credit = [S.meta.author, place, state.photoMeta.exifText].filter(Boolean).join(" · ");
    syncInputs();
    draw(els.canvas, 1);
    els.aiStatusLine.textContent = `已生成第 ${state.copyVariant + 1}/${list.length} 套方案 · 「${TEMPLATES.find((t) => t.id === tpl)?.label}」×「${pStyle}」`;
  }

  /* ---------- Canvas cover renderer ---------- */
  function wrapLines(ctx, text, maxWidth) {
    const chars = Array.from(text || ""), lines = [];
    let cur = "";
    for (const ch of chars) {
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) { lines.push(cur); cur = ch; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function drawBarcode(ctx, x, y, w, h, light) {
    ctx.save();
    ctx.fillStyle = light ? "rgba(255,255,255,0.92)" : "rgba(20,20,20,0.88)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light ? "#111111" : "#ffffff";
    const bars = [3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2];
    let cx = x + 10;
    const bw = (w - 20) / bars.reduce((a, b) => a + b + 1, 0);
    bars.forEach((b, i) => { if (i % 2 === 0) ctx.fillRect(cx, y + 8, b * bw, h - 22); cx += (b + 1) * bw; });
    ctx.font = "600 13px monospace"; ctx.textAlign = "center";
    ctx.fillText("9 772026 121208", x + w / 2, y + h - 4);
    ctx.restore();
  }
  function drawJpBarcode(ctx, x, y, w, h, light, priceText) {
    ctx.save();
    ctx.fillStyle = light ? "rgba(255,255,255,0.94)" : "rgba(20,20,20,0.90)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light ? "#18181b" : "#ffffff";
    ctx.font = '600 13px "Microsoft YaHei", monospace';
    ctx.textAlign = "left";
    ctx.fillText(priceText || "定価 ¥980", x + 10, y + 17);
    const bars = [2, 1, 3, 1, 2, 2, 1, 4, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 4, 1, 2, 1, 2];
    let cx = x + 10;
    const bw = (w - 20) / bars.reduce((a, b) => a + b + 1, 0);
    bars.forEach((b, i) => { if (i % 2 === 0) ctx.fillRect(cx, y + 23, b * bw, h - 41); cx += (b + 1) * bw; });
    ctx.font = "600 12px monospace"; ctx.textAlign = "center";
    ctx.fillText("4 910176 080982", x + w / 2, y + h - 5);
    ctx.restore();
  }
  function drawVerticalText(ctx, text, x, y, fontSize, lineHeight, maxCharsPerCol, colStep, opts) {
    const o = opts || {};
    const chars = Array.from(text || "");
    ctx.save();
    ctx.font = o.font || `700 ${fontSize}px "Hiragino Sans", "Yu Gothic", "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let col = 0, row = 0;
    const rotChars = new Set(["「", "」", "『", "』", "（", "）", "—", "…", "：", "-", "–"]);
    for (const ch of chars) {
      if (ch === "\n") { col++; row = 0; continue; }
      const cx = x - col * colStep;
      const cy = y + row * lineHeight;
      if (o.shadow) {
        ctx.fillStyle = o.shadow;
        ctx.fillText(ch, cx + 2, cy + 2);
      }
      ctx.fillStyle = o.color || "#ffffff";
      if (rotChars.has(ch)) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      } else if (/[A-Za-z0-9]/.test(ch)) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(ch, cx, cy);
      }
      row++;
      if (row >= maxCharsPerCol) { col++; row = 0; }
    }
    ctx.restore();
    return col + (row > 0 ? 1 : 0);
  }
  let _grainPattern = null;
  function drawPaperGrain(ctx, w, h, alpha) {
    if (!_grainPattern) {
      const tile = document.createElement("canvas");
      tile.width = 256; tile.height = 256;
      const tctx = tile.getContext("2d");
      const img = tctx.createImageData(256, 256);
      const d = img.data;
      let seed = 1337;
      for (let i = 0; i < d.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 255;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      tctx.putImageData(img, 0, 0);
      _grainPattern = ctx.createPattern(tile, "repeat");
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = _grainPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  function draw(canvas, scale) {
    const W = 1200 * scale, H = 1600 * scale;
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.save(); ctx.scale(scale, scale);
    ctx.fillStyle = (state.style === "kinfolk" || state.style === "andpremium") ? "#f8f6f1" : "#111111";
    ctx.fillRect(0, 0, 1200, 1600);

    let fx = 0, fy = 0, fw = 1200, fh = 1600;
    if (state.style === "natgeo") { fx = 44; fy = 44; fw = 1112; fh = 1512; }
    else if (state.style === "kinfolk") { fx = 72; fy = 240; fw = 1056; fh = 1160; }
    else if (state.style === "popeye") { fx = 48; fy = 250; fw = 1104; fh = 1130; }
    else if (state.style === "andpremium") { fx = 86; fy = 264; fw = 920; fh = 1126; }

    const srcLayer = state.gradedCanvas || state.img;
    if (srcLayer) {
      ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip();
      const iw = srcLayer.width || srcLayer.naturalWidth, ih = srcLayer.height || srcLayer.naturalHeight;
      const baseScale = Math.max(fw / iw, fh / ih) * state.zoom;
      const dw = iw * baseScale, dh = ih * baseScale;
      const dx = fx + (fw - dw) / 2 + (state.panX / 100) * fw;
      const dy = fy + (fh - dh) / 2 + (state.panY / 100) * fh;
      ctx.drawImage(srcLayer, dx, dy, dw, dh);
      ctx.restore();
    }

    if (state.style === "natgeo") {
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 44; ctx.strokeRect(22, 22, 1156, 1556);
      const topG = ctx.createLinearGradient(0, fy, 0, fy + 380);
      topG.addColorStop(0, "rgba(0,0,0,0.62)"); topG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topG; ctx.fillRect(fx, fy, fw, 380);
      const botG = ctx.createLinearGradient(0, fy + fh - 480, 0, fy + fh);
      botG.addColorStop(0, "rgba(0,0,0,0)"); botG.addColorStop(1, "rgba(0,0,0,0.80)");
      ctx.fillStyle = botG; ctx.fillRect(fx, fy + fh - 480, fw, 480);

      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
      ctx.font = '700 84px Georgia, "Times New Roman", serif';
      ctx.fillText(state.masthead.toUpperCase(), 600, 158, 1020);
      ctx.fillStyle = "#facc15"; ctx.font = '600 28px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 600, 212, 980);
      ctx.textAlign = "right"; ctx.fillStyle = "#facc15"; ctx.font = "700 24px system-ui, sans-serif";
      ctx.fillText(state.tag, fx + fw - 36, fy + 48);
      ctx.textAlign = "left"; ctx.fillStyle = "#ffffff";
      ctx.font = '700 60px "Microsoft YaHei", "PingFang SC", sans-serif';
      const lines = wrapLines(ctx, state.title, 760);
      const startY = fy + fh - 110 - (lines.length - 1) * 74;
      lines.forEach((ln, idx) => ctx.fillText(ln, fx + 44, startY + idx * 74));
      ctx.fillStyle = "rgba(255,255,255,0.84)"; ctx.font = "500 24px system-ui, sans-serif";
      ctx.fillText(state.credit, fx + 44, fy + fh - 44, 760);
      if (state.barcode) drawBarcode(ctx, fx + fw - 186, fy + fh - 118, 150, 82, true);
    } else if (state.style === "vogue") {
      const topG = ctx.createLinearGradient(0, 0, 0, 420);
      topG.addColorStop(0, "rgba(0,0,0,0.58)"); topG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topG; ctx.fillRect(0, 0, 1200, 420);
      const botG = ctx.createLinearGradient(0, 1080, 0, 1600);
      botG.addColorStop(0, "rgba(0,0,0,0)"); botG.addColorStop(1, "rgba(0,0,0,0.80)");
      ctx.fillStyle = botG; ctx.fillRect(0, 1080, 1200, 520);
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
      ctx.font = '700 150px Didot, "Bodoni MT", Georgia, serif';
      ctx.fillText(state.masthead.toUpperCase(), 600, 195, 1100);
      ctx.textAlign = "left"; ctx.font = "700 26px system-ui, sans-serif";
      ctx.fillText(state.tag, 56, 260);
      ctx.font = '500 28px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 56, 304, 720);
      ctx.font = '700 62px "Microsoft YaHei", "PingFang SC", sans-serif';
      const lines = wrapLines(ctx, state.title, 840);
      const startY = 1480 - (lines.length - 1) * 76;
      lines.forEach((ln, idx) => ctx.fillText(ln, 56, startY + idx * 76));
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText(state.credit, 56, 1545, 860);
      if (state.barcode) drawBarcode(ctx, 995, 1465, 150, 82, true);
    } else if (state.style === "kinfolk") {
      ctx.fillStyle = "#1f1f1d"; ctx.textAlign = "center";
      ctx.font = '400 104px Georgia, "Times New Roman", serif';
      ctx.fillText(state.masthead.toUpperCase().split("").join(" "), 600, 150, 1060);
      ctx.font = "500 22px system-ui, sans-serif"; ctx.fillStyle = "#6b6860";
      ctx.fillText(`${state.tag}  ·  ${state.credit}`, 600, 200, 1000);
      ctx.textAlign = "left"; ctx.fillStyle = "#1f1f1d";
      ctx.font = '600 44px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillText(state.title, 72, 1472, 860);
      ctx.fillStyle = "#6b6860"; ctx.font = '400 25px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 72, 1522, 860);
      if (state.barcode) drawBarcode(ctx, 978, 1445, 150, 82, false);
    } else if (state.style === "monocle") {
      ctx.fillStyle = "#111111"; ctx.fillRect(0, 0, 1200, 210);
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(0, 210, 1200, 10);
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "left";
      ctx.font = '800 96px system-ui, "Helvetica Neue", sans-serif';
      ctx.fillText(state.masthead.toUpperCase(), 54, 134, 820);
      ctx.textAlign = "right"; ctx.fillStyle = "#f59e0b"; ctx.font = "700 26px monospace";
      ctx.fillText(state.tag, 1146, 92);
      ctx.fillStyle = "#d4d4d8"; ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText(state.credit, 1146, 136, 460);
      const botG = ctx.createLinearGradient(0, 1100, 0, 1600);
      botG.addColorStop(0, "rgba(0,0,0,0)"); botG.addColorStop(1, "rgba(0,0,0,0.84)");
      ctx.fillStyle = botG; ctx.fillRect(0, 1100, 1200, 500);
      ctx.textAlign = "left"; ctx.fillStyle = "#f59e0b"; ctx.font = '700 26px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 54, 1345, 920);
      ctx.fillStyle = "#ffffff"; ctx.font = '800 60px "Microsoft YaHei", sans-serif';
      const lines = wrapLines(ctx, state.title, 860);
      lines.forEach((ln, idx) => ctx.fillText(ln, 54, 1425 + idx * 72));
      if (state.barcode) drawBarcode(ctx, 995, 1465, 150, 82, true);
    } else if (state.style === "astro") {
      const topG = ctx.createLinearGradient(0, 0, 0, 360);
      topG.addColorStop(0, "rgba(4,8,20,0.78)"); topG.addColorStop(1, "rgba(4,8,20,0)");
      ctx.fillStyle = topG; ctx.fillRect(0, 0, 1200, 360);
      const botG = ctx.createLinearGradient(0, 1120, 0, 1600);
      botG.addColorStop(0, "rgba(4,8,20,0)"); botG.addColorStop(1, "rgba(4,8,20,0.88)");
      ctx.fillStyle = botG; ctx.fillRect(0, 1120, 1200, 480);
      ctx.strokeStyle = "rgba(148,163,184,0.45)"; ctx.lineWidth = 2; ctx.strokeRect(36, 36, 1128, 1528);
      ctx.fillStyle = "#e2e8f0"; ctx.textAlign = "center";
      ctx.font = "700 92px system-ui, sans-serif";
      ctx.fillText(state.masthead.toUpperCase(), 600, 148, 1020);
      ctx.fillStyle = "#38bdf8"; ctx.font = "600 24px monospace";
      ctx.fillText(state.tag + "  //  " + state.credit, 600, 194, 1000);
      ctx.textAlign = "left"; ctx.fillStyle = "#ffffff"; ctx.font = '700 58px "Microsoft YaHei", sans-serif';
      const lines = wrapLines(ctx, state.title, 820);
      const startY = 1465 - (lines.length - 1) * 72;
      lines.forEach((ln, idx) => ctx.fillText(ln, 68, startY + idx * 72));
      ctx.fillStyle = "#94a3b8"; ctx.font = '500 25px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 68, 1532, 820);
      if (state.barcode) drawBarcode(ctx, 980, 1455, 150, 82, true);
    } else if (state.style === "popeye") {
      // POPEYE City Boy lifestyle print: warm off-white paper header + bold red masthead + yellow特集 sticker + crisp caption bar
      ctx.fillStyle = "#faf8f3";
      ctx.fillRect(0, 0, 1200, 250);
      ctx.fillRect(0, 1380, 1200, 220);
      ctx.fillStyle = "#dc2626";
      ctx.textAlign = "left";
      ctx.font = '900 136px "Helvetica Neue", "Arial Black", system-ui, sans-serif';
      ctx.fillText((state.masthead || "POPEYE").toUpperCase(), 46, 170, 840);
      ctx.fillStyle = "#18181b";
      ctx.font = "700 20px system-ui, sans-serif";
      ctx.fillText("Magazine for City Boys", 52, 212);
      ctx.textAlign = "right";
      ctx.font = "700 22px monospace";
      ctx.fillText(state.tag || "特集 · CITY BOY", 1152, 86, 300);
      ctx.fillStyle = "#52525b";
      ctx.font = '600 20px "Microsoft YaHei", sans-serif';
      ctx.fillText("特別定価 ¥980", 1152, 122);
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(48, 236); ctx.lineTo(1152, 236); ctx.stroke();

      // Yellow特集 sticker badge overlapping top-right of photo
      ctx.save();
      ctx.translate(1042, 326);
      ctx.rotate(-0.06);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-104, -52, 208, 104);
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 3;
      ctx.strokeRect(-104, -52, 208, 104);
      ctx.fillStyle = "#18181b";
      ctx.textAlign = "center";
      ctx.font = '900 32px "Microsoft YaHei", sans-serif';
      ctx.fillText("特集号", 0, -4);
      ctx.font = "700 18px monospace";
      ctx.fillText("CITY STYLE", 0, 28);
      ctx.restore();

      // Photo frame thin border
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(fx, fy, fw, fh);

      // Bottom editorial headline & Japanese barcode
      ctx.textAlign = "left";
      ctx.fillStyle = "#18181b";
      ctx.font = '800 48px "Microsoft YaHei", "PingFang SC", sans-serif';
      const lines = wrapLines(ctx, state.title, 890);
      lines.slice(0, 2).forEach((ln, idx) => ctx.fillText(ln, 48, 1446 + idx * 58));
      ctx.fillStyle = "#52525b";
      ctx.font = '500 22px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 48, 1546, 890);
      ctx.fillStyle = "#71717a";
      ctx.font = "500 19px system-ui, sans-serif";
      ctx.fillText(state.credit, 48, 1578, 890);
      if (state.barcode) drawJpBarcode(ctx, 982, 1420, 170, 96, false, "定価 ¥980");
    } else if (state.style === "brutus") {
      // BRUTUS full-bleed dramatic editorial cover with vertical Japanese/Chinese typography
      const topG = ctx.createLinearGradient(0, 0, 0, 320);
      topG.addColorStop(0, "rgba(0,0,0,0.68)"); topG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topG; ctx.fillRect(0, 0, 1200, 320);
      const rightG = ctx.createLinearGradient(760, 0, 1200, 0);
      rightG.addColorStop(0, "rgba(0,0,0,0)"); rightG.addColorStop(1, "rgba(0,0,0,0.58)");
      ctx.fillStyle = rightG; ctx.fillRect(760, 0, 440, 1600);
      const botG = ctx.createLinearGradient(0, 1180, 0, 1600);
      botG.addColorStop(0, "rgba(0,0,0,0)"); botG.addColorStop(1, "rgba(0,0,0,0.82)");
      ctx.fillStyle = botG; ctx.fillRect(0, 1180, 1200, 420);

      // Condensed BRUTUS masthead
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.font = '900 132px "Arial Narrow", "Helvetica Neue", Impact, sans-serif';
      ctx.fillText((state.masthead || "BRUTUS").toUpperCase(), 54, 152, 820);
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(54, 178); ctx.lineTo(1146, 178); ctx.stroke();
      ctx.font = "700 22px monospace";
      ctx.fillStyle = "#f87171";
      ctx.fillText(state.tag || "特集 · No.1024", 54, 214);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillText("SPECIAL EDITION / ¥880", 1146, 214);

      // Vermilion vertical accent rule + vertical headline on right margin
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(1144, 272); ctx.lineTo(1144, 1080); ctx.stroke();
      drawVerticalText(ctx, state.title, 1078, 304, 58, 66, 12, 78, {
        color: "#ffffff",
        shadow: "rgba(0,0,0,0.65)",
        font: '700 58px "Hiragino Sans", "Yu Gothic", "Microsoft YaHei", sans-serif',
      });

      // Bottom-left editorial subhead & colophon
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = '600 28px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.sub, 54, 1488, 860);
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText(state.credit, 54, 1538, 860);
      if (state.barcode) drawJpBarcode(ctx, 976, 1448, 170, 96, true, "定価 ¥880");
    } else if (state.style === "andpremium") {
      // &Premium quiet-luxury air-filled margin + vertical margin caption
      ctx.fillStyle = "#1c1917";
      ctx.textAlign = "left";
      ctx.font = '400 108px Georgia, "Times New Roman", serif';
      ctx.fillText(state.masthead || "&Premium", 86, 158, 760);
      ctx.fillStyle = "#78716c";
      ctx.font = 'italic 24px Georgia, "Times New Roman", serif';
      ctx.fillText("The guide to a better Life", 92, 206);
      ctx.textAlign = "right";
      ctx.font = '500 21px "Microsoft YaHei", sans-serif';
      ctx.fillText(state.tag || "日々の美学", 1114, 156);
      ctx.fillStyle = "#a8a29e";
      ctx.font = "500 18px monospace";
      ctx.fillText("ISSUE 2026", 1114, 192);

      // Vertical poetic title in right breathing margin
      drawVerticalText(ctx, state.title, 1086, 300, 34, 44, 21, 50, {
        color: "#292524",
        font: '500 34px "Hiragino Mincho ProN", "Songti SC", "Microsoft YaHei", serif',
      });

      // Bottom quiet colophon
      ctx.textAlign = "left";
      ctx.fillStyle = "#292524";
      ctx.font = '500 28px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillText(state.sub, 86, 1456, 820);
      ctx.fillStyle = "#78716c";
      ctx.font = "400 21px system-ui, sans-serif";
      ctx.fillText(state.credit, 86, 1502, 820);
      if (state.barcode) drawJpBarcode(ctx, 944, 1426, 170, 96, false, "定価 ¥950");
    }
    if (state.grain) {
      const isJp = state.style === "popeye" || state.style === "brutus" || state.style === "andpremium";
      drawPaperGrain(ctx, 1200, 1600, isJp ? 0.07 : 0.045);
    }
    ctx.restore();
  }

  /* ---------- UI helpers ---------- */
  function renderStyleButtons() {
    els.styleButtons.innerHTML = "";
    TEMPLATES.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t.label;
      if (t.jp) b.className = "tpl-jp";
      b.setAttribute("aria-pressed", String(state.style === t.id));
      b.onclick = () => { state.style = t.id; renderStyleButtons(); regenerateCopyWithAI(); };
      els.styleButtons.appendChild(b);
    });
  }
  function renderRecommendations() {
    const meta = state.photoMeta;
    els.recPills.innerHTML = `<span>画面推荐：</span>`;
    (meta.recs || []).forEach((id) => {
      const p = PHOTOGRAPHER_META[id];
      if (!p) return;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = p.name.split(" ")[0];
      b.title = meta.reason;
      b.setAttribute("aria-pressed", String(state.filter === id));
      b.onclick = () => {
        state.filter = id; state.intensity = 70;
        syncInputs(); renderRecommendations(); scheduleGradeAndDraw(); regenerateCopyWithAI();
      };
      els.recPills.appendChild(b);
    });
  }
  function syncInputs() {
    els.inMasthead.value = state.masthead;
    els.inTitle.value = state.title;
    els.inSub.value = state.sub;
    els.inTag.value = state.tag;
    els.inCredit.value = state.credit;
    els.inFilter.value = state.filter;
    els.inIntensity.value = state.intensity; els.valIntensity.textContent = state.intensity + "%";
    els.inExp.value = state.exp; els.valExp.textContent = state.exp.toFixed(2) + " EV";
    els.inCon.value = state.con; els.valCon.textContent = state.con;
    els.inSat.value = state.sat; els.valSat.textContent = state.sat;
    els.inTemp.value = state.temp; els.valTemp.textContent = state.temp;
    els.inZoom.value = state.zoom; els.valZoom.textContent = Number(state.zoom).toFixed(2) + "x";
    els.inPanX.value = state.panX; els.valPanX.textContent = state.panX + "%";
    els.inPanY.value = state.panY; els.valPanY.textContent = state.panY + "%";
    els.inBarcode.checked = state.barcode;
    if (els.inGrain) els.inGrain.checked = state.grain;
  }

  function loadImage(url, label, exif, placeZh, tint, fallbackUrl) {
    els.activePhotoInfo.textContent = `正在加载高清原片：${placeZh || label}...`;
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      state.img = im;
      const meta = analyzePhotoAndRecommend(im, label, exif, placeZh);
      state.photoMeta = meta;
      state.filter = meta.recs[0] || "thomas";
      state.intensity = 70;
      state.exp = 0; state.con = 0; state.sat = 0; state.temp = 0;
      state.zoom = 1; state.panX = 0; state.panY = 0;
      els.activePhotoInfo.textContent = [placeZh || label, `${im.naturalWidth}×${im.naturalHeight}`, meta.exifText].filter(Boolean).join(" · ");
      if (tint) root.style.setProperty("--amb", tint);
      renderStyleButtons();
      renderRecommendations();
      regenerateCopyWithAI();
      rebuildGradedLayer();
      draw(els.canvas, 1);
    };
    im.onerror = () => {
      if (fallbackUrl && url !== fallbackUrl) {
        loadImage(fallbackUrl, label, exif, placeZh, tint, null);
      } else {
        els.activePhotoInfo.textContent = `照片加载失败，请确认本地服务正在运行或换一张重试`;
      }
    };
    im.src = url;
  }

  /* ---------- Archive category & series picker ---------- */
  let activeGroup = "__featured";
  let activeSeries = null;

  function renderGroupTabs() {
    const items = [["__featured", "年度精选", "Highlights"], ...S.groups.map((g) => [g.zh, g.zh, g.en])];
    els.groupTabs.innerHTML = items.map(([k, zh, en]) =>
      `<button type="button" data-grp="${esc(k)}" aria-pressed="${activeGroup === k}">${L(zh, en)}</button>`
    ).join("");
    els.groupTabs.querySelectorAll("[data-grp]").forEach((b) => {
      b.onclick = () => selectGroupInStudio(b.dataset.grp, true);
    });
  }

  function renderSeriesTabs() {
    if (activeGroup === "__featured") {
      els.seriesTabs.innerHTML = "";
      els.seriesTabs.style.display = "none";
      return;
    }
    els.seriesTabs.style.display = "flex";
    const list = S.series.filter((s) => s.group_zh === activeGroup);
    els.seriesTabs.innerHTML = list.map((s) =>
      `<button type="button" data-ser="${esc(s.slug)}" aria-pressed="${activeSeries === s.slug}">${L(s.zh, s.en)} (${s.count})</button>`
    ).join("");
    els.seriesTabs.querySelectorAll("[data-ser]").forEach((b) => {
      b.onclick = () => selectSeriesInStudio(b.dataset.ser, true);
    });
  }

  function markSidebarSeries(slug) {
    document.querySelectorAll("[data-studio-series]").forEach((a) => {
      if (a.dataset.studioSeries === slug) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function selectGroupInStudio(grp, autoPickFirst) {
    activeGroup = grp;
    if (grp === "__featured") {
      activeSeries = null;
      markSidebarSeries(null);
      renderGroupTabs();
      renderSeriesTabs();
      const ids = S.annual[S.annualYears[0]].slice(0, 24);
      renderPicker(ids);
      if (autoPickFirst && ids.length) selectArchivePhoto(ids[0]);
    } else {
      const list = S.series.filter((s) => s.group_zh === grp);
      if (list.length) selectSeriesInStudio(list[0].slug, autoPickFirst);
    }
  }

  async function selectSeriesInStudio(slug, autoPickFirst) {
    const s = bySlug[slug];
    if (!s) return;
    activeGroup = s.group_zh;
    activeSeries = slug;
    markSidebarSeries(slug);
    renderGroupTabs();
    renderSeriesTabs();
    let ids = s.photos.slice();
    try {
      const r = { ok: false };
      if (r.ok) {
        const j = await r.json();
        ids = j.items.map((it) => { P[it.id] = Object.assign(P[it.id] || {}, it); return it.id; });
      }
    } catch (_) {}
    renderPicker(ids);
    if (autoPickFirst && ids.length) selectArchivePhoto(s.cover && ids.includes(s.cover) ? s.cover : ids[0]);
  }

  function renderPicker(ids) {
    els.pickerStrip.innerHTML = ids.map((id) => {
      const s = bySlug[P[id]?.s] || { zh: "" };
      return `<button type="button" class="picker-item" data-pick="${id}" aria-pressed="${state.activeId === id}">
        <span class="thumb"><img src="${src(id, "s")}" alt="${esc(s.zh)}" loading="lazy"></span>
        <span>${esc(s.zh)}</span></button>`;
    }).join("");
    els.pickerStrip.querySelectorAll("[data-pick]").forEach((b) => {
      b.onclick = () => selectArchivePhoto(b.dataset.pick);
    });
  }

  async function selectArchivePhoto(id) {
    if (!id) return;
    let p = P[id];
    if (!p || !p.s) {
      try {
        const r = { ok: false };
        if (r.ok) { p = await r.json(); P[id] = p; }
      } catch (_) {}
    }
    if (!p) return;
    state.activeId = id;
    els.rawBadge.textContent = "";
    const s = bySlug[p.s] || { zh: p.zh || "" };
    els.pickerStrip.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pick === id)));
    loadImage(src(id, "l"), s.zh, { model: p.m, date: p.d ? p.d.slice(0, 7) : "" }, s.zh, p.t, src(id, "m"));
    history.replaceState(null, "", `#photo=${id}`);
  }

  /* ---------- Custom file (RAW / JPG / PNG) ---------- */
  async function handleCustomFile(file) {
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    const rawExts = new Set(["arw", "cr2", "cr3", "dng", "nef", "orf", "raf", "rw2"]);
    state.activeId = null;
    els.pickerStrip.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    if (rawExts.has(ext)) {
      els.rawBadge.textContent = `正在解析 RAW (${ext.toUpperCase()})...`;
      try {
        const { blob, exif } = await extractRawPreview(file);
        els.rawBadge.textContent = `RAW 已解析 · ${ext.toUpperCase()}`;
        loadImage(URL.createObjectURL(blob), file.name, exif, "", null);
      } catch (err) {
        els.rawBadge.textContent = `RAW 解析失败：${err.message}`;
      }
    } else if (file.type.startsWith("image/")) {
      els.rawBadge.textContent = "本地图片";
      const buf = await file.slice(0, 65536).arrayBuffer();
      const exif = parseExifMeta(new Uint8Array(buf));
      const reader = new FileReader();
      reader.onload = (e) => loadImage(e.target.result, file.name, exif, "", null);
      reader.readAsDataURL(file);
    }
  }

  /* ---------- Event bindings ---------- */
  function bind() {
    [[els.inMasthead, "masthead"], [els.inTitle, "title"], [els.inSub, "sub"], [els.inTag, "tag"], [els.inCredit, "credit"]].forEach(([el, k]) => {
      el.addEventListener("input", () => { state[k] = el.value; draw(els.canvas, 1); });
    });
    els.inFilter.addEventListener("change", () => {
      state.filter = els.inFilter.value;
      renderRecommendations(); scheduleGradeAndDraw(); regenerateCopyWithAI();
    });
    els.inIntensity.addEventListener("input", () => { state.intensity = parseInt(els.inIntensity.value, 10); els.valIntensity.textContent = state.intensity + "%"; scheduleGradeAndDraw(); });
    els.inExp.addEventListener("input", () => { state.exp = parseFloat(els.inExp.value); els.valExp.textContent = state.exp.toFixed(2) + " EV"; scheduleGradeAndDraw(); });
    els.inCon.addEventListener("input", () => { state.con = parseInt(els.inCon.value, 10); els.valCon.textContent = state.con; scheduleGradeAndDraw(); });
    els.inSat.addEventListener("input", () => { state.sat = parseInt(els.inSat.value, 10); els.valSat.textContent = state.sat; scheduleGradeAndDraw(); });
    els.inTemp.addEventListener("input", () => { state.temp = parseInt(els.inTemp.value, 10); els.valTemp.textContent = state.temp; scheduleGradeAndDraw(); });
    els.inZoom.addEventListener("input", () => { state.zoom = parseFloat(els.inZoom.value); els.valZoom.textContent = state.zoom.toFixed(2) + "x"; draw(els.canvas, 1); });
    els.inPanX.addEventListener("input", () => { state.panX = parseInt(els.inPanX.value, 10); els.valPanX.textContent = state.panX + "%"; draw(els.canvas, 1); });
    els.inPanY.addEventListener("input", () => { state.panY = parseInt(els.inPanY.value, 10); els.valPanY.textContent = state.panY + "%"; draw(els.canvas, 1); });
    els.inBarcode.addEventListener("change", () => { state.barcode = els.inBarcode.checked; draw(els.canvas, 1); });
    if (els.inGrain) els.inGrain.addEventListener("change", () => { state.grain = els.inGrain.checked; draw(els.canvas, 1); });
    els.resetToneBtn.addEventListener("click", () => { state.intensity = 70; state.exp = 0; state.con = 0; state.sat = 0; state.temp = 0; syncInputs(); scheduleGradeAndDraw(); });
    els.resetFrameBtn.addEventListener("click", () => { state.zoom = 1; state.panX = 0; state.panY = 0; syncInputs(); draw(els.canvas, 1); });
    els.aiRegenBtn.addEventListener("click", regenerateCopyWithAI);
    els.fileInput.addEventListener("change", (e) => handleCustomFile(e.target.files[0]));
    els.exportBtn.addEventListener("click", () => {
      const [mime, qStr, scaleStr] = els.exportFormat.value.split("|");
      rebuildGradedLayer(2400);
      const hi = document.createElement("canvas");
      draw(hi, parseFloat(scaleStr));
      rebuildGradedLayer(1100);
      const ext = mime === "image/png" ? "png" : (mime === "image/webp" ? "webp" : "jpg");
      hi.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = `cover_${state.style}_${state.filter}_${Date.now()}.${ext}`;
        a.href = url; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
      }, mime, parseFloat(qStr));
    });
  }

  /* ---------- Boot ---------- */
  async function loadFromHash() {
    const m = location.hash.match(/photo=([a-z0-9]+)/i);
    if (m) {
      const id = m[1];
      let p = P[id];
      if (!p) {
        try { const r = { ok: false }; if (r.ok) { p = await r.json(); P[id] = p; } } catch (_) {}
      }
      if (p) {
        if (p.s && bySlug[p.s]) await selectSeriesInStudio(p.s, false);
        else renderGroupTabs();
        await selectArchivePhoto(id);
        return;
      }
    }
    const first = S.annual[S.annualYears[0]][0];
    if (first && P[first]?.s) {
      await selectSeriesInStudio(P[first].s, false);
      await selectArchivePhoto(first);
    } else {
      selectGroupInStudio("__featured", true);
    }
  }
  renderChrome();
  bind();
  window.addEventListener("hashchange", loadFromHash);
  loadFromHash();
})();

/* ============================================================
   ORBIT — render any dataset as an explorable star map.
   No dependencies. No build step. Just open index.html.
   ============================================================ */

const DATASETS = {
  languages: {
    label: "Most-loved languages, 2026",
    rows: [
      { name: "TypeScript", category: "Web", value: 91 },
      { name: "Rust", category: "Systems", value: 89 },
      { name: "Python", category: "Data & ML", value: 87 },
      { name: "Go", category: "Systems", value: 82 },
      { name: "Swift", category: "Mobile", value: 78 },
      { name: "Kotlin", category: "Mobile", value: 75 },
      { name: "JavaScript", category: "Web", value: 74 },
      { name: "Zig", category: "Systems", value: 71 },
      { name: "Elixir", category: "Backend", value: 68 },
      { name: "SQL", category: "Data & ML", value: 66 },
      { name: "Ruby", category: "Backend", value: 58 },
      { name: "C++", category: "Systems", value: 63 },
      { name: "Julia", category: "Data & ML", value: 61 },
      { name: "Dart", category: "Mobile", value: 55 },
      { name: "PHP", category: "Backend", value: 47 },
      { name: "HTML/CSS", category: "Web", value: 69 },
    ],
  },
  orbitsSample: {
    label: "Solar system (literal orbits)",
    rows: [
      { name: "Mercury", category: "Inner", value: 38 },
      { name: "Venus", category: "Inner", value: 95 },
      { name: "Earth", category: "Inner", value: 100 },
      { name: "Mars", category: "Inner", value: 53 },
      { name: "Jupiter", category: "Outer", value: 1120 },
      { name: "Saturn", category: "Outer", value: 945 },
      { name: "Uranus", category: "Outer", value: 400 },
      { name: "Neptune", category: "Outer", value: 388 },
    ],
  },
  buildings: {
    label: "Tallest buildings on Earth",
    rows: [
      { name: "Burj Khalifa", category: "Middle East", value: 828 },
      { name: "Merdeka 118", category: "Asia", value: 679 },
      { name: "Shanghai Tower", category: "Asia", value: 632 },
      { name: "Abraj Al-Bait", category: "Middle East", value: 601 },
      { name: "Ping An Finance", category: "Asia", value: 599 },
      { name: "Lotte World Tower", category: "Asia", value: 555 },
      { name: "One World Trade", category: "Americas", value: 541 },
      { name: "Guangzhou CTF", category: "Asia", value: 530 },
      { name: "CITIC Tower", category: "Asia", value: 528 },
      { name: "Central Park Tower", category: "Americas", value: 472 },
      { name: "The Shard", category: "Europe", value: 310 },
      { name: "Torre Reforma", category: "Americas", value: 246 },
    ],
  },
};

const CATEGORY_COLORS = {};
const PALETTE = ["#e8b24d", "#d9667a", "#57c2b0", "#9d8ce8", "#7fb3e0", "#e0955f"];

const state = {
  currentKey: "languages",
  rows: [],
  selected: null,
  filter: "",
};

const svg = document.getElementById("sky");
const legendEl = document.getElementById("legend");
const detailPanel = document.getElementById("detail-panel");
const detailCategory = document.getElementById("detail-category");
const detailName = document.getElementById("detail-name");
const detailValueNum = document.getElementById("detail-value-num");
const detailBar = document.getElementById("detail-bar");
const detailClose = document.getElementById("detail-close");
const datasetSelect = document.getElementById("dataset-select");
const searchInput = document.getElementById("search-input");
const csvUpload = document.getElementById("csv-upload");
const uploadBtnText = document.getElementById("upload-btn-text");
const customOption = document.getElementById("custom-option");

const NS = "http://www.w3.org/2000/svg";
const CENTER = 500;

function colorForCategory(cat) {
  if (!CATEGORY_COLORS[cat]) {
    const idx = Object.keys(CATEGORY_COLORS).length % PALETTE.length;
    CATEGORY_COLORS[cat] = PALETTE[idx];
  }
  return CATEGORY_COLORS[cat];
}

function loadDataset(key) {
  state.currentKey = key;
  Object.keys(CATEGORY_COLORS).forEach((k) => delete CATEGORY_COLORS[k]);
  state.rows = DATASETS[key].rows.map((r, i) => ({ ...r, id: `s${i}` }));
  state.selected = null;
  renderSky();
  renderLegend();
  closeDetail();
}

function computeLayout(rows) {
  const categories = [...new Set(rows.map((r) => r.category))];
  const ringGap = 340 / Math.max(categories.length, 1);
  const ringFor = {};
  categories.forEach((c, i) => {
    ringFor[c] = 90 + ringGap * (i + 1);
  });

  const maxVal = Math.max(...rows.map((r) => r.value));
  const byCategory = {};
  rows.forEach((r) => {
    byCategory[r.category] = byCategory[r.category] || [];
    byCategory[r.category].push(r);
  });

  const positioned = [];
  Object.entries(byCategory).forEach(([cat, items]) => {
    const radius = ringFor[cat];
    const angleStep = (Math.PI * 2) / items.length;
    items.forEach((item, i) => {
      const angle = angleStep * i - Math.PI / 2;
      const x = CENTER + radius * Math.cos(angle);
      const y = CENTER + radius * Math.sin(angle);
      const norm = item.value / maxVal;
      const r = 6 + norm * 16;
      positioned.push({ ...item, x, y, r, radius, color: colorForCategory(cat) });
    });
  });

  return { positioned, categories, ringFor };
}

function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderSky() {
  svg.innerHTML = "";
  const content = el("g", { id: "sky-content" });
  applyZoomTransform(content, true);
  svg.appendChild(content);

  const { positioned, categories, ringFor } = computeLayout(state.rows);

  // orbit rings + labels
  categories.forEach((cat) => {
    const radius = ringFor[cat];
    content.appendChild(el("circle", { class: "orbit-ring", cx: CENTER, cy: CENTER, r: radius }));
    const label = el("text", {
      class: "orbit-label",
      x: CENTER + 4,
      y: CENTER - radius - 6,
    });
    label.textContent = cat;
    content.appendChild(label);
  });

  // faint links from center to each star (constellation feel)
  positioned.forEach((s) => {
    content.appendChild(el("line", { class: "star-link", x1: CENTER, y1: CENTER, x2: s.x, y2: s.y, opacity: 0.25 }));
  });

  // stars
  positioned.forEach((s, i) => {
    const group = el("g", {
      class: "star star-enter",
      tabindex: "0",
      role: "button",
      "aria-label": `${s.name}, ${s.category}, value ${s.value}`,
      "data-id": s.id,
    });
    if (!reduceMotion) {
      group.style.animationDelay = `${Math.min(i * 25, 600)}ms`;
    }

    const glow = el("circle", {
      class: "star-core",
      cx: s.x, cy: s.y, r: s.r,
      fill: s.color,
      opacity: 0.9,
    });
    group.appendChild(glow);

    const halo = el("circle", {
      cx: s.x, cy: s.y, r: s.r + 5,
      fill: s.color,
      opacity: 0.15,
    });
    group.insertBefore(halo, glow);

    const onRight = s.x >= CENTER;
    const label = el("text", {
      class: "star-name",
      x: onRight ? s.x + s.r + 6 : s.x - s.r - 6,
      y: s.y + 4,
      "text-anchor": onRight ? "start" : "end",
    });
    label.textContent = s.name;
    group.appendChild(label);

    group.addEventListener("click", () => selectStar(s));
    group.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectStar(s);
      }
    });
    group.addEventListener("mouseenter", (e) => showTooltip(s, e));
    group.addEventListener("mousemove", (e) => positionTooltip(e));
    group.addEventListener("mouseleave", hideTooltip);
    group.addEventListener("focus", (e) => showTooltip(s, e));
    group.addEventListener("blur", hideTooltip);

    content.appendChild(group);
  });

  applyFilter();
}

const tooltip = document.getElementById("tooltip");

function showTooltip(s, e) {
  tooltip.textContent = `${s.name} · ${s.value}`;
  tooltip.style.display = "block";
  positionTooltip(e);
}

function positionTooltip(e) {
  const pad = 14;
  let x = e.clientX ?? window.innerWidth / 2;
  let y = e.clientY ?? window.innerHeight / 2;
  tooltip.style.left = `${x + pad}px`;
  tooltip.style.top = `${y + pad}px`;
}

function hideTooltip() {
  tooltip.style.display = "none";
}

function renderLegend() {
  legendEl.innerHTML = "";
  Object.entries(CATEGORY_COLORS).forEach(([cat, color]) => {
    const item = document.createElement("div");
    item.className = "legend-item";
    const swatch = document.createElement("span");
    swatch.className = "legend-swatch";
    swatch.style.background = color;
    item.appendChild(swatch);
    item.appendChild(document.createTextNode(cat));
    legendEl.appendChild(item);
  });
}

function selectStar(s) {
  state.selected = s.id;
  document.querySelectorAll(".star").forEach((g) => {
    g.classList.toggle("is-active", g.dataset.id === s.id);
  });
  detailPanel.classList.add("has-selection");
  detailCategory.textContent = s.category;
  detailName.textContent = s.name;
  detailValueNum.textContent = s.value;
  const maxVal = Math.max(...state.rows.map((r) => r.value));
  requestAnimationFrame(() => {
    detailBar.style.width = `${(s.value / maxVal) * 100}%`;
  });
}

function closeDetail() {
  detailPanel.classList.remove("has-selection");
  detailCategory.textContent = "—";
  detailName.textContent = "Select a star";
  detailValueNum.textContent = "—";
  detailBar.style.width = "0%";
  document.querySelectorAll(".star").forEach((g) => g.classList.remove("is-active"));
}

function applyFilter() {
  const q = state.filter.trim().toLowerCase();
  document.querySelectorAll(".star").forEach((g) => {
    const id = g.dataset.id;
    const row = state.rows.find((r) => r.id === id);
    const match = !q || row.name.toLowerCase().includes(q);
    g.classList.toggle("is-dimmed", !match);
  });
}

/* ---------- CSV upload ---------- */

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const nameIdx = header.indexOf("name");
  const catIdx = header.indexOf("category");
  const valIdx = header.indexOf("value");

  if (nameIdx === -1 || catIdx === -1 || valIdx === -1) {
    throw new Error("CSV needs columns: name, category, value");
  }

  return lines.slice(1).filter(Boolean).map((line) => {
    const cols = line.split(",");
    return {
      name: cols[nameIdx]?.trim() ?? "Unnamed",
      category: cols[catIdx]?.trim() ?? "Uncategorized",
      value: parseFloat(cols[valIdx]) || 0,
    };
  });
}

csvUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const rows = parseCSV(ev.target.result);
      DATASETS.custom = { label: file.name, rows };
      customOption.disabled = false;
      customOption.textContent = file.name;
      datasetSelect.value = "custom";
      uploadBtnText.textContent = file.name;
      loadDataset("custom");
    } catch (err) {
      uploadBtnText.textContent = "Couldn't read that — try again";
    }
  };
  reader.readAsText(file);
});

/* ---------- controls ---------- */

datasetSelect.addEventListener("change", (e) => loadDataset(e.target.value));
searchInput.addEventListener("input", (e) => {
  state.filter = e.target.value;
  applyFilter();
});
detailClose.addEventListener("click", closeDetail);

/* ---------- ambient starfield background ---------- */

function initBackground() {
  const canvas = document.getElementById("bg-stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.floor((canvas.width * canvas.height) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.6,
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach((s) => {
      const twinkle = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201, 205, 232, ${0.15 + twinkle * 0.5})`;
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
  if (reduceMotion) draw(0);
}

/* ---------- zoom & pan ---------- */

const zoomState = { scale: 1, x: 0, y: 0 };
const MIN_SCALE = 0.6;
const MAX_SCALE = 3;

function applyZoomTransform(node, isNewContent) {
  const target = isNewContent ? node : document.getElementById("sky-content");
  if (!target) return;
  target.setAttribute(
    "transform",
    `translate(${zoomState.x} ${zoomState.y}) scale(${zoomState.scale})`
  );
}

function resetZoom() {
  zoomState.scale = 1;
  zoomState.x = 0;
  zoomState.y = 0;
  applyZoomTransform();
}

svg.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.0015;
    zoomState.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, zoomState.scale + delta));
    applyZoomTransform();
  },
  { passive: false }
);

let dragging = false;
let dragStart = { x: 0, y: 0 };

svg.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".star")) return; // let star clicks through
  dragging = true;
  dragStart = { x: e.clientX - zoomState.x, y: e.clientY - zoomState.y };
  svg.style.cursor = "grabbing";
});

window.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  zoomState.x = e.clientX - dragStart.x;
  zoomState.y = e.clientY - dragStart.y;
  applyZoomTransform();
});

window.addEventListener("pointerup", () => {
  dragging = false;
  svg.style.cursor = "grab";
});

document.getElementById("zoom-reset")?.addEventListener("click", resetZoom);

/* ---------- export as PNG ---------- */

function exportPNG() {
  const serializer = new XMLSerializer();
  const clone = svg.cloneNode(true);
  clone.setAttribute("width", "1000");
  clone.setAttribute("height", "1000");

  // The clone is rendered as a standalone image blob, isolated from the
  // page's stylesheet and CSS custom properties, so the rules that give
  // rings/links/labels their appearance need to be inlined here.
  const inlineStyle = el("style", {});
  inlineStyle.textContent = `
    .orbit-ring { fill: none; stroke: rgba(74, 78, 140, 0.35); stroke-width: 1; stroke-dasharray: 2 6; }
    .orbit-label { fill: #7c81ab; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.04em; text-transform: uppercase; }
    .star-link { stroke: rgba(74, 78, 140, 0.35); stroke-width: 1; }
    .star-name { fill: #c9cde8; font-family: 'JetBrains Mono', monospace; font-size: 10px; }
    .star.is-dimmed { opacity: 0.18; }
  `;
  clone.insertBefore(inlineStyle, clone.firstChild);

  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    const size = 1600;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0b0e1f";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    URL.revokeObjectURL(url);

    canvas.toBlob((blob) => {
      const link = document.createElement("a");
      link.download = `orbit-${state.currentKey}.png`;
      link.href = URL.createObjectURL(blob);
      link.click();
    });
  };
  img.src = url;
}

document.getElementById("export-png")?.addEventListener("click", exportPNG);

/* ---------- boot ---------- */

initBackground();
loadDataset(state.currentKey);
svg.style.cursor = "grab";

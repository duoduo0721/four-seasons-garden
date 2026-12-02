/* Four Seasons Garden — an original tiny gardening game.
   Offline, no network requests, no external assets. All art is drawn
   on canvas with code. Save lives in localStorage only. */
'use strict';

/* ---------------- data ---------------- */
const PLANTS = {
  tomato:     { name: 'Tomato',     icon: '🍅', seed: 6,  sell: 14, grow: 45, season: 'summer', color: '#e23b2e', leaf: '#2e7d32' },
  carrot:     { name: 'Carrot',     icon: '🥕', seed: 4,  sell: 9,  grow: 35, season: 'spring', color: '#f58220', leaf: '#43a047' },
  pumpkin:    { name: 'Pumpkin',    icon: '🎃', seed: 10, sell: 24, grow: 70, season: 'autumn', color: '#f28c13', leaf: '#2e7d32' },
  strawberry: { name: 'Strawberry', icon: '🍓', seed: 8,  sell: 18, grow: 50, season: 'spring', color: '#e91e63', leaf: '#388e3c' },
  corn:       { name: 'Corn',       icon: '🌽', seed: 7,  sell: 15, grow: 55, season: 'summer', color: '#f7c948', leaf: '#558b2f' },
  lettuce:    { name: 'Lettuce',    icon: '🥬', seed: 3,  sell: 7,  grow: 28, season: 'spring', color: '#7bc043', leaf: '#66bb6a' },
  sunflower:  { name: 'Sunflower',  icon: '🌻', seed: 5,  sell: 12, grow: 48, season: 'summer', color: '#ffbf00', leaf: '#33691e' },
  eggplant:   { name: 'Eggplant',   icon: '🍆', seed: 7,  sell: 16, grow: 52, season: 'summer', color: '#7b1fa2', leaf: '#2e7d32' },
  pepper:     { name: 'Pepper',     icon: '🌶️', seed: 6,  sell: 13, grow: 42, season: 'summer', color: '#d32f2f', leaf: '#43a047' },
  potato:     { name: 'Potato',     icon: '🥔', seed: 4,  sell: 10, grow: 40, season: 'autumn', color: '#b08954', leaf: '#558b2f' },
  watermelon: { name: 'Watermelon', icon: '🍉', seed: 12, sell: 28, grow: 75, season: 'summer', color: '#2e9e44', leaf: '#1b5e20' },
  rose:       { name: 'Rose',       icon: '🌹', seed: 9,  sell: 22, grow: 55, season: 'spring', color: '#ec407a', leaf: '#2e7d32' },
};
const PLANT_KEYS = Object.keys(PLANTS);
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_META = {
  spring: { label: 'Spring', icon: '🌱', sky: ['#bfe8f5', '#e8f7d8'], hill: '#8fce7d', tree: '#66bb6a', ground: '#a8d18d' },
  summer: { label: 'Summer', icon: '☀️', sky: ['#8fd4f7', '#fdf3c4'], hill: '#6fbf5a', tree: '#2e9e44', ground: '#8ecb6f' },
  autumn: { label: 'Autumn', icon: '🍂', sky: ['#f7cf9a', '#fdeeda'], hill: '#d9a05b', tree: '#e07b39', ground: '#c9a86a' },
  winter: { label: 'Winter', icon: '❄️', sky: ['#cfdce8', '#eef3f7'], hill: '#b9c9c9', tree: '#7d8c8c', ground: '#dce8e6' },
};
const WEATHERS = ['sunny', 'cloudy', 'rainy'];
const WEATHER_META = {
  sunny:  { label: 'Sunny',  icon: '☀️' },
  cloudy: { label: 'Cloudy', icon: '⛅' },
  rainy:  { label: 'Rainy',  icon: '🌧️' },
};
const DAY_SECONDS = 24;          // one game day in real seconds
const DAYS_PER_SEASON = 4;
const COLS = 6, ROWS = 4;
const GRID = { gx: 60, gy: 290, pw: 138, ph: 74, gap: 8 }; // shared by draw + clicks
const GOALS = [
  { id: 'harvest5',  text: 'Harvest 5 crops',            test: s => s.totalHarvested >= 5 },
  { id: 'earn200',   text: 'Earn 200 coins in total',    test: s => s.totalEarned >= 200 },
  { id: 'all12',     text: 'Grow one of every plant',    test: s => PLANT_KEYS.every(k => s.grownKinds[k]) },
  { id: 'season4',   text: 'Play through all 4 seasons', test: s => s.seasonsSeen.size >= 4 },
];

const params = new URLSearchParams(location.search);
const startSeason = SEASONS.includes(params.get('season')) ? params.get('season') : 'spring';
const demoMode = params.get('demo') !== '0';

/* ---------------- state ---------------- */
let state = null;
function freshState() {
  return {
    coins: 60, day: 1, season: startSeason, dayT: 0, weather: 'sunny',
    seeds: {}, harvest: {}, grownKinds: {}, seasonsSeen: [],
    totalHarvested: 0, totalEarned: 0, goalsDone: {},
    plots: Array.from({ length: COLS * ROWS }, () => ({ plant: null, stage: 0, progress: 0, water: 0, fed: false })),
    selectedSeed: 'tomato', tool: 'water', muted: false,
  };
}
function load() {
  try {
    const raw = localStorage.getItem('four-seasons-garden-save');
    if (raw) {
      const s = JSON.parse(raw);
      s.seasonsSeen = new Set(s.seasonsSeen || []);
      s.tool = 'water'; s.muted = !!s.muted;
      return s;
    }
  } catch (e) { /* fresh start */ }
  return null;
}
let lastSave = 0;
function save() {
  const now = Date.now();
  if (now - lastSave < 2000) return; // throttle: at most once per 2s
  lastSave = now;
  try {
    const s = Object.assign({}, state, { seasonsSeen: [...state.seasonsSeen] });
    localStorage.setItem('four-seasons-garden-save', JSON.stringify(s));
  } catch (e) { /* storage unavailable, game still works */ }
}
state = load() || freshState();
if (state.season && !SEASONS.includes(state.season)) state.season = 'spring';
state.seasonsSeen = new Set(state.seasonsSeen || [state.season]);
state.seasonsSeen.add(state.season);
if (demoMode && !load()) seedDemoGarden();

function seedDemoGarden() {
  // A lively starting garden: crops at every stage, for the first screenshot.
  const plan = [
    ['tomato', 3], ['carrot', 3], ['pumpkin', 2], ['strawberry', 3], ['corn', 1], ['lettuce', 2],
    ['sunflower', 3], ['eggplant', 2], ['pepper', 0], ['potato', 3], ['watermelon', 1], ['rose', 2],
    ['tomato', 2], ['carrot', 1], ['pumpkin', 3], ['strawberry', 1], ['corn', 3], ['lettuce', 3],
    ['sunflower', 1], ['eggplant', 3], ['pepper', 2], ['potato', 0], ['watermelon', 2], ['rose', 3],
  ];
  plan.forEach(([key, stage], i) => {
    const p = state.plots[i];
    p.plant = key; p.stage = stage;
    p.progress = stage === 3 ? 1 : stage / 3 + 0.1;
    p.water = stage === 3 ? 0.4 : 0.9;
  });
  PLANT_KEYS.forEach(k => { state.seeds[k] = 2; });
  state.seeds.tomato = 3; state.seeds.carrot = 3;
  state.harvest = { tomato: 2, strawberry: 1 };
  state.totalHarvested = 3;
}

/* ---------------- dom ---------------- */
const $ = id => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');
const tooltip = $('tooltip');
const toastEl = $('toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg; toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
}

/* ---------------- audio (tiny, optional) ---------------- */
let audioCtx = null;
function blip(freq, dur = 0.08, type = 'sine') {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* audio unavailable */ }
}

/* ---------------- growth ---------------- */
function seasonFactor(plantKey) {
  const best = PLANTS[plantKey].season;
  const idx = SEASONS.indexOf(state.season), bIdx = SEASONS.indexOf(best);
  const d = Math.min(Math.abs(idx - bIdx), 4 - Math.abs(idx - bIdx));
  return d === 0 ? 1.5 : d === 1 ? 1.0 : 0.6;
}
function tick(dt) {
  state.dayT += dt;
  if (state.dayT >= DAY_SECONDS) {
    state.dayT -= DAY_SECONDS;
    state.day++;
    if (state.day > DAYS_PER_SEASON) {
      state.day = 1;
      const ni = (SEASONS.indexOf(state.season) + 1) % 4;
      state.season = SEASONS[ni];
      state.seasonsSeen.add(state.season);
      toast(SEASON_META[state.season].icon + ' ' + SEASON_META[state.season].label + ' has arrived!');
    }
    state.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
    if (state.weather === 'rainy') {
      state.plots.forEach(p => { if (p.plant) p.water = 1; });
      toast('🌧️ Rain waters the whole garden!');
    }
  }
  for (const p of state.plots) {
    if (!p.plant || p.stage >= 3) continue;
    p.water = Math.max(0, p.water - dt * 0.02);
    const rate = (p.water > 0 ? 2 : 0.7) * seasonFactor(p.plant) * (p.fed ? 1.6 : 1) / PLANTS[p.plant].grow;
    p.progress += rate * dt;
    const stage = Math.min(3, Math.floor(p.progress * 4));
    if (stage > p.stage) { p.stage = stage; if (stage === 3) blip(880, 0.12, 'triangle'); }
  }
  checkGoals();
  save();
}
function checkGoals() {
  for (const g of GOALS) {
    if (!state.goalsDone[g.id] && g.test(state)) {
      state.goalsDone[g.id] = true;
      state.coins += 15;
      toast('🏆 Goal complete: ' + g.text + ' (+15 🪙)');
      blip(660, 0.1); setTimeout(() => blip(990, 0.14), 110);
    }
  }
}

/* ---------------- actions ---------------- */
function plotAt(mx, my) {
  const rect = canvas.getBoundingClientRect();
  const x = (mx - rect.left) * (canvas.width / rect.width);
  const y = (my - rect.top) * (canvas.height / rect.height);
  const { gx, gy, pw, ph, gap } = GRID;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const px = gx + c * (pw + gap), py = gy + r * (ph + gap);
    if (x >= px && x <= px + pw && y >= py && y <= py + ph) return { plot: state.plots[r * COLS + c], index: r * COLS + c, x: px, y: py, w: pw, h: ph };
  }
  return null;
}
function actOnPlot(hit) {
  const p = hit.plot;
  const tool = state.tool;
  if (tool === 'water') {
    if (!p.plant) { toast('Nothing planted here yet.'); return; }
    p.water = 1; blip(520, 0.07, 'sine'); toast('💧 Watered!');
  } else if (tool === 'seed') {
    if (p.plant) { toast('This bed is taken — shovel it first.'); return; }
    const key = state.selectedSeed, def = PLANTS[key];
    if ((state.seeds[key] || 0) <= 0) {
      if (state.coins < def.seed) { toast('Not enough coins for ' + def.name + ' seeds.'); return; }
      state.coins -= def.seed; state.seeds[key] = 0;
      toast('🛒 Bought a ' + def.name + ' seed for ' + def.seed + ' 🪙');
    } else state.seeds[key]--;
    p.plant = key; p.stage = 0; p.progress = 0; p.water = 0.4; p.fed = false;
    blip(440, 0.08); toast(def.icon + ' Planted ' + def.name + '!');
  } else if (tool === 'fertilizer') {
    if (!p.plant) { toast('Nothing planted here yet.'); return; }
    if (p.fed) { toast('Already fed — it is growing fast!'); return; }
    if (state.coins < 3) { toast('Fertilizer costs 3 🪙.'); return; }
    state.coins -= 3; p.fed = true; blip(600, 0.09, 'triangle');
    toast('🌿 Fertilized — growth boosted!');
  } else if (tool === 'harvest') {
    if (!p.plant) { toast('Nothing planted here yet.'); return; }
    if (p.stage < 3) { toast('Not ripe yet — wait for it to sparkle.'); return; }
    harvestPlot(p);
  } else if (tool === 'shovel') {
    if (!p.plant) { toast('This bed is already empty.'); return; }
    p.plant = null; p.stage = 0; p.progress = 0; p.water = 0; p.fed = false;
    blip(220, 0.08, 'square'); toast('⛏️ Bed cleared.');
  }
  renderSidebar(); save();
}
function harvestPlot(p) {
  const def = PLANTS[p.plant];
  state.harvest[p.plant] = (state.harvest[p.plant] || 0) + 1;
  state.totalHarvested++;
  state.grownKinds[p.plant] = true;
  p.plant = null; p.stage = 0; p.progress = 0; p.water = 0; p.fed = false;
  blip(880, 0.1, 'triangle'); setTimeout(() => blip(1170, 0.12, 'triangle'), 90);
  toast(def.icon + ' Harvested a ' + def.name + '! Sell it for ' + def.sell + ' 🪙');
  checkGoals(); renderSidebar(); save();
}

/* ---------------- sidebar ---------------- */
function renderSidebar() {
  $('coins').textContent = state.coins;
  $('harvest-count').textContent = state.totalHarvested;
  const grid = $('seed-grid'); grid.innerHTML = '';
  for (const key of PLANT_KEYS) {
    const d = PLANTS[key];
    const b = document.createElement('button');
    b.className = 'seed-card' + (state.selectedSeed === key && state.tool === 'seed' ? ' selected' : '');
    b.innerHTML = '<span class="ic">' + d.icon + '</span><span><span class="nm">' + d.name + '</span><br><span class="pr">🪙' + d.seed + ' · sells ' + d.sell + '</span></span><span class="own">×' + (state.seeds[key] || 0) + '</span>';
    b.title = d.name + ' — best in ' + SEASON_META[d.season].label + ', ' + d.grow + 's to grow';
    b.onclick = () => {
      state.selectedSeed = key; state.tool = 'seed';
      setTool('seed'); renderSidebar();
    };
    grid.appendChild(b);
  }
  const hg = $('harvest-grid'); hg.innerHTML = '';
  const kinds = Object.keys(state.harvest).filter(k => state.harvest[k] > 0);
  if (!kinds.length) hg.innerHTML = '<p class="empty">Nothing harvested yet — grow something!</p>';
  for (const k of kinds) {
    const chip = document.createElement('span');
    chip.className = 'harvest-chip';
    chip.textContent = PLANTS[k].icon + ' ' + PLANTS[k].name + ' ×' + state.harvest[k];
    hg.appendChild(chip);
  }
  const total = kinds.reduce((s, k) => s + state.harvest[k] * PLANTS[k].sell, 0);
  $('btn-sell').disabled = total <= 0;
  $('btn-sell').textContent = total > 0 ? '💰 Sell all harvest (+' + total + ' 🪙)' : '💰 Sell all harvest';
  const gl = $('goals'); gl.innerHTML = '';
  for (const g of GOALS) {
    const li = document.createElement('li');
    li.className = state.goalsDone[g.id] ? 'done' : '';
    li.textContent = (state.goalsDone[g.id] ? '✅ ' : '⬜ ') + g.text;
    gl.appendChild(li);
  }
}
function renderTopbar() {
  $('coins').textContent = state.coins;
  $('day-label').textContent = 'Day ' + state.day + ' · ' + SEASON_META[state.season].label;
  $('weather-label').textContent = WEATHER_META[state.weather].label;
  $('stat-weather').firstChild.textContent = WEATHER_META[state.weather].icon + ' ';
  document.querySelectorAll('#season-cal .season').forEach(el => {
    el.classList.toggle('active', el.dataset.season === state.season);
  });
  const seasonProgress = ((state.day - 1) + state.dayT / DAY_SECONDS) / DAYS_PER_SEASON;
  $('season-progress').firstElementChild.style.width = Math.round(seasonProgress * 100) + '%';
}
function setTool(t) {
  state.tool = t;
  document.querySelectorAll('.tool').forEach(el => el.classList.toggle('selected', el.dataset.tool === t));
  const labels = { water: '💧 Watering Can', seed: '🌰 ' + PLANTS[state.selectedSeed].name + ' Seed', fertilizer: '🌿 Fertilizer', harvest: '🧺 Harvest Basket', shovel: '⛏️ Shovel' };
  $('hand-label').textContent = labels[t];
  renderSidebar();
}

/* ---------------- canvas rendering ---------------- */
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
let clouds = [{ x: 80, y: 60, s: 1 }, { x: 420, y: 40, s: 0.7 }, { x: 700, y: 80, s: 1.2 }];
let drops = [];
function drawSky(t) {
  const meta = SEASON_META[state.season];
  const dayFrac = state.dayT / DAY_SECONDS; // 0..1 across the day
  const g = ctx.createLinearGradient(0, 0, 0, 620);
  if (dayFrac > 0.85 || dayFrac < 0.06) { // dusk / night
    g.addColorStop(0, '#2c3e63'); g.addColorStop(1, '#5a6b8c');
  } else {
    g.addColorStop(0, meta.sky[0]); g.addColorStop(1, meta.sky[1]);
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 620);
  // sun / moon
  const sx = 90 + dayFrac * 780, sy = 150 - Math.sin(dayFrac * Math.PI) * 90;
  if (dayFrac <= 0.85 && dayFrac >= 0.06) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,.35)';
    ctx.beginPath(); ctx.arc(sx, sy, 48, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#f4f1de';
    ctx.beginPath(); ctx.arc(830, 90, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9d4b8';
    ctx.beginPath(); ctx.arc(822, 84, 6, 0, Math.PI * 2); ctx.arc(838, 96, 4, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  for (const c of clouds) {
    c.x += 0.12 * c.s; if (c.x > 1000) c.x = -120;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 46 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 30 * c.s, c.y + 4, 34 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // hills + trees
  ctx.fillStyle = meta.hill;
  ctx.beginPath(); ctx.moveTo(0, 210); ctx.quadraticCurveTo(240, 150, 480, 205);
  ctx.quadraticCurveTo(720, 250, 960, 195); ctx.lineTo(960, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
  drawTree(60, 205, meta.tree); drawTree(905, 200, meta.tree); drawTree(880, 225, meta.tree);
  // ground
  ctx.fillStyle = meta.ground; ctx.fillRect(0, 250, 960, 370);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  for (let i = 0; i < 8; i++) ctx.fillRect((i * 137 + 40) % 960, 300 + (i % 3) * 90, 60, 3);
  // fence
  ctx.strokeStyle = '#a9805a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 262); ctx.lineTo(960, 262); ctx.moveTo(0, 278); ctx.lineTo(960, 278); ctx.stroke();
  ctx.fillStyle = '#b98d64';
  for (let x = 20; x < 960; x += 90) ctx.fillRect(x, 250, 8, 36);
}
function drawTree(x, y, color) {
  ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 4, y, 8, 26);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - 8, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 18, y + 4, 16, 0, Math.PI * 2); ctx.arc(x + 18, y + 4, 16, 0, Math.PI * 2); ctx.fill();
  if (state.season === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(x, y - 26, 22, 0, Math.PI * 2); ctx.fill();
  }
  if (state.season === 'autumn') {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath(); ctx.arc(x - 10, y - 16, 8, 0, Math.PI * 2); ctx.arc(x + 12, y - 10, 7, 0, Math.PI * 2); ctx.fill();
  }
}
function drawPlant(p, cx, baseY, w, t) {
  if (!p.plant) return;
  const def = PLANTS[p.plant];
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (p.stage === 0) {
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath(); ctx.arc(cx - 8, baseY - 4, 3, 0, Math.PI * 2); ctx.arc(cx + 8, baseY - 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6d4c41'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('· · ·', cx, baseY - 12);
    return;
  }
  const h = p.stage === 1 ? 16 : p.stage === 2 ? 30 : 42;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - h / 2, cx + sway, baseY - h); ctx.stroke();
  // leaves
  ctx.fillStyle = def.leaf;
  const leafY = baseY - h * 0.55;
  ctx.beginPath(); ctx.ellipse(cx - 12 + sway * 0.5, leafY, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 12 + sway * 0.5, leafY - 4, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  if (p.stage === 2) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + sway, baseY - h - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(cx + sway, baseY - h - 4, 2, 0, Math.PI * 2); ctx.fill();
  }
  if (p.stage === 3) {
    // fruit: draw the emoji big + a few colored dots
    ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const bob = Math.sin(t / 300 + cx) * 2;
    ctx.fillText(def.icon, cx - 12 + sway, baseY - h - 6 + bob);
    ctx.fillText(def.icon, cx + 14 + sway, baseY - h + 2 - bob);
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(cx + sway, baseY - h - 16, 5, 0, Math.PI * 2); ctx.fill();
    // sparkle
    const tw = 0.5 + 0.5 * Math.sin(t / 180 + cx);
    ctx.fillStyle = 'rgba(255,255,150,' + (0.5 + tw * 0.5) + ')';
    ctx.font = '16px sans-serif';
    ctx.fillText('✦', cx + 26, baseY - h - 18);
  }
  // water drop indicator
  if (p.water > 0.25 && p.stage < 3) {
    ctx.font = '13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('💧', cx + 34, baseY - 6);
  }
  if (p.fed) { ctx.font = '13px sans-serif'; ctx.fillText('🌿', cx - 46, baseY - 6); }
}
function draw(t) {
  drawSky(t);
  const { gx, gy, pw, ph, gap } = GRID;
  // garden beds
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, p = state.plots[i];
    const x = gx + c * (pw + gap), y = gy + r * (ph + gap);
    ctx.fillStyle = p.water > 0.25 ? '#5d4037' : '#795548';
    rr(x, y, pw, ph, 12); ctx.fill();
    ctx.fillStyle = p.water > 0.25 ? '#4e342e' : '#6d4c41';
    rr(x + 6, y + 6, pw - 12, ph - 12, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2;
    for (let k = 1; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(x + 8, y + k * ph / 3); ctx.lineTo(x + pw - 8, y + k * ph / 3); ctx.stroke();
    }
    drawPlant(p, x + pw / 2, y + ph - 12, pw, t);
    if (p.plant && p.stage === 3) {
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff8e1';
      ctx.fillText('READY!', x + pw / 2, y + 16);
    }
  }
  // hover highlight
  if (hoverHit) {
    ctx.strokeStyle = state.tool === 'water' ? '#4fc3f7' : '#ffeb3b';
    ctx.lineWidth = 3; rr(hoverHit.x, hoverHit.y, hoverHit.w, hoverHit.h, 12); ctx.stroke();
  }
  // rain
  if (state.weather === 'rainy') {
    if (drops.length < 60) for (let i = 0; i < 4; i++) drops.push({ x: Math.random() * 960, y: Math.random() * 200 });
    ctx.strokeStyle = 'rgba(174,214,241,.8)'; ctx.lineWidth = 2;
    for (const d of drops) {
      d.y += 9; d.x -= 1; if (d.y > 620) { d.y = -10; d.x = Math.random() * 960; }
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 14); ctx.stroke();
    }
  } else drops = [];
  // night tint
  const dayFrac = state.dayT / DAY_SECONDS;
  if (dayFrac > 0.85 || dayFrac < 0.06) {
    ctx.fillStyle = 'rgba(20,30,70,.28)'; ctx.fillRect(0, 0, 960, 620);
  }
}

/* ---------------- events ---------------- */
let hoverHit = null;
canvas.addEventListener('mousemove', e => {
  hoverHit = plotAt(e.clientX, e.clientY);
  if (!hoverHit) { tooltip.hidden = true; return; }
  const p = hoverHit.plot;
  const rect = canvas.getBoundingClientRect();
  tooltip.style.left = ((e.clientX - rect.left) * (canvas.width / rect.width)) + 'px';
  tooltip.style.top = ((e.clientY - rect.top) * (canvas.height / rect.height)) + 'px';
  if (!p.plant) {
    tooltip.innerHTML = 'Empty bed — plant a seed here!';
  } else {
    const d = PLANTS[p.plant];
    const stages = ['Seed', 'Sprout', 'Growing', 'Ready to harvest!'];
    tooltip.innerHTML = d.icon + ' <b>' + d.name + '</b> · ' + stages[p.stage] +
      '<br>Water: ' + (p.water > 0.25 ? '💧 watered' : '🏜️ dry — water it!') +
      (p.fed ? '<br>🌿 fertilized (fast growth)' : '') +
      '<br>Best season: ' + SEASON_META[d.season].label + ' · sells for ' + d.sell + ' 🪙';
  }
  tooltip.hidden = false;
});
canvas.addEventListener('mouseleave', () => { hoverHit = null; tooltip.hidden = true; });
canvas.addEventListener('click', e => {
  const hit = plotAt(e.clientX, e.clientY);
  if (hit) actOnPlot(hit);
});
document.querySelectorAll('.tool').forEach(el => {
  el.addEventListener('click', () => setTool(el.dataset.tool));
});
document.addEventListener('keydown', e => {
  const map = { 1: 'water', 2: 'seed', 3: 'fertilizer', 4: 'harvest', 5: 'shovel' };
  if (map[e.key]) setTool(map[e.key]);
});
$('btn-sell').addEventListener('click', () => {
  const kinds = Object.keys(state.harvest).filter(k => state.harvest[k] > 0);
  const total = kinds.reduce((s, k) => s + state.harvest[k] * PLANTS[k].sell, 0);
  if (total <= 0) return;
  state.coins += total; state.totalEarned += total;
  const n = kinds.reduce((s, k) => s + state.harvest[k], 0);
  state.harvest = {};
  blip(990, 0.12, 'triangle');
  toast('💰 Sold ' + n + ' crops for ' + total + ' 🪙!');
  checkGoals(); renderSidebar(); save();
});
$('btn-sound').addEventListener('click', () => {
  state.muted = !state.muted;
  $('btn-sound').textContent = state.muted ? '🔇' : '🔊';
  save();
});
$('btn-new').addEventListener('click', () => {
  if (!confirm('Start a brand-new garden? Your coins and crops will reset.')) return;
  try { localStorage.removeItem('four-seasons-garden-save'); } catch (e) { /* ignore */ }
  state = freshState();
  state.seasonsSeen = new Set([state.season]);
  if (demoMode) seedDemoGarden();
  setTool('water'); renderSidebar(); renderTopbar();
  toast('🌱 Fresh garden started!');
});

/* ---------------- main loop ---------------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(dt);
  renderTopbar();
  draw(now);
  requestAnimationFrame(loop);
}
$('btn-sound').textContent = state.muted ? '🔇' : '🔊';
setTool(state.tool || 'water');
renderSidebar();
renderTopbar();
requestAnimationFrame(loop);

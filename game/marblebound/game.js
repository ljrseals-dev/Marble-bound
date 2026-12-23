(() => {
"use strict";

/* ============================================================
   MARBLEBOUND — Demonstration Build
   Expanded from the original single-room demo.
   Not a full seven-realm commercial release; a playable
   multi-area demonstration of core systems.
   ============================================================ */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const T = 40; // tile size

// ---- Realms (simplified campaign) ----
const REALMS = [
  {
    id: "mossbound",
    name: "Mossbound Ruins",
    color: "#3d5c3a",
    floor: "#2a3d28",
    wall: "#1a2418",
    accent: "#6ee7b7",
    bossName: "Mossbound Guardian",
    ability: "Root Step",
    relicIds: [0, 1],
  },
  {
    id: "emberstone",
    name: "Emberstone Caverns",
    color: "#5c3a2a",
    floor: "#3d2418",
    wall: "#241410",
    accent: "#f97316",
    bossName: "Emberstone Colossus",
    ability: "Ember Dash",
    relicIds: [2],
  },
  {
    id: "frostfall",
    name: "Frostfall Expanse",
    color: "#2a3d5c",
    floor: "#18243d",
    wall: "#101824",
    accent: "#7dd3fc",
    bossName: "Frostbound Warden",
    ability: "Frost Shield",
    relicIds: [3],
  },
  {
    id: "ironworks",
    name: "The Ironworks",
    color: "#4a4a52",
    floor: "#2e2e34",
    wall: "#1a1a1e",
    accent: "#a1a1aa",
    bossName: "Ironworks Automaton",
    ability: "Gear Break",
    relicIds: [4],
  },
  {
    id: "ceramic",
    name: "Ceramic Sanctuary",
    color: "#5c4a3a",
    floor: "#3d3228",
    wall: "#241e18",
    accent: "#fcd34d",
    bossName: "Porcelain Sentinel",
    ability: "Reflect",
    relicIds: [5],
  },
  {
    id: "forest",
    name: "Forgotten Forest",
    color: "#2a4a3a",
    floor: "#1a2e24",
    wall: "#0e1a14",
    accent: "#86efac",
    bossName: "Ancient Root Sovereign",
    ability: "Vine Grasp",
    relicIds: [6],
  },
  {
    id: "worldheart",
    name: "World Heart",
    color: "#3a2a5c",
    floor: "#24183d",
    wall: "#140e24",
    accent: "#c084fc",
    bossName: "World Heart Guardian",
    ability: "Matter Resonance",
    relicIds: [7],
  },
];

const RELIC_DEFS = [
  { id: 0, name: "Moss Sigil", realm: 0, desc: "Awakens root pathways." },
  { id: 1, name: "Verdant Core", realm: 0, desc: "Grants Root Step." },
  { id: 2, name: "Ember Shard", realm: 1, desc: "Unlocks Ember Dash." },
  { id: 3, name: "Frost Lens", realm: 2, desc: "Unlocks Frost Shield." },
  { id: 4, name: "Iron Cog", realm: 3, desc: "Unlocks Gear Break." },
  { id: 5, name: "Porcelain Mask", realm: 4, desc: "Unlocks Reflect." },
  { id: 6, name: "Root Crown", realm: 5, desc: "Unlocks Vine Grasp." },
  { id: 7, name: "Heart Crystal", realm: 6, desc: "Final key to the World Heart." },
];

// ---- State ----
const SAVE_KEY = "marblebound_campaign_v2";
const SAVE_VERSION = 2;
const collectedRelics = new Set();
let running = false;
let paused = false;
let won = false;
let last = 0;
let toastTimer = 0;
let shake = 0;
let time = 0;
let frameCount = 0;
let fpsTimer = 0;
let fps = 0;

const keys = new Set();
const touchKeys = new Set();

const player = {
  x: 0, y: 0, r: 12,
  speed: 170,
  hp: 5, maxHp: 5,
  face: { x: 1, y: 0 },
  attack: 0, invuln: 0, dash: 0, dashCd: 0,
  abilities: new Set(),
};

let currentRealm = 0;
let unlockedRealms = new Set([0]);
let completedRealms = new Set();
let tiles = [];
let W = 28, H = 16;
let relics = [];
let enemies = [];
let boss = null;
let particles = [];
let projectiles = [];
let gate = null; // exit gate position
let score = 0;

// DOM
const overlay = document.getElementById("overlay");
const pauseMenu = document.getElementById("pauseMenu");
const invPanel = document.getElementById("invPanel");
const mapPanel = document.getElementById("mapPanel");
const toastEl = document.getElementById("toast");
const hud = {
  hearts: document.getElementById("hearts"),
  relics: document.getElementById("relics"),
  zone: document.getElementById("zone"),
  ability: document.getElementById("ability"),
};

// ---- Utilities ----
function rand(x, y, s = 410) {
  let n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastTimer = 2.4;
}

function hudUpdate() {
  hud.hearts.textContent = Array.from({ length: player.maxHp }, (_, i) =>
    i < player.hp ? "♥" : "·"
  ).join("");
  hud.relics.textContent = score + " / 8";
  hud.zone.textContent = REALMS[currentRealm].name;
  const abs = [...player.abilities];
  hud.ability.textContent = abs.length ? abs[abs.length - 1] : "—";
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// ---- World generation (deterministic per realm) ----
function buildRealm(idx) {
  const R = REALMS[idx];
  W = 28; H = 16;
  const seed = 410 + idx * 97;
  tiles = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) return 1;
      if (rand(x, y, seed) > 0.92) return 2; // obstacle
      return 0;
    })
  );
  // Clear spawn and corridors
  for (let x = 1; x < W - 1; x++) {
    tiles[Math.floor(H / 2)][x] = 0;
    tiles[Math.floor(H / 2) - 1][x] = 0;
  }
  for (let y = 1; y < H - 1; y++) {
    tiles[y][2] = 0;
    tiles[y][W - 3] = 0;
  }
  // Clear center for boss / heart
  for (let yy = H / 2 - 2; yy <= H / 2 + 2; yy++)
    for (let xx = W / 2 - 2; xx <= W / 2 + 2; xx++)
      if (yy > 0 && yy < H - 1 && xx > 0 && xx < W - 1) tiles[yy | 0][xx | 0] = 0;

  // Relics for this realm
  relics = [];
  const spots = [
    [4, 3], [W - 5, 3], [4, H - 4], [W - 5, H - 4],
    [8, 5], [W - 9, H - 6], [14, 3], [14, H - 4],
  ];
  R.relicIds.forEach((rid, i) => {
    const [tx, ty] = spots[i % spots.length];
    // clear around
    for (let yy = ty - 1; yy <= ty + 1; yy++)
      for (let xx = tx - 1; xx <= tx + 1; xx++)
        if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1) tiles[yy][xx] = 0;
    relics.push({
      x: (tx + 0.5) * T,
      y: (ty + 0.5) * T,
      id: rid,
      got: collectedRelics.has(rid),
      phase: rid * 0.8,
    });
  });

  // Enemies
  enemies = [];
  const enemyCount = 3 + idx;
  for (let i = 0; i < enemyCount; i++) {
    let ex, ey, tries = 0;
    do {
      ex = (3 + Math.floor(rand(i, 1, seed) * (W - 6))) * T + T / 2;
      ey = (2 + Math.floor(rand(i, 2, seed) * (H - 4))) * T + T / 2;
      tries++;
    } while (tries < 20 && (isSolid(ex, ey) || Math.hypot(ex - 2.5 * T, ey - (H / 2) * T) < 80));
    const kind = idx >= 2 && rand(i, 3, seed) > 0.55 ? "ranged" : "melee";
    enemies.push({
      x: ex, y: ey,
      r: 11,
      hp: 2 + Math.floor(idx / 2),
      maxHp: 2 + Math.floor(idx / 2),
      kind,
      phase: i * 1.1,
      cd: 0,
      stun: 0,
    });
  }

  // Boss (if not completed)
  boss = null;
  if (!completedRealms.has(idx)) {
    boss = {
      x: (W / 2) * T,
      y: (H / 2) * T,
      r: 22,
      hp: 8 + idx * 3,
      maxHp: 8 + idx * 3,
      phase: 0,
      state: "idle",
      timer: 0,
      name: R.bossName,
    };
  }

  // Exit gate (right side) — only after boss defeated or already completed
  gate = {
    x: (W - 2.5) * T,
    y: (H / 2) * T,
    open: completedRealms.has(idx),
  };

  // Player spawn left
  player.x = 2.5 * T;
  player.y = (H / 2) * T;
  player.attack = 0;
  player.invuln = 0.5;
  player.dash = 0;
  player.dashCd = 0;
  particles = [];
  projectiles = [];
}

function tileAt(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= W || ty >= H) return 1;
  return tiles[ty][tx];
}
function isSolid(x, y) {
  const t = tileAt(Math.floor(x / T), Math.floor(y / T));
  return t === 1 || t === 2;
}
function blocked(x, y, r) {
  return (
    isSolid(x - r, y - r) ||
    isSolid(x + r, y - r) ||
    isSolid(x - r, y + r) ||
    isSolid(x + r, y + r)
  );
}

// ---- Combat helpers ----
function spawnParticles(x, y, color, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 80;
    particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.3 + Math.random() * 0.4,
      color,
      size: 2 + Math.random() * 3,
    });
  }
}

function hurtPlayer(amount, fromX, fromY) {
  if (player.invuln > 0 || player.dash > 0) return;
  player.hp -= amount;
  player.invuln = 0.7;
  shake = 8;
  const dx = player.x - fromX;
  const dy = player.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  player.x += (dx / len) * 28;
  player.y += (dy / len) * 28;
  if (blocked(player.x, player.y, player.r)) {
    player.x -= (dx / len) * 28;
    player.y -= (dy / len) * 28;
  }
  spawnParticles(player.x, player.y, "#f87171", 10);
  hudUpdate();
  if (player.hp <= 0) {
    player.hp = 0;
    endGame(false);
  } else {
    saveGame();
  }
}

function attack() {
  if (player.attack > 0 || !running || paused) return;
  player.attack = 0.28;
  const reach = 36;
  const ax = player.x + player.face.x * reach;
  const ay = player.y + player.face.y * reach;

  // Hit enemies
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    if (Math.hypot(e.x - ax, e.y - ay) < e.r + 18) {
      e.hp -= 1;
      e.stun = 0.25;
      spawnParticles(e.x, e.y, "#fbbf24", 6);
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const len = Math.hypot(dx, dy) || 1;
      e.x += (dx / len) * 20;
      e.y += (dy / len) * 20;
    }
  }
  // Hit boss
  if (boss && boss.hp > 0 && Math.hypot(boss.x - ax, boss.y - ay) < boss.r + 20) {
    boss.hp -= 1;
    boss.timer = 0.15;
    spawnParticles(boss.x, boss.y, "#c084fc", 12);
    shake = 6;
    if (boss.hp <= 0) {
      boss.hp = 0;
      onBossDefeated();
    }
  }
}

function onBossDefeated() {
  completedRealms.add(currentRealm);
  gate.open = true;
  spawnParticles(boss.x, boss.y, REALMS[currentRealm].accent, 30);
  toast(REALMS[currentRealm].bossName + " defeated! Gate opened.");
  // Unlock ability from this realm
  const ab = REALMS[currentRealm].ability;
  if (ab && !player.abilities.has(ab)) {
    player.abilities.add(ab);
    toast("Ability unlocked: " + ab);
  }
  // Unlock next realm
  if (currentRealm + 1 < REALMS.length) {
    unlockedRealms.add(currentRealm + 1);
  }
  hudUpdate();
  saveGame();
  // The final guardian is not enough by itself: all eight campaign relics
  // are required to restore the World Heart.
  if (currentRealm === REALMS.length - 1 && collectedRelics.size === RELIC_DEFS.length) {
    setTimeout(() => endGame(true), 1200);
  } else if (currentRealm === REALMS.length - 1) {
    toast("Guardian defeated. Recover all 8 relics to restore the World Heart.");
  }
}

function tryDash() {
  if (player.dashCd > 0 || player.dash > 0 || !running || paused) return;
  // Ember Dash or basic dash if any ability, else limited dash
  player.dash = 0.18;
  player.dashCd = player.abilities.has("Ember Dash") ? 0.6 : 1.1;
  player.invuln = Math.max(player.invuln, 0.18);
  spawnParticles(player.x, player.y, "#60a5fa", 5);
}

// ---- Update ----
function update(dt) {
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.classList.remove("show");
  }
  if (!running || paused || won) return;
  time += dt;
  if (shake > 0) shake -= dt * 40;

  // Input movement
  let mx = 0, my = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp") || touchKeys.has("ArrowUp")) my -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown") || touchKeys.has("ArrowDown")) my += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft") || touchKeys.has("ArrowLeft")) mx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight") || touchKeys.has("ArrowRight")) mx += 1;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    mx /= len; my /= len;
    player.face.x = mx;
    player.face.y = my;
  }

  let spd = player.speed;
  if (player.dash > 0) {
    spd *= 3.2;
    player.dash -= dt;
  }
  if (player.dashCd > 0) player.dashCd -= dt;
  if (player.attack > 0) player.attack -= dt;
  if (player.invuln > 0) player.invuln -= dt;

  const nx = player.x + mx * spd * dt;
  const ny = player.y + my * spd * dt;
  if (!blocked(nx, player.y, player.r)) player.x = nx;
  if (!blocked(player.x, ny, player.r)) player.y = ny;
  player.x = Math.max(player.r, Math.min(W * T - player.r, player.x));
  player.y = Math.max(player.r, Math.min(H * T - player.r, player.y));

  // Relic pickup
  for (const r of relics) {
    if (r.got) continue;
    if (Math.hypot(r.x - player.x, r.y - player.y) < 22) {
      r.got = true;
      collectedRelics.add(r.id);
      score = collectedRelics.size;
      saveGame();
      spawnParticles(r.x, r.y, "#fbbf24", 14);
      toast("Relic: " + RELIC_DEFS[r.id].name);
      hudUpdate();
    }
  }

  // Gate transition
  if (gate && gate.open && Math.hypot(gate.x - player.x, gate.y - player.y) < 30) {
    if (currentRealm + 1 < REALMS.length && unlockedRealms.has(currentRealm + 1)) {
      currentRealm++;
      buildRealm(currentRealm);
      toast("Entered " + REALMS[currentRealm].name);
      hudUpdate();
      saveGame();
    } else if (currentRealm === REALMS.length - 1 && collectedRelics.size === RELIC_DEFS.length && completedRealms.has(currentRealm)) {
      endGame(true);
    } else if (currentRealm === REALMS.length - 1) {
      toast("Need all 8 relics at the World Heart");
    }
  }

  // Enemies
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    if (e.stun > 0) { e.stun -= dt; continue; }
    e.cd -= dt;
    const d = dist(e, player);
    if (e.kind === "melee") {
      if (d < 220) {
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        const es = 70 + currentRealm * 8;
        const ex = e.x + (dx / len) * es * dt;
        const ey = e.y + (dy / len) * es * dt;
        if (!blocked(ex, e.y, e.r)) e.x = ex;
        if (!blocked(e.x, ey, e.r)) e.y = ey;
      }
      if (d < e.r + player.r + 4) hurtPlayer(1, e.x, e.y);
    } else {
      // ranged: keep distance and shoot
      if (d < 180 && d > 90) {
        const dx = e.x - player.x;
        const dy = e.y - player.y;
        const len = Math.hypot(dx, dy) || 1;
        const ex = e.x + (dx / len) * 50 * dt;
        const ey = e.y + (dy / len) * 50 * dt;
        if (!blocked(ex, e.y, e.r)) e.x = ex;
        if (!blocked(e.x, ey, e.r)) e.y = ey;
      } else if (d >= 180) {
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        const ex = e.x + (dx / len) * 60 * dt;
        const ey = e.y + (dy / len) * 60 * dt;
        if (!blocked(ex, e.y, e.r)) e.x = ex;
        if (!blocked(e.x, ey, e.r)) e.y = ey;
      }
      if (d < 260 && e.cd <= 0) {
        e.cd = 1.4;
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        projectiles.push({
          x: e.x, y: e.y,
          vx: (dx / len) * 160,
          vy: (dy / len) * 160,
          life: 2.2,
          r: 5,
        });
      }
    }
  }

  // Boss AI (simple phases)
  if (boss && boss.hp > 0) {
    boss.timer -= dt;
    const d = dist(boss, player);
    const phase = boss.hp < boss.maxHp * 0.4 ? 2 : boss.hp < boss.maxHp * 0.7 ? 1 : 0;
    if (boss.state === "idle") {
      if (d < 280) boss.state = "chase";
    } else if (boss.state === "chase") {
      const dx = player.x - boss.x;
      const dy = player.y - boss.y;
      const len = Math.hypot(dx, dy) || 1;
      const bs = 55 + phase * 15;
      const bx = boss.x + (dx / len) * bs * dt;
      const by = boss.y + (dy / len) * bs * dt;
      if (!blocked(bx, boss.y, boss.r * 0.6)) boss.x = bx;
      if (!blocked(boss.x, by, boss.r * 0.6)) boss.y = by;
      if (d < boss.r + player.r) {
        hurtPlayer(1, boss.x, boss.y);
        boss.state = "recover";
        boss.timer = 0.6;
      } else if (phase >= 1 && boss.timer <= 0 && d < 300) {
        // ranged burst
        for (let i = 0; i < 3 + phase; i++) {
          const a = Math.atan2(dy, dx) + (i - 1) * 0.25;
          projectiles.push({
            x: boss.x, y: boss.y,
            vx: Math.cos(a) * 140,
            vy: Math.sin(a) * 140,
            life: 2.5,
            r: 7,
            boss: true,
          });
        }
        boss.timer = 1.8 - phase * 0.3;
      }
    } else if (boss.state === "recover") {
      if (boss.timer <= 0) boss.state = "chase";
    }
  }

  // Projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0 || isSolid(p.x, p.y)) {
      projectiles.splice(i, 1);
      continue;
    }
    if (Math.hypot(p.x - player.x, p.y - player.y) < p.r + player.r) {
      hurtPlayer(1, p.x, p.y);
      projectiles.splice(i, 1);
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

// ---- Draw ----
function draw() {
  const R = REALMS[currentRealm];
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }

  // Camera centers on player, clamped
  const viewW = canvas.width;
  const viewH = canvas.height;
  const camX = Math.max(0, Math.min(W * T - viewW, player.x - viewW / 2));
  const camY = Math.max(0, Math.min(H * T - viewH, player.y - viewH / 2));
  ctx.translate(-camX, -camY);

  // Floor & walls
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[y][x];
      const px = x * T, py = y * T;
      if (t === 1) {
        ctx.fillStyle = R.wall;
        ctx.fillRect(px, py, T, T);
      } else if (t === 2) {
        ctx.fillStyle = R.wall;
        ctx.fillRect(px + 4, py + 4, T - 8, T - 8);
        ctx.strokeStyle = R.accent;
        ctx.globalAlpha = 0.3;
        ctx.strokeRect(px + 6, py + 6, T - 12, T - 12);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = R.floor;
        ctx.fillRect(px, py, T, T);
        // subtle tile variation
        if (rand(x, y, 99 + currentRealm) > 0.7) {
          ctx.fillStyle = R.color;
          ctx.globalAlpha = 0.15;
          ctx.fillRect(px + 2, py + 2, T - 4, T - 4);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  // Gate
  if (gate) {
    ctx.fillStyle = gate.open ? R.accent : "#444";
    ctx.globalAlpha = gate.open ? 0.7 : 0.35;
    ctx.beginPath();
    ctx.arc(gate.x, gate.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = gate.open ? "#fff" : "#666";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (gate.open) {
      ctx.fillStyle = "#fff";
      ctx.font = "10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("EXIT", gate.x, gate.y + 32);
    }
  }

  // Relics
  for (const r of relics) {
    if (r.got) continue;
    const pulse = 0.7 + 0.3 * Math.sin(time * 3 + r.phase);
    ctx.fillStyle = "#fbbf24";
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 14 + Math.sin(time * 2 + r.phase) * 3, 0, Math.PI * 2);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Enemies
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    ctx.fillStyle = e.kind === "ranged" ? "#f97316" : "#ef4444";
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
    // hp pips
    ctx.fillStyle = "#fff";
    for (let i = 0; i < e.maxHp; i++) {
      ctx.globalAlpha = i < e.hp ? 0.9 : 0.2;
      ctx.fillRect(e.x - e.maxHp * 4 + i * 8, e.y - e.r - 10, 6, 3);
    }
    ctx.globalAlpha = 1;
  }

  // Boss
  if (boss && boss.hp > 0) {
    ctx.fillStyle = R.accent;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, boss.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    // health bar
    const bw = 80;
    ctx.fillStyle = "#333";
    ctx.fillRect(boss.x - bw / 2, boss.y - boss.r - 18, bw, 6);
    ctx.fillStyle = R.accent;
    ctx.fillRect(boss.x - bw / 2, boss.y - boss.r - 18, bw * (boss.hp / boss.maxHp), 6);
    ctx.fillStyle = "#fff";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(boss.name, boss.x, boss.y - boss.r - 24);
  }

  // Projectiles
  for (const p of projectiles) {
    ctx.fillStyle = p.boss ? R.accent : "#fb923c";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // Player
  ctx.save();
  if (player.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.4;
  if (player.dash > 0) ctx.globalAlpha = 0.6;
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fill();
  // face indicator
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(
    player.x + player.face.x * 6,
    player.y + player.face.y * 6,
    4, 0, Math.PI * 2
  );
  ctx.fill();
  // attack arc
  if (player.attack > 0) {
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.globalAlpha = player.attack / 0.28;
    ctx.beginPath();
    const ang = Math.atan2(player.face.y, player.face.x);
    ctx.arc(player.x, player.y, 34, ang - 0.7, ang + 0.7);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore(); // camera + shake
}

// ---- Game flow ----
function endGame(win) {
  won = win;
  running = false;
  if (win) saveGame();
  overlay.classList.remove("hidden");
  const card = overlay.querySelector(".title-card");
  if (win) {
    card.innerHTML = `
      <div class="eyebrow">WORLD RESTORED</div>
      <h2>MATTER<br><em>REMEMBERS.</em></h2>
      <p>You recovered the relics, defeated the guardians, and awakened the World Heart.</p>
      <div class="btn-row">
        <button id="startBtn" class="primary-btn">PLAY AGAIN</button>
      </div>
      <small>Demonstration build — full campaign systems still expanding.</small>`;
  } else {
    card.innerHTML = `
      <div class="eyebrow">THE REALMS FALL SILENT</div>
      <h2>TRY<br><em>AGAIN.</em></h2>
      <p>Your journey ended before the World Heart could be restored.</p>
      <div class="btn-row">
        <button id="startBtn" class="primary-btn">RETRY</button>
        <button id="continueBtn" class="secondary-btn">CONTINUE</button>
      </div>
      <small>WASD move · SPACE attack · SHIFT dash · E interact</small>`;
  }
  bindOverlayButtons();
}

function resetGame() {
  player.hp = player.maxHp;
  player.abilities = new Set();
  collectedRelics.clear();
  score = 0;
  currentRealm = 0;
  unlockedRealms = new Set([0]);
  completedRealms = new Set();
  won = false;
  paused = false;
  buildRealm(0);
  // mark no relics got globally — rebuild handles local
  score = 0;
  hudUpdate();
  overlay.classList.add("hidden");
  pauseMenu.classList.add("hidden");
  invPanel.classList.add("hidden");
  mapPanel.classList.add("hidden");
  running = true;
  last = performance.now();
  saveGame();
  toast("Mossbound Ruins — collect relics, defeat the Guardian");
}

function continueGame() {
  if (!loadGame()) {
    toast("No save found — starting new game");
    resetGame();
    return;
  }
  if (currentRealm === REALMS.length - 1 && completedRealms.has(currentRealm) &&
      collectedRelics.size === RELIC_DEFS.length) {
    endGame(true);
    return;
  }
  overlay.classList.add("hidden");
  pauseMenu.classList.add("hidden");
  running = true;
  paused = false;
  last = performance.now();
  toast("Continued — " + REALMS[currentRealm].name);
  hudUpdate();
}

// ---- Save / Load ----
function saveGame() {
  const data = {
    version: SAVE_VERSION,
    realm: currentRealm,
    unlockedRealms: [...unlockedRealms],
    completedRealms: [...completedRealms],
    relicIds: [...collectedRelics].sort((a, b) => a - b),
    hp: player.hp,
    maxHp: player.maxHp,
    abilities: [...player.abilities].sort(),
    player: { x: player.x, y: player.y },
    savedAt: Date.now(),
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    toast("Game saved");
    return true;
  } catch (e) {
    toast("Save failed — browser storage unavailable");
    return false;
  }
}

function validateSave(data) {
  if (!data || data.version !== SAVE_VERSION) return false;
  if (!Number.isInteger(data.realm) || data.realm < 0 || data.realm >= REALMS.length) return false;
  const validRealmSet = (values) => Array.isArray(values) && values.every(
    (v) => Number.isInteger(v) && v >= 0 && v < REALMS.length
  );
  if (!validRealmSet(data.unlockedRealms) || !validRealmSet(data.completedRealms)) return false;
  if (new Set(data.unlockedRealms).size !== data.unlockedRealms.length ||
      new Set(data.completedRealms).size !== data.completedRealms.length) return false;
  if (!data.unlockedRealms.includes(0) || !data.unlockedRealms.includes(data.realm)) return false;
  if (!Array.isArray(data.relicIds) || data.relicIds.some(
    (id) => !Number.isInteger(id) || id < 0 || id >= RELIC_DEFS.length
  )) return false;
  if (new Set(data.relicIds).size !== data.relicIds.length) return false;
  if (data.relicIds.some((id) => RELIC_DEFS[id].realm > data.realm)) return false;
  if (!Number.isInteger(data.hp) || data.hp < 1 || data.hp > player.maxHp) return false;
  if (data.maxHp !== player.maxHp) return false;
  if (!Array.isArray(data.abilities) || new Set(data.abilities).size !== data.abilities.length) return false;
  if (data.abilities.some((ability) => typeof ability !== "string" ||
      !REALMS.some((realm, index) => realm.ability === ability && data.completedRealms.includes(index)))) return false;
  if (!data.player || !Number.isFinite(data.player.x) || !Number.isFinite(data.player.y)) return false;
  if (data.player.x < player.r || data.player.y < player.r ||
      data.player.x > W * T - player.r || data.player.y > H * T - player.r) return false;
  if (data.completedRealms.some((realm) => !data.unlockedRealms.includes(realm))) return false;
  for (const realm of data.completedRealms) {
    if (realm + 1 < REALMS.length && !data.unlockedRealms.includes(realm + 1)) return false;
  }
  for (const realm of data.unlockedRealms) {
    if (realm > 0 && !data.completedRealms.includes(realm - 1)) return false;
  }
  return true;
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!validateSave(data)) {
      toast("Save is invalid or from an unsupported version");
      return false;
    }
    currentRealm = data.realm;
    unlockedRealms = new Set(data.unlockedRealms);
    completedRealms = new Set(data.completedRealms);
    collectedRelics.clear();
    for (const id of data.relicIds) collectedRelics.add(id);
    score = collectedRelics.size;
    player.hp = data.hp;
    player.abilities = new Set(data.abilities);
    buildRealm(currentRealm);
    player.x = data.player.x;
    player.y = data.player.y;
    if (blocked(player.x, player.y, player.r)) {
      player.x = 2.5 * T;
      player.y = (H / 2) * T;
    }
    hudUpdate();
    return true;
  } catch (e) {
    toast("Save could not be loaded");
    return false;
  }
}

// ---- UI panels ----
function showInventory() {
  const el = document.getElementById("invContent");
  let html = "";
  for (const def of RELIC_DEFS) {
    const collected = collectedRelics.has(def.id);
    html += `<div class="item ${collected ? "got" : ""}">
      <span>${def.name} <small>(${REALMS[def.realm].name})</small></span>
      <span class="tag">${collected ? "COLLECTED" : "MISSING"}</span>
    </div>`;
  }
  html += `<div class="item" style="margin-top:10px"><span>Abilities</span><span class="tag">${[...player.abilities].join(", ") || "None"}</span></div>`;
  el.innerHTML = html;
  invPanel.classList.remove("hidden");
  pauseMenu.classList.add("hidden");
}

function showMap() {
  const el = document.getElementById("mapContent");
  let html = "";
  REALMS.forEach((r, i) => {
    const unlocked = unlockedRealms.has(i);
    const done = completedRealms.has(i);
    const cur = i === currentRealm;
    html += `<div class="realm ${unlocked ? "unlocked" : ""} ${done ? "done" : ""} ${cur ? "current" : ""}">
      <span>${r.name}${cur ? " ◀" : ""}</span>
      <span class="tag">${!unlocked ? "LOCKED" : done ? "CLEARED" : "OPEN"}</span>
    </div>`;
  });
  el.innerHTML = html;
  mapPanel.classList.remove("hidden");
  pauseMenu.classList.add("hidden");
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  if (paused) {
    pauseMenu.classList.remove("hidden");
    document.getElementById("pauseBtn").textContent = "RESUME";
  } else {
    pauseMenu.classList.add("hidden");
    invPanel.classList.add("hidden");
    mapPanel.classList.add("hidden");
    document.getElementById("pauseBtn").textContent = "PAUSE";
  }
}

function interact() {
  if (!running || paused) return;
  // Gate hint
  if (gate && Math.hypot(gate.x - player.x, gate.y - player.y) < 50) {
    if (!gate.open) toast("Defeat the Guardian to open the gate");
    else toast("Approach the gate to proceed");
    return;
  }
  // Boss proximity
  if (boss && boss.hp > 0 && dist(boss, player) < 80) {
    toast(boss.name + " — attack to engage");
    return;
  }
  toast("Nothing nearby answers");
}

// ---- Input ----
function bindOverlayButtons() {
  const sb = document.getElementById("startBtn");
  if (sb) sb.onclick = resetGame;
  const cb = document.getElementById("continueBtn");
  if (cb) cb.onclick = continueGame;
}

document.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code))
    e.preventDefault();
  keys.add(e.code);
  if (e.code === "KeyP" && !e.repeat) togglePause();
  if (e.code === "KeyK" && !e.repeat) saveGame();
  if (e.code === "KeyL" && !e.repeat) {
    if (loadGame()) toast("Save loaded");
    else toast("No valid save found");
  }
  if (e.code === "KeyE" && !e.repeat) interact();
  if (e.code === "KeyI" && !e.repeat) {
    if (invPanel.classList.contains("hidden")) showInventory();
    else invPanel.classList.add("hidden");
  }
  if (e.code === "Space" && !e.repeat) attack();
  if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) tryDash();
});
document.addEventListener("keyup", (e) => keys.delete(e.code));

document.querySelectorAll("[data-key]").forEach((b) => {
  const k = b.dataset.key;
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    touchKeys.add(k);
    if (k === "Space") attack();
    if (k === "ShiftLeft") tryDash();
    if (k === "KeyE") interact();
  });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"])
    b.addEventListener(ev, () => touchKeys.delete(k));
});

document.getElementById("pauseBtn").onclick = togglePause;
document.getElementById("resumeBtn").onclick = () => { paused = false; pauseMenu.classList.add("hidden"); document.getElementById("pauseBtn").textContent = "PAUSE"; };
document.getElementById("invBtn").onclick = showInventory;
document.getElementById("mapBtn").onclick = showMap;
document.getElementById("saveBtn").onclick = saveGame;
document.getElementById("titleBtn").onclick = () => {
  running = false;
  paused = false;
  pauseMenu.classList.add("hidden");
  overlay.classList.remove("hidden");
  const card = overlay.querySelector(".title-card");
  card.innerHTML = `
    <div class="eyebrow">REALMS OF MATTER</div>
    <h1>MARBLE<br><em>BOUND</em></h1>
    <p>A demonstration build — explore connected realms, collect relics, defeat guardians, and restore the World Heart.</p>
    <div class="btn-row">
      <button id="startBtn" class="primary-btn">NEW GAME</button>
      <button id="continueBtn" class="secondary-btn">CONTINUE</button>
    </div>
    <small>WASD / ARROWS move · SPACE attack · SHIFT dash · E interact · P pause · I inventory</small>`;
  bindOverlayButtons();
};
document.getElementById("closeInvBtn").onclick = () => invPanel.classList.add("hidden");
document.getElementById("closeMapBtn").onclick = () => mapPanel.classList.add("hidden");
bindOverlayButtons();

// ---- Loop ----
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  frameCount++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fps = Math.round(frameCount / fpsTimer);
    frameCount = 0;
    fpsTimer = 0;
    document.getElementById("fps").textContent = fps + " FPS";
  }
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// Boot
hudUpdate();
document.getElementById("materialStatus").textContent = "Materials: procedural fallback palettes (demo)";
requestAnimationFrame(loop);
})();

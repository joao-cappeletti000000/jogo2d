// ═══════════════════════════════════════════════════════════════
//  MINI JOGO 2D — script.js  (versão completa)
// ═══════════════════════════════════════════════════════════════
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

// ── Imagens ──────────────────────────────────────────────────
const IMG = {
  player : new Image(),
  tiles  : new Image(),
  bg     : new Image(),
};
IMG.player.src = 'humano.png';
IMG.tiles.src  = 'parde.png';
IMG.bg.src     = 'download.jpg';

// ── Constantes ───────────────────────────────────────────────
const T   = 64;
const GRV = 0.60;
const COLS = 5;
const ROWS = 4;

const SOLID = new Set([1, 2, 4]);

const ATLAS = {
  1 : { col:1, row:0 },
  2 : { col:0, row:0 },
  4 : { col:0, row:1 },
  5 : { col:1, row:1 },
};

// ── MAPA  (40 col × 14 lin = 2560 × 896 px) ─────────────────
// Linhas 12-13 = chão com 3 buracos (cols 14-15, 26-27, 36-37)
// Plataformas no ar cobrem os buracos
const MAP = [
//  0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 0
  [ 0, 0, 5, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 1
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 2
  [ 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 3
  [ 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0], // 4
  [ 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 5
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0], // 6
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 7
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 8
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 9
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 10
  [ 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 11
  [ 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2], // 12
  [ 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2], // 13
];

const WORLD_W = MAP[0].length * T;
const WORLD_H = MAP.length    * T;

// ── Moedas ────────────────────────────────────────────────────
const COINS_INIT = [
  {x:200, y:680}, {x:400, y:680}, {x:640, y:250},
  {x:800, y:680}, {x:1024,y:300}, {x:1200,y:680},
  {x:1400,y:250}, {x:1600,y:680}, {x:1800,y:680},
  {x:2000,y:250}, {x:2150,y:680}, {x:2350,y:680},
];

// ── Inimigos ─────────────────────────────────────────────────
const ENEMIES_INIT = [
  {x:550,  y:700, dir: 1, speed:1.2, w:36, h:36},
  {x:850,  y:700, dir:-1, speed:1.0, w:36, h:36},
  {x:1100, y:700, dir: 1, speed:1.4, w:36, h:36},
  {x:1450, y:700, dir:-1, speed:1.2, w:36, h:36},
  {x:1700, y:700, dir: 1, speed:1.0, w:36, h:36},
  {x:1950, y:700, dir:-1, speed:1.5, w:36, h:36},
  {x:2300, y:700, dir: 1, speed:1.3, w:36, h:36},
];

// Bandeira no final
const GOAL = { x: 39 * T + T / 2, y: 12 * T };

// ── Estado ───────────────────────────────────────────────────
let gState = { screen:'playing', score:0, lives:3 };
let coins   = [];
let enemies = [];

function initCollections() {
  coins   = COINS_INIT.map(c => ({ ...c, collected:false, anim:Math.random()*6 }));
  enemies = ENEMIES_INIT.map(e => ({ ...e, alive:true, anim:0 }));
}
initCollections();

// ── Jogador ───────────────────────────────────────────────────
const player = {
  x:150, y:700, w:40, h:56,
  vx:0, vy:0,
  speed:4.2, jumpPower:13.5,
  grounded:false, facing:1,
  frame:0, frameTimer:0, frameSpeed:100,
  spriteW:64, spriteH:64,
  invincible:0,
};

const cam  = { x:0, y:0 };
const keys = { left:false, right:false, jump:false };

// ─────────────────────────────────────────────────────────────
//  Canvas
// ─────────────────────────────────────────────────────────────
function resizeCanvas() {
  const r = window.devicePixelRatio || 1;
  canvas.width  = Math.floor(window.innerWidth  * r);
  canvas.height = Math.floor(window.innerHeight * r);
  canvas.style.width  = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}

// ─────────────────────────────────────────────────────────────
//  Tile helpers
// ─────────────────────────────────────────────────────────────
function tileAt(col, row) {
  if (row < 0 || row >= MAP.length || col < 0 || col >= MAP[0].length) return 0;
  return MAP[row][col];
}

function getTilesInRect(x, y, w, h) {
  const out = [];
  const c0 = Math.floor(x / T), c1 = Math.floor((x+w-1) / T);
  const r0 = Math.floor(y / T), r1 = Math.floor((y+h-1) / T);
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const t = tileAt(c, r);
      if (SOLID.has(t)) out.push({ col:c, row:r });
    }
  return out;
}

// ─────────────────────────────────────────────────────────────
//  Física / colisão
// ─────────────────────────────────────────────────────────────
function resolvePlayer() {
  player.grounded = false;

  const hT = getTilesInRect(player.x + player.vx, player.y + 2, player.w, player.h - 4);
  if (hT.length) {
    const tx = hT[0].col * T;
    player.x  = player.vx > 0 ? tx - player.w - 0.01 : tx + T + 0.01;
    player.vx = 0;
  } else { player.x += player.vx; }

  const vT = getTilesInRect(player.x + 2, player.y + player.vy, player.w - 4, player.h);
  if (vT.length) {
    const ty = vT[0].row * T;
    if (player.vy > 0) { player.y = ty - player.h - 0.01; player.grounded = true; }
    else                { player.y = ty + T + 0.01; }
    player.vy = 0;
  } else { player.y += player.vy; }

  player.x = Math.max(0, Math.min(player.x, WORLD_W - player.w));
}

function resetPlayer() {
  player.x = 150; player.y = 700;
  player.vx = 0;  player.vy = 0;
  player.invincible = 120;
  gState.lives--;
  if (gState.lives <= 0) gState.screen = 'dead';
}

function restartGame() {
  gState = { screen:'playing', score:0, lives:3 };
  initCollections();
  player.x = 150; player.y = 700;
  player.vx = 0;  player.vy = 0;
  player.invincible = 0;
  cam.x = 0; cam.y = 0;
}

// ─────────────────────────────────────────────────────────────
//  Update
// ─────────────────────────────────────────────────────────────
function updatePlayer() {
  if (player.invincible > 0) player.invincible--;
  if (keys.left)  { player.vx -= 0.35; player.facing = -1; }
  if (keys.right) { player.vx += 0.35; player.facing =  1; }
  if (!keys.left && !keys.right) player.vx *= 0.80;
  player.vx = Math.max(-player.speed, Math.min(player.speed, player.vx));

  if (keys.jump && player.grounded) {
    player.vy = -player.jumpPower;
    player.grounded = false;
  }
  player.vy = Math.min(18, player.vy + GRV);
  resolvePlayer();

  if (player.y > WORLD_H + 60) resetPlayer();

  // Chegou à bandeira
  if (Math.hypot(player.x + player.w/2 - GOAL.x, player.y + player.h/2 - GOAL.y) < T * 1.2)
    gState.screen = 'win';
}

function updateEnemies(dt) {
  for (const e of enemies) {
    if (!e.alive) continue;
    e.anim += dt * 0.004;
    e.x += e.dir * e.speed;

    // Vira em parede ou borda do chão
    const nx  = e.x + e.dir * (e.w + 2);
    const col = Math.floor(nx / T);
    const row = Math.floor((e.y + e.h + 4) / T);
    if (!SOLID.has(tileAt(col, row)) || getTilesInRect(e.x + e.vx, e.y + 2, e.w, e.h-4).length)
      e.dir *= -1;

    if (player.invincible > 0) continue;
    const ox = Math.min(player.x+player.w, e.x+e.w) - Math.max(player.x, e.x);
    const oy = Math.min(player.y+player.h, e.y+e.h) - Math.max(player.y, e.y);
    if (ox > 0 && oy > 0) {
      if (player.vy > 0 && player.y + player.h < e.y + e.h * 0.55) {
        e.alive = false;
        player.vy = -9;
        gState.score += 20;
      } else {
        resetPlayer();
      }
    }
  }
}

function updateCoins(dt) {
  for (const c of coins) {
    if (c.collected) continue;
    c.anim += dt * 0.003;
    if (Math.hypot(c.x+12 - (player.x+player.w/2), c.y+12 - (player.y+player.h/2)) < 34) {
      c.collected = true; gState.score += 10;
    }
  }
}

function updateCamera() {
  const tx = player.x + player.w/2 - window.innerWidth/2;
  const ty = player.y + player.h/2 - window.innerHeight/2;
  cam.x += (Math.max(0, Math.min(tx, WORLD_W - window.innerWidth))  - cam.x) * 0.12;
  cam.y += (Math.max(0, Math.min(ty, WORLD_H - window.innerHeight)) - cam.y) * 0.12;
}

// ─────────────────────────────────────────────────────────────
//  Draw
// ─────────────────────────────────────────────────────────────
function drawBg() {
  const W = window.innerWidth, H = window.innerHeight;
  if (IMG.bg.complete && IMG.bg.naturalWidth) {
    const scale = H / IMG.bg.naturalHeight;
    const dw    = IMG.bg.naturalWidth * scale;
    let ox = -(cam.x * 0.2) % dw;
    if (ox > 0) ox -= dw;
    for (let x = ox; x < W + dw; x += dw)
      ctx.drawImage(IMG.bg, x, 0, dw, H);
  } else {
    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#5ec8f0'); g.addColorStop(1,'#6db56d');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  }
}

function drawTile(tile, x, y) {
  const a = ATLAS[tile];
  if (a && IMG.tiles.complete && IMG.tiles.naturalWidth) {
    const tw = Math.floor(IMG.tiles.naturalWidth  / 4);
    const th = Math.floor(IMG.tiles.naturalHeight / 6);
    ctx.drawImage(IMG.tiles, a.col*tw, a.row*th, tw, th, x, y, T, T);
  } else {
    ctx.fillStyle = tile===2 ? '#4a7a2a' : '#6a9a3a';
    ctx.fillRect(x, y, T, T);
    ctx.strokeStyle='rgba(0,0,0,0.22)'; ctx.lineWidth=1;
    ctx.strokeRect(x, y, T, T);
  }
}

function drawTiles() {
  const W = window.innerWidth, H = window.innerHeight;
  for (let r = 0; r < MAP.length; r++)
    for (let c = 0; c < MAP[r].length; c++) {
      const t = MAP[r][c]; if (!t) continue;
      const x = Math.round(c*T - cam.x);
      const y = Math.round(r*T - cam.y);
      if (x > W+T || x < -T || y > H+T || y < -T) continue;
      drawTile(t, x, y);
    }
}

function drawGoal() {
  const x = Math.round(GOAL.x - cam.x);
  const y = Math.round(GOAL.y - cam.y);
  if (x < -80 || x > window.innerWidth + 80) return;

  // Mastro
  ctx.strokeStyle = '#8B6914'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 110); ctx.stroke();

  // Bandeira com wave
  const wave = Math.sin(Date.now() * 0.005) * 7;
  ctx.fillStyle = '#e53935';
  ctx.beginPath();
  ctx.moveTo(x, y-110);
  ctx.lineTo(x+40+wave, y-96);
  ctx.lineTo(x, y-82);
  ctx.closePath(); ctx.fill();

  // Estrela na ponta
  ctx.fillStyle = '#ffd600';
  ctx.beginPath(); ctx.arc(x, y-113, 6, 0, Math.PI*2); ctx.fill();

  // Brilho ao redor do mastro
  ctx.save();
  ctx.shadowColor = 'rgba(255,220,50,0.7)'; ctx.shadowBlur = 22;
  ctx.fillStyle   = 'rgba(255,220,50,0.12)';
  ctx.beginPath(); ctx.arc(x, y-55, 48, 0, Math.PI*2); ctx.fill();
  ctx.restore();

  ctx.fillStyle='#fff'; ctx.font='bold 13px Inter,sans-serif';
  ctx.textAlign='center';
  ctx.fillText('META', x, y+18);
  ctx.textAlign='left';
}

function drawCoins() {
  for (const c of coins) {
    if (c.collected) continue;
    const x = c.x - cam.x;
    const y = c.y - cam.y + Math.sin(c.anim) * 4;
    if (x < -32 || x > window.innerWidth+32) continue;
    const R = 12;
    ctx.save();
    ctx.shadowColor='rgba(255,200,0,0.7)'; ctx.shadowBlur=12;
    const g = ctx.createRadialGradient(x+R*.4,y+R*.3,1, x+R,y+R,R);
    g.addColorStop(0,'#fff176'); g.addColorStop(.45,'#ffd600'); g.addColorStop(1,'#c77700');
    ctx.beginPath(); ctx.arc(x+R, y+R, R, 0, Math.PI*2);
    ctx.fillStyle=g; ctx.fill();
    ctx.beginPath(); ctx.arc(x+R-3, y+R-4, 4, 0, Math.PI*2);
    ctx.fillStyle='rgba(255,255,255,0.55)'; ctx.fill();
    ctx.restore();
  }
}

function drawEnemies(dt) {
  for (const e of enemies) {
    if (!e.alive) continue;
    const x = Math.round(e.x - cam.x);
    const y = Math.round(e.y - cam.y);
    if (x < -60 || x > window.innerWidth+60) continue;

    ctx.save();
    ctx.shadowColor='rgba(200,0,0,0.4)'; ctx.shadowBlur=10;

    // Corpo
    ctx.fillStyle='#e53935';
    ctx.beginPath(); ctx.roundRect(x, y, e.w, e.h, 8); ctx.fill();

    // Olhos
    const eo = e.dir > 0 ? 8 : 4;
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(x+eo,    y+10, 5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+eo+12, y+10, 5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#222';
    ctx.beginPath(); ctx.arc(x+eo+1,  y+11, 2.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+eo+13, y+11, 2.5, 0, Math.PI*2); ctx.fill();

    // Boca  (zangada)
    ctx.strokeStyle='#222'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(x+e.w/2, y+22, 6, 0.2, Math.PI-0.2); ctx.stroke();

    // Pés
    const ls = Math.sin(e.anim) * 5;
    ctx.fillStyle='#b71c1c';
    ctx.fillRect(x+4,  y+e.h-10, 10, 10+ls);
    ctx.fillRect(x+20, y+e.h-10, 10, 10-ls);
    ctx.restore();
  }
}

function drawPlayer() {
  if (player.invincible > 0 && Math.floor(player.invincible/6)%2===0) return;

  const sprRow = (player.grounded && Math.abs(player.vx) > 0.5) ? 1 : 0;
  const fi = Math.floor(player.frame) % COLS;
  const sx = fi * player.spriteW;
  const sy = sprRow * player.spriteH;
  const dx = Math.round(player.x - cam.x);
  const dy = Math.round(player.y - cam.y);

  ctx.save();
  if (player.facing === -1) {
    ctx.translate(dx + player.w/2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(dx + player.w/2), 0);
  }
  ctx.drawImage(IMG.player, sx, sy, player.spriteW, player.spriteH,
                             dx, dy, player.w, player.h);
  ctx.restore();
}

function drawHud() {
  const col = coins.filter(c => c.collected).length;
  ctx.fillStyle='rgba(3,15,31,0.82)';
  ctx.beginPath(); ctx.roundRect(12,12,172,108,10); ctx.fill();
  ctx.strokeStyle='rgba(100,210,255,0.28)'; ctx.lineWidth=1.5; ctx.stroke();

  ctx.font='bold 13px Inter,system-ui,sans-serif';
  ctx.fillStyle='#4ecca3'; ctx.fillText(`Pontos: ${gState.score}`, 22, 36);
  ctx.fillStyle='#ff6b6b'; ctx.fillText(`Vidas: ${'❤'.repeat(Math.max(0,gState.lives))}`, 22, 57);
  ctx.fillStyle='#ffd600'; ctx.fillText(`Moedas: ${col}/${coins.length}`, 22, 78);

  // Barra progresso
  const prog = Math.min(1, player.x / (WORLD_W - player.w));
  ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(22,88,140,8);
  const pg = ctx.createLinearGradient(22,0,162,0);
  pg.addColorStop(0,'#4ecca3'); pg.addColorStop(1,'#ffd600');
  ctx.fillStyle=pg; ctx.fillRect(22,88,140*prog,8);
  ctx.fillStyle='rgba(255,255,255,0.45)'; ctx.font='10px Inter,sans-serif';
  ctx.fillText(`${Math.round(prog*100)}%  ➡ META`, 22, 108);
}

// ─────────────────────────────────────────────────────────────
//  Overlay (Win / Dead)
// ─────────────────────────────────────────────────────────────
let overlayBtn = null;

function drawOverlay(title, sub, btnLabel, accent) {
  const W = window.innerWidth, H = window.innerHeight;

  // Fundo
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);

  // Partículas decorativas (estrelas estáticas)
  for (let i = 0; i < 40; i++) {
    const sx = (i * 1237 % W), sy = (i * 871 % H);
    ctx.fillStyle = `rgba(255,255,255,${0.1 + (i%4)*0.06})`;
    ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI*2); ctx.fill();
  }

  // Painel
  const pw=440, ph=260, px=(W-pw)/2, py=(H-ph)/2;
  ctx.fillStyle='rgba(6,14,36,0.97)';
  ctx.beginPath(); ctx.roundRect(px,py,pw,ph,20); ctx.fill();
  ctx.strokeStyle=accent; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.roundRect(px,py,pw,ph,20); ctx.stroke();

  // Glow borda
  ctx.save();
  ctx.shadowColor=accent; ctx.shadowBlur=28;
  ctx.strokeStyle=accent; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(px,py,pw,ph,20); ctx.stroke();
  ctx.restore();

  // Título
  ctx.textAlign='center';
  ctx.font='bold 44px Inter,sans-serif';
  ctx.fillStyle=accent;
  ctx.fillText(title, W/2, py+72);

  // Sub
  ctx.font='17px Inter,sans-serif'; ctx.fillStyle='#cbd5e1';
  ctx.fillText(sub, W/2, py+108);

  // Stats
  ctx.font='14px Inter,sans-serif'; ctx.fillStyle='#64748b';
  const col = coins.filter(c=>c.collected).length;
  ctx.fillText(`Pontos: ${gState.score}  •  Moedas: ${col}/${coins.length}`, W/2, py+136);

  // Dica tecla
  ctx.font='12px Inter,sans-serif'; ctx.fillStyle='rgba(148,163,184,0.5)';
  ctx.fillText('Pressione R ou clique no botão', W/2, py+158);

  // Botão
  const bw=210, bh=46, bx=W/2-bw/2, by=py+174;
  ctx.fillStyle=accent;
  ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,12); ctx.fill();
  ctx.font='bold 15px Inter,sans-serif'; ctx.fillStyle='#fff';
  ctx.fillText(btnLabel, W/2, by+30);
  ctx.textAlign='left';

  return {bx, by, bw, bh};
}

// ─────────────────────────────────────────────────────────────
//  Loop
// ─────────────────────────────────────────────────────────────
let lastTime = 0;

function loop(ts) {
  const dt = Math.min(ts - lastTime, 50);
  lastTime  = ts;

  if (gState.screen === 'playing') {
    if (keys.left || keys.right) {
      player.frameTimer += dt;
      if (player.frameTimer >= player.frameSpeed) { player.frameTimer=0; player.frame++; }
    } else { player.frame=0; player.frameTimer=0; }

    updatePlayer();
    updateEnemies(dt);
    updateCoins(dt);
    updateCamera();
  }

  drawBg();
  drawTiles();
  drawGoal();
  drawCoins();
  drawEnemies(dt);
  drawPlayer();
  drawHud();

  if (gState.screen === 'win') {
    overlayBtn = drawOverlay('🎉 Você Venceu!','Chegou à bandeira e completou a fase!','Jogar Novamente','#4ecca3');
  } else if (gState.screen === 'dead') {
    overlayBtn = drawOverlay('💀 Game Over','Você perdeu todas as vidas...','Tentar Novamente','#ff5252');
  } else {
    overlayBtn = null;
  }

  requestAnimationFrame(loop);
}

// ─────────────────────────────────────────────────────────────
//  Eventos
// ─────────────────────────────────────────────────────────────
canvas.addEventListener('click', e => {
  if (!overlayBtn) return;
  const r = canvas.getBoundingClientRect();
  const mx = e.clientX - r.left, my = e.clientY - r.top;
  const {bx,by,bw,bh} = overlayBtn;
  if (mx>=bx && mx<=bx+bw && my>=by && my<=by+bh) restartGame();
});

window.addEventListener('resize', resizeCanvas);

window.addEventListener('keydown', e => {
  if (e.key==='ArrowLeft'  || e.key==='a' || e.key==='A') keys.left  = true;
  if (e.key==='ArrowRight' || e.key==='d' || e.key==='D') keys.right = true;
  if (e.key==='ArrowUp'    || e.key==='w' || e.key==='W' || e.key===' ') {
    keys.jump = true; e.preventDefault();
  }
  if (e.key==='f' || e.key==='F') {
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen().catch(()=>{});
  }
  if ((e.key==='r' || e.key==='R') && gState.screen !== 'playing') restartGame();
});

window.addEventListener('keyup', e => {
  if (e.key==='ArrowLeft'  || e.key==='a' || e.key==='A') keys.left  = false;
  if (e.key==='ArrowRight' || e.key==='d' || e.key==='D') keys.right = false;
  if (e.key==='ArrowUp'    || e.key==='w' || e.key==='W' || e.key===' ') keys.jump = false;
});

// ─────────────────────────────────────────────────────────────
//  Init
// ─────────────────────────────────────────────────────────────
let loadCount = 0;
function onLoad() {
  loadCount++;
  if (loadCount < 2) return;
  if (IMG.player.naturalWidth > 0) {
    player.spriteW = Math.floor(IMG.player.naturalWidth  / COLS);
    player.spriteH = Math.floor(IMG.player.naturalHeight / ROWS);
  }
  resizeCanvas();
  requestAnimationFrame(loop);
}

IMG.player.onload  = onLoad;
IMG.tiles.onload   = onLoad;
IMG.player.onerror = onLoad;
IMG.tiles.onerror  = onLoad;
IMG.bg.onload      = () => {};
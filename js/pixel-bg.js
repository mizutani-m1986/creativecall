/**
 * pixel-bg.js
 * 左帯: 宇宙背景 + 星 + ロゴ（中央固定） + インベーダー6体（ロゴ衝突跳ね返り）
 * 右帯: 宇宙背景 + 星のみ（pc-navが上に乗る）
 * カラー: 白 + 赤アクセント
 */
(function () {
  'use strict';

  const canvas = document.createElement('canvas');
  canvas.id = 'pixel-bg';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  let W, H, mainLeft, mainRight;
  const MAIN_W = 375;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    mainLeft  = Math.max(0, (W - MAIN_W) / 2);
    mainRight = Math.min(W, mainLeft + MAIN_W);
  }

  // ロゴはHTML要素(.left-panel .logoPc)で表示するため
  // Canvas側のロゴ描画は行わない

  // ===== スプライト定義 12x8 =====
  const INV_A = { frames: [[
    [0,0,0,1,1,1,1,1,1,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [1,1,2,1,1,1,1,1,1,2,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [0,0,1,1,0,0,0,0,1,1,0,0],
    [0,1,1,0,1,1,1,1,0,1,1,0],
    [1,1,0,0,1,1,1,1,0,0,1,1],
    [0,0,0,1,1,0,0,1,1,0,0,0],
  ],[
    [0,0,0,1,1,1,1,1,1,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,0],
    [1,1,2,1,1,1,1,1,1,2,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [0,0,1,1,0,0,0,0,1,1,0,0],
    [0,0,1,0,1,1,1,1,0,1,0,0],
    [0,1,0,0,1,1,1,1,0,0,1,0],
    [0,1,1,0,0,0,0,0,0,1,1,0],
  ]]};

  const INV_B = { frames: [[
    [0,1,0,0,0,1,1,0,0,0,1,0],
    [0,0,1,0,1,1,1,1,0,1,0,0],
    [0,1,1,2,1,1,1,1,2,1,1,0],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [0,1,1,1,0,0,0,0,1,1,1,0],
    [0,1,0,0,0,0,0,0,0,0,1,0],
    [0,0,1,1,0,0,0,0,1,1,0,0],
  ],[
    [0,1,0,0,0,1,1,0,0,0,1,0],
    [1,0,0,0,1,1,1,1,0,0,0,1],
    [1,0,1,2,1,1,1,1,2,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1],
    [0,1,1,1,0,0,0,0,1,1,1,0],
    [0,0,1,0,0,0,0,0,0,1,0,0],
    [1,1,0,0,0,0,0,0,0,0,1,1],
  ]]};

  const INV_C = { frames: [[
    [0,0,0,0,1,1,1,1,0,0,0,0],
    [0,0,1,1,1,1,1,1,1,1,0,0],
    [0,2,2,1,2,2,2,2,1,2,2,0],
    [2,2,2,2,2,2,2,2,2,2,2,2],
    [0,2,1,2,1,2,2,1,2,1,2,0],
    [0,0,1,1,0,0,0,0,1,1,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0],
  ]]};

  const TYPES = [INV_A, INV_B, INV_C];
  const PX = 3;
  const SW = 12 * PX;
  const SH = 8  * PX;

  function drawSprite(frames, fi, x, y) {
    const f = frames[fi % frames.length];
    for (let r = 0; r < f.length; r++) {
      for (let c = 0; c < f[r].length; c++) {
        const v = f[r][c];
        if (!v) continue;
        ctx.fillStyle = v === 2 ? '#c0392b' : '#f0f0f0';
        ctx.fillRect(Math.floor(x + c * PX), Math.floor(y + r * PX), PX, PX);
      }
    }
  }

  // ===== 星（左右両帯） =====
  let stars = [];

  function initStars() {
    stars = [];
    // 左帯
    const lc = Math.max(20, Math.floor(mainLeft * H / 3500));
    for (let i = 0; i < lc; i++) {
      stars.push({
        x: Math.random() * mainLeft,
        y: Math.random() * H,
        r: Math.random() < 0.2 ? 1.5 : 1,
        speed: 0.06 + Math.random() * 0.2,
        alpha: 0.3 + Math.random() * 0.7,
        side: 'left',
      });
    }
    // 右帯
    const rc = Math.max(20, Math.floor((W - mainRight) * H / 3500));
    for (let i = 0; i < rc; i++) {
      stars.push({
        x: mainRight + Math.random() * (W - mainRight),
        y: Math.random() * H,
        r: Math.random() < 0.2 ? 1.5 : 1,
        speed: 0.06 + Math.random() * 0.2,
        alpha: 0.3 + Math.random() * 0.7,
        side: 'right',
      });
    }
  }

  function drawStars() {
    for (const s of stars) {
      s.y += s.speed;
      if (s.y > H) {
        s.y = 0;
        s.x = s.side === 'left'
          ? Math.random() * mainLeft
          : mainRight + Math.random() * (W - mainRight);
      }
      ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
      ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.r, s.r);
    }
  }

  // ===== インベーダー（左帯のみ・6体） =====
  let invaders = [];

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function createInvader() {
    return {
      type: TYPES[Math.floor(Math.random() * TYPES.length)],
      x: rnd(4, Math.max(5, mainLeft - SW - 4)),
      y: rnd(-H, H * 0.6),
      vy: rnd(0.25, 0.55),
      vx: rnd(-0.12, 0.12),
      bouncing: false,
      driftTimer: 0,
      driftInterval: Math.floor(rnd(100, 220)),
      frame: 0,
      frameTick: 0,
    };
  }

  function initInvaders() {
    invaders = [];
    for (let i = 0; i < 6; i++) {
      invaders.push(createInvader());
    }
  }

  function hitsLogo(inv) {
    // HTMLのロゴ要素から位置を取得
    const logoEl = document.querySelector('.left-panel .logoPc');
    if (!logoEl) return false;
    const r = logoEl.getBoundingClientRect();
    if (r.width === 0) return false;
    return (inv.x + SW > r.left &&
            inv.x     < r.right &&
            inv.y + SH > r.top &&
            inv.y      < r.bottom);
  }

  function updateDrawInvaders() {
    if (mainLeft < SW + 8) return;
    for (const inv of invaders) {
      inv.y += inv.vy;
      inv.driftTimer++;
      if (inv.driftTimer >= inv.driftInterval) {
        inv.vx = rnd(-0.18, 0.18);
        inv.driftTimer = 0;
        inv.driftInterval = Math.floor(rnd(100, 220));
      }
      inv.x += inv.vx;

      if (inv.x < 4)                 { inv.x = 4;                 inv.vx =  Math.abs(inv.vx); }
      if (inv.x > mainLeft - SW - 4) { inv.x = mainLeft - SW - 4; inv.vx = -Math.abs(inv.vx); }

      if (inv.vy > 0 && hitsLogo(inv)) {
         inv.vy = -Math.abs(inv.vy) * rnd(0.55, 0.75);
         const logoEl = document.querySelector(".left-panel .logoPc");
         if(logoEl){
          const r = logoEl.getBoundingClientRect()
          inv.vy = -Math.abs(inv.vy) * rnd(0.55, 0.75);
          inv.bouncing = true;
          inv.vx += rnd(-0.15, 0.15);
          inv.y = r.top - SH - 1;
         }
       }

      // // ロゴ衝突 → 跳ね返り
      // if (inv.vy > 0 && hitsLogo(inv)) {
      //   inv.vy = -Math.abs(inv.vy) * rnd(0.55, 0.75);
      //   inv.bouncing = true;
      //   inv.vx += rnd(-0.15, 0.15);
      //   inv.y = logoRect.y - SH - 1;
      // }

      // 跳ね返り中：重力で再加速
      if (inv.bouncing) {
        inv.vy += 0.018;
        if (inv.vy >= 0.1) inv.bouncing = false;
      }

      // 画面下を抜けたら上からリセット
      if (inv.y > H + SH) {
        inv.y     = rnd(-160, -SH);
        inv.x     = rnd(4, mainLeft - SW - 4);
        inv.vy    = rnd(0.25, 0.55);
        inv.vx    = rnd(-0.12, 0.12);
        inv.bouncing = false;
      }

      if (inv.y + SH > 0 && inv.y < H) {
        drawSprite(inv.type.frames, inv.frame, inv.x, inv.y);
      }

      inv.frameTick++;
      if (inv.frameTick >= 30) {
        inv.frame = (inv.frame + 1) % inv.type.frames.length;
        inv.frameTick = 0;
      }
    }
  }

  // ===== 初期化 =====
  function initAll() {
    initStars();
    initInvaders();
  }

  resize();
  // window.addEventListener('resize', () => { resize(); initAll(); });
  window.addEventListener('resize', () => { resize();});
  initAll();

  // ===== メインループ =====
  function loop() {
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);

    // 左右帯が存在しない（SP幅）はスキップ
    if (mainLeft < 10 && W - mainRight < 10) return;

    // 左帯・右帯 両方宇宙背景
    if (mainLeft > 0) {
      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, mainLeft, H);
    }
    if (mainRight < W) {
      ctx.fillStyle = '#080808';
      ctx.fillRect(mainRight, 0, W - mainRight, H);
    }

    drawStars();
    updateDrawInvaders();

    // 赤いボーダーライン
    ctx.fillStyle = 'rgba(192,57,43,0.8)';
    if (mainLeft > 0)  ctx.fillRect(mainLeft - 1, 0, 1, H);
    if (mainRight < W) ctx.fillRect(mainRight,    0, 1, H);
  }

  loop();
})();

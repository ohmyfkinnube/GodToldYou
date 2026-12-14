/**
 * Style A (台味手繪插畫風) Canvas 2D renderer:
 * - Warm rice-paper background with Style A tilted-perspective watercolor checkerboard floor vignette
 * - Authentic Style A hand-drawn hands:
 *     * Open palms-up idle & release throw (assets/hand-right.png mirrored)
 *     * Clasped closed cupped hands (合掌蓋住) while holding & shaking!
 * - 3 high-contrast items with unmistakable front/back readability:
 *     1. wood:    Exact sleek half-moon red lacquered Jiaobei matching Style A reference
 *     2. coin:    Matching silver Taiwanese NT$10 coin (人頭 vs 10元)
 *     3. slipper: Generously sized classic Taiwanese blue-and-white slippers (鞋面 vs 橫條紋鞋底)
 */
class JiaobeiRenderer {
  constructor(onAssetsLoaded) {
    this.ink = '#362016';
    this.paperGrainCanvas = null;
    this.bgCacheCanvas = null;
    this.bgCacheKey = '';
    this.petSpriteCache = {};
    this.onAssetsLoaded = onAssetsLoaded || null;

    this.sprites = {
      hand: this._loadImage('./assets/hand-qcute-open-right.png'),
      clasp: this._loadImage('./assets/hand-qcute-clasp.png'),
      pawShakeCat: this._loadImage('./assets/paw-shake-cat.png'),
      pawShakeDog: this._loadImage('./assets/paw-shake-dog.png'),
      pawPalmCat: this._loadImage('./assets/paw-palm-cat.png'),
      pawPalmDog: this._loadImage('./assets/paw-palm-dog.png'),
      slipperGrip: this._loadImage('./assets/slipper-grip-right.png'),
      slipperGripCat: this._loadImage('./assets/slipper-grip-cat.png'),
      slipperGripDog: this._loadImage('./assets/slipper-grip-dog.png'),
      slipperClapRightHuman: this._loadImage('./assets/slipper-clap-right-human.png'),
      slipperClapRightCat: this._loadImage('./assets/slipper-clap-right-cat.png'),
      slipperClapRightDog: this._loadImage('./assets/slipper-clap-right-dog.png'),
      slipperLandedFront: this._loadImage('./assets/slipper-landed-front.png'),
      slipperLandedBack: this._loadImage('./assets/slipper-landed-back.png'),
      slipperStanding: this._loadImage('./assets/slipper-standing.png'),
      tubeQ1: this._loadImage('./assets/tube-q1-bamboo.png'),
      tubeQ2: this._loadImage('./assets/tube-q2-lacquer.png'),
      tubeQ9: this._loadImage('./assets/tube-q9-jar.png'),
      tubeQ1Human: this._loadImage('./assets/tube-q1-human.png'),
      tubeQ1Cat: this._loadImage('./assets/tube-q1-cat.png'),
      tubeQ1Dog: this._loadImage('./assets/tube-q1-dog.png'),
      tubeQ2Human: this._loadImage('./assets/tube-q2-human.png'),
      tubeQ2Cat: this._loadImage('./assets/tube-q2-cat.png'),
      tubeQ2Dog: this._loadImage('./assets/tube-q2-dog.png'),
      tubeQ9Human: this._loadImage('./assets/tube-q9-human.png'),
      tubeQ9Cat: this._loadImage('./assets/tube-q9-cat.png'),
      tubeQ9Dog: this._loadImage('./assets/tube-q9-dog.png'),
      stickQ1: {
        da_ji: this._loadImage('./assets/stick-q1-da_ji.png'),
        ji: this._loadImage('./assets/stick-q1-ji.png'),
        ping: this._loadImage('./assets/stick-q1-ping.png'),
        xiong: this._loadImage('./assets/stick-q1-xiong.png'),
        da_xiong: this._loadImage('./assets/stick-q1-da_xiong.png'),
      },
      stickQ2: {
        da_ji: this._loadImage('./assets/stick-q2-da_ji.png'),
        ji: this._loadImage('./assets/stick-q2-ji.png'),
        ping: this._loadImage('./assets/stick-q2-ping.png'),
        xiong: this._loadImage('./assets/stick-q2-xiong.png'),
        da_xiong: this._loadImage('./assets/stick-q2-da_xiong.png'),
      },
      goldBarImg: this._loadImage('./assets/gold-bar-g1.png'),
    };
  }

  _loadImage(src) {
    const img = new Image();
    img.onload = () => {
      if (this.onAssetsLoaded) this.onAssetsLoaded();
    };
    img.src = src;
    return img;
  }

  _isReady(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  _getPaperGrainPattern(ctx) {
    if (this.paperGrainCanvas) return this.paperGrainCanvas;
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 160;
    const tctx = tile.getContext('2d');

    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * 160;
      const y = rand() * 160;
      const r = 0.5 + rand() * 1.1;
      tctx.fillStyle = rand() > 0.5 ? 'rgba(156, 118, 82, 0.055)' : 'rgba(255, 255, 255, 0.20)';
      tctx.beginPath();
      tctx.arc(x, y, r, 0, Math.PI * 2);
      tctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      const x = rand() * 160;
      const y = rand() * 160;
      const len = 3 + rand() * 7;
      const ang = rand() * Math.PI * 2;
      tctx.strokeStyle = 'rgba(148, 112, 78, 0.045)';
      tctx.lineWidth = 0.7;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      tctx.stroke();
    }

    this.paperGrainCanvas = ctx.createPattern(tile, 'repeat');
    return this.paperGrainCanvas;
  }

  /**
   * Renders the static Style A background (rice paper, watercolor clouds, perspective checkerboard tiles,
   * hand-drawn grout lines, and paper grain) ONCE into an offscreen cache canvas per viewport size.
   * This eliminates ~20 gradient allocations and 50+ path ops per frame for rock-solid 60fps!
   */
  _ensureBackgroundCache(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const key = `${Math.round(w)}x${Math.round(h)}@${dpr}`;
    if (this.bgCacheCanvas && this.bgCacheKey === key) {
      return this.bgCacheCanvas;
    }

    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(w * dpr));
    off.height = Math.max(1, Math.round(h * dpr));
    const bctx = off.getContext('2d');
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Clean warm cream rice-paper base
    bctx.fillStyle = '#fbf6ec';
    bctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const floorCenterY = h * 0.56;
    const topY = Math.max(216, h * 0.285);
    const botY = h * 0.82;
    const floorH = botY - topY;

    const cols = 6;
    const rows = 6;
    const topSpan = Math.min(w * 0.76, 330);
    const botSpan = Math.min(w * 1.16, 510);

    const project = (u, v) => {
      const tRaw = v / rows;
      const t = Math.pow(tRaw, 1.18);
      const y = topY + floorH * t;
      const span = topSpan + (botSpan - topSpan) * t;
      const x = cx + (u / cols) * span;
      return { x, y };
    };

    // 2. Soft pastel terracotta & ochre watercolor aura wash
    const washR = Math.min(w, h) * 0.45;
    const clouds = [
      { dx: -washR * 0.26, dy: -washR * 0.10, rx: washR * 0.72, ry: washR * 0.56, c: 'rgba(238, 174, 134, 0.26)' },
      { dx: washR * 0.28, dy: -washR * 0.16, rx: washR * 0.68, ry: washR * 0.52, c: 'rgba(246, 200, 128, 0.28)' },
      { dx: -washR * 0.18, dy: washR * 0.24, rx: washR * 0.70, ry: washR * 0.52, c: 'rgba(244, 198, 136, 0.24)' },
      { dx: washR * 0.22, dy: washR * 0.20, rx: washR * 0.72, ry: washR * 0.54, c: 'rgba(228, 158, 126, 0.24)' },
    ];
    for (const c of clouds) {
      const gx = cx + c.dx;
      const gy = floorCenterY + c.dy;
      const g = bctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(c.rx, c.ry));
      g.addColorStop(0, c.c);
      g.addColorStop(1, 'rgba(251, 246, 236, 0)');
      bctx.fillStyle = g;
      bctx.beginPath();
      bctx.ellipse(gx, gy, c.rx, c.ry, 0.08, 0, Math.PI * 2);
      bctx.fill();
    }

    // 3. Alternating-color perspective square tiles
    const halfCols = cols / 2;
    const warmTilePalette = [
      'rgba(232, 178, 136, 0.44)',
      'rgba(238, 188, 138, 0.42)',
      'rgba(228, 172, 132, 0.44)',
      'rgba(236, 184, 140, 0.40)',
    ];
    const lightTilePalette = [
      'rgba(255, 250, 240, 0.56)',
      'rgba(252, 244, 228, 0.52)',
      'rgba(254, 248, 236, 0.54)',
      'rgba(250, 240, 224, 0.50)',
    ];

    const vignetteRx = Math.min(w * 0.48, 235);
    const vignetteRy = floorH * 0.53;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = c - halfCols;
        const u1 = u0 + 1;
        const p00 = project(u0, r);
        const p10 = project(u1, r);
        const p11 = project(u1, r + 1);
        const p01 = project(u0, r + 1);

        const mcx = (p00.x + p10.x + p11.x + p01.x) * 0.25;
        const mcy = (p00.y + p10.y + p11.y + p01.y) * 0.25;
        const distNorm = Math.hypot((mcx - cx) / vignetteRx, (mcy - floorCenterY) / vignetteRy);
        const tileFade = Math.max(0, Math.min(1, 1.24 - distNorm * 0.92));
        if (tileFade <= 0.03) continue;

        const isWarm = (r + c) % 2 === 1;
        const hash = Math.abs(c * 31 + r * 71) % 4;

        bctx.save();
        bctx.globalAlpha = tileFade;
        bctx.beginPath();
        bctx.moveTo(p00.x, p00.y);
        bctx.lineTo(p10.x, p10.y);
        bctx.lineTo(p11.x, p11.y);
        bctx.lineTo(p01.x, p01.y);
        bctx.closePath();
        bctx.fillStyle = isWarm ? warmTilePalette[hash] : lightTilePalette[hash];
        bctx.fill();
        bctx.restore();
      }
    }

    // 4. Hand-drawn terracotta perspective grid lines
    bctx.save();
    bctx.lineWidth = 1.65;
    bctx.lineCap = 'round';

    for (let c = 0; c <= cols; c++) {
      const u = c - halfCols;
      const pTop = project(u, 0);
      const pBot = project(u, rows);
      const edgeWeight = Math.max(0.08, 1 - Math.abs(u / halfCols) * 0.85);

      const lineGrad = bctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      lineGrad.addColorStop(0, 'rgba(176, 102, 72, 0)');
      lineGrad.addColorStop(0.18, `rgba(176, 102, 72, ${(0.34 * edgeWeight).toFixed(3)})`);
      lineGrad.addColorStop(0.82, `rgba(176, 102, 72, ${(0.36 * edgeWeight).toFixed(3)})`);
      lineGrad.addColorStop(1, 'rgba(176, 102, 72, 0)');

      const midX = (pTop.x + pBot.x) * 0.5 + Math.sin(c * 1.9) * 2.2;
      const midY = (pTop.y + pBot.y) * 0.5;
      bctx.strokeStyle = lineGrad;
      bctx.beginPath();
      bctx.moveTo(pTop.x, pTop.y);
      bctx.quadraticCurveTo(midX, midY, pBot.x, pBot.y);
      bctx.stroke();
    }

    for (let r = 0; r <= rows; r++) {
      const pL = project(-halfCols, r);
      const pR = project(halfCols, r);
      const frac = r / rows;
      const rowWeight = Math.sin(Math.max(0.06, Math.min(0.94, frac)) * Math.PI);

      const lineGrad = bctx.createLinearGradient(pL.x, pL.y, pR.x, pR.y);
      lineGrad.addColorStop(0, 'rgba(176, 102, 72, 0)');
      lineGrad.addColorStop(0.18, `rgba(176, 102, 72, ${(0.35 * rowWeight).toFixed(3)})`);
      lineGrad.addColorStop(0.82, `rgba(176, 102, 72, ${(0.35 * rowWeight).toFixed(3)})`);
      lineGrad.addColorStop(1, 'rgba(176, 102, 72, 0)');

      bctx.strokeStyle = lineGrad;
      bctx.beginPath();
      bctx.moveTo(pL.x, pL.y);
      bctx.quadraticCurveTo(cx, pL.y + Math.cos(r * 1.7) * 2.0, pR.x, pR.y);
      bctx.stroke();
    }
    bctx.restore();

    // 5. Fine organic rice-paper grain overlay
    const grain = this._getPaperGrainPattern(bctx);
    if (grain) {
      bctx.fillStyle = grain;
      bctx.fillRect(0, 0, w, h);
    }

    this.bgCacheCanvas = off;
    this.bgCacheKey = key;
    return off;
  }

  /**
   * Draws cached Style A background in a single fast blit + lightweight dynamic overlays.
   */
  drawBackground(ctx, w, h, time, shakeIntensity, settledOutcome) {
    const cached = this._ensureBackgroundCache(w, h);
    ctx.drawImage(cached, 0, 0, w, h);

    const cx = w * 0.5;
    const floorCenterY = h * 0.56;
    const washR = Math.min(w, h) * 0.45;

    // Subtle celebratory golden warmth on 聖筊 / 立筊 / 超吉黃金條 / 大吉籤
    if (
      settledOutcome === 'sheng' ||
      settledOutcome === 'li' ||
      settledOutcome === 'gold_bar' ||
      settledOutcome === 'da_ji'
    ) {
      ctx.save();
      const glow = ctx.createRadialGradient(cx, floorCenterY, 10, cx, floorCenterY, washR * 0.85);
      glow.addColorStop(0, 'rgba(248, 194, 96, 0.22)');
      glow.addColorStop(1, 'rgba(248, 194, 96, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, floorCenterY, washR * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Expanding dashed terracotta rings while pressing & shaking
    if (shakeIntensity > 0.02) {
      ctx.save();
      const auraY = h * 0.595;
      for (let i = 0; i < 3; i++) {
        const phase = (time * 1.7 + i * 0.333) % 1;
        const rad = 56 + phase * Math.min(w, h) * 0.30;
        const alpha = (1 - phase) * 0.30 * shakeIntensity;
        ctx.strokeStyle = `rgba(198, 78, 48, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.0 - phase * 1.1;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(cx, auraY, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  /**
   * Draws a single divination item (wood Jiaobei, NT$10 coin, or enlarged blue-white slipper).
   */
  drawItem(ctx, piece, style, unitScale = 1, options = {}) {
    const {
      drawShadow = true,
      shadowOffsetScale = 1,
      showLabel = false,
      labelAlpha = 0,
      alpha = 1,
    } = options;

    if (alpha <= 0.01) return;

    const liftScale = 1 + piece.z * 0.0023;
    const screenX = piece.x;
    const screenY = piece.y - piece.z * 0.86;
    const cosFlip = Math.cos(piece.flip);
    const sinFlip = Math.sin(piece.flip);
    const isFlatUp = cosFlip >= 0;
    const isWoodStanding = style.id === 'wood' && piece.standing && piece.z < 12;
    const faceScaleY = Math.max(style.id === 'wood' ? 0.24 : 0.18, Math.abs(cosFlip));

    ctx.save();
    ctx.globalAlpha *= alpha;

    // 1. Ground shadow (Round-2 #8 directional toy-sticker cast shadow for wood; fast radial for coin/slipper)
    if (drawShadow) {
      if (style.id === 'wood') {
        this._drawWoodShadow(ctx, piece, unitScale, isFlatUp, faceScaleY, sinFlip, isWoodStanding, shadowOffsetScale);
      } else {
        ctx.save();
        const shadowSpread = 1 + piece.z * 0.0022;
        const shadowAlpha = Math.max(0.08, 0.26 - piece.z * 0.00075);
        const sx = piece.x + (4 + piece.z * 0.14) * shadowOffsetScale;
        const sy = piece.y + (9 + piece.z * 0.18) * shadowOffsetScale;

        ctx.translate(sx, sy);
        ctx.rotate(piece.yaw);

        let rx = 40 * unitScale;
        let ry = (piece.standing ? 12 : 36) * unitScale;
        if (style.id === 'slipper') {
          rx = (piece.standing ? 28 : 74) * unitScale;
          ry = (piece.standing ? 18 : 38) * unitScale;
        }

        ctx.scale(shadowSpread, shadowSpread * (ry / rx));
        const sg = ctx.createRadialGradient(0, 0, rx * 0.18, 0, 0, rx * 1.12);
        sg.addColorStop(0, `rgba(74, 42, 24, ${shadowAlpha.toFixed(3)})`);
        sg.addColorStop(0.65, `rgba(74, 42, 24, ${(shadowAlpha * 0.55).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(74, 42, 24, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Item body
    ctx.save();
    ctx.translate(screenX, screenY);
    if (isWoodStanding) {
      // Keep standing Jiaobei upright with only a gentle balance lean (never upside down!)
      const lean = Math.max(-0.22, Math.min(0.22, Math.sin(piece.yaw) * 0.14));
      ctx.rotate(lean);
    } else {
      ctx.rotate(piece.yaw);
    }
    ctx.scale(liftScale, liftScale);

    if (style.id === 'coin') {
      this._drawCoin(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, piece.standing && piece.z < 12);
    } else if (style.id === 'slipper') {
      const footSide = piece.index === 0 ? -1 : 1;
      this._drawSlipper(ctx, unitScale, footSide, isFlatUp, faceScaleY, sinFlip, piece.standing && piece.z < 12);
    } else {
      this._drawWoodJiaobei(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, isWoodStanding);
    }

    ctx.restore();

    // 3. Hand-inked face tag pill after landing
    if (showLabel && labelAlpha > 0.02) {
      const faceKey = piece.standing ? 'standing' : (isFlatUp ? 'flat' : 'convex');
      const labelText = style.faceLabels[faceKey];
      const tagColors = style.faceTagColors[faceKey];

      ctx.save();
      ctx.globalAlpha = labelAlpha;
      const offsetBelow = style.id === 'slipper'
        ? (piece.standing ? 76 : 62) * unitScale
        : (isWoodStanding ? 58 * unitScale : 50 * unitScale);
      const ly = piece.y + offsetBelow;
      ctx.font = `700 ${Math.round(12 * unitScale)}px "PingFang TC", "Microsoft JhengHei", sans-serif`;
      const textW = ctx.measureText(labelText).width;
      const pillW = Math.max(32 * unitScale, textW + 18 * unitScale);
      const pillH = 23 * unitScale;

      ctx.fillStyle = 'rgba(54, 32, 22, 0.14)';
      this._roundRect(ctx, piece.x - pillW * 0.5 + 2, ly - pillH * 0.5 + 2, pillW, pillH, 999);
      ctx.fill();

      ctx.fillStyle = tagColors.bg;
      ctx.strokeStyle = tagColors.border;
      ctx.lineWidth = 1.8;
      this._roundRect(ctx, piece.x - pillW * 0.5, ly - pillH * 0.5, pillW, pillH, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = tagColors.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, piece.x, ly + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  /* ============================================================
   * ITEM 1: 傳統紅木筊 — Round-2 #8 (潮玩粗框貼紙重切光款)
   * - Bold #21100a ink contour (3.4px) + punchy 2-step cel ridge lighting
   * - Convex (凸): Single solid plump dome (NEVER splits open during flip!)
   *                with sunlit upper-left slope, crisp white/coral ridge highlight,
   *                and bold deep-crimson shadowed lower-right slope!
   * - Flat   (平): Crisp matte coral-red cut face with geometric sunlit wash,
   *                clean parallel wood-grain streaks, bright straight bevel rim,
   *                and seamlessly attached tapered dark-red curved underbelly
   *                (watertight union — ZERO floor gap at any flip angle!).
   * - Standing (立): Upright 3D vertical crescent showing both bulging cel-shaded
   *                  convex back (left) and vertical wood-grain cut plane (right)
   *                  with lower-right directional cast shadow & miracle rays!
   * ============================================================ */
  _traceWoodConvexPath(ctx, hw, hh) {
    const yBase = hh * 0.46;
    ctx.beginPath();
    ctx.moveTo(-hw, yBase);
    ctx.bezierCurveTo(
      -hw * 0.94, -hh * 1.28,
       hw * 0.74, -hh * 1.23,
       hw, yBase - hh * 0.04
    );
    ctx.quadraticCurveTo(hw * 1.01, yBase + hh * 0.10, hw * 0.92, yBase + hh * 0.07);
    ctx.bezierCurveTo(
       hw * 0.30, yBase - hh * 0.08,
      -hw * 0.30, yBase - hh * 0.08,
      -hw * 0.92, yBase + hh * 0.08
    );
    ctx.quadraticCurveTo(-hw * 1.01, yBase + hh * 0.12, -hw, yBase);
    ctx.closePath();
  }

  _traceWoodFlatTopPath(ctx, hw, hh) {
    const yBase = hh * 0.44;
    ctx.beginPath();
    ctx.moveTo(-hw, yBase);
    ctx.bezierCurveTo(
      -hw * 0.86, -hh * 1.12,
       hw * 0.84, -hh * 1.12,
       hw, yBase - hh * 0.02
    );
    ctx.quadraticCurveTo(hw * 1.01, yBase + hh * 0.05, hw * 0.93, yBase + hh * 0.06);
    ctx.bezierCurveTo(
       hw * 0.32, yBase - hh * 0.10,
      -hw * 0.32, yBase - hh * 0.10,
      -hw * 0.93, yBase + hh * 0.07
    );
    ctx.quadraticCurveTo(-hw * 1.01, yBase + hh * 0.10, -hw, yBase);
    ctx.closePath();
  }

  /**
   * Solid tapered curved underside under the flat cut plane.
   * Top curve is intentionally tucked INSIDE the flat top plane so even when
   * faceScaleY compresses mid-flip (0.24..1.0), top + belly overlap solidly with ZERO gap!
   */
  _traceWoodFlatUnderbellyPath(ctx, hw, hh, faceScaleY, bellyScreenDepth) {
    const yBase = hh * 0.44 * faceScaleY;
    const tuckY = (hh * 0.44 - hh * 0.42) * faceScaleY;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.96, yBase + hh * 0.03 * faceScaleY);
    ctx.bezierCurveTo(
      -hw * 0.32, tuckY,
       hw * 0.32, tuckY,
       hw * 0.96, yBase + hh * 0.02 * faceScaleY
    );
    ctx.bezierCurveTo(
       hw * 0.62, yBase + bellyScreenDepth * 1.12,
      -hw * 0.58, yBase + bellyScreenDepth * 1.18,
      -hw * 0.96, yBase + hh * 0.03 * faceScaleY
    );
    ctx.closePath();
  }

  _traceWoodFlatCombinedFootprint(ctx, hw, hh, faceScaleY, bellyScreenDepth) {
    const yBase = hh * 0.44 * faceScaleY;
    ctx.beginPath();
    ctx.moveTo(-hw, yBase);
    ctx.bezierCurveTo(
      -hw * 0.86, -hh * 1.12 * faceScaleY,
       hw * 0.84, -hh * 1.12 * faceScaleY,
       hw, yBase - hh * 0.02 * faceScaleY
    );
    ctx.bezierCurveTo(
       hw * 0.62, yBase + bellyScreenDepth * 1.12,
      -hw * 0.58, yBase + bellyScreenDepth * 1.18,
      -hw, yBase
    );
    ctx.closePath();
  }

  /**
   * Directional lower-right cast shadow matching Round-2 #8 (upper-left light -> lower-right shadow).
   * Crisp graphic drop shadow + tight contact AO when grounded; fades & softens cleanly when airborne.
   */
  _drawWoodShadow(ctx, piece, unitScale, isFlatUp, faceScaleY, sinFlip, isStanding, shadowOffsetScale) {
    const hw = 58 * unitScale;
    const hh = 36 * unitScale;
    const z = piece.z;
    const zNorm = Math.min(1, z / (180 * unitScale));

    if (isStanding) {
      const standH = 44 * unitScale;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      // Long directional cast shadow stretching toward lower-right from the upright tip
      ctx.beginPath();
      ctx.moveTo(-5 * unitScale, standH * 0.84);
      ctx.bezierCurveTo(11 * unitScale, standH * 0.72, 38 * unitScale, standH * 0.70, 54 * unitScale, standH * 0.82);
      ctx.bezierCurveTo(43 * unitScale, standH * 0.98, 10 * unitScale, standH * 1.00, -8 * unitScale, standH * 0.90);
      ctx.closePath();
      const csg = ctx.createLinearGradient(-4 * unitScale, standH * 0.84, 54 * unitScale, standH * 0.86);
      csg.addColorStop(0, 'rgba(44, 18, 8, 0.44)');
      csg.addColorStop(0.55, 'rgba(64, 30, 14, 0.22)');
      csg.addColorStop(1, 'rgba(64, 30, 14, 0)');
      ctx.fillStyle = csg;
      ctx.fill();

      // Tight contact AO right where the bottom tip touches the floor tile
      ctx.translate(2 * unitScale, standH * 0.86);
      ctx.scale(1, 0.38);
      const aog = ctx.createRadialGradient(0, 0, 2 * unitScale, 0, 0, 15 * unitScale);
      aog.addColorStop(0, 'rgba(36, 12, 6, 0.52)');
      aog.addColorStop(1, 'rgba(36, 12, 6, 0)');
      ctx.fillStyle = aog;
      ctx.beginPath();
      ctx.arc(0, 0, 15 * unitScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const bellyDepth = (14.5 + Math.abs(sinFlip) * 5.5) * unitScale;
    const dx = (9.5 + z * 0.16) * unitScale * shadowOffsetScale;
    const dy = (11.5 + z * 0.20) * unitScale * shadowOffsetScale;
    const spread = 1 + z * 0.0014;

    const traceShadowShape = () => {
      if (isFlatUp) {
        this._traceWoodFlatCombinedFootprint(ctx, hw, hh, faceScaleY, bellyDepth);
      } else {
        const convexScaleY = Math.max(0.44, faceScaleY);
        ctx.save();
        ctx.scale(1, convexScaleY);
        this._traceWoodConvexPath(ctx, hw, hh);
        ctx.restore();
      }
    };

    // Main graphic offset cast shadow (single clean shadow when airborne -> zero double-shadow!)
    const mainAlpha = Math.max(0.08, 0.23 - zNorm * 0.13);
    ctx.save();
    ctx.translate(piece.x + dx, piece.y + dy);
    ctx.rotate(piece.yaw);
    ctx.scale(spread, spread);
    traceShadowShape();
    ctx.fillStyle = `rgba(62, 30, 14, ${mainAlpha.toFixed(3)})`;
    ctx.fill();
    ctx.restore();

    // Tight dark ambient-occlusion contact shadow ONLY when actually touching/resting on the floor (z < 10)
    const contactThresh = 10 * unitScale;
    if (z < contactThresh) {
      const aoAlpha = (1 - z / contactThresh) * 0.42;
      ctx.save();
      ctx.translate(piece.x + dx * 0.28, piece.y + dy * 0.30);
      ctx.rotate(piece.yaw);
      traceShadowShape();
      ctx.fillStyle = `rgba(38, 14, 6, ${aoAlpha.toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }
  }

  _drawWoodJiaobei(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, isStanding) {
    const hw = 58 * unitScale;
    const hh = 36 * unitScale;
    const toyInk = '#21100a';
    const lineW = 3.1 * unitScale;

    if (isStanding) {
      const h = 44 * unitScale;
      const domeW = 24 * unitScale;
      const flatW = 19 * unitScale;
      const topX = 3.2 * unitScale, topY = -h * 0.96;
      const botX = -1.6 * unitScale, botY = h * 0.86;

      // Celebratory upright miracle rays above the peak
      ctx.save();
      ctx.strokeStyle = '#cf4d30';
      ctx.lineWidth = 2.0 * unitScale;
      ctx.lineCap = 'round';
      for (const [ang, r1, r2] of [
        [-Math.PI * 0.72, 12 * unitScale, 20 * unitScale],
        [-Math.PI * 0.50, 11 * unitScale, 21 * unitScale],
        [-Math.PI * 0.28, 12 * unitScale, 20 * unitScale],
      ]) {
        ctx.beginPath();
        ctx.moveTo(topX + Math.cos(ang) * r1, topY + Math.sin(ang) * r1);
        ctx.lineTo(topX + Math.cos(ang) * r2, topY + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();

      const traceDome = () => {
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.bezierCurveTo(-domeW * 1.18, -h * 0.54, -domeW * 1.26, h * 0.44, botX, botY);
        ctx.bezierCurveTo(-3.2 * unitScale, h * 0.24, -1.6 * unitScale, -h * 0.30, topX, topY);
        ctx.closePath();
      };
      const traceFlat = () => {
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.bezierCurveTo(-1.6 * unitScale, -h * 0.30, -3.2 * unitScale, h * 0.24, botX, botY);
        ctx.bezierCurveTo(flatW * 1.10, h * 0.46, flatW * 1.12, -h * 0.48, topX, topY);
        ctx.closePath();
      };

      // Left bulging cel-shaded glossy red dome
      traceDome();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#e62d1e';
      ctx.fillRect(-domeW * 1.6, -h * 1.2, domeW * 2.2, h * 2.4);
      ctx.fillStyle = '#ff5640';
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.bezierCurveTo(-domeW * 1.22, -h * 0.54, -domeW * 1.26, h * 0.20, -domeW * 0.45, h * 0.65);
      ctx.bezierCurveTo(-domeW * 0.72, 0, -domeW * 0.55, -h * 0.48, topX, topY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a8140d';
      ctx.beginPath();
      ctx.moveTo(-domeW * 0.24, -h * 0.72);
      ctx.bezierCurveTo(-domeW * 0.38, -h * 0.12, -domeW * 0.26, h * 0.38, botX, botY);
      ctx.lineTo(10 * unitScale, botY);
      ctx.lineTo(10 * unitScale, topY);
      ctx.closePath();
      ctx.fill();

      // Glossy vertical ridge specular ribbon
      ctx.strokeStyle = '#ffa290';
      ctx.lineWidth = 6.0 * unitScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-domeW * 0.42, -h * 0.66);
      ctx.bezierCurveTo(-domeW * 0.68, -h * 0.18, -domeW * 0.62, h * 0.22, -domeW * 0.30, h * 0.52);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-domeW * 0.40, -h * 0.58);
      ctx.bezierCurveTo(-domeW * 0.60, -h * 0.18, -domeW * 0.56, h * 0.10, -domeW * 0.38, h * 0.28);
      ctx.stroke();
      ctx.restore();

      // Right vertical matte coral flat cut face
      traceFlat();
      ctx.save();
      ctx.clip();
      const fg = ctx.createLinearGradient(-4 * unitScale, -h, flatW * 1.1, h);
      fg.addColorStop(0, '#ffa290');
      fg.addColorStop(0.5, '#ff806e');
      fg.addColorStop(1, '#e65848');
      ctx.fillStyle = fg;
      ctx.fillRect(-10 * unitScale, -h * 1.2, flatW * 2.2, h * 2.4);

      ctx.strokeStyle = 'rgba(148, 28, 20, 0.28)';
      ctx.lineWidth = 1.3 * unitScale;
      for (let gx = 2 * unitScale; gx <= flatW * 0.88; gx += 4.6 * unitScale) {
        ctx.beginPath();
        ctx.moveTo(gx, -h * 0.85);
        ctx.quadraticCurveTo(gx + 2.4 * unitScale, 0, gx - 1.6 * unitScale, h * 0.80);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 232, 224, 0.78)';
      ctx.lineWidth = 1.6 * unitScale;
      ctx.beginPath();
      ctx.moveTo(topX + 1.2 * unitScale, topY + 4 * unitScale);
      ctx.bezierCurveTo(0, -h * 0.30, -1.6 * unitScale, h * 0.24, botX + 1.2 * unitScale, botY - 4 * unitScale);
      ctx.stroke();
      ctx.restore();

      // Clean bold #21100a ink contours
      traceDome();
      ctx.strokeStyle = toyInk;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.stroke();

      traceFlat();
      ctx.strokeStyle = toyInk;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.stroke();
      return;
    }

    if (isFlatUp) {
      // === FLAT FACE (平面): Watertight 3D solid block (tapered shadowed hull + matte cel coral top) ===
      const bellyScreenDepth = (14.5 + Math.abs(sinFlip) * 5.5) * unitScale;

      // 1. Solid tapered curved underbelly (tucked inside top plane -> ZERO gap at every flip angle!)
      this._traceWoodFlatUnderbellyPath(ctx, hw, hh, faceScaleY, bellyScreenDepth);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#94120c';
      ctx.fillRect(-hw - 10, -hh, hw * 2 + 20, hh * 2 + bellyScreenDepth + 20);
      // Darker right-side cel shadow on the curved wooden hull
      ctx.fillStyle = '#5c0705';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.25, hh * 0.25 * faceScaleY);
      ctx.lineTo(hw * 1.05, hh * 0.25 * faceScaleY);
      ctx.lineTo(hw * 1.05, hh + bellyScreenDepth + 15);
      ctx.lineTo(-hw * 0.55, hh + bellyScreenDepth + 15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      this._traceWoodFlatUnderbellyPath(ctx, hw, hh, faceScaleY, bellyScreenDepth);
      ctx.strokeStyle = toyInk;
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 2. Matte cel-shaded coral flat cut plane cleanly capping the hull
      ctx.save();
      ctx.scale(1, faceScaleY);
      this._traceWoodFlatTopPath(ctx, hw, hh);
      ctx.save();
      ctx.clip();

      ctx.fillStyle = '#ff806e';
      ctx.fillRect(-hw * 1.25, -hh * 1.4, hw * 2.5, hh * 2.6);
      // Crisp upper-left sunlit cel cut band
      ctx.fillStyle = '#ffa290';
      ctx.beginPath();
      ctx.moveTo(-hw * 1.15, -hh * 1.3);
      ctx.lineTo(hw * 0.38, -hh * 1.3);
      ctx.lineTo(-hw * 0.25, hh * 0.72);
      ctx.lineTo(-hw * 1.15, hh * 0.72);
      ctx.closePath();
      ctx.fill();

      // Graphic saw/wood-grain lines parallel to the straight inner chord
      ctx.strokeStyle = 'rgba(160, 32, 22, 0.24)';
      ctx.lineWidth = 2.0 * unitScale;
      ctx.lineCap = 'round';
      for (let y = -hh * 0.86; y <= hh * 0.34; y += 8.6 * unitScale) {
        ctx.beginPath();
        ctx.moveTo(-hw * 0.92, y + 1.6 * unitScale);
        ctx.lineTo(hw * 0.92, y - 2.4 * unitScale);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 224, 214, 0.36)';
      ctx.lineWidth = 2.2 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.52, -hh * 0.24);
      ctx.lineTo(hw * 0.48, -hh * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-hw * 0.44, hh * 0.08);
      ctx.lineTo(hw * 0.56, 0);
      ctx.stroke();

      // Crisp sunlit bevel highlight right along the straight inner edge
      ctx.strokeStyle = 'rgba(255, 226, 218, 0.88)';
      ctx.lineWidth = 2.2 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.88, hh * 0.45);
      ctx.bezierCurveTo(-hw * 0.30, hh * 0.34 - 1.2 * unitScale, hw * 0.30, hh * 0.34 - 1.2 * unitScale, hw * 0.88, hh * 0.44);
      ctx.stroke();

      // Subtle outer-left sunlit gleam
      ctx.strokeStyle = 'rgba(255, 238, 230, 0.52)';
      ctx.lineWidth = 1.6 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.94, hh * 0.36);
      ctx.bezierCurveTo(-hw * 0.80, -hh * 1.05, hw * 0.15, -hh * 1.07, hw * 0.52, -hh * 0.56);
      ctx.stroke();

      ctx.restore();

      // Bold crisp ink contour around flat face (normalize line width slightly against Y compression)
      this._traceWoodFlatTopPath(ctx, hw, hh);
      ctx.strokeStyle = toyInk;
      ctx.lineWidth = lineW / Math.sqrt(Math.max(0.35, faceScaleY));
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    } else {
      // === CONVEX DOME BACK (凸面): ONE single solid watertight sculptural cel-shaded dome! ===
      // Keep convex dome chunky & solid near edge-on (min 0.44) so 88°->92° flip transitions smoothly!
      const convexScaleY = Math.max(0.44, faceScaleY);
      ctx.save();
      ctx.scale(1, convexScaleY);
      this._traceWoodConvexPath(ctx, hw, hh);
      ctx.save();
      ctx.clip();

      // Base lit vermilion red
      ctx.fillStyle = '#e62d1e';
      ctx.fillRect(-hw * 1.25, -hh * 1.5, hw * 2.5, hh * 2.8);

      // Sunlit upper-left outer dome cap
      ctx.fillStyle = '#ff5640';
      ctx.beginPath();
      ctx.moveTo(-hw * 1.05, hh * 0.35);
      ctx.bezierCurveTo(-hw * 0.88, -hh * 1.26, hw * 0.72, -hh * 1.24, hw * 1.05, hh * 0.15);
      ctx.bezierCurveTo(hw * 0.45, -hh * 0.62, -hw * 0.45, -hh * 0.66, -hw * 1.05, hh * 0.35);
      ctx.closePath();
      ctx.fill();

      // Bold 3D ridge-split lower-right shadow slope (2-step crisp cel shading!)
      const traceLowerSlope = (offsetY) => {
        ctx.beginPath();
        ctx.moveTo(-hw * 0.98, hh * (0.48 + offsetY));
        ctx.bezierCurveTo(
          -hw * 0.48, hh * (-0.44 + offsetY),
           hw * 0.34, hh * (-0.52 + offsetY),
           hw * 1.00, hh * (0.36 + offsetY)
        );
        ctx.lineTo(hw * 1.15, hh * 1.2);
        ctx.lineTo(-hw * 1.15, hh * 1.2);
        ctx.closePath();
      };
      traceLowerSlope(0);
      ctx.fillStyle = '#a8140d';
      ctx.fill();

      traceLowerSlope(0.28);
      ctx.fillStyle = '#6a0806';
      ctx.fill();

      // Subtle warm table-bounce rim light along lower inner chord
      ctx.strokeStyle = 'rgba(255, 118, 88, 0.36)';
      ctx.lineWidth = 2.2 * unitScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.65, hh * 0.42);
      ctx.quadraticCurveTo(0, hh * 0.33, hw * 0.68, hh * 0.40);
      ctx.stroke();

      // Sweeping glossy specular crest ridge ribbon right down the middle of the 3D dome!
      ctx.strokeStyle = '#ffa290';
      ctx.lineWidth = 6.2 * unitScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.76, hh * 0.26);
      ctx.bezierCurveTo(-hw * 0.42, -hh * 0.52, hw * 0.26, -hh * 0.58, hw * 0.72, hh * 0.04);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.1 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.66, hh * 0.16);
      ctx.bezierCurveTo(-hw * 0.36, -hh * 0.52, hw * 0.16, -hh * 0.56, hw * 0.46, -hh * 0.28);
      ctx.stroke();

      // Crisp glossy dot accent near right tip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(hw * 0.58, -hh * 0.15, 3.4 * unitScale, 1.8 * unitScale, 0.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Bold crisp ink contour around single solid dome
      this._traceWoodConvexPath(ctx, hw, hh);
      ctx.strokeStyle = toyInk;
      ctx.lineWidth = lineW / Math.sqrt(Math.max(0.44, convexScaleY));
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ============================================================
   * ITEM 2: 台灣 10 元硬幣 (Matching Silver on BOTH Portrait & "10" Faces)
   * ============================================================ */
  _drawCoin(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, isStanding) {
    const r = 38 * unitScale;

    if (isStanding) {
      const edgeW = 10 * unitScale;
      ctx.fillStyle = '#cfd8e2';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.2 * unitScale;
      this._roundRect(ctx, -r * 0.92, -edgeW * 0.5, r * 1.84, edgeW, edgeW * 0.45);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(54, 32, 22, 0.42)';
      ctx.lineWidth = 1.2 * unitScale;
      for (let x = -r * 0.72; x <= r * 0.72; x += 6 * unitScale) {
        ctx.beginPath();
        ctx.moveTo(x, -edgeW * 0.42);
        ctx.lineTo(x, edgeW * 0.42);
        ctx.stroke();
      }
      return;
    }

    const thickness = (5 + Math.abs(sinFlip) * 7) * unitScale;

    ctx.save();
    ctx.translate(0, thickness * 0.6);
    ctx.scale(1, faceScaleY);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#8b99a8';
    ctx.fill();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.2 * unitScale;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.scale(1, faceScaleY);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    const silverGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    silverGrad.addColorStop(0, '#ffffff');
    silverGrad.addColorStop(0.55, '#dfe7ef');
    silverGrad.addColorStop(1, '#aebcc9');
    ctx.fillStyle = silverGrad;
    ctx.fill();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.4 * unitScale;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(72, 92, 114, 0.52)';
    ctx.lineWidth = 1.5 * unitScale;
    ctx.stroke();

    if (isFlatUp) {
      ctx.fillStyle = 'rgba(78, 96, 116, 0.58)';
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91, 1.2 * unitScale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(2 * unitScale, 3 * unitScale);
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.9 * unitScale;
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-17 * unitScale, 20 * unitScale);
      ctx.quadraticCurveTo(-13 * unitScale, 9 * unitScale, -5 * unitScale, 7 * unitScale);
      ctx.lineTo(7 * unitScale, 7 * unitScale);
      ctx.quadraticCurveTo(15 * unitScale, 10 * unitScale, 17 * unitScale, 20 * unitScale);
      ctx.quadraticCurveTo(0, 25 * unitScale, -17 * unitScale, 20 * unitScale);
      ctx.closePath();
      ctx.fillStyle = '#9aa9b8';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-4 * unitScale, 9 * unitScale);
      ctx.lineTo(-4 * unitScale, 3 * unitScale);
      ctx.lineTo(-10 * unitScale, 2 * unitScale);
      ctx.quadraticCurveTo(-12 * unitScale, -1 * unitScale, -9.5 * unitScale, -3.5 * unitScale);
      ctx.lineTo(-13.5 * unitScale, -6.5 * unitScale);
      ctx.lineTo(-10 * unitScale, -10.5 * unitScale);
      ctx.bezierCurveTo(-11 * unitScale, -20 * unitScale, 4 * unitScale, -24 * unitScale, 10 * unitScale, -15 * unitScale);
      ctx.bezierCurveTo(13 * unitScale, -9 * unitScale, 10 * unitScale, 0, 5 * unitScale, 4 * unitScale);
      ctx.lineTo(6 * unitScale, 9 * unitScale);
      ctx.closePath();
      const headGrad = ctx.createLinearGradient(-12 * unitScale, -20 * unitScale, 12 * unitScale, 10 * unitScale);
      headGrad.addColorStop(0, '#cfd9e3');
      headGrad.addColorStop(0.55, '#aebccb');
      headGrad.addColorStop(1, '#8596a8');
      ctx.fillStyle = headGrad;
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.5 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-10.5 * unitScale, -2.2 * unitScale);
      ctx.quadraticCurveTo(-7 * unitScale, -3.2 * unitScale, -4.5 * unitScale, -1.6 * unitScale);
      ctx.stroke();

      ctx.fillStyle = this.ink;
      ctx.beginPath();
      ctx.arc(-6.8 * unitScale, -10.2 * unitScale, 1.3 * unitScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-2 * unitScale, 9 * unitScale);
      ctx.lineTo(1 * unitScale, 19 * unitScale);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = '#60748a';
      ctx.lineWidth = 1.6 * unitScale;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, side === -1 ? Math.PI * 0.68 : -Math.PI * 0.32, side === -1 ? Math.PI * 1.32 : Math.PI * 0.32);
        ctx.stroke();
        for (let k = -2; k <= 2; k++) {
          const ang = (side === -1 ? Math.PI : 0) + k * 0.24;
          const bx = Math.cos(ang) * r * 0.72;
          const by = Math.sin(ang) * r * 0.72;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ang - side * 0.5) * 4.5 * unitScale, by + Math.sin(ang - side * 0.5) * 4.5 * unitScale);
          ctx.stroke();
        }
      }

      ctx.font = `900 ${Math.round(32 * unitScale)}px "Georgia", "Noto Serif TC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.2 * unitScale;
      ctx.strokeStyle = this.ink;
      ctx.strokeText('10', 0, -2 * unitScale);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('10', 0, -2 * unitScale);

      ctx.font = `700 ${Math.round(10.5 * unitScale)}px "Noto Serif TC", "PingFang TC", serif`;
      ctx.fillStyle = '#3c4f63';
      ctx.fillText('拾圓', 0, 19 * unitScale);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 2.8 * unitScale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, -Math.PI * 0.82, -Math.PI * 0.56);
    ctx.stroke();

    ctx.restore();
  }

  /* ============================================================
   * ITEM 3: 經典藍白拖 (Enlarged ~1.33x Bold Taiwanese Blue-and-White Slippers!)
   * - Front (鞋面): Crisp WHITE foam footbed + bold ROYAL BLUE wide strap
   * - Back  (鞋底): Solid ROYAL BLUE rubber sole with classic HORIZONTAL STRIPES (橫條紋)
   * ============================================================ */
  _traceSlipperPath(ctx, halfW, halfH, side) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.62, -halfH * 0.78);
    ctx.bezierCurveTo(-halfW * 0.18, -halfH * 1.04, halfW * 0.68, -halfH * 0.96, halfW * 0.88, -halfH * 0.52);
    ctx.bezierCurveTo(halfW * 1.04, -halfH * 0.08, halfW * 0.92, halfH * 0.44, halfW * 0.66, halfH * 0.80);
    ctx.bezierCurveTo(halfW * 0.36, halfH * 1.03, -halfW * 0.36, halfH * 1.03, -halfW * 0.66, halfH * 0.78);
    ctx.bezierCurveTo(-halfW * 0.84, halfH * 0.38, -halfW * 0.76, -halfH * 0.06, -halfW * 0.90, -halfH * 0.44);
    ctx.bezierCurveTo(-halfW * 0.96, -halfH * 0.64, -halfW * 0.82, -halfH * 0.72, -halfW * 0.62, -halfH * 0.78);
    ctx.closePath();
    ctx.restore();
  }

  _drawSlipper(ctx, unitScale, footSide, isFlatUp, faceScaleY, sinFlip, isStanding) {
    // Unified hand-illustrated Taiwanese blue-and-white slippers (Plan B 100% consistent single-gap set!)
    if (isStanding) {
      const standImg = this.sprites.slipperStanding;
      const standH = 148 * unitScale;
      ctx.save();
      // Miracle upright rays above standing slipper
      ctx.strokeStyle = '#cf4d30';
      ctx.lineWidth = 2.0 * unitScale;
      ctx.lineCap = 'round';
      for (const [ang, r1, r2] of [[-2.2, 12, 22], [-1.57, 10, 22], [-0.94, 12, 22]]) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r1 * unitScale, -standH * 0.56 + Math.sin(ang) * r1 * unitScale);
        ctx.lineTo(Math.cos(ang) * r2 * unitScale, -standH * 0.56 + Math.sin(ang) * r2 * unitScale);
        ctx.stroke();
      }
      if (this._isReady(standImg)) {
        const standW = standH * (standImg.naturalWidth / standImg.naturalHeight);
        ctx.scale(footSide === 1 ? 1 : -1, 1);
        ctx.drawImage(standImg, -standW * 0.5, -standH * 0.5, standW, standH);
      }
      ctx.restore();
      return;
    }

    const frontImg = this.sprites.slipperLandedFront;
    const backImg = this.sprites.slipperLandedBack;
    const sprite = isFlatUp ? frontImg : backImg;

    if (this._isReady(sprite)) {
      const drawW = 166 * unitScale;
      const drawH = drawW * (sprite.naturalHeight / sprite.naturalWidth);
      const flipSquash = Math.max(0.28, faceScaleY);
      ctx.save();
      // Subtle left/right natural pair mirror so the two slippers look like a real pair!
      ctx.scale(footSide === 1 ? 1 : -1, flipSquash);
      ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();
      return;
    }

    // Fallback (only before PNG finishes decoding on first millisecond)
    ctx.save();
    ctx.scale(1, Math.max(0.28, faceScaleY));
    this._drawOrganicSlipperIdle(ctx, 0.95 * unitScale, 0, 2.8);
    ctx.restore();
  }

  /* ============================================================
   * UNIFIED MULTI-HAND RENDERER (Q版人手 / 橘白貓1號 / 奶油臘腸3號)
   * - human: Slightly slimmed clean kawaii hands (0.85x width)
   * - cat:   Cached offscreen 2x sprites of Cat #1 (經典白襪橘虎斑貓掌)
   * - dog:   Cached offscreen 2x sprites of Dog #3 (潮玩粗線條賽璐璐狗掌)
   * - All 3 hand skins support:
   *     * Open palms (idle & snappy forward-fling throw follow-through)
   *     * Cupped/clasped shaking (holding Jiaobei / NT$10 coins)
   *     * V-stance enlarged slipper grip (idle) -> SOLE-TO-SOLE CLAP (holding!)
   * ============================================================ */
  _getHandSpriteForSkin(handSkin, pose) {
    if (pose === 'slipperGrip') {
      if (handSkin === 'cat' && this._isReady(this.sprites.slipperGripCat)) return this.sprites.slipperGripCat;
      if (handSkin === 'dog' && this._isReady(this.sprites.slipperGripDog)) return this.sprites.slipperGripDog;
      if (handSkin === 'human') return this.sprites.slipperGrip;
    }
    if (handSkin === 'cat' || handSkin === 'dog') {
      return this._getPetSprite(handSkin, pose);
    }
    if (pose === 'clasp') return this.sprites.clasp;
    return this.sprites.hand;
  }

  _isDrawableReady(src) {
    if (!src) return false;
    if (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) {
      return src.width > 0 && src.height > 0;
    }
    return this._isReady(src);
  }

  _getDrawableDims(src) {
    if (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) {
      return { w: src.width, h: src.height };
    }
    return { w: src.naturalWidth || 1, h: src.naturalHeight || 1 };
  }

  _applyBottomFadeMask(ctx, w, h, fadeStartY, fadeEndY) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const mg = ctx.createLinearGradient(0, fadeStartY, 0, fadeEndY);
    mg.addColorStop(0, 'rgba(0,0,0,1)');
    mg.addColorStop(0.68, 'rgba(0,0,0,0.72)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _traceCozyPawOutline(ctx, scaleX = 1) {
    const s = scaleX;
    ctx.beginPath();
    ctx.moveTo(-40 * s, 96);
    ctx.bezierCurveTo(-40 * s, 62, -42 * s, 40, -48 * s, 20);
    ctx.bezierCurveTo(-55 * s, -2, -57 * s, -16, -52 * s, -30);
    ctx.bezierCurveTo(-50 * s, -48, -32 * s, -54, -27 * s, -38);
    ctx.bezierCurveTo(-26 * s, -64, -3 * s, -68, -1 * s, -45);
    ctx.bezierCurveTo(2 * s, -68, 26 * s, -64, 27 * s, -38);
    ctx.bezierCurveTo(32 * s, -54, 50 * s, -48, 52 * s, -30);
    ctx.bezierCurveTo(57 * s, -16, 55 * s, -2, 48 * s, 20);
    ctx.bezierCurveTo(42 * s, 40, 40 * s, 62, 40 * s, 96);
    ctx.closePath();
  }

  _tracePetMainPad(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(x, y - ry * 0.90);
    ctx.bezierCurveTo(x + rx * 0.56, y - ry * 0.92, x + rx * 1.12, y - ry * 0.08, x + rx * 0.92, y + ry * 0.62);
    ctx.bezierCurveTo(x + rx * 0.72, y + ry * 1.05, x + rx * 0.24, y + ry * 0.88, x, y + ry * 0.68);
    ctx.bezierCurveTo(x - rx * 0.24, y + ry * 0.88, x - rx * 0.72, y + ry * 1.05, x - rx * 0.92, y + ry * 0.62);
    ctx.bezierCurveTo(x - rx * 1.12, y - ry * 0.08, x - rx * 0.56, y - ry * 0.92, x, y - ry * 0.90);
    ctx.closePath();
  }

  _drawPetOpenPawCore(ctx, skinId) {
    // Exact sampled hex palette matching paw-shake-cat.png (#FFFBEF / #F7BD73 / #E59A50)
    // and paw-shake-dog.png (#FAE6C3 / #F7DDAD / #F4C8AB) with gentle storybook ink #4a2d1d!
    const isDog = skinId === 'dog';
    const ink = '#4a2d1d';
    const lineW = 2.75;
    const padLineW = 1.85;
    const pawScaleX = isDog ? 1.03 : 0.98;

    // Tiny cute rounded puppy claw tips peaking behind toes for Dog #3 (潮玩粗線條賽璐璐狗掌)!
    if (isDog) {
      const claws = [
        { x: -45, y: -44, rot: -0.45 },
        { x: -15, y: -61, rot: -0.10 },
        { x:  15, y: -61, rot:  0.10 },
        { x:  45, y: -44, rot:  0.45 },
      ];
      for (const c of claws) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.beginPath();
        ctx.moveTo(-4.5, 4);
        ctx.quadraticCurveTo(0, -10, 4.5, 4);
        ctx.closePath();
        ctx.fillStyle = '#efd2a6';
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      }
    }

    this._traceCozyPawOutline(ctx, pawScaleX);
    ctx.save();
    ctx.clip();

    if (isDog) {
      // === 汪爪爪 (exact sampled palette of paw-shake-dog.png: #FAE6C3 -> #F7DDAD + soft #F4C8AB blush!) ===
      const dg = ctx.createLinearGradient(-52, -64, 54, 96);
      dg.addColorStop(0, '#fcf0d7');
      dg.addColorStop(0.50, '#fae6c3');
      dg.addColorStop(1, '#f5d7a3');
      ctx.fillStyle = dg;
      ctx.fillRect(-74, -76, 148, 185);
      // Soft rosy storybook blush matching paw-shake-dog.png
      ctx.fillStyle = 'rgba(244, 192, 160, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 56, 26, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 192, 134, 0.28)';
      ctx.lineWidth = 7;
      this._traceCozyPawOutline(ctx, pawScaleX);
      ctx.stroke();
    } else {
      // === 喵爪爪 (exact sampled palette of paw-shake-cat.png: #FFFBEF + tufted #F7BD73 + soft #E59A50 stripes!) ===
      ctx.fillStyle = '#fffbef';
      ctx.fillRect(-74, -76, 148, 185);
      // Delicate peach-pink blush on fluffy white toe tips (exact match to paw-shake-cat.png!)
      ctx.fillStyle = 'rgba(249, 206, 194, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-14, -44, 18, 12, -0.1, 0, Math.PI * 2);
      ctx.ellipse(14, -44, 18, 12, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Soft honey-apricot tabby wrist cuff (#F7BD73) with fluffy tufted fur border!
      ctx.fillStyle = '#f7bd73';
      ctx.beginPath();
      ctx.moveTo(-64, 38);
      ctx.lineTo(-42, 32);
      ctx.lineTo(-30, 38);
      ctx.lineTo(-10, 30);
      ctx.lineTo(4, 37);
      ctx.lineTo(24, 30);
      ctx.lineTo(38, 37);
      ctx.lineTo(64, 32);
      ctx.lineTo(64, 108);
      ctx.lineTo(-64, 108);
      ctx.closePath();
      ctx.fill();
      // Soft ginger-peach tabby stripes (#E59A50) matching paw-shake-cat.png!
      ctx.fillStyle = '#e59a50';
      for (const [sx, sy, dir, sw] of [[-48, 52, 1, 28], [-48, 70, 1, 24], [48, 58, -1, 28], [48, 76, -1, 22]]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4.2);
        ctx.quadraticCurveTo(sx + dir * sw * 0.72, sy - 2, sx + dir * sw, sy + 1);
        ctx.quadraticCurveTo(sx + dir * sw * 0.72, sy + 4.8, sx, sy + 4.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(236, 198, 152, 0.24)';
      ctx.lineWidth = 7;
      this._traceCozyPawOutline(ctx, pawScaleX);
      ctx.stroke();
    }

    // Soft pastel storybook paw pads matching the gentle color harmony of paw-shake-cat & paw-shake-dog!
    const padFill = isDog ? '#d8a686' : '#f4b5be';
    const padShade = isDog ? '#bf8a6a' : '#e39aa5';
    const padTopTint = isDog ? '#e6bc9f' : '#fbd0d6';

    const my = 12, mrx = isDog ? 28 : 26, mry = 21;
    this._tracePetMainPad(ctx, 0, my, mrx, mry);
    ctx.fillStyle = padFill;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = padShade;
    ctx.beginPath();
    ctx.ellipse(2, my + mry * 0.68, mrx * 1.12, mry * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = padTopTint;
    ctx.beginPath();
    ctx.ellipse(-4, my - mry * 0.36, mrx * 0.42, mry * 0.22, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    this._tracePetMainPad(ctx, 0, my, mrx, mry);
    ctx.strokeStyle = ink;
    ctx.lineWidth = padLineW;
    ctx.lineJoin = 'round';
    ctx.stroke();

    const toes = [
      { x: -35 * pawScaleX, y: -22, rx: 9.2, ry: 12.2, rot: -0.26 },
      { x: -12 * pawScaleX, y: -38, rx: 9.6, ry: 13.0, rot: -0.07 },
      { x:  12 * pawScaleX, y: -38, rx: 9.6, ry: 13.0, rot:  0.07 },
      { x:  35 * pawScaleX, y: -22, rx: 9.2, ry: 12.2, rot:  0.26 },
    ];
    for (const t of toes) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, t.rx, t.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = padFill;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = padShade;
      ctx.beginPath();
      ctx.ellipse(1, t.ry * 0.56, t.rx * 1.15, t.ry * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(0, 0, t.rx, t.ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = ink;
      ctx.lineWidth = padLineW * 0.92;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Outer crisp ink stroke (open at bottom wrist)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-78, -80, 156, 170);
    ctx.clip();
    this._traceCozyPawOutline(ctx, pawScaleX);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lineW;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // Crisp toe-valley pinch ticks
    ctx.strokeStyle = ink;
    ctx.lineWidth = lineW * 0.78;
    ctx.lineCap = 'round';
    for (const [vx, vy] of [[-27 * pawScaleX, -38], [-1 * pawScaleX, -45], [27 * pawScaleX, -38]]) {
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx * 0.94, vy + 5.5);
      ctx.stroke();
    }
  }

  _drawPetBackPawCore(ctx, skinId) {
    // Cute rounded dorsal paw (back of paw curving inward for cupped/clasp shaking!)
    const isDog = skinId === 'dog';
    const ink = isDog ? '#21100a' : '#362016';
    const lineW = isDog ? 3.8 : 3.2;

    const traceBack = () => {
      ctx.beginPath();
      ctx.moveTo(0, 82);
      ctx.quadraticCurveTo(22, 86, 44, 78);
      ctx.bezierCurveTo(64, 48, 66, -12, 46, -54);
      ctx.bezierCurveTo(32, -78, 12, -88, 2, -78);
      ctx.bezierCurveTo(-2, -46, -2, 32, 0, 82);
      ctx.closePath();
    };

    traceBack();
    ctx.save();
    ctx.clip();
    if (isDog) {
      ctx.fillStyle = '#fae5b8';
      ctx.fillRect(-10, -96, 86, 190);
      ctx.fillStyle = '#e5be76';
      ctx.beginPath();
      ctx.ellipse(48, 8, 24, 82, -0.08, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#fff9ed';
      ctx.fillRect(-10, -96, 86, 190);
      // Warm orange tabby fur along outer back & wrist
      ctx.fillStyle = '#f1a453';
      ctx.beginPath();
      ctx.moveTo(-4, 18);
      ctx.bezierCurveTo(24, 10, 44, 24, 70, 12);
      ctx.lineTo(70, 96);
      ctx.lineTo(-4, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#cf7429';
      for (const [sy, sw] of [[34, 34], [54, 32], [72, 26]]) {
        ctx.beginPath();
        ctx.moveTo(64, sy - 5);
        ctx.quadraticCurveTo(64 - sw * 0.72, sy - 2, 64 - sw, sy + 1);
        ctx.quadraticCurveTo(64 - sw * 0.72, sy + 5.5, 64, sy + 5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(-12, -96, 88, 174);
    ctx.clip();
    traceBack();
    ctx.strokeStyle = ink;
    ctx.lineWidth = lineW;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Cute rounded toe-division curves along upper curved knuckles
    ctx.strokeStyle = ink;
    ctx.lineWidth = lineW * 0.72;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -76);
    ctx.quadraticCurveTo(24, -56, 20, -34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(31, -66);
    ctx.quadraticCurveTo(42, -46, 36, -24);
    ctx.stroke();
  }

  _getPetSprite(skinId, pose) {
    const key = `${skinId}_${pose}`;
    if (this.petSpriteCache[key]) return this.petSpriteCache[key];

    const off = document.createElement('canvas');
    const c = off.getContext('2d');

    if (pose === 'open') {
      off.width = 320;
      off.height = 380;
      c.save();
      c.translate(160, 186);
      c.scale(2.15, 2.15);
      this._drawPetOpenPawCore(c, skinId);
      c.restore();
      this._applyBottomFadeMask(c, off.width, off.height, 318, 376);
    } else if (pose === 'clasp') {
      off.width = 400;
      off.height = 380;
      c.save();
      c.translate(200, 198);
      c.scale(2.05, 2.05);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        this._drawPetBackPawCore(c, skinId);
        c.restore();
      }
      // Crisp center seam where both cute paws press together
      c.strokeStyle = skinId === 'dog' ? '#21100a' : '#362016';
      c.lineWidth = skinId === 'dog' ? 3.8 : 3.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, -76);
      c.lineTo(0, 74);
      c.stroke();
      c.restore();
      this._applyBottomFadeMask(c, off.width, off.height, 312, 372);
    } else {
      // 'slipperGrip' — Proposal #01 (圓潤毛爪 ＋ 手繪立體藍白拖):
      // Mirrors the clean natural grip proportions of slipper-grip-right.png with:
      //   Layer 1 (BEHIND): Path2D white-sock orange-tabby cat forearm / butter-cream dachshund forearm
      //   Layer 2 (MIDDLE): Warm sculpted Taiwanese blue-and-white slipper (_drawOrganicSlipperIdle)
      //   Layer 3 (FRONT):  Cohesive curved plush paw cuff (2 soft clefts, zero floating dots!) + plump thumb-paw!
      off.width = 375;
      off.height = 620;
      const isDog = skinId === 'dog';
      const ink = isDog ? '#24120a' : '#362016';
      const lw = isDog ? 3.6 : 3.1;
      const furMain = isDog ? '#f4cf8e' : '#fffbf4';
      const furCuff = isDog ? '#e6bc75' : '#ee9543';
      const stripeCol = '#c8661d';
      const slipperRot = 0.14;

      c.save();
      c.translate(188, 296);
      c.scale(2.55, 2.55);

      // Layer 1: Diagonal forearm behind lower heel (Path2D guarantees crisp arm outline!)
      c.save();
      c.rotate(slipperRot * 0.35);
      const armPath = new Path2D();
      armPath.moveTo(-12, 128);
      armPath.bezierCurveTo(-16, 86, -18, 54, -10, 32);
      armPath.quadraticCurveTo(14, 20, 36, 36);
      armPath.bezierCurveTo(44, 60, 44, 94, 40, 128);
      armPath.closePath();

      c.save();
      c.clip(armPath);
      c.fillStyle = furMain;
      c.fillRect(-58, 12, 120, 124);
      if (!isDog) {
        c.fillStyle = furCuff;
        c.beginPath();
        c.moveTo(-58, 68);
        c.quadraticCurveTo(12, 56, 62, 70);
        c.lineTo(62, 136);
        c.lineTo(-58, 136);
        c.closePath();
        c.fill();
        c.fillStyle = stripeCol;
        c.beginPath();
        c.ellipse(-18, 82, 16, 4.2, -0.14, 0, Math.PI * 2);
        c.ellipse(34, 92, 15, 4.0, 0.14, 0, Math.PI * 2);
        c.ellipse(-14, 104, 15, 3.8, -0.10, 0, Math.PI * 2);
        c.fill();
      } else {
        const dg = c.createLinearGradient(-28, 30, 44, 122);
        dg.addColorStop(0, '#f8d89c');
        dg.addColorStop(0.58, '#ecc37c');
        dg.addColorStop(1, '#d7a658');
        c.fillStyle = dg;
        c.fillRect(-58, 12, 120, 124);
      }
      c.restore();

      c.lineWidth = lw;
      c.strokeStyle = ink;
      c.lineJoin = 'round';
      c.stroke(armPath);
      c.restore();

      // Layer 2: Organic warm hand-drawn Taiwanese blue-and-white slipper
      c.save();
      c.rotate(slipperRot);
      this._drawOrganicSlipperIdle(c, 0.98, 0, 3.1);
      c.restore();

      // Layer 3: Cohesive Proposal #01 plush paw wrap (inner curved cuff + outer rounded thumb-paw)
      c.save();
      c.rotate(slipperRot);

      // Subtle contact shadow under inner & outer paw edges
      c.fillStyle = 'rgba(54, 32, 22, 0.13)';
      c.beginPath();
      c.ellipse(-20, 31, 13, 22, -0.05, 0, Math.PI * 2);
      c.ellipse(22, 34, 14, 20, 0.1, 0, Math.PI * 2);
      c.fill();

      // Inner curved plush paw-cuff hugging left rim
      c.beginPath();
      c.moveTo(-27, 8);
      c.bezierCurveTo(-16, 7, -11, 13, -12, 22);
      c.bezierCurveTo(-9, 26, -9, 34, -13, 39);
      c.bezierCurveTo(-11, 45, -16, 52, -26, 51);
      c.bezierCurveTo(-34, 49, -36, 36, -35, 24);
      c.bezierCurveTo(-35, 15, -33, 9, -27, 8);
      c.closePath();
      c.fillStyle = furMain;
      c.fill();
      c.lineWidth = lw;
      c.strokeStyle = ink;
      c.lineJoin = 'round';
      c.stroke();

      // Two soft cute toe clefts (never creepy human fingers!)
      c.beginPath();
      c.moveTo(-13, 21);
      c.quadraticCurveTo(-21, 22, -24, 21);
      c.moveTo(-13, 37);
      c.quadraticCurveTo(-21, 38, -24, 37);
      c.lineWidth = 2.0;
      c.lineCap = 'round';
      c.strokeStyle = ink;
      c.stroke();

      // Outer plump thumb-paw clamping right rim
      c.beginPath();
      c.moveTo(28, 12);
      c.bezierCurveTo(16, 12, 9, 20, 10, 32);
      c.bezierCurveTo(11, 43, 19, 51, 31, 54);
      c.bezierCurveTo(39, 44, 40, 24, 28, 12);
      c.closePath();
      c.fillStyle = furMain;
      c.fill();
      c.lineWidth = lw;
      c.strokeStyle = ink;
      c.stroke();

      c.restore();
      c.restore();

      this._applyBottomFadeMask(c, off.width, off.height, 518, 602);
    }

    this.petSpriteCache[key] = off;
    return off;
  }

  /**
   * Sculpted hand-illustrated Taiwanese blue-and-white slipper (top/3-quarter view)
   * matching the warm cream-ivory footbed, ribbed arched blue strap, and espresso ink
   * aesthetic of slipper-grip-right.png.
   */
  _drawOrganicSlipperIdle(c, scale = 1, bend = 0, lineW = 3.1) {
    c.save();
    c.scale(scale, scale);

    // Outer royal-blue rubber rim
    c.beginPath();
    c.moveTo(-25 + bend, -74);
    c.bezierCurveTo(-10 + bend, -84, 15 + bend, -84, 28 + bend, -71);
    c.bezierCurveTo(38 + bend * 0.5, -56, 37, -14, 31, 22);
    c.bezierCurveTo(26, 52, 22, 72, 4, 77);
    c.bezierCurveTo(-14, 80, -25, 67, -29, 44);
    c.bezierCurveTo(-34, 12, -37, -34, -34 + bend * 0.5, -57);
    c.bezierCurveTo(-33 + bend * 0.8, -66, -29 + bend, -71, -25 + bend, -74);
    c.closePath();
    c.fillStyle = '#2458b8';
    c.fill();
    c.lineWidth = lineW;
    c.strokeStyle = this.ink;
    c.lineJoin = 'round';
    c.stroke();

    // Warm cream-ivory contoured footbed
    c.beginPath();
    c.moveTo(-21 + bend, -69);
    c.bezierCurveTo(-8 + bend, -78, 13 + bend, -78, 24 + bend, -66);
    c.bezierCurveTo(32 + bend * 0.4, -52, 31, -13, 25, 20);
    c.bezierCurveTo(21, 47, 17, 66, 2, 70);
    c.bezierCurveTo(-12, 72, -21, 61, -24, 41);
    c.bezierCurveTo(-28, 12, -31, -31, -28 + bend * 0.4, -53);
    c.bezierCurveTo(-27 + bend * 0.7, -61, -24 + bend, -66, -21 + bend, -69);
    c.closePath();
    const bedGrad = c.createLinearGradient(-26, -70, 26, 68);
    bedGrad.addColorStop(0, '#fcf7e9');
    bedGrad.addColorStop(0.65, '#f6eed9');
    bedGrad.addColorStop(1, '#e8dbc0');
    c.fillStyle = bedGrad;
    c.fill();
    c.lineWidth = 2.0;
    c.strokeStyle = this.ink;
    c.stroke();

    // Subtle heel pad recess oval
    c.beginPath();
    c.ellipse(0, 34, 15, 22, -0.04, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(130, 108, 82, 0.24)';
    c.lineWidth = 1.6;
    c.stroke();

    // Soft cast shadow under arched strap
    c.beginPath();
    c.moveTo(-31, -14);
    c.quadraticCurveTo(0, -24, 33, -10);
    c.lineTo(31, -1);
    c.quadraticCurveTo(0, -14, -29, -4);
    c.closePath();
    c.fillStyle = 'rgba(30, 48, 92, 0.22)';
    c.fill();

    // 3D arched royal-blue strap
    c.beginPath();
    c.moveTo(-34 + bend * 0.3, -44);
    c.bezierCurveTo(-14 + bend * 0.3, -61, 16 + bend * 0.3, -60, 35 + bend * 0.2, -41);
    c.bezierCurveTo(37, -30, 36, -18, 33, -9);
    c.bezierCurveTo(13, -24, -13, -25, -32, -12);
    c.bezierCurveTo(-36, -22, -37, -33, -34 + bend * 0.3, -44);
    c.closePath();
    const strapGrad = c.createLinearGradient(-34, -56, 35, -12);
    strapGrad.addColorStop(0, '#1f4fa8');
    strapGrad.addColorStop(0.32, '#3e76dc');
    strapGrad.addColorStop(0.68, '#285cc0');
    strapGrad.addColorStop(1, '#1b4290');
    c.fillStyle = strapGrad;
    c.fill();
    c.lineWidth = lineW * 0.94;
    c.strokeStyle = this.ink;
    c.stroke();

    // Classic 6 curved mold ribs on strap (100% matching approved slipper sprites!)
    c.strokeStyle = 'rgba(20, 42, 92, 0.42)';
    c.lineWidth = 1.35;
    for (let i = 0; i < 6; i++) {
      const yy = -50 + i * 6.4;
      c.beginPath();
      c.moveTo(-34, yy + 9);
      c.quadraticCurveTo(0, yy - 7, 34, yy + 10);
      c.stroke();
    }
    c.strokeStyle = 'rgba(210, 232, 255, 0.50)';
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-22, -47);
    c.quadraticCurveTo(0, -56, 20, -45);
    c.stroke();

    c.restore();
  }

  /**
   * Cached 2x offscreen sprites for Proposal #01 sole-to-sole clapping (zero runtime lag!):
   * - 'clapSlipper': 45° elevated 3/4 oblique Taiwanese blue-and-white slipper showing BOTH
   *                  sculpted cream footbed + ribbed strap AND thick grooved royal-blue sole facing inward!
   * - 'clapHand_<skin>': Smooth kawaii human hand / white-sock orange-tabby cat paw / butter-cream
   *                      cel-shaded dog paw gripping the outer lower heel with transparent wrist fade!
   */
  _getClapAsset(assetKey) {
    if (this.petSpriteCache[assetKey]) return this.petSpriteCache[assetKey];
    const off = document.createElement('canvas');
    const c = off.getContext('2d');

    if (assetKey === 'clapSlipper') {
      off.width = 260;
      off.height = 380;
      c.save();
      c.translate(118, 190);
      c.scale(2.1, 2.1);

      const topShow = 0.74;
      const soleDepth = 19;
      const sx = 24 * topShow;

      // 1. Thick 3D royal-blue rubber sole wall facing INWARD (+x) using Path2D
      const wallPath = new Path2D();
      wallPath.moveTo(sx * 0.45, -74);
      wallPath.bezierCurveTo(sx + soleDepth * 0.85, -66, sx + soleDepth * 1.06, -24, sx + soleDepth * 0.94, 22);
      wallPath.bezierCurveTo(sx + soleDepth * 0.78, 56, sx + soleDepth * 0.44, 75, 2, 76);
      wallPath.bezierCurveTo(sx * 0.36, 24, sx * 0.36, -36, sx * 0.22, -72);
      wallPath.closePath();

      const wallGrad = c.createLinearGradient(sx * 0.2, -74, sx + soleDepth, 74);
      wallGrad.addColorStop(0, '#366fd6');
      wallGrad.addColorStop(0.5, '#2354b2');
      wallGrad.addColorStop(1, '#183c86');
      c.fillStyle = wallGrad;
      c.fill(wallPath);

      c.save();
      c.clip(wallPath);
      c.strokeStyle = 'rgba(188, 218, 255, 0.46)';
      c.lineWidth = 1.6;
      for (let yy = -64; yy <= 68; yy += 11) {
        c.beginPath();
        c.moveTo(sx * 0.35, yy);
        c.lineTo(sx + soleDepth + 4, yy + 3);
        c.stroke();
      }
      c.restore();

      c.lineWidth = 3.2;
      c.lineJoin = 'round';
      c.strokeStyle = this.ink;
      c.stroke(wallPath);

      // 2. Sculpted cream footbed + arched ribbed royal-blue strap (45° foreshortened cleanly!)
      c.save();
      c.scale(topShow, 1.0);
      this._drawOrganicSlipperIdle(c, 1.0, 0, 3.2 / Math.sqrt(topShow));
      c.restore();

      c.restore();
    } else {
      // 'clapHand_human' | 'clapHand_cat' | 'clapHand_dog'
      // Oriented for LEFT hand (outer wrist extends toward -x/+y, rounded thumb clamps toward +x/-y)
      const skinId = assetKey.replace('clapHand_', '');
      const isDog = skinId === 'dog';
      const isCat = skinId === 'cat';
      const ink = isDog ? '#24120a' : this.ink;
      const lw = isDog ? 3.5 : 3.1;

      off.width = 220;
      off.height = 280;
      c.save();
      c.translate(128, 108);
      c.scale(2.1, 2.1);

      const handPath = new Path2D();
      handPath.moveTo(-46, 74);
      handPath.bezierCurveTo(-44, 34, -38, 0, -24, -18);
      handPath.bezierCurveTo(-14, -30, 6, -28, 12, -14);
      handPath.bezierCurveTo(16, -4, 11, 12, 9, 26);
      handPath.bezierCurveTo(7, 42, -2, 56, -10, 74);
      handPath.closePath();

      c.save();
      c.clip(handPath);
      if (isCat) {
        // White cat-sock paw + warm orange tabby wrist stripes!
        c.fillStyle = '#fffbf4';
        c.fillRect(-56, -38, 82, 120);
        c.fillStyle = '#ee9543';
        c.beginPath();
        c.moveTo(-56, 26);
        c.quadraticCurveTo(-16, 16, 22, 28);
        c.lineTo(22, 82);
        c.lineTo(-56, 82);
        c.closePath();
        c.fill();
        c.fillStyle = '#c8661d';
        c.beginPath();
        c.ellipse(-36, 40, 14, 3.8, -0.18, 0, Math.PI * 2);
        c.ellipse(-4, 48, 13, 3.6, 0.14, 0, Math.PI * 2);
        c.ellipse(-32, 58, 13, 3.6, -0.14, 0, Math.PI * 2);
        c.fill();
      } else if (isDog) {
        // Butter-cream cel-shaded dachshund paw!
        const dg = c.createLinearGradient(-44, -24, 16, 62);
        dg.addColorStop(0, '#fae2aa');
        dg.addColorStop(0.58, '#ecc37c');
        dg.addColorStop(1, '#d7a658');
        c.fillStyle = dg;
        c.fillRect(-56, -38, 82, 120);
      } else {
        // Smooth wrinkle-free kawaii peach human hand!
        const sg = c.createLinearGradient(-46, -24, 18, 60);
        sg.addColorStop(0, '#ffe4cf');
        sg.addColorStop(0.55, '#fbd0b2');
        sg.addColorStop(1, '#f3ba95');
        c.fillStyle = sg;
        c.fillRect(-56, -38, 82, 120);
        c.fillStyle = 'rgba(232, 134, 108, 0.22)';
        c.beginPath();
        c.ellipse(-18, 18, 9, 6, -0.25, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      c.lineWidth = lw;
      c.strokeStyle = ink;
      c.lineJoin = 'round';
      c.stroke(handPath);

      // Plump rounded thumb clamping cleanly onto the outer lower heel
      c.beginPath();
      c.moveTo(-18, 2);
      c.bezierCurveTo(-8, -14, 8, -16, 13, -5);
      c.bezierCurveTo(15, 4, 6, 10, -4, 9);
      c.fillStyle = isCat ? '#fffdf8' : (isDog ? '#fae4b2' : '#ffe5d1');
      c.fill();
      c.lineWidth = lw * 0.85;
      c.lineCap = 'round';
      c.strokeStyle = ink;
      c.stroke();

      c.restore();
      this._applyBottomFadeMask(c, off.width, off.height, 212, 266);
    }

    this.petSpriteCache[assetKey] = off;
    return off;
  }

  drawHandsBack(ctx, handState, w, h, unitScale, handSkin = 'human') {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;

    const openAlpha = Math.max(0, Math.min(1, 1 - Math.max(0, (handState.clasp - 0.35) / 0.4)));
    if (openAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility * openAlpha));

    const isPet = handSkin === 'cat' || handSkin === 'dog';
    const isThrowing = handState.throwTime >= 0;
    // On throw release across ALL 3 items (紅木筊/10元硬幣/藍白拖), 喵爪爪 & 汪爪爪 show PALM-UP meat pads (paw-palm-*.png)!
    const studioPaw = handSkin === 'cat'
      ? (isThrowing ? this.sprites.pawPalmCat : this.sprites.pawShakeCat)
      : (handSkin === 'dog' ? (isThrowing ? this.sprites.pawPalmDog : this.sprites.pawShakeDog) : null);
    const useStudioPaw = isPet && this._isReady(studioPaw);
    const handImg = useStudioPaw ? studioPaw : this._getHandSpriteForSkin(handSkin, 'open');

    const drawH = (useStudioPaw ? 226 : (isPet ? 214 : 228)) * unitScale;
    const dims = this._isDrawableReady(handImg) ? this._getDrawableDims(handImg) : { w: 178, h: 228 };
    const drawW = drawH * (dims.w / dims.h);
    const slimX = useStudioPaw ? 1.0 : (isPet ? 0.96 : 0.85);

    const thrustPulse =
      handState.throwTime >= 0 && handState.throwTime < 0.18
        ? Math.sin((handState.throwTime / 0.18) * Math.PI)
        : 0;

    for (const side of [-1, 1]) {
      ctx.save();
      const baseSpread = useStudioPaw ? 72 : (isPet ? 76 : 80);
      const spreadX = (baseSpread + handState.openAmount * 52 - handState.clasp * 50) * unitScale;
      const spreadY = (6 - handState.openAmount * 22) * unitScale;
      const handAngle =
        side * (0.06 + handState.openAmount * 0.44 - handState.clasp * 0.14) +
        handState.shakeRot * (side === -1 ? 1 : -0.88);
      const foldScaleX = Math.max(0.70, 1 - handState.clasp * 0.26) * slimX * (1 - thrustPulse * 0.05);
      const thrustScaleY = 1 + thrustPulse * 0.10;

      ctx.translate(cx + side * spreadX, baseY + spreadY);
      ctx.rotate(handAngle);
      ctx.scale(side * foldScaleX, thrustScaleY);

      ctx.save();
      const hrx = drawW * 0.44;
      const hry = drawH * 0.40;
      ctx.translate(4 * unitScale, 14 * unitScale);
      ctx.scale(1, hry / hrx);
      const hsg = ctx.createRadialGradient(0, 0, hrx * 0.2, 0, 0, hrx);
      hsg.addColorStop(0, 'rgba(128, 72, 46, 0.15)');
      hsg.addColorStop(1, 'rgba(128, 72, 46, 0)');
      ctx.fillStyle = hsg;
      ctx.beginPath();
      ctx.arc(0, 0, hrx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (this._isDrawableReady(handImg)) {
        ctx.drawImage(handImg, -drawW * 0.48, -drawH * 0.54, drawW, drawH);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * 紅木筊 (wood) 100% Studio-PNG idle -> W4 shaking renderer (Plan A):
   * - 喵爪爪 / 汪爪爪: Continuous seamless motion using ONLY the approved fluffy studio PNGs
   *   (paw-shake-cat.png / paw-shake-dog.png) gliding from relaxed idle into W4 (zero vector paws!).
   * - 手手: Smoothly transitions from slimmed hand-qcute-open-right.png into slimmed
   *   hand-qcute-clasp.png (0.80x width — ZERO bloated palm, ZERO missing center chunk!) cradling
   *   the two peeking red wooden Jiaobei with golden spiritual stars!
   */
  drawWoodHandsAndPieces(ctx, handState, w, h, unitScale, handSkin, pieces, currentStyle) {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;
    const t = handState.time;
    const holdAmt = Math.max(0, Math.min(1, handState.clasp));
    const isCat = handSkin === 'cat';
    const isDog = handSkin === 'dog';
    const isPet = isCat || isDog;

    if (isPet) {
      // === 喵爪爪 / 汪爪爪: 100% studio fluffy paws continuously from idle -> W4 holding! ===
      const pawSprite = isCat ? this.sprites.pawShakeCat : this.sprites.pawShakeDog;
      const clapWave = holdAmt > 0.08 ? Math.abs(Math.sin(t * 21)) * holdAmt : 0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility));

      // Soft warm ground contact shadow
      ctx.save();
      ctx.translate(cx, baseY + 86 * unitScale);
      ctx.scale(1, 0.25);
      const sg = ctx.createRadialGradient(0, 0, 16 * unitScale, 0, 0, (148 - holdAmt * 22) * unitScale);
      sg.addColorStop(0, 'rgba(92, 52, 28, 0.19)');
      sg.addColorStop(1, 'rgba(92, 52, 28, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, (148 - holdAmt * 22) * unitScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 1: Pair of plump red Round-2 #8 Jiaobei gliding smoothly from idle -> W4 peeking crescents!
      const jiaobeiSpread = (66 - holdAmt * 43 + clapWave * 7) * unitScale;
      const jiaobeiY = baseY - (20 + holdAmt * 22 + clapWave * 4) * unitScale;
      const jiaobeiTilt = 1.18 + holdAmt * 0.38 - clapWave * 0.09;
      const jiaobeiScale = unitScale * (1.02 + holdAmt * 0.10);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + side * jiaobeiSpread, jiaobeiY);
        ctx.rotate(side * -jiaobeiTilt + handState.shakeRot * 0.65);
        this._drawWoodJiaobei(ctx, jiaobeiScale, side === 1, 1.0, 0, false);
        ctx.restore();
      }

      // Layer 2: Approved fluffy studio paws (paw-shake-cat.png / paw-shake-dog.png) cradling from below!
      if (this._isReady(pawSprite)) {
        const drawH = (196 + holdAmt * 4) * unitScale;
        const drawW = drawH * (pawSprite.naturalWidth / pawSprite.naturalHeight);
        for (const side of [-1, 1]) {
          const hx = (76 - holdAmt * 30 + clapWave * 6) * unitScale;
          const hy = baseY + (56 - holdAmt * 4) * unitScale;
          const rot = side * (0.05 - holdAmt * 0.11 + clapWave * 0.06) + handState.shakeRot * 0.72;
          ctx.save();
          ctx.translate(cx + side * hx, hy);
          ctx.rotate(rot);
          ctx.scale(side, 1);
          ctx.drawImage(pawSprite, -drawW * 0.50, -drawH * 0.46, drawW, drawH);
          ctx.restore();
        }
      }

      // Golden spiritual sparkle stars twinkling above the peeking red crescents during W4 hold!
      if (holdAmt > 0.22) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (holdAmt - 0.22) * 1.45);
        ctx.fillStyle = '#f8cb56';
        ctx.strokeStyle = this.ink;
        ctx.lineWidth = 1.7 * unitScale;
        const starBob = Math.sin(t * 16) * 3.5 * unitScale;
        this._drawFourPointStar(ctx, cx - 54 * unitScale, baseY - 82 * unitScale + starBob, 8.5 * unitScale);
        this._drawFourPointStar(ctx, cx + 56 * unitScale, baseY - 78 * unitScale - starBob, 7.5 * unitScale);
        this._drawFourPointStar(ctx, cx, baseY - 96 * unitScale - starBob * 0.6, 9.5 * unitScale);
        ctx.restore();
      }

      ctx.restore();
      if (handState.throwTime < 0) {
        this._drawHandDecor(ctx, cx, baseY - 6 * unitScale, unitScale, handState.shakeIntensity, handState.time, holdAmt * 0.55);
      }
      return;
    }

    // === 手手 (human): Smooth idle open hands -> Slimmed studio hand-qcute-clasp.png W4! ===
    const w4Alpha = Math.max(0, Math.min(1, (handState.clasp - 0.20) / 0.36));
    const idleAlpha = 1 - w4Alpha;

    if (idleAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, idleAlpha));
      this.drawHandsBack(ctx, { ...handState, clasp: handState.clasp * 0.45 }, w, h, unitScale, handSkin);
      for (const p of pieces) {
        this.drawItem(ctx, p, currentStyle, unitScale * currentStyle.physics.inHandScale, {
          drawShadow: false,
          alpha: 1,
        });
      }
      ctx.restore();
    }

    if (w4Alpha > 0.01) {
      const clapWave = Math.abs(Math.sin(t * 21));
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility * w4Alpha));

      // Soft warm ground contact shadow
      ctx.save();
      ctx.translate(cx, baseY + 86 * unitScale);
      ctx.scale(1, 0.25);
      const sg = ctx.createRadialGradient(0, 0, 16 * unitScale, 0, 0, 120 * unitScale);
      sg.addColorStop(0, 'rgba(92, 52, 28, 0.20)');
      sg.addColorStop(1, 'rgba(92, 52, 28, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, 120 * unitScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 1: Pair of plump red Round-2 #8 Jiaobei peeking clearly above the slim clasped hands!
      const jiaobeiSpread = (23 + clapWave * 7) * unitScale;
      const jiaobeiY = baseY - (50 + clapWave * 4) * unitScale;
      const jiaobeiTilt = 1.54 - clapWave * 0.09;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + side * jiaobeiSpread, jiaobeiY);
        ctx.rotate(side * -jiaobeiTilt + handState.shakeRot * 0.65);
        this._drawWoodJiaobei(ctx, unitScale * 1.12, side === 1, 1.0, 0, false);
        ctx.restore();
      }

      // Layer 2: Approved studio hand-qcute-clasp.png slimmed to 0.80x (ZERO bloated palm, ZERO missing center!)
      const claspImg = this.sprites.clasp;
      if (this._isReady(claspImg)) {
        const drawH = 196 * unitScale;
        const drawW = drawH * (claspImg.naturalWidth / claspImg.naturalHeight);
        const squeeze = 0.96 + clapWave * 0.04;
        ctx.save();
        ctx.translate(cx, baseY + 42 * unitScale);
        ctx.rotate(handState.shakeRot * 0.88);
        ctx.scale(0.80 * squeeze, 1.02 * squeeze);
        ctx.drawImage(claspImg, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
        ctx.restore();
      }

      // Golden spiritual sparkle stars twinkling above the peeking red crescents!
      ctx.save();
      ctx.fillStyle = '#f8cb56';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.7 * unitScale;
      const starBob = Math.sin(t * 16) * 3.5 * unitScale;
      this._drawFourPointStar(ctx, cx - 54 * unitScale, baseY - 88 * unitScale + starBob, 8.5 * unitScale);
      this._drawFourPointStar(ctx, cx + 56 * unitScale, baseY - 84 * unitScale - starBob, 7.5 * unitScale);
      this._drawFourPointStar(ctx, cx, baseY - 102 * unitScale - starBob * 0.6, 9.5 * unitScale);
      ctx.restore();

      ctx.restore();
    }

    if (handState.throwTime < 0) {
      this._drawHandDecor(ctx, cx, baseY - 6 * unitScale, unitScale, handState.shakeIntensity, handState.time, w4Alpha * 0.55);
    }
  }

  /**
   * 10 元硬幣 (coin) 100% Studio-PNG idle -> C2 shaking renderer (Plan A):
   * - 喵爪爪 / 汪爪爪: Uses ONLY the approved fluffy studio PNGs (paw-shake-cat.png / paw-shake-dog.png)
   *   holding the lower rim of both clearly visible NT$10 silver coins & clinking them together!
   * - 手手: Uses slimmed studio hand-qcute-open-right.png cradling & clinking both coins!
   */
  drawCoinHandsAndPieces(ctx, handState, w, h, unitScale, handSkin, pieces, currentStyle) {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;
    const holdAmt = Math.max(0, Math.min(1, handState.clasp));
    const t = handState.time;
    const clinkWave = holdAmt > 0.05 ? Math.abs(Math.sin(t * 22)) : 0;
    const isCat = handSkin === 'cat';
    const isDog = handSkin === 'dog';
    const isPet = isCat || isDog;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility));

    if (isPet) {
      // === 喵爪爪 / 汪爪爪:
      //   - Idle (holdAmt -> 0): Approved fluffy dorsal paws holding lower rim of both coins
      //   - Shaking (holdAmt -> 1): Smoothly flips PALM-UP showing studio meat pads (paw-palm-cat/dog.png)
      //                             BEHIND both NT$10 coins, visibly cradling & clinking them! ===
      const dorsalSprite = isCat ? this.sprites.pawShakeCat : this.sprites.pawShakeDog;
      const palmSprite = isCat ? this.sprites.pawPalmCat : this.sprites.pawPalmDog;
      const palmAlpha = Math.max(0, Math.min(1, (holdAmt - 0.12) / 0.34));
      const dorsalAlpha = 1 - palmAlpha;

      // Soft warm ground contact shadow
      ctx.save();
      ctx.translate(cx, baseY + 86 * unitScale);
      ctx.scale(1, 0.25);
      const sg = ctx.createRadialGradient(0, 0, 16 * unitScale, 0, 0, (148 - holdAmt * 18) * unitScale);
      sg.addColorStop(0, 'rgba(92, 52, 28, 0.19)');
      sg.addColorStop(1, 'rgba(92, 52, 28, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, (148 - holdAmt * 18) * unitScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 1 (BEHIND COINS when shaking): Studio fluffy PALM-UP meat-pad paws cradling the coins!
      if (palmAlpha > 0.01 && this._isReady(palmSprite)) {
        const drawH = 224 * unitScale;
        const drawW = drawH * (palmSprite.naturalWidth / palmSprite.naturalHeight);
        ctx.save();
        ctx.globalAlpha *= palmAlpha;
        for (const side of [-1, 1]) {
          const hx = (60 + clinkWave * 7) * unitScale;
          const hy = baseY + 26 * unitScale;
          const rot = side * (-0.11 + clinkWave * 0.06) + handState.shakeRot * 0.72;
          ctx.save();
          ctx.translate(cx + side * hx, hy);
          ctx.rotate(rot);
          ctx.scale(side, 1);
          ctx.drawImage(palmSprite, -drawW * 0.50, -drawH * 0.52, drawW, drawH);
          ctx.restore();
        }
        ctx.restore();
      }

      // Layer 2: Both Taiwanese NT$10 silver coins clearly readable (Left: '10 拾圓', Right: Portrait)
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1;
        const p = pieces[i];
        const coinSpread = (72 - holdAmt * 28 + clinkWave * 8 * holdAmt) * unitScale;
        const clinkY = holdAmt * Math.sin(t * 28 + i * Math.PI) * 4.5 * unitScale;
        const coinY = baseY + (-22 + palmAlpha * 18) * unitScale + clinkY;
        const coinPiece = {
          ...p,
          x: cx + side * coinSpread + handState.shakeIntensity * Math.sin(t * 42 + i * 2.1) * 2.5 * unitScale,
          y: coinY,
          z: 0,
          yaw: side * (0.10 + holdAmt * 0.04) + handState.shakeRot * 0.7,
          flip: i === 0 ? Math.PI : 0,
        };
        this.drawItem(ctx, coinPiece, currentStyle, unitScale * (1.02 + holdAmt * 0.04), {
          drawShadow: false,
          alpha: 1,
        });
      }

      // Layer 3 (IN FRONT when idle): Approved fluffy dorsal paws holding lower rim of coins (fades smoothly into palm-up!)
      if (dorsalAlpha > 0.01 && this._isReady(dorsalSprite)) {
        const drawH = 192 * unitScale;
        const drawW = drawH * (dorsalSprite.naturalWidth / dorsalSprite.naturalHeight);
        ctx.save();
        ctx.globalAlpha *= dorsalAlpha;
        for (const side of [-1, 1]) {
          const hx = (74 - holdAmt * 18) * unitScale;
          const hy = baseY + 56 * unitScale;
          const rot = side * (0.04 - holdAmt * 0.08) + handState.shakeRot * 0.72;
          ctx.save();
          ctx.translate(cx + side * hx, hy);
          ctx.rotate(rot);
          ctx.scale(side, 1);
          ctx.drawImage(dorsalSprite, -drawW * 0.50, -drawH * 0.44, drawW, drawH);
          ctx.restore();
        }
        ctx.restore();
      }
    } else {
      // === 手手 (human): Slimmed studio hand-qcute-open-right.png visibly cradling & clinking both coins! ===
      const handImg = this.sprites.hand;
      const drawH = 228 * unitScale;
      const dims = this._isDrawableReady(handImg) ? this._getDrawableDims(handImg) : { w: 178, h: 228 };
      const drawW = drawH * (dims.w / dims.h);
      const slimX = 0.85;

      for (const side of [-1, 1]) {
        ctx.save();
        const spreadX = (80 - holdAmt * 18 + clinkWave * 7 * holdAmt) * unitScale;
        const spreadY = (6 + holdAmt * 14) * unitScale;
        const handAngle =
          side * (0.06 - holdAmt * 0.17 + clinkWave * 0.06 * holdAmt) +
          handState.shakeRot * (side === -1 ? 1 : -0.88);

        ctx.translate(cx + side * spreadX, baseY + spreadY);
        ctx.rotate(handAngle);
        ctx.scale(side * slimX, 1.0);

        ctx.save();
        const hrx = drawW * 0.44;
        const hry = drawH * 0.40;
        ctx.translate(4 * unitScale, 14 * unitScale);
        ctx.scale(1, hry / hrx);
        const hsg = ctx.createRadialGradient(0, 0, hrx * 0.2, 0, 0, hrx);
        hsg.addColorStop(0, 'rgba(128, 72, 46, 0.15)');
        hsg.addColorStop(1, 'rgba(128, 72, 46, 0)');
        ctx.fillStyle = hsg;
        ctx.beginPath();
        ctx.arc(0, 0, hrx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (this._isDrawableReady(handImg)) {
          ctx.drawImage(handImg, -drawW * 0.48, -drawH * 0.54, drawW, drawH);
        }
        ctx.restore();
      }

      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1;
        const p = pieces[i];
        const coinSpread = (72 - holdAmt * 28 + clinkWave * 8 * holdAmt) * unitScale;
        const clinkY = holdAmt * Math.sin(t * 28 + i * Math.PI) * 4.5 * unitScale;
        const coinPiece = {
          ...p,
          x: cx + side * coinSpread + handState.shakeIntensity * Math.sin(t * 42 + i * 2.1) * 2.5 * unitScale,
          y: baseY + (10 - holdAmt * 18) * unitScale + clinkY,
          z: 0,
          yaw: side * (0.12 + holdAmt * 0.04) + handState.shakeRot * 0.7,
          flip: i === 0 ? Math.PI : 0,
        };
        this.drawItem(ctx, coinPiece, currentStyle, unitScale * (currentStyle.physics.inHandScale + holdAmt * 0.08), {
          drawShadow: false,
          alpha: 1,
        });
      }
    }

    // Golden clink sparkles above the coins during holding!
    if (holdAmt > 0.18) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (holdAmt - 0.18) * 1.4);
      ctx.fillStyle = '#f8cb56';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6 * unitScale;
      const bob = Math.sin(t * 18) * 3.5 * unitScale;
      const starY = isPet ? baseY - 82 * unitScale : baseY - 68 * unitScale;
      this._drawFourPointStar(ctx, cx, starY + bob, 9.5 * unitScale);
      this._drawFourPointStar(ctx, cx - 54 * unitScale, starY + 10 * unitScale - bob, 7.2 * unitScale);
      this._drawFourPointStar(ctx, cx + 56 * unitScale, starY + 12 * unitScale + bob * 0.7, 7.2 * unitScale);
      ctx.restore();
    }

    ctx.restore();

    if (handState.throwTime < 0) {
      this._drawHandDecor(ctx, cx, baseY, unitScale, handState.shakeIntensity, handState.time, holdAmt * 0.30);
    }
  }

  drawHandsFront(ctx, handState, w, h, unitScale, handSkin = 'human') {
    if (handState.visibility <= 0.01 && !(handState.throwTime >= 0 && handState.throwTime < 0.26)) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;

    if (handState.throwTime >= 0 && handState.throwTime < 0.26) {
      this._drawThrowWhoosh(ctx, w * 0.5, h * 0.57, unitScale, handState.throwTime);
    }

    if (handState.visibility <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility));

    const claspCoverAlpha = Math.max(0, Math.min(1, (handState.clasp - 0.28) / 0.38));
    if (claspCoverAlpha > 0.01) {
      const claspImg = this._getHandSpriteForSkin(handSkin, 'clasp');
      const isPet = handSkin === 'cat' || handSkin === 'dog';
      const drawH = (isPet ? 228 : 236) * unitScale;
      const dims = this._isDrawableReady(claspImg) ? this._getDrawableDims(claspImg) : { w: 224, h: 236 };
      const drawW = drawH * (dims.w / dims.h);
      const slimX = isPet ? 0.96 : 0.86;

      ctx.save();
      ctx.globalAlpha *= claspCoverAlpha;
      const squeeze = 0.94 + Math.min(1, handState.clasp) * 0.07;
      ctx.translate(cx, baseY + 2 * unitScale);
      ctx.rotate(handState.shakeRot * 1.15);
      ctx.scale(squeeze * slimX, squeeze * 1.02);

      ctx.save();
      const crx = drawW * 0.44;
      const cry = drawH * 0.42;
      ctx.translate(2 * unitScale, 14 * unitScale);
      ctx.scale(1, cry / crx);
      const csg = ctx.createRadialGradient(0, 0, crx * 0.2, 0, 0, crx);
      csg.addColorStop(0, 'rgba(128, 72, 46, 0.17)');
      csg.addColorStop(1, 'rgba(128, 72, 46, 0)');
      ctx.fillStyle = csg;
      ctx.beginPath();
      ctx.arc(0, 0, crx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (this._isDrawableReady(claspImg)) {
        ctx.drawImage(claspImg, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
      } else {
        ctx.scale(unitScale, unitScale);
        this._drawClaspedClosedHands(ctx);
      }
      ctx.restore();
    }

    if (handState.throwTime < 0) {
      this._drawHandDecor(ctx, cx, baseY, unitScale, handState.shakeIntensity, handState.time, handState.clasp);
    }
    ctx.restore();
  }

  /**
   * Dedicated Enlarged Blue-and-White Slipper Grip Hands (supports human / cat / dog!):
   * - idle (clasp < 0.35): Both hands hold the enlarged blue-and-white slippers in V-stance!
   * - holding (clasp -> 1): Transitions smoothly into SOLE-TO-SOLE CLAPPING SHAKE (雙手握持鞋底對鞋底拍打蓄力)!
   */
  drawSlipperGripHands(ctx, handState, w, h, unitScale, handSkin = 'human') {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.60 + handState.offsetY + handState.shakeY;

    const clapAlpha = Math.max(0, Math.min(1, (handState.clasp - 0.25) / 0.35));
    const idleAlpha = 1 - clapAlpha;

    // 1. Idle / pre-clap V-stance grip
    if (idleAlpha > 0.01) {
      const gripImg = this._getHandSpriteForSkin(handSkin, 'slipperGrip');
      const isPet = handSkin === 'cat' || handSkin === 'dog';
      const drawH = 286 * unitScale;
      const dims = this._isDrawableReady(gripImg) ? this._getDrawableDims(gripImg) : { w: 208, h: 335 };
      const drawW = drawH * (dims.w / dims.h);
      const slimX = 1.0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility * idleAlpha));

      for (const side of [-1, 1]) {
        ctx.save();
        const spreadX = (86 - handState.clasp * 26) * unitScale;
        const cockLift = (-10 - handState.clasp * 10) * unitScale;
        const baseOutTilt = 0.02;
        const gripAngle =
          side * (baseOutTilt - handState.clasp * 0.14) +
          handState.shakeRot * (side === -1 ? 1.1 : -1.0);

        ctx.translate(cx + side * spreadX, baseY + cockLift);
        ctx.rotate(gripAngle);
        ctx.scale(side * slimX, 1.02);

        ctx.save();
        const hrx = drawW * 0.44;
        const hry = drawH * 0.42;
        ctx.translate(6 * unitScale, 16 * unitScale);
        ctx.scale(1, hry / hrx);
        const hsg = ctx.createRadialGradient(0, 0, hrx * 0.18, 0, 0, hrx);
        hsg.addColorStop(0, 'rgba(116, 62, 36, 0.17)');
        hsg.addColorStop(1, 'rgba(116, 62, 36, 0)');
        ctx.fillStyle = hsg;
        ctx.beginPath();
        ctx.arc(0, 0, hrx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (this._isDrawableReady(gripImg)) {
          ctx.drawImage(gripImg, -drawW * 0.5, -drawH * 0.54, drawW, drawH);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. Holding / Shaking: SOLE-TO-SOLE CLAP (雙手握持、鞋底對著鞋底拍打蓄力!)
    if (clapAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility * clapAlpha));
      this._drawSlipperSoleToSoleClap(ctx, cx, baseY - 12 * unitScale, unitScale, handState, handSkin);
      ctx.restore();
    }

    // Style A comic stars & shake arcs
    this._drawHandDecor(ctx, cx, baseY - 12 * unitScale, unitScale * 1.06, handState.shakeIntensity, handState.time, clapAlpha * 0.55);
  }

  /**
   * 100% Native Single-Pass AI Studio Art (Plan B — ZERO composite stitching, ZERO clipping!)
   * for Slipper Sole-to-Sole Clapping Shake (藍白拖按住甩動):
   * - 手手 (human):  assets/slipper-clap-right-human.png (mirrored left & right)
   * - 喵爪爪 (cat):  assets/slipper-clap-right-cat.png   (mirrored left & right)
   * - 汪爪爪 (dog):  assets/slipper-clap-right-dog.png   (mirrored left & right)
   */
  _drawSlipperSoleToSoleClap(ctx, cx, cy, unitScale, handState, handSkin) {
    const t = handState.time;
    const clapWave = Math.abs(Math.sin(t * 21)); // 0 (sole-to-sole smack!) -> 1 (drawn slightly apart!)
    const impact = Math.max(0, 1 - clapWave * 2.5);
    const isCat = handSkin === 'cat';
    const isDog = handSkin === 'dog';

    // Soft ground contact shadow beneath both clapping slippers
    ctx.save();
    ctx.translate(cx, cy + 124 * unitScale);
    ctx.scale(1, 0.24);
    const sg = ctx.createRadialGradient(0, 0, 18 * unitScale, 0, 0, 142 * unitScale);
    sg.addColorStop(0, 'rgba(92, 52, 28, 0.20)');
    sg.addColorStop(1, 'rgba(92, 52, 28, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, 142 * unitScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const clapSprite = isCat
      ? this.sprites.slipperClapRightCat
      : isDog
        ? this.sprites.slipperClapRightDog
        : this.sprites.slipperClapRightHuman;

    if (this._isReady(clapSprite)) {
      const drawH = 294 * unitScale;
      const drawW = drawH * (clapSprite.naturalWidth / clapSprite.naturalHeight);
      const spreadX = drawW * 0.45 + (3 + clapWave * 16) * unitScale;

      for (const side of [-1, 1]) {
        const tilt = side * (-0.015 + clapWave * 0.08) + handState.shakeRot * 0.48;
        ctx.save();
        ctx.translate(cx + side * spreadX, cy + 10 * unitScale);
        ctx.rotate(tilt);
        ctx.scale(side, 1);
        ctx.drawImage(clapSprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    }

    // Crisp comic CLAP impact rays at top & along the center sole seam on smack!
    if (impact > 0.05) {
      ctx.save();
      ctx.globalAlpha = impact * 0.95;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4 * unitScale;
      ctx.lineCap = 'round';
      const topY = cy - 134 * unitScale;
      for (const [dx, ang] of [[-24, -2.05], [-9, -1.72], [9, -1.42], [24, -1.09]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * unitScale, topY);
        ctx.lineTo(cx + dx * unitScale + Math.cos(ang) * 18 * unitScale, topY + Math.sin(ang) * 18 * unitScale);
        ctx.stroke();
      }
      ctx.strokeStyle = '#c84828';
      ctx.lineWidth = 2.6 * unitScale;
      for (const dy of [-54, -14, 24]) {
        const wy = cy + dy * unitScale;
        ctx.beginPath();
        ctx.moveTo(cx - 9 * unitScale, wy - 5 * unitScale);
        ctx.lineTo(cx, wy + 1 * unitScale);
        ctx.lineTo(cx + 9 * unitScale, wy - 5 * unitScale);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /**
   * Crisp Style A hand-drawn forward-fling whoosh lines bursting upward on throw release!
   */
  _drawThrowWhoosh(ctx, cx, cy, unitScale, throwTime) {
    const t = Math.max(0, Math.min(1, throwTime / 0.26));
    const alpha = Math.sin(t * Math.PI) * (1 - t * 0.35);
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineCap = 'round';

    const travel = t * 56 * unitScale;

    // 4 sweeping forward speed streaks trailing behind both launched hands
    for (const side of [-1, 1]) {
      // Main bold terracotta toss streak
      ctx.strokeStyle = '#c85838';
      ctx.lineWidth = (3.4 - t * 1.4) * unitScale;
      ctx.beginPath();
      ctx.moveTo(cx + side * 72 * unitScale, cy + 28 * unitScale - travel * 0.35);
      ctx.quadraticCurveTo(
        cx + side * 88 * unitScale,
        cy - 18 * unitScale - travel * 0.75,
        cx + side * 78 * unitScale,
        cy - 68 * unitScale - travel
      );
      ctx.stroke();

      // Secondary crisp espresso-ink outer motion arc
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = (2.2 - t * 0.8) * unitScale;
      ctx.beginPath();
      ctx.moveTo(cx + side * 110 * unitScale, cy + 16 * unitScale - travel * 0.25);
      ctx.quadraticCurveTo(
        cx + side * 124 * unitScale,
        cy - 22 * unitScale - travel * 0.65,
        cx + side * 108 * unitScale,
        cy - 54 * unitScale - travel * 0.95
      );
      ctx.stroke();
    }

    // Center little release burst spark ticks
    ctx.strokeStyle = '#d89438';
    ctx.lineWidth = 2.2 * unitScale;
    for (const [dx, dy, ang] of [[-26, -34, -1.85], [0, -46, -1.57], [26, -34, -1.29]]) {
      const r1 = (8 + t * 14) * unitScale;
      const r2 = (22 + t * 24) * unitScale;
      ctx.beginPath();
      ctx.moveTo(cx + dx * unitScale + Math.cos(ang) * r1, cy + dy * unitScale - travel * 0.5 + Math.sin(ang) * r1);
      ctx.lineTo(cx + dx * unitScale + Math.cos(ang) * r2, cy + dy * unitScale - travel * 0.5 + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Style A hand-drawn ink & peach-watercolor SYMMETRICAL CLASPED HANDS (雙手合掌蓋住搖動).
   * Both palms fold inward like closing a book, pressing tightly together along the center seam
   * with both thumbs side-by-side sealing the top and cupped fingers curving gracefully forward —
   * matching the exact skin palette, espresso ink weight (#362016), and wrist fade of hand-right.png!
   */
  _drawClaspedClosedHands(ctx) {
    // Soft warm ground contact shadow beneath the clasped hands (fast radial gradient, zero GPU blur!)
    ctx.save();
    ctx.translate(0, 6);
    ctx.scale(1, 98 / 68);
    const csg = ctx.createRadialGradient(0, 0, 14, 0, 0, 68);
    csg.addColorStop(0, 'rgba(128, 72, 46, 0.18)');
    csg.addColorStop(1, 'rgba(128, 72, 46, 0)');
    ctx.fillStyle = csg;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw symmetrical Left (-1) and Right (+1) cupped hands pressed tightly palm-to-palm at x = 0
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);

      // 1. Softly fading watercolor wrist (matching hand-right.png's exact wrist fade)
      const wristGrad = ctx.createLinearGradient(12, 48, 44, 134);
      wristGrad.addColorStop(0, '#f9c79d');
      wristGrad.addColorStop(0.55, '#f2b78a');
      wristGrad.addColorStop(0.86, 'rgba(242, 183, 138, 0.35)');
      wristGrad.addColorStop(1, 'rgba(251, 246, 236, 0)');

      ctx.beginPath();
      ctx.moveTo(4, 52);
      ctx.lineTo(14, 132);
      ctx.lineTo(48, 128);
      ctx.lineTo(40, 48);
      ctx.closePath();
      ctx.fillStyle = wristGrad;
      ctx.fill();

      // Warm watercolor side-shadow on outer wrist edge
      ctx.fillStyle = 'rgba(232, 146, 100, 0.34)';
      ctx.beginPath();
      ctx.moveTo(31, 48);
      ctx.lineTo(40, 48);
      ctx.lineTo(47, 118);
      ctx.lineTo(36, 118);
      ctx.closePath();
      ctx.fill();

      // Crisp ink outer & inner wrist contours (open at faded bottom)
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, 48);
      ctx.lineTo(47, 114);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(5, 58);
      ctx.lineTo(12, 112);
      ctx.stroke();

      // 2. Cupped back-of-hand & stacked fingers shell curving forward to the fingertips
      const traceShell = () => {
        ctx.beginPath();
        // Center base between palms
        ctx.moveTo(0, 56);
        // Bottom heel of palm curving out to wrist edge
        ctx.quadraticCurveTo(22, 60, 40, 48);
        // Cupped outer back of hand swelling gently around the hollow cavity holding the Jiaobei
        ctx.bezierCurveTo(58, 22, 62, -20, 46, -56);
        // Tapered curved fingers meeting neatly forward at the fingertips (x = 0)
        ctx.bezierCurveTo(36, -80, 20, -104, 8, -110);
        ctx.quadraticCurveTo(2, -113, 0, -106);
        ctx.closePath();
      };

      const shellGrad = ctx.createLinearGradient(0, -104, 58, 52);
      shellGrad.addColorStop(0, '#ffe4c8');
      shellGrad.addColorStop(0.5, '#fac89e');
      shellGrad.addColorStop(0.88, '#eda97c');
      shellGrad.addColorStop(1, '#e29668');

      traceShell();
      ctx.fillStyle = shellGrad;
      ctx.fill();

      // Watercolor warm contour shading clipped strictly inside the shell
      ctx.save();
      traceShell();
      ctx.clip();
      ctx.fillStyle = 'rgba(226, 134, 88, 0.28)';
      ctx.beginPath();
      ctx.ellipse(46, -4, 22, 74, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp espresso ink contour of the hand shell (re-tracing shell cleanly!)
      traceShell();
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 3. Delicate stacked finger ridge lines along upper outer slope (index -> middle -> ring depth)
      ctx.strokeStyle = 'rgba(54, 32, 22, 0.72)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      // Index-to-middle finger contour curving from near fingertip down to upper knuckle
      ctx.beginPath();
      ctx.moveTo(11, -106);
      ctx.bezierCurveTo(24, -84, 32, -56, 30, -28);
      ctx.stroke();

      // Subtle ring-finger outer ridge
      ctx.beginPath();
      ctx.moveTo(27, -86);
      ctx.bezierCurveTo(40, -64, 46, -38, 42, -14);
      ctx.stroke();

      // Delicate hand-drawn finger joint ticks (matching Style A hand-right.png!)
      ctx.strokeStyle = 'rgba(54, 32, 22, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6, -78);
      ctx.quadraticCurveTo(13, -80, 19, -76);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, -54);
      ctx.quadraticCurveTo(16, -56, 23, -52);
      ctx.stroke();

      // 4. Pressed thumb sealing the top-center ridge (left & right thumbs side-by-side at x = 0!)
      const traceThumb = () => {
        ctx.beginPath();
        ctx.moveTo(1, 52);
        // Smooth inner edge of thumb pressing right against the opposite thumb at x = 0
        ctx.bezierCurveTo(1, 20, 1, -12, 2, -36);
        // Gently rounded thumb tip
        ctx.bezierCurveTo(3, -48, 16, -50, 20, -36);
        // Outer curve of thumb & thenar pad sweeping down to heel of hand
        ctx.bezierCurveTo(25, -18, 28, 12, 24, 38);
        ctx.quadraticCurveTo(20, 52, 8, 55);
        ctx.closePath();
      };

      const thumbGrad = ctx.createLinearGradient(1, -46, 26, 48);
      thumbGrad.addColorStop(0, '#ffe6cb');
      thumbGrad.addColorStop(0.55, '#fbd0a8');
      thumbGrad.addColorStop(1, '#f0b284');

      traceThumb();
      ctx.fillStyle = thumbGrad;
      ctx.fill();

      // Crisp ink outline around thumb (open slightly at lower palm blend)
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(1, 52);
      ctx.bezierCurveTo(1, 20, 1, -12, 2, -36);
      ctx.bezierCurveTo(3, -48, 16, -50, 20, -36);
      ctx.bezierCurveTo(24, -18, 26, 8, 23, 32);
      ctx.stroke();

      // Soft thumbnail detail & thumb joint crease (matching Style A's delicate ink touch!)
      ctx.fillStyle = 'rgba(255, 248, 240, 0.52)';
      ctx.strokeStyle = 'rgba(54, 32, 22, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(11, -35, 4.5, 6.8, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(54, 32, 22, 0.48)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(5, -12);
      ctx.quadraticCurveTo(12, -10, 18, -13);
      ctx.stroke();

      // Subtle wrist crease
      ctx.beginPath();
      ctx.moveTo(12, 54);
      ctx.quadraticCurveTo(24, 51, 34, 53);
      ctx.stroke();

      ctx.restore();
    }

    // Crisp center dark-espresso seam emphasizing tightly pressed palms & thumbs
    ctx.save();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -106);
    ctx.lineTo(0, 56);
    ctx.stroke();
    ctx.restore();
  }

  _drawHandDecor(ctx, cx, baseY, unitScale, shakeIntensity, time, clasp = 0) {
    ctx.save();
    ctx.strokeStyle = this.ink;
    ctx.fillStyle = '#fffdf7';
    ctx.lineWidth = 1.9 * unitScale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const spreadOffset = (1 - clasp * 0.28);
    const bob = Math.sin(time * (shakeIntensity > 0.1 ? 14 : 2.6)) * 3 * unitScale;

    this._drawFourPointStar(ctx, cx - 154 * spreadOffset * unitScale, baseY - 102 * unitScale + bob, (8 + shakeIntensity * 3) * unitScale);
    this._drawFourPointStar(ctx, cx + 156 * spreadOffset * unitScale, baseY - 96 * unitScale - bob, (7.5 + shakeIntensity * 3) * unitScale);

    ctx.beginPath();
    ctx.arc(cx + 138 * spreadOffset * unitScale, baseY - 122 * unitScale + bob * 0.6, 3.6 * unitScale, 0, Math.PI * 2);
    ctx.stroke();

    if (shakeIntensity > 0.08) {
      const pulse = 0.65 + Math.sin(time * 30) * 0.35;
      ctx.globalAlpha = Math.min(1, shakeIntensity * pulse * 1.15);
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4 * unitScale;

      const shakeBaseR = clasp > 0.3 ? 114 : 158;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const rad = (shakeBaseR + i * 14) * unitScale;
          const jitter = Math.sin(time * 38 + i * 2 + side) * 0.08;
          const a0 = side === -1 ? Math.PI * 0.84 + jitter : -Math.PI * 0.16 + jitter;
          const a1 = side === -1 ? Math.PI * 1.16 + jitter : Math.PI * 0.16 + jitter;
          ctx.beginPath();
          ctx.arc(cx, baseY - 4 * unitScale, rad, a0, a1);
          ctx.stroke();
        }
      }

      // Energetic comic rattle burst lines right above the hands!
      const topY = baseY - (clasp > 0.3 ? 118 : 138) * unitScale;
      for (const t of [-1, 0, 1]) {
        const ang = -Math.PI * 0.5 + t * 0.4;
        const r1 = 8 * unitScale;
        const r2 = (22 + Math.sin(time * 36 + t) * 5) * unitScale;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, topY + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, topY + Math.sin(ang) * r2);
        ctx.stroke();
      }
    } else {
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.9 * unitScale;
      for (const side of [-1, 1]) {
        const a0 = side === -1 ? Math.PI * 0.94 : -Math.PI * 0.06;
        const a1 = side === -1 ? Math.PI * 1.06 : Math.PI * 0.06;
        ctx.beginPath();
        ctx.arc(cx, baseY + 6 * unitScale, 174 * unitScale, a0, a1);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawFourPointStar(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Renders crisp circular dock previews for the 3 contrasting items.
   */
  renderDockPreview(canvas, style) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 66;
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    if (style.id === 'wood') {
      this.drawItem(ctx, { index: 0, x: 24, y: 31, z: 0, yaw: -0.62, flip: Math.PI, standing: false }, style, 0.36, { drawShadow: false });
      this.drawItem(ctx, { index: 1, x: 40, y: 38, z: 0, yaw: -0.34, flip: 0, standing: false }, style, 0.36, { drawShadow: false });
    } else if (style.id === 'coin') {
      this.drawItem(ctx, { index: 0, x: 25, y: 30, z: 0, yaw: -0.14, flip: 0, standing: false }, style, 0.44, { drawShadow: false });
      this.drawItem(ctx, { index: 1, x: 40, y: 37, z: 0, yaw: 0.08, flip: Math.PI, standing: false }, style, 0.48, { drawShadow: false });
    } else if (style.id === 'slipper') {
      if (this._isReady(this.sprites.slipperLandedFront) && this._isReady(this.sprites.slipperLandedBack)) {
        const fImg = this.sprites.slipperLandedFront;
        const bImg = this.sprites.slipperLandedBack;
        const w = 44;
        const h = w * (fImg.naturalHeight / fImg.naturalWidth);
        ctx.save();
        ctx.translate(31, 22);
        ctx.rotate(-0.18);
        ctx.drawImage(bImg, -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
        ctx.save();
        ctx.translate(34, 42);
        ctx.rotate(-0.08);
        ctx.drawImage(fImg, -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(22, 33);
        ctx.rotate(-0.08);
        this._drawOrganicSlipperIdle(ctx, 0.25, 0, 2.4);
        ctx.restore();
        ctx.save();
        ctx.translate(44, 33);
        ctx.rotate(0.08);
        this._drawOrganicSlipperIdle(ctx, 0.25, 0, 2.4);
        ctx.restore();
      }
    }
  }

  /**
   * Renders the Hand Skin preview icon inside the Hand Switcher circle & upward picker tray.
   * Uses the exact approved studio PNGs for all 3 skins (手手 / 喵爪爪 / 汪爪爪)!
   */
  renderHandSwitcherPreview(canvas, handSkinId) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 60;
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const studioThumb = handSkinId === 'cat'
      ? this.sprites.pawShakeCat
      : (handSkinId === 'dog' ? this.sprites.pawShakeDog : this.sprites.hand);
    const img = this._isReady(studioThumb) ? studioThumb : this._getHandSpriteForSkin(handSkinId, 'open');

    if (this._isDrawableReady(img)) {
      const dims = this._getDrawableDims(img);
      const drawH = handSkinId === 'human' ? 46 : 50;
      const drawW = drawH * (dims.w / dims.h) * (handSkinId === 'human' ? 0.86 : 1.0);
      ctx.drawImage(img, (size - drawW) * 0.5, (size - drawH) * 0.5 + 3, drawW, drawH);
    }
  }

  // ========================================================
  // v4.0 Fortune Tube (Q1 / Q2 / Q9) + Popsicle Sticks + Churro Easter Egg
  // ========================================================
  _getTubeSprite(tubeId) {
    if (tubeId === 'q2') return this.sprites.tubeQ2;
    if (tubeId === 'q9') return this.sprites.tubeQ9;
    return this.sprites.tubeQ1;
  }

  _getTubeHandSprite(tubeId, skinId) {
    const s = skinId === 'cat' ? 'Cat' : skinId === 'dog' ? 'Dog' : 'Human';
    const prefix = tubeId === 'q2' ? 'tubeQ2' : tubeId === 'q9' ? 'tubeQ9' : 'tubeQ1';
    return this.sprites[prefix + s] || this._getTubeSprite(tubeId);
  }

  _getStickSprite(tubeId, tierKey) {
    if (tubeId === 'q1' && this.sprites.stickQ1) return this.sprites.stickQ1[tierKey] || null;
    if (tubeId === 'q2' && this.sprites.stickQ2) return this.sprites.stickQ2[tierKey] || null;
    return null;
  }

  _drawPopsicleStickBody(ctx, w, h, colors, labelText, scale) {
    const rad = w * 0.46;
    const x = -w * 0.5;
    const y = -h * 0.5;

    // Pastel ice-pop wooden paddle fill
    this._roundRect(ctx, x, y, w, h, rad);
    const grad = ctx.createLinearGradient(x, y, x + w, y + h * 0.35);
    grad.addColorStop(0, colors.light);
    grad.addColorStop(0.45, colors.base);
    grad.addColorStop(1, colors.dark);
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft creamy popsicle highlight stripe along left side
    this._roundRect(ctx, x + w * 0.14, y + h * 0.08, w * 0.22, h * 0.78, w * 0.11);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fill();

    // Subtle inner wood-paddle groove line
    this._roundRect(ctx, x + w * 0.12, y + h * 0.06, w * 0.76, h * 0.88, rad * 0.72);
    ctx.strokeStyle = 'rgba(54, 32, 22, 0.14)';
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();

    // Bold hand-drawn espresso ink outline
    this._roundRect(ctx, x, y, w, h, rad);
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6 * scale;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crisp vertical Traditional Chinese fortune label
    if (labelText) {
      ctx.save();
      ctx.fillStyle = colors.text || this.ink;
      const chars = Array.from(labelText);
      const fontSize = Math.round((chars.length > 1 ? 19 : 22) * scale);
      ctx.font = `900 ${fontSize}px "Noto Serif TC", "BiauKai", "Microsoft JhengHei", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const stepY = fontSize * 1.18;
      const startY = -((chars.length - 1) * stepY) * 0.5 + 2 * scale;
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 0, startY + idx * stepY);
      });
      ctx.restore();
    }
  }

  /**
   * Draws the selected Fortune Tube (Q1/Q2/Q9) using 100% Native Single-Pass AI Tube+Hand Art
   * (ZERO composite hand clipping!), with 3D front-lip mouth masking so the 5 tidy pastel
   * popsicle sticks genuinely emerge FROM INSIDE the hollow mouth opening!
   * When ejectedStickKey matches one of the 5 sticks, that stick disappears cleanly from the tube!
   */
  drawFortuneTubeScene(ctx, handState, viewW, viewH, unitScale, skinId, tubeId, ejectedStickKey = null) {
    const cx = viewW * 0.5 + handState.shakeX;
    const baseY = viewH * 0.645 + handState.offsetY + handState.shakeY;
    const holdAmt = Math.max(0, Math.min(1, handState.clasp || 0));
    const shake = handState.shakeIntensity || 0;
    const t = handState.time || 0;
    const vis = Math.max(0, Math.min(1, handState.visibility != null ? handState.visibility : 1));
    if (vis <= 0.01) return;

    const unifiedImg = this._getTubeHandSprite(tubeId, skinId);
    const spriteH = 266 * unitScale;
    const spriteW = this._isReady(unifiedImg)
      ? spriteH * (unifiedImg.naturalWidth / unifiedImg.naturalHeight)
      : 196 * unitScale;
    const bodyW = spriteW * 0.554;

    // Gentle idle tilt + lively shake rock
    const tilt =
      (1 - holdAmt) * Math.sin(t * 2.1) * 0.032 +
      holdAmt * (handState.shakeRot * 1.45 + Math.sin(t * 24) * 0.095 * shake);

    ctx.save();
    ctx.globalAlpha = vis;
    ctx.translate(cx, baseY);
    ctx.rotate(tilt);

    // 1. Draw FULL Native Single-Pass Tube + Hugging Hands/Paws PNG (zero clipping!)
    if (this._isReady(unifiedImg)) {
      ctx.drawImage(unifiedImg, -spriteW * 0.5, -spriteH * 0.5, spriteW, spriteH);
    }

    // Verified pixel-accurate inner hollow mouth ellipse across all 9 Plan B tube+hand sprites
    const lipY = (-0.5 + 0.078) * spriteH;
    const lipRx = 0.232 * spriteW;
    const lipRy = 0.048 * spriteH;

    const peekSticks = [
      { key: 'da_ji',    x: -0.21,  rot: -0.14, lift: 0.0, yOff: 4, colors: { base: '#ff9eb5', light: '#ffd4e0', dark: '#c95c78' } },
      { key: 'ji',       x: -0.105, rot: -0.07, lift: 0.7, yOff: 0, colors: { base: '#ffd45e', light: '#fff1b3', dark: '#c9921e' } },
      { key: 'ping',     x:  0.00,  rot:  0.01, lift: 1.5, yOff: 5, colors: { base: '#96dec9', light: '#d6f7ed', dark: '#4c9c87' } },
      { key: 'xiong',    x:  0.105, rot:  0.08, lift: 2.3, yOff: 1, colors: { base: '#c5a6e8', light: '#e8d9fa', dark: '#7c5aa8' } },
      { key: 'da_xiong', x:  0.21,  rot:  0.15, lift: 3.1, yOff: 4, colors: { base: '#9693a1', light: '#d6d4de', dark: '#545160' } },
    ];
    const stickW = 17.5 * unitScale;
    const stickH = 92 * unitScale;

    // 2. For Q9 Transparent Glass Candy Jar: softly show the lower shafts of remaining sticks inside the glass belly!
    if (tubeId === 'q9') {
      ctx.save();
      this._roundRect(ctx, -spriteW * 0.16, -spriteH * 0.24, spriteW * 0.32, spriteH * 0.44, 14 * unitScale);
      ctx.clip();
      ctx.globalAlpha = vis * 0.26;
      for (let i = 0; i < peekSticks.length; i++) {
        const st = peekSticks[i];
        if (ejectedStickKey && st.key === ejectedStickKey) continue;
        const bounce = shake * Math.abs(Math.sin(t * 28 + st.lift * 2.1)) * 18 * unitScale;
        const sx = st.x * bodyW * 0.86;
        const sy = lipY + 62 * unitScale + st.yOff * unitScale - bounce;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(st.rot * 0.7 + Math.sin(t * 22 + st.lift) * 0.04 * shake);
        this._drawPopsicleStickBody(ctx, stickW * 0.92, stickH * 1.15, st.colors, '', unitScale * 0.62);
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. 3D Front-Lip Mouth Clip: draw the 5 tidy pastel sticks emerging FROM INSIDE the hollow mouth!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-lipRx - 48 * unitScale, -spriteH * 1.35);
    ctx.lineTo(lipRx + 48 * unitScale, -spriteH * 1.35);
    ctx.lineTo(lipRx, lipY);
    // Lower half (0 -> Math.PI) traces the exact front inner rim curve of the hollow tube mouth!
    ctx.ellipse(0, lipY, lipRx, lipRy, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.clip();

    for (let i = 0; i < peekSticks.length; i++) {
      const st = peekSticks[i];
      if (ejectedStickKey && st.key === ejectedStickKey) continue;
      const bounce = shake * Math.abs(Math.sin(t * 28 + st.lift * 2.1)) * 20 * unitScale;
      const sx = st.x * bodyW * 0.90;
      const stickImg = this._getStickSprite(tubeId, st.key);
      ctx.save();
      if (this._isReady(stickImg)) {
        const isQ2 = tubeId === 'q2';
        const sW = (isQ2 ? 22 : 19.5) * unitScale;
        const sH = sW * (stickImg.naturalHeight / stickImg.naturalWidth);
        const peekTop = (isQ2 ? 66 : 54) * unitScale;
        const sy = lipY + st.yOff * unitScale - bounce;
        ctx.translate(sx, sy);
        ctx.rotate(st.rot + Math.sin(t * 22 + st.lift) * 0.055 * shake);
        ctx.drawImage(stickImg, -sW * 0.5, -peekTop, sW, sH);
      } else {
        const sy = lipY - 8 * unitScale + st.yOff * unitScale - bounce;
        ctx.translate(sx, sy);
        ctx.rotate(st.rot + Math.sin(t * 22 + st.lift) * 0.055 * shake);
        this._drawPopsicleStickBody(ctx, stickW, stickH, st.colors, '', unitScale * 0.68);
      }
      ctx.restore();
    }
    ctx.restore();

    // Subtle warm inner front-rim lip shadow arc so the front lip clearly overlaps the sticks!
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, lipY, lipRx * 0.98, lipRy * 1.02, 0, 0.06 * Math.PI, 0.94 * Math.PI, false);
    ctx.strokeStyle = tubeId === 'q9' ? 'rgba(92, 68, 48, 0.34)' : 'rgba(48, 26, 14, 0.40)';
    ctx.lineWidth = 2.4 * unitScale;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // 4. Lively motion arcs & sparkles while shaking
    if (shake > 0.08) {
      ctx.strokeStyle = 'rgba(84, 52, 34, 0.46)';
      ctx.lineWidth = 2.4 * unitScale;
      ctx.lineCap = 'round';
      const arcR = bodyW * 0.92 + 22 * unitScale;
      for (const side of [-1, 1]) {
        const a0 = side === -1 ? Math.PI * 0.82 : -Math.PI * 0.18;
        const a1 = side === -1 ? Math.PI * 1.18 : Math.PI * 0.18;
        ctx.beginPath();
        ctx.arc(0, -14 * unitScale, arcR, a0, a1);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffd95a';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6 * unitScale;
      this._drawFourPointStar(ctx, -bodyW * 0.78, -spriteH * 0.44, 8 * unitScale);
      this._drawFourPointStar(ctx, bodyW * 0.80, -spriteH * 0.40, 7 * unitScale);
    }

    ctx.restore();
  }

  /**
   * Draws the ejected Fortune Stick (pastel popsicle stick OR 9999 Pure Gold Bar Easter Egg!)
   */
  drawFortuneStickPiece(ctx, stickObj, unitScale, opts = {}) {
    const tier = stickObj.tier;
    if (!tier) return;
    const drawShadow = opts.drawShadow !== false;
    const showLabel = Boolean(opts.showLabel);
    const labelAlpha = opts.labelAlpha != null ? opts.labelAlpha : 1;
    const isGoldBar = Boolean(tier.isGoldBar);
    const tubeId = opts.tubeId || 'q9';
    const customStickImg = !isGoldBar ? this._getStickSprite(tubeId, tier.key) : null;

    const z = Math.max(0, stickObj.z || 0);
    const liftScale = 1 + Math.min(0.42, z / 320);

    // Grounded soft floor shadow
    if (drawShadow) {
      const shScale = Math.max(0.42, 1 - z / 360);
      const shAlpha = Math.max(0.08, 0.24 - z / 900);
      ctx.save();
      ctx.translate(stickObj.x + z * 0.10, stickObj.y + 12 * unitScale + z * 0.05);
      ctx.rotate(stickObj.yaw * 0.65);
      ctx.fillStyle = `rgba(68, 42, 26, ${shAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, (isGoldBar ? 46 : 28) * unitScale * shScale, (isGoldBar ? 92 : 84) * unitScale * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const sx = stickObj.x;
    const sy = stickObj.y - z;

    ctx.save();
    ctx.translate(sx, sy);

    // Celebratory golden sunburst halo behind landed 9999 Gold Bar Easter Egg!
    if (isGoldBar && showLabel && labelAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = labelAlpha * 0.88;
      const haloR = 118 * unitScale;
      const halo = ctx.createRadialGradient(0, 0, 14 * unitScale, 0, 0, haloR);
      halo.addColorStop(0, 'rgba(255, 244, 172, 0.90)');
      halo.addColorStop(0.55, 'rgba(255, 198, 56, 0.38)');
      halo.addColorStop(1, 'rgba(255, 198, 56, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd84d';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.6 * unitScale;
      this._drawFourPointStar(ctx, -68 * unitScale, -58 * unitScale, 10 * unitScale);
      this._drawFourPointStar(ctx, 70 * unitScale, -40 * unitScale, 9 * unitScale);
      this._drawFourPointStar(ctx, -62 * unitScale, 52 * unitScale, 8 * unitScale);
      this._drawFourPointStar(ctx, 62 * unitScale, 60 * unitScale, 10 * unitScale);
      ctx.restore();
    }

    ctx.rotate(stickObj.yaw);
    ctx.scale(liftScale, liftScale);

    if (isGoldBar && this._isReady(this.sprites.goldBarImg)) {
      const gbH = 194 * unitScale;
      const gbW = gbH * (this.sprites.goldBarImg.naturalWidth / this.sprites.goldBarImg.naturalHeight);
      ctx.drawImage(this.sprites.goldBarImg, -gbW * 0.5, -gbH * 0.5, gbW, gbH);
    } else if (this._isReady(customStickImg)) {
      const stH = (tubeId === 'q2' ? 202 : 194) * unitScale;
      const stW = stH * (customStickImg.naturalWidth / customStickImg.naturalHeight) * 1.26;
      ctx.drawImage(customStickImg, -stW * 0.5, -stH * 0.5, stW, stH);
    } else {
      const w = 48 * unitScale;
      const h = 180 * unitScale;
      this._drawPopsicleStickBody(ctx, w, h, tier.colors, tier.stickLabel, unitScale);
    }

    ctx.restore();

    // Crisp pill tag beneath settled stick / 9999 gold bar
    if (showLabel && labelAlpha > 0.02) {
      const tagText = isGoldBar ? '★ 超吉・9999黃金條 ★' : tier.title;
      ctx.save();
      ctx.globalAlpha = labelAlpha;
      const fontSize = Math.round(13.5 * unitScale);
      ctx.font = `800 ${fontSize}px "PingFang TC", "Microsoft JhengHei", sans-serif`;
      const tw = ctx.measureText(tagText).width;
      const pw = tw + 22 * unitScale;
      const ph = 26 * unitScale;
      const px = sx - pw * 0.5;
      const py = stickObj.y + (isGoldBar ? 98 : 92) * unitScale;

      this._roundRect(ctx, px, py, pw, ph, ph * 0.5);
      ctx.fillStyle = isGoldBar ? '#ffd452' : tier.colors.light;
      ctx.fill();
      ctx.strokeStyle = isGoldBar ? '#8f4704' : this.ink;
      ctx.lineWidth = 2 * unitScale;
      ctx.stroke();

      ctx.fillStyle = isGoldBar ? '#5a2400' : tier.colors.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, sx, py + ph * 0.52);
      ctx.restore();
    }
  }

  /**
   * Renders circular dock preview for Fortune Tubes (Q1 / Q2 / Q9) with pastel sticks peeking out!
   */
  renderTubePreview(canvas, tubeId) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 60;
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const img = this._getTubeSprite(tubeId);
    const h = 40;
    const w = this._isReady(img) ? h * (img.naturalWidth / img.naturalHeight) : 22;
    const tx = (size - w) * 0.5;
    const ty = 16;

    if (this._isReady(img)) {
      ctx.drawImage(img, tx, ty, w, h);
    }

    // Clip 3 tidy pastel sticks cleanly inside the hollow tube mouth!
    const lipY = ty + h * (tubeId === 'q9' ? 0.094 : 0.088);
    const lipRx = w * (tubeId === 'q9' ? 0.35 : 0.39);
    const lipRy = h * 0.055;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, 0);
    ctx.lineTo(size * 0.5 + lipRx, lipY);
    ctx.ellipse(size * 0.5, lipY, lipRx, lipRy, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.clip();

    const sticks =
      tubeId === 'q1'
        ? [
            { x: 25.5, rot: -0.14, c: '#df6c58' },
            { x: 30.0, rot:  0.01, c: '#e8bc50' },
            { x: 34.5, rot:  0.14, c: '#86bf92' },
          ]
        : tubeId === 'q2'
          ? [
              { x: 25.5, rot: -0.14, c: '#cf3c28' },
              { x: 30.0, rot:  0.01, c: '#e6b43c' },
              { x: 34.5, rot:  0.14, c: '#3f998a' },
            ]
          : [
              { x: 25.5, rot: -0.14, c: '#ff9eb5' },
              { x: 30.0, rot:  0.01, c: '#ffd45e' },
              { x: 34.5, rot:  0.14, c: '#96dec9' },
            ];
    for (const s of sticks) {
      ctx.save();
      ctx.translate(s.x, lipY - 2);
      ctx.rotate(s.rot);
      this._roundRect(ctx, -2.5, -10, 5, 18, 2.5);
      ctx.fillStyle = s.c;
      ctx.fill();
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}

window.JiaobeiRenderer = JiaobeiRenderer;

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
    this.onAssetsLoaded = onAssetsLoaded || null;

    this.sprites = {
      hand: this._loadImage('./assets/hand-right.png'),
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
   * Draws Style A warm cream rice paper + tilted perspective alternating square watercolor tiles
   * softly feathered into the paper edges — closely matching the Style A illustration!
   */
  drawBackground(ctx, w, h, time, shakeIntensity, settledOutcome) {
    ctx.save();

    // 1. Clean warm cream rice-paper base (matching Style A)
    ctx.fillStyle = '#fbf6ec';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const floorCenterY = h * 0.56;
    const topY = Math.max(216, h * 0.285);
    const botY = h * 0.82;
    const floorH = botY - topY;

    // Perspective parameters: gently converging upward like Style A's cozy top-down tilt
    const cols = 6;
    const rows = 6;
    const topSpan = Math.min(w * 0.76, 330);
    const botSpan = Math.min(w * 1.16, 510);

    // Helper mapping tile grid coordinates (u in [-cols/2, cols/2], v in [0, rows]) to screen (x, y)
    const project = (u, v) => {
      const tRaw = v / rows;
      // Perspective depth easing so squares look authentically foreshortened toward top
      const t = Math.pow(tRaw, 1.18);
      const y = topY + floorH * t;
      const span = topSpan + (botSpan - topSpan) * t;
      const x = cx + (u / cols) * span;
      return { x, y };
    };

    // 2. Soft pastel terracotta & ochre watercolor aura wash under the perspective tiles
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
      const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(c.rx, c.ry));
      g.addColorStop(0, c.c);
      g.addColorStop(1, 'rgba(251, 246, 236, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(gx, gy, c.rx, c.ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Alternating-color perspective square tiles (with soft radial edge fade into cream paper)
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

        // Compute soft organic watercolor vignette weight for this tile center
        const mcx = (p00.x + p10.x + p11.x + p01.x) * 0.25;
        const mcy = (p00.y + p10.y + p11.y + p01.y) * 0.25;
        const distNorm = Math.hypot((mcx - cx) / vignetteRx, (mcy - floorCenterY) / vignetteRy);
        const tileFade = Math.max(0, Math.min(1, 1.24 - distNorm * 0.92));
        if (tileFade <= 0.03) continue;

        const isWarm = (r + c) % 2 === 1;
        const hash = Math.abs(c * 31 + r * 71) % 4;

        ctx.save();
        ctx.globalAlpha = tileFade;
        ctx.beginPath();
        ctx.moveTo(p00.x, p00.y);
        ctx.lineTo(p10.x, p10.y);
        ctx.lineTo(p11.x, p11.y);
        ctx.lineTo(p01.x, p01.y);
        ctx.closePath();
        ctx.fillStyle = isWarm ? warmTilePalette[hash] : lightTilePalette[hash];
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Hand-drawn terracotta perspective grid lines softly fading toward paper edges (Style A signature!)
    ctx.save();
    ctx.strokeStyle = 'rgba(176, 102, 72, 0.36)';
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';

    // Perspective vertical lines
    for (let c = 0; c <= cols; c++) {
      const u = c - halfCols;
      const pTop = project(u, 0);
      const pBot = project(u, rows);
      const edgeWeight = Math.max(0.08, 1 - Math.abs(u / halfCols) * 0.85);

      const lineGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      lineGrad.addColorStop(0, 'rgba(176, 102, 72, 0)');
      lineGrad.addColorStop(0.18, `rgba(176, 102, 72, ${(0.34 * edgeWeight).toFixed(3)})`);
      lineGrad.addColorStop(0.82, `rgba(176, 102, 72, ${(0.36 * edgeWeight).toFixed(3)})`);
      lineGrad.addColorStop(1, 'rgba(176, 102, 72, 0)');

      const midX = (pTop.x + pBot.x) * 0.5 + Math.sin(c * 1.9) * 2.2;
      const midY = (pTop.y + pBot.y) * 0.5;
      ctx.strokeStyle = lineGrad;
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.quadraticCurveTo(midX, midY, pBot.x, pBot.y);
      ctx.stroke();
    }

    // Perspective horizontal lines
    for (let r = 0; r <= rows; r++) {
      const pL = project(-halfCols, r);
      const pR = project(halfCols, r);
      const frac = r / rows;
      const rowWeight = Math.sin(Math.max(0.06, Math.min(0.94, frac)) * Math.PI);

      const lineGrad = ctx.createLinearGradient(pL.x, pL.y, pR.x, pR.y);
      lineGrad.addColorStop(0, 'rgba(176, 102, 72, 0)');
      lineGrad.addColorStop(0.18, `rgba(176, 102, 72, ${(0.35 * rowWeight).toFixed(3)})`);
      lineGrad.addColorStop(0.82, `rgba(176, 102, 72, ${(0.35 * rowWeight).toFixed(3)})`);
      lineGrad.addColorStop(1, 'rgba(176, 102, 72, 0)');

      ctx.strokeStyle = lineGrad;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.quadraticCurveTo(cx, pL.y + Math.cos(r * 1.7) * 2.0, pR.x, pR.y);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle celebratory golden watercolor warmth on 聖筊 / 立筊
    if (settledOutcome === 'sheng' || settledOutcome === 'li') {
      const glow = ctx.createRadialGradient(cx, floorCenterY, 10, cx, floorCenterY, washR * 0.85);
      glow.addColorStop(0, 'rgba(248, 194, 96, 0.22)');
      glow.addColorStop(1, 'rgba(248, 194, 96, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, floorCenterY, washR * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Fine organic rice-paper grain overlay
    const grain = this._getPaperGrainPattern(ctx);
    if (grain) {
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Expanding dashed terracotta rings while pressing & shaking
    if (shakeIntensity > 0.02) {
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
    }

    ctx.restore();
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
    const faceScaleY = Math.max(0.18, Math.abs(cosFlip));

    ctx.save();
    ctx.globalAlpha *= alpha;

    // 1. Soft warm ground shadow
    if (drawShadow) {
      ctx.save();
      const shadowSpread = 1 + piece.z * 0.0018;
      const shadowAlpha = Math.max(0.09, 0.25 - piece.z * 0.0007);
      const sx = piece.x + (4 + piece.z * 0.14) * shadowOffsetScale;
      const sy = piece.y + (9 + piece.z * 0.18) * shadowOffsetScale;

      ctx.translate(sx, sy);
      ctx.rotate(piece.yaw);
      ctx.fillStyle = `rgba(74, 42, 24, ${shadowAlpha.toFixed(3)})`;
      ctx.filter = `blur(${Math.min(14, 3 + piece.z * 0.05)}px)`;

      if (style.id === 'coin') {
        ctx.scale(shadowSpread, shadowSpread * (piece.standing ? 0.28 : 0.88));
        ctx.beginPath();
        ctx.arc(0, 0, 38 * unitScale, 0, Math.PI * 2);
        ctx.fill();
      } else if (style.id === 'slipper') {
        ctx.scale(shadowSpread, shadowSpread * (piece.standing ? 0.32 : 0.86));
        this._traceSlipperPath(ctx, 32 * unitScale, 68 * unitScale, piece.index === 0 ? -1 : 1);
        ctx.fill();
      } else {
        ctx.scale(shadowSpread, shadowSpread * (piece.standing ? 0.34 : 0.86));
        this._traceStyleAJiaobeiPath(ctx, 54 * unitScale, 31 * unitScale);
        ctx.fill();
      }
      ctx.filter = 'none';
      ctx.restore();
    }

    // 2. Item body
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.rotate(piece.yaw);
    ctx.scale(liftScale, liftScale);

    if (style.id === 'coin') {
      this._drawCoin(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, piece.standing && piece.z < 12);
    } else if (style.id === 'slipper') {
      const footSide = piece.index === 0 ? -1 : 1;
      this._drawSlipper(ctx, unitScale, footSide, isFlatUp, faceScaleY, sinFlip, piece.standing && piece.z < 12);
    } else {
      this._drawWoodJiaobei(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, piece.standing && piece.z < 12);
    }

    ctx.restore();

    // 3. Hand-inked face tag pill after landing
    if (showLabel && labelAlpha > 0.02) {
      const faceKey = piece.standing ? 'standing' : (isFlatUp ? 'flat' : 'convex');
      const labelText = style.faceLabels[faceKey];
      const tagColors = style.faceTagColors[faceKey];

      ctx.save();
      ctx.globalAlpha = labelAlpha;
      const offsetBelow = style.id === 'slipper' ? 76 * unitScale : 48 * unitScale;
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
   * ITEM 1: 傳統紅木筊 — Plump Authentic Sculptural Red Lacquered Jiaobei!
   * - Fuller crescent-moon silhouette with sweeping outer arch, gentle concave inner curve & crisp tips
   * - Convex (凸): Rich glossy crimson-red bulging 3D dome with broad silky curved specular crest
   * - Flat   (平): Clearly planar matte coral-vermilion cut face with linear woodgrain strokes,
   *                sharp planar rim bevel, and visible rounded deep-red bowl thickness underneath!
   * ============================================================ */
  _traceStyleAJiaobeiPath(ctx, halfW, halfH) {
    ctx.beginPath();
    // Left crescent tip
    ctx.moveTo(-halfW, halfH * 0.42);
    // Generous, plump sweeping outer dome arch
    ctx.bezierCurveTo(
      -halfW * 0.84, -halfH * 1.18,
      halfW * 0.84, -halfH * 1.18,
      halfW, halfH * 0.42
    );
    // Crisp tapered right crescent tip
    ctx.quadraticCurveTo(halfW * 0.99, halfH * 0.68, halfW * 0.78, halfH * 0.62);
    // Subtle authentic crescent inner belly curve
    ctx.bezierCurveTo(
      halfW * 0.28, halfH * 0.34,
      -halfW * 0.28, halfH * 0.34,
      -halfW * 0.78, halfH * 0.62
    );
    // Crisp tapered left crescent tip
    ctx.quadraticCurveTo(-halfW * 0.99, halfH * 0.68, -halfW, halfH * 0.42);
    ctx.closePath();
  }

  _drawWoodJiaobei(ctx, unitScale, isFlatUp, faceScaleY, sinFlip, isStanding) {
    const halfW = 54 * unitScale;
    const halfH = 31 * unitScale;

    if (isStanding) {
      const standH = 24 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.94, 2);
      ctx.quadraticCurveTo(0, -standH * 1.28, halfW * 0.94, 2);
      ctx.quadraticCurveTo(0, standH * 0.44, -halfW * 0.94, 2);
      ctx.closePath();
      const g = ctx.createLinearGradient(-halfW, -standH, halfW, standH);
      g.addColorStop(0, '#8e140e');
      g.addColorStop(0.5, '#e83222');
      g.addColorStop(1, '#7c100a');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4 * unitScale;
      ctx.stroke();
      return;
    }

    // Plump 3D curved bowl underside thickness (especially visible under flat face & during tumble!)
    const baseThick = isFlatUp ? 11 * unitScale : 7 * unitScale;
    const thickness = baseThick + Math.abs(sinFlip) * 11 * unitScale;

    ctx.save();
    ctx.translate(0, thickness * 0.56);
    ctx.scale(1, faceScaleY);
    this._traceStyleAJiaobeiPath(ctx, halfW, halfH);
    const bowlGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
    bowlGrad.addColorStop(0, '#7c0f0a');
    bowlGrad.addColorStop(0.5, isFlatUp ? '#b81d14' : '#6b0c08');
    bowlGrad.addColorStop(1, '#7c0f0a');
    ctx.fillStyle = bowlGrad;
    ctx.fill();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.2 * unitScale;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Main visible face
    ctx.save();
    ctx.scale(1, faceScaleY);
    this._traceStyleAJiaobeiPath(ctx, halfW, halfH);
    ctx.save();
    ctx.clip();

    if (isFlatUp) {
      // === FLAT FACE (平面): Clearly FLAT matte coral-red painted cut wood plane ===
      // Uniform bright matte planar coral-red gradient (clearly flatter & lighter than the glossy crimson dome!)
      const flatGrad = ctx.createLinearGradient(-halfW * 0.7, -halfH * 0.9, halfW * 0.7, halfH * 0.8);
      flatGrad.addColorStop(0, '#ff7d6e');
      flatGrad.addColorStop(0.52, '#f25b4b');
      flatGrad.addColorStop(1, '#de4638');
      ctx.fillStyle = flatGrad;
      ctx.fillRect(-halfW * 1.2, -halfH * 1.3, halfW * 2.4, halfH * 2.6);

      // Subtle flat saw-cut woodgrain streaks across the planar surface (matching the real photo!)
      ctx.strokeStyle = 'rgba(166, 36, 24, 0.24)';
      ctx.lineWidth = 1.6 * unitScale;
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const yOff = i * halfH * 0.25 - halfH * 0.04;
        ctx.beginPath();
        ctx.moveTo(-halfW * 0.92, yOff + 2 * unitScale);
        ctx.lineTo(halfW * 0.92, yOff - 5 * unitScale);
        ctx.stroke();
      }
      // Subtle lighter chalky-matte grain streaks to emphasize flat matte texture
      ctx.strokeStyle = 'rgba(255, 206, 198, 0.34)';
      ctx.lineWidth = 2.0 * unitScale;
      for (const yOff of [-halfH * 0.28, halfH * 0.08]) {
        ctx.beginPath();
        ctx.moveTo(-halfW * 0.62, yOff + 1 * unitScale);
        ctx.lineTo(halfW * 0.56, yOff - 4 * unitScale);
        ctx.stroke();
      }

      // Crisp inner planar bevel highlight line along the sliced edge (screams "flat cut top"!)
      ctx.save();
      ctx.scale(0.92, 0.89);
      this._traceStyleAJiaobeiPath(ctx, halfW, halfH);
      ctx.strokeStyle = 'rgba(255, 212, 204, 0.62)';
      ctx.lineWidth = 1.8 * unitScale;
      ctx.stroke();
      ctx.restore();
    } else {
      // === CONVEX DOME BACK (凸面): Plump, bulging, high-gloss lacquered deep red dome! ===
      // 1. Rich 3D spherical-dome shading (bright glowing scarlet crest -> deep crimson slopes -> dark curved base)
      const domeGrad = ctx.createRadialGradient(
        -halfW * 0.10, -halfH * 0.38, halfH * 0.08,
        0, halfH * 0.16, halfW * 1.08
      );
      domeGrad.addColorStop(0, '#ff4834');
      domeGrad.addColorStop(0.38, '#df2218');
      domeGrad.addColorStop(0.75, '#ad140e');
      domeGrad.addColorStop(1, '#6d0a07');
      ctx.fillStyle = domeGrad;
      ctx.fillRect(-halfW * 1.2, -halfH * 1.3, halfW * 2.4, halfH * 2.6);

      // 2. Deep curved belly underside shadow along the lower crescent edge (makes dome bulge forward in 3D!)
      const bellyGrad = ctx.createLinearGradient(0, -halfH * 0.05, 0, halfH * 0.72);
      bellyGrad.addColorStop(0, 'rgba(72, 6, 4, 0)');
      bellyGrad.addColorStop(0.68, 'rgba(72, 6, 4, 0.28)');
      bellyGrad.addColorStop(1, 'rgba(48, 4, 3, 0.52)');
      ctx.fillStyle = bellyGrad;
      ctx.fillRect(-halfW * 1.2, -halfH * 0.1, halfW * 2.4, halfH * 1.1);

      // 3. Broad, silky curved lacquer reflection sweeping across the plump dome ridge (just like real glossy paint!)
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 216, 206, 0.58)';
      ctx.lineWidth = 9.5 * unitScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.68, halfH * 0.16);
      ctx.bezierCurveTo(-halfW * 0.42, -halfH * 0.58, halfW * 0.28, -halfH * 0.68, halfW * 0.66, -halfH * 0.18);
      ctx.stroke();

      // 4. Crisp pure-white wet-lacquer specular crest along the exact top curve of the dome
      ctx.strokeStyle = 'rgba(255, 248, 245, 0.90)';
      ctx.lineWidth = 3.6 * unitScale;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.58, halfH * 0.02);
      ctx.bezierCurveTo(-halfW * 0.34, -halfH * 0.52, halfW * 0.14, -halfH * 0.62, halfW * 0.44, -halfH * 0.42);
      ctx.stroke();

      // Little sharp specular highlight glint near tip
      ctx.fillStyle = 'rgba(255, 252, 250, 0.92)';
      ctx.beginPath();
      ctx.ellipse(halfW * 0.56, -halfH * 0.28, 3.6 * unitScale, 1.9 * unitScale, 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Crisp Style A espresso hand-drawn ink outline
    this._traceStyleAJiaobeiPath(ctx, halfW, halfH);
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.45 * unitScale;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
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
    // Generously enlarged slipper proportions (~1.33x larger!)
    const halfW = 32 * unitScale;
    const halfH = 68 * unitScale;

    if (isStanding) {
      const sideThick = 19 * unitScale;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4 * unitScale;
      this._roundRect(ctx, -sideThick * 0.5, -halfH * 0.9, sideThick, halfH * 1.8, 7 * unitScale);
      ctx.fill();
      ctx.fillStyle = '#2658b6';
      ctx.fillRect(0, -halfH * 0.86, sideThick * 0.48, halfH * 1.72);
      ctx.stroke();
      return;
    }

    const thickness = (7 + Math.abs(sinFlip) * 10) * unitScale;

    ctx.save();
    ctx.translate(0, thickness * 0.55);
    ctx.scale(1, faceScaleY);
    this._traceSlipperPath(ctx, halfW, halfH, footSide);
    ctx.fillStyle = isFlatUp ? '#2452aa' : '#e8eef5';
    ctx.fill();
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.4 * unitScale;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.scale(1, faceScaleY);
    this._traceSlipperPath(ctx, halfW, halfH, footSide);
    ctx.save();
    ctx.clip();

    if (isFlatUp) {
      ctx.fillStyle = '#2758b5';
      ctx.fillRect(-halfW * 1.3, -halfH * 1.3, halfW * 2.6, halfH * 2.6);

      ctx.save();
      ctx.scale(0.89, 0.93);
      this._traceSlipperPath(ctx, halfW, halfH, footSide);
      const bedGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
      bedGrad.addColorStop(0, '#ffffff');
      bedGrad.addColorStop(0.7, '#f6f8fb');
      bedGrad.addColorStop(1, '#e4eaf2');
      ctx.fillStyle = bedGrad;
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(40, 88, 180, 0.22)';
      ctx.lineWidth = 1.4 * unitScale;
      ctx.beginPath();
      ctx.ellipse(0, halfH * 0.44, halfW * 0.42, halfH * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(26, 48, 96, 0.16)';
      ctx.beginPath();
      ctx.moveTo(-halfW * 1.05, -halfH * 0.28);
      ctx.quadraticCurveTo(0, -halfH * 0.46, halfW * 1.05, -halfH * 0.24);
      ctx.lineTo(halfW * 1.05, halfH * 0.15);
      ctx.quadraticCurveTo(0, halfH * 0.02, -halfW * 1.05, halfH * 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-halfW * 1.06, -halfH * 0.34);
      ctx.quadraticCurveTo(0, -halfH * 0.56, halfW * 1.06, -halfH * 0.32);
      ctx.lineTo(halfW * 1.06, halfH * 0.05);
      ctx.quadraticCurveTo(0, -halfH * 0.14, -halfW * 1.06, halfH * 0.06);
      ctx.closePath();

      const strapGrad = ctx.createLinearGradient(-halfW, -halfH * 0.3, halfW, halfH * 0.05);
      strapGrad.addColorStop(0, '#1e4796');
      strapGrad.addColorStop(0.42, '#356fd4');
      strapGrad.addColorStop(0.7, '#295bbd');
      strapGrad.addColorStop(1, '#1a3f88');
      ctx.fillStyle = strapGrad;
      ctx.fill();

      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.3 * unitScale;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(235, 245, 255, 0.72)';
      ctx.lineWidth = 2.6 * unitScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.64, -halfH * 0.26);
      ctx.quadraticCurveTo(0, -halfH * 0.42, halfW * 0.64, -halfH * 0.24);
      ctx.stroke();
    } else {
      const soleGrad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
      soleGrad.addColorStop(0, '#2e63c4');
      soleGrad.addColorStop(0.55, '#224ea3');
      soleGrad.addColorStop(1, '#18397a');
      ctx.fillStyle = soleGrad;
      ctx.fillRect(-halfW * 1.3, -halfH * 1.3, halfW * 2.6, halfH * 2.6);

      // Classic Taiwanese rubber-slipper horizontal anti-slip stripes (橫條紋)
      const stripeStep = 10.2 * unitScale;
      for (let y = -halfH * 0.96; y <= halfH * 0.96; y += stripeStep) {
        ctx.strokeStyle = 'rgba(214, 232, 255, 0.68)';
        ctx.lineWidth = 2.8 * unitScale;
        ctx.beginPath();
        ctx.moveTo(-halfW * 1.15, y);
        ctx.lineTo(halfW * 1.15, y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(13, 32, 74, 0.56)';
        ctx.lineWidth = 1.9 * unitScale;
        ctx.beginPath();
        ctx.moveTo(-halfW * 1.15, y + 2.9 * unitScale);
        ctx.lineTo(halfW * 1.15, y + 2.9 * unitScale);
        ctx.stroke();
      }

      ctx.save();
      ctx.scale(0.86, 0.90);
      this._traceSlipperPath(ctx, halfW, halfH, footSide);
      ctx.strokeStyle = 'rgba(14, 34, 78, 0.45)';
      ctx.lineWidth = 2.0 * unitScale;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    this._traceSlipperPath(ctx, halfW, halfH, footSide);
    ctx.strokeStyle = this.ink;
    ctx.lineWidth = 2.6 * unitScale;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  /* ============================================================
   * STYLE A HANDS WITH CLASP-SHUT (合掌蓋住) -> BURST-OPEN THROW!
   * - clasp = 0: Open palms-up Style A hands showing the held props
   * - clasp -> 1 (while holding): Hands fold together into cupped closed hands
   *   covering the props inside while shaking energetically!
   * - On release: Burst wide open as the props launch out!
   * ============================================================ */
  drawHandsBack(ctx, handState, w, h, unitScale) {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;

    // Fade open palms out cleanly as clasped cover closes in (clasp > 0.45)
    const openAlpha = Math.max(0, Math.min(1, 1 - Math.max(0, (handState.clasp - 0.35) / 0.4)));
    if (openAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility * openAlpha));

    const handImg = this.sprites.hand;
    const drawH = 266 * unitScale;
    const drawW = this._isReady(handImg)
      ? drawH * (handImg.naturalWidth / handImg.naturalHeight)
      : 130 * unitScale;

    for (const side of [-1, 1]) {
      ctx.save();
      // Pull inward smoothly as clasp builds, burst wide outward on openAmount!
      const spreadX = (54 + handState.openAmount * 64 - handState.clasp * 38) * unitScale;
      const spreadY = (8 - handState.openAmount * 26) * unitScale;
      const handAngle =
        side * (0.09 + handState.openAmount * 0.42 - handState.clasp * 0.16) +
        handState.shakeRot * (side === -1 ? 1 : -0.88);
      // Slight horizontal foreshortening as palms curl inward to close
      const foldScaleX = Math.max(0.68, 1 - handState.clasp * 0.28);

      ctx.translate(cx + side * spreadX, baseY + spreadY);
      ctx.rotate(handAngle);
      ctx.scale(side * foldScaleX, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(128, 72, 46, 0.13)';
      ctx.filter = 'blur(10px)';
      ctx.beginPath();
      ctx.ellipse(2 * unitScale, 14 * unitScale, drawW * 0.38, drawH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.filter = 'none';
      ctx.restore();

      if (this._isReady(handImg)) {
        ctx.drawImage(handImg, -drawW * 0.44, -drawH * 0.53, drawW, drawH);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  drawHandsFront(ctx, handState, w, h, unitScale) {
    if (handState.visibility <= 0.01) return;
    const cx = w * 0.5 + handState.shakeX;
    const baseY = h * 0.605 + handState.offsetY + handState.shakeY;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, handState.visibility));

    // Draw Style A hand-inked CLASPED CLOSED HANDS (合掌蓋住) covering the items while holding!
    const claspCoverAlpha = Math.max(0, Math.min(1, (handState.clasp - 0.28) / 0.38));
    if (claspCoverAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= claspCoverAlpha;
      const squeeze = 0.94 + Math.min(1, handState.clasp) * 0.06;
      ctx.translate(cx, baseY + 6 * unitScale);
      ctx.rotate(handState.shakeRot * 1.15);
      ctx.scale(unitScale * squeeze, unitScale * squeeze);
      this._drawClaspedClosedHands(ctx);
      ctx.restore();
    }

    this._drawHandDecor(ctx, cx, baseY, unitScale, handState.shakeIntensity, handState.time, handState.clasp);
    ctx.restore();
  }

  /**
   * Style A hand-drawn ink & peach-watercolor SYMMETRICAL CLASPED HANDS (雙手合掌蓋住搖動).
   * Both palms fold inward like closing a book, pressing tightly together along the center seam
   * with both thumbs side-by-side sealing the top and cupped fingers curving gracefully forward —
   * matching the exact skin palette, espresso ink weight (#362016), and wrist fade of hand-right.png!
   */
  _drawClaspedClosedHands(ctx) {
    // Soft warm ground contact shadow beneath the clasped hands
    ctx.save();
    ctx.fillStyle = 'rgba(128, 72, 46, 0.16)';
    ctx.filter = 'blur(12px)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 62, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.filter = 'none';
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

    const spreadOffset = (1 - clasp * 0.22);
    const bob = Math.sin(time * (shakeIntensity > 0.1 ? 14 : 2.6)) * 3 * unitScale;

    this._drawFourPointStar(ctx, cx - 116 * spreadOffset * unitScale, baseY - 62 * unitScale + bob, (8 + shakeIntensity * 3) * unitScale);
    this._drawFourPointStar(ctx, cx + 118 * spreadOffset * unitScale, baseY - 56 * unitScale - bob, (7.5 + shakeIntensity * 3) * unitScale);

    ctx.beginPath();
    ctx.arc(cx + 108 * spreadOffset * unitScale, baseY - 84 * unitScale + bob * 0.6, 3.6 * unitScale, 0, Math.PI * 2);
    ctx.stroke();

    if (shakeIntensity > 0.08) {
      const pulse = 0.65 + Math.sin(time * 30) * 0.35;
      ctx.globalAlpha = Math.min(1, shakeIntensity * pulse * 1.15);
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2.4 * unitScale;

      for (const side of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const rad = (94 + i * 14) * unitScale;
          const jitter = Math.sin(time * 38 + i * 2 + side) * 0.08;
          const a0 = side === -1 ? Math.PI * 0.82 + jitter : -Math.PI * 0.18 + jitter;
          const a1 = side === -1 ? Math.PI * 1.18 + jitter : Math.PI * 0.18 + jitter;
          ctx.beginPath();
          ctx.arc(cx, baseY - 4 * unitScale, rad, a0, a1);
          ctx.stroke();
        }
      }

      // Energetic comic rattle burst lines right above the clasped closed hands!
      const topY = baseY - 104 * unitScale;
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
      ctx.globalAlpha = 0.56;
      ctx.lineWidth = 2 * unitScale;
      for (const side of [-1, 1]) {
        const a0 = side === -1 ? Math.PI * 0.92 : -Math.PI * 0.08;
        const a1 = side === -1 ? Math.PI * 1.08 : Math.PI * 0.08;
        ctx.beginPath();
        ctx.arc(cx, baseY + 6 * unitScale, 118 * unitScale, a0, a1);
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
      this.drawItem(ctx, { index: 0, x: 24, y: 31, z: 0, yaw: -0.92, flip: Math.PI, standing: false }, style, 0.39, { drawShadow: false });
      this.drawItem(ctx, { index: 1, x: 42, y: 37, z: 0, yaw: 0.88, flip: 0, standing: false }, style, 0.39, { drawShadow: false });
    } else if (style.id === 'coin') {
      this.drawItem(ctx, { index: 0, x: 25, y: 30, z: 0, yaw: -0.14, flip: 0, standing: false }, style, 0.44, { drawShadow: false });
      this.drawItem(ctx, { index: 1, x: 40, y: 37, z: 0, yaw: 0.08, flip: Math.PI, standing: false }, style, 0.48, { drawShadow: false });
    } else if (style.id === 'slipper') {
      this.drawItem(ctx, { index: 0, x: 21, y: 33, z: 0, yaw: -0.05, flip: 0, standing: false }, style, 0.34, { drawShadow: false });
      this.drawItem(ctx, { index: 1, x: 45, y: 33, z: 0, yaw: 0.05, flip: 0, standing: false }, style, 0.34, { drawShadow: false });
    }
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

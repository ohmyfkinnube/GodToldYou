/**
 * Main interactive controller for 誠心擲筊 (Style A: 台味手繪插畫風)
 * - Press & hold anywhere on the stage to shake the cupped hands continuously; release to throw!
 * - Instant 1-tap switching between 3 high-contrast items at the bottom dock:
 *   傳統紅木筊 / 10元硬幣 / 藍白拖
 */
(() => {
  const STORAGE_KEY = 'godtoldyou_item_style_v2';
  const SOUND_KEY = 'godtoldyou_sound_v1';

  const canvas = document.getElementById('stage-canvas');
  const ctx = canvas.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');
  const resultCard = document.getElementById('result-card');
  const resultStamp = document.getElementById('result-stamp');
  const resultTitle = document.getElementById('result-title');
  const resultFaces = document.getElementById('result-faces');
  const resultDesc = document.getElementById('result-desc');
  const promptBar = document.getElementById('prompt-bar');
  const promptText = document.getElementById('prompt-text');

  const styleDockList = document.getElementById('style-dock-list');
  const soundToggle = document.getElementById('sound-toggle');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');
  const soundLabel = document.getElementById('sound-label');

  const styles = window.JIAOBEI_STYLES;
  const outcomeMeta = window.OUTCOME_META;
  const audio = new window.JiaobeiAudio();
  const renderer = new window.JiaobeiRenderer(() => {
    refreshDockPreviews();
  });

  let currentStyle = styles.find((s) => s.id === localStorage.getItem(STORAGE_KEY)) || styles[0];
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== 'false';
  audio.setEnabled(soundEnabled);

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let unitScale = 1;

  // State machine: 'idle' | 'holding' | 'throwing' | 'settled'
  let appState = 'idle';
  let activePointerId = null;
  let holdDuration = 0;
  let lastRattleTime = 0;
  let settledTime = 0;
  let settledOutcome = null;
  let resultShown = false;

  const handState = {
    visibility: 1,
    offsetY: 0,
    openAmount: 0,
    clasp: 0,
    shakeX: 0,
    shakeY: 0,
    shakeRot: 0,
    shakeIntensity: 0,
    time: 0,
  };

  const pieces = [createPiece(0), createPiece(1)];

  function createPiece(index) {
    return {
      index,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: index === 0 ? -0.55 : 0.55,
      vYaw: 0,
      flip: index === 0 ? Math.PI : 0,
      vFlip: 0,
      targetFace: 'flat', // 'flat' | 'convex' | 'standing'
      standing: false,
      bounces: 0,
      settled: false,
      wobblePhase: 0,
      wobbleAmp: 0,
    };
  }

  function triggerHaptic(style = 'LIGHT') {
    const capHaptics = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if (capHaptics && typeof capHaptics.impact === 'function') {
      capHaptics.impact({ style }).catch(() => {});
      return;
    }
    if (navigator.vibrate) {
      navigator.vibrate(style === 'MEDIUM' ? [16, 26, 12] : 10);
    }
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(380, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    unitScale = Math.max(0.74, Math.min(1.14, Math.min(viewW / 410, viewH / 730)));

    if (appState === 'idle' || appState === 'holding') {
      syncPiecesToHands(0);
    } else if (appState === 'settled') {
      clampPiecesInView();
    }
  }

  function clampPiecesInView() {
    const padX = 76 * unitScale;
    const minY = Math.max(196, viewH * 0.28);
    const maxY = viewH - 208;
    for (const p of pieces) {
      p.x = Math.max(padX, Math.min(viewW - padX, p.x));
      p.y = Math.max(minY, Math.min(maxY, p.y));
    }
  }

  function syncPiecesToHands(time) {
    const cx = viewW * 0.5 + handState.shakeX;
    const palmY = viewH * 0.535 + handState.offsetY + handState.shakeY - 4 * unitScale;
    // As hands clasp shut (clasp -> 1), pull pieces snugly inward into the closed hollow cavity
    const sep = currentStyle.physics.inHandSep * (1 - handState.clasp * 0.72) * unitScale;

    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const p = pieces[i];
      const microX = handState.shakeIntensity * Math.sin(time * 44 + i * 2.5) * 4.2 * unitScale;
      const microY = handState.shakeIntensity * Math.cos(time * 39 + i * 1.8) * 3.6 * unitScale;
      const microYaw = handState.shakeIntensity * Math.sin(time * 32 + i * 2.1) * 0.15;

      p.x = cx + side * sep + microX;
      p.y = palmY + microY;
      p.z = 0;

      if (currentStyle.id === 'slipper') {
        p.yaw = side * (0.12 - handState.clasp * 0.06) + microYaw;
        p.flip = 0;
      } else if (currentStyle.id === 'coin') {
        p.yaw = side * 0.1 + microYaw;
        p.flip = i === 0 ? 0 : Math.PI;
      } else {
        // Match the exact symmetrical inward tilt inside the palms from Style A reference!
        p.yaw = side * (1.22 - handState.clasp * 0.25) + microYaw;
        p.flip = i === 0 ? Math.PI : 0;
      }

      p.standing = false;
      p.settled = false;
      p.bounces = 0;
      p.wobbleAmp = 0;
    }
  }

  function rollOutcomeTargets() {
    // Authentic probabilities (~50% 聖筊, ~25% 笑筊, ~24.5% 陰筊, 0.5% 奇蹟立筊)
    const isLi = Math.random() < 0.005;
    if (isLi) {
      const standIdx = Math.random() < 0.5 ? 0 : 1;
      pieces[standIdx].targetFace = 'standing';
      pieces[1 - standIdx].targetFace = Math.random() < 0.5 ? 'flat' : 'convex';
      return 'li';
    }

    pieces[0].targetFace = Math.random() < 0.5 ? 'flat' : 'convex';
    pieces[1].targetFace = Math.random() < 0.5 ? 'flat' : 'convex';

    if (pieces[0].targetFace !== pieces[1].targetFace) return 'sheng';
    return pieces[0].targetFace === 'flat' ? 'xiao' : 'yin';
  }

  function startHolding(pointerId) {
    if (appState === 'throwing') return;

    audio.ensureContext();
    activePointerId = pointerId;
    appState = 'holding';
    holdDuration = 0;
    lastRattleTime = 0;
    settledOutcome = null;
    resultShown = false;

    hideResultCard();
    stageWrap.classList.add('is-holding');
    promptBar.classList.remove('is-faded');
    promptText.textContent = '默念所求・放開即擲出';

    handState.openAmount = 0;
    if (handState.visibility < 0.5) {
      handState.offsetY = 120 * unitScale;
      handState.visibility = 0.25;
    }

    triggerHaptic('LIGHT');
  }

  function releaseToThrow() {
    if (appState !== 'holding') return;
    activePointerId = null;
    stageWrap.classList.remove('is-holding');

    const charge = Math.min(1, 0.25 + holdDuration * 0.65);
    const phys = currentStyle.physics;
    appState = 'throwing';
    settledOutcome = rollOutcomeTargets();
    resultShown = false;
    settledTime = 0;

    // Immediately begin snapping the clasped hands open on release!
    handState.clasp = Math.min(handState.clasp, 0.42);
    handState.openAmount = 0.28;
    handState.visibility = 1;

    promptBar.classList.add('is-faded');
    promptText.textContent = '擲出中…';
    audio.playRelease(currentStyle, charge);

    triggerHaptic('MEDIUM');

    // Well-framed landing zone between the top result card and bottom prompt/dock
    const centerX = viewW * 0.5;
    const centerY = viewH * 0.47;
    const spreadX = Math.min(viewW * 0.22, 92 * unitScale);
    const spreadY = Math.min(viewH * 0.06, 32 * unitScale);
    const leftFirst = Math.random() < 0.5 ? -1 : 1;

    for (let i = 0; i < 2; i++) {
      const p = pieces[i];
      const side = (i === 0 ? -1 : 1) * leftFirst;
      const targetX = centerX + side * (spreadX * (0.72 + Math.random() * 0.45));
      const targetY = centerY + (Math.random() - 0.5) * spreadY * 2 + (i === 0 ? -10 : 10) * unitScale;

      const flightT = 0.54 + charge * 0.15 + Math.random() * 0.07;
      p.vx = (targetX - p.x) / (flightT * 1.45);
      p.vy = (targetY - p.y) / (flightT * 1.45);
      p.vz = (520 + charge * 210 + Math.random() * 85) * unitScale;
      p.z = 18 * unitScale;
      p.vYaw = (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 3.8 + charge * 1.8) * phys.spinMult;
      p.vFlip = (Math.random() < 0.5 ? -1 : 1) * (10.2 + Math.random() * 6.0 + charge * 3.0) * phys.spinMult;
      p.bounces = 0;
      p.settled = false;
      p.standing = false;
      p.wobbleAmp = 0;
    }
  }

  function showResultCard(outcomeKey) {
    const meta = outcomeMeta[outcomeKey] || outcomeMeta.sheng;
    const itemCopy = currentStyle.outcomes[outcomeKey] || currentStyle.outcomes.sheng;
    resultCard.dataset.outcome = meta.key;
    resultStamp.textContent = meta.stamp;
    resultTitle.textContent = meta.title;
    resultFaces.textContent = itemCopy.faces;
    resultDesc.textContent = itemCopy.desc;
    resultCard.classList.remove('hidden');

    promptBar.classList.remove('is-faded');
    promptText.textContent = '按住螢幕即可再次捧筊擲出';
    audio.playResult(meta.key);
  }

  function refreshResultCardCopy() {
    if (!resultShown || !settledOutcome) return;
    const itemCopy = currentStyle.outcomes[settledOutcome];
    if (itemCopy) {
      resultFaces.textContent = itemCopy.faces;
      resultDesc.textContent = itemCopy.desc;
    }
  }

  function hideResultCard() {
    resultCard.classList.add('hidden');
  }

  function updatePhysics(dt, time) {
    handState.time = time;

    if (appState === 'idle') {
      handState.visibility += (1 - handState.visibility) * Math.min(1, dt * 8);
      handState.offsetY += (Math.sin(time * 2.2) * 4.5 * unitScale - handState.offsetY) * Math.min(1, dt * 7);
      handState.openAmount += (0 - handState.openAmount) * Math.min(1, dt * 9);
      handState.clasp += (0 - handState.clasp) * Math.min(1, dt * 9);
      handState.shakeIntensity += (0 - handState.shakeIntensity) * Math.min(1, dt * 12);
      handState.shakeX *= 0.8;
      handState.shakeY *= 0.8;
      handState.shakeRot *= 0.8;
      syncPiecesToHands(time);
      return;
    }

    if (appState === 'holding') {
      holdDuration += dt;
      const ramp = Math.min(1, holdDuration / 0.18);
      const energy = 0.56 + Math.min(0.44, holdDuration * 0.26);

      handState.visibility += (1 - handState.visibility) * Math.min(1, dt * 14);
      handState.offsetY += (-18 * unitScale - handState.offsetY) * Math.min(1, dt * 11);
      handState.openAmount += (0 - handState.openAmount) * Math.min(1, dt * 16);
      // Swiftly clasp hands shut over the items (合掌蓋住)
      handState.clasp += (1 - handState.clasp) * Math.min(1, dt * 17);
      handState.shakeIntensity = ramp * energy;

      // Multi-axis energetic tremor while clasped hands shake
      const amp = (8.2 + energy * 6.8) * unitScale * ramp;
      handState.shakeX =
        (Math.sin(time * 44) * 0.65 + Math.sin(time * 69 + 1.1) * 0.35) * amp;
      handState.shakeY =
        (Math.cos(time * 38 + 0.5) * 0.6 + Math.sin(time * 60) * 0.4) * amp * 0.85;
      handState.shakeRot =
        (Math.sin(time * 36 + 0.3) * 0.062 + Math.cos(time * 55) * 0.028) * ramp;

      syncPiecesToHands(time);

      const rattleInterval = Math.max(0.085, 0.14 - energy * 0.04);
      if (time - lastRattleTime >= rattleInterval) {
        lastRattleTime = time;
        audio.playShakeRattle(currentStyle, energy);
        triggerHaptic('LIGHT');
      }
      return;
    }

    if (appState === 'throwing') {
      // Hands burst OPEN wide outward as items launch out, then glide cleanly out of frame
      handState.shakeIntensity *= 0.78;
      handState.shakeX *= 0.78;
      handState.shakeY *= 0.78;
      handState.shakeRot *= 0.78;
      handState.clasp += (0 - handState.clasp) * Math.min(1, dt * 22);
      handState.openAmount += (1 - handState.openAmount) * Math.min(1, dt * 16);
      // Let hands stay visible while popping open, then sweep smoothly downward
      if (handState.openAmount > 0.62) {
        handState.offsetY += (230 * unitScale - handState.offsetY) * Math.min(1, dt * 5.0);
        handState.visibility = Math.max(0, handState.visibility - dt * 2.8);
      } else {
        handState.offsetY += (-34 * unitScale - handState.offsetY) * Math.min(1, dt * 10);
      }

      const phys = currentStyle.physics;
      const gravity = 1880 * unitScale;
      const padX = 76 * unitScale;
      const minY = Math.max(204, viewH * 0.28);
      const maxY = viewH - 216;

      // Keep the two pieces cleanly separated so both front/back faces are unobstructed
      const dx = pieces[1].x - pieces[0].x;
      const dy = pieces[1].y - pieces[0].y;
      const dist = Math.hypot(dx, dy) || 1;
      const minDist = phys.minSeparation * unitScale;
      if (dist < minDist) {
        const push = ((minDist - dist) / minDist) * 290 * unitScale * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        pieces[0].vx -= nx * push;
        pieces[0].vy -= ny * push;
        pieces[1].vx += nx * push;
        pieces[1].vy += ny * push;
      }

      let allSettled = true;

      for (const p of pieces) {
        if (p.settled) {
          if (p.wobbleAmp > 0.002) {
            p.wobblePhase += dt * 18;
            p.wobbleAmp *= Math.exp(-dt * 5.2);
            const baseFlip = p.targetFace === 'flat' ? 0 : p.targetFace === 'convex' ? Math.PI : Math.PI * 0.5;
            p.flip = baseFlip + Math.sin(p.wobblePhase) * p.wobbleAmp;
          }
          continue;
        }

        allSettled = false;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vz -= gravity * dt;
        p.z += p.vz * dt;
        p.yaw += p.vYaw * dt;
        p.flip += p.vFlip * dt;

        if (p.x < padX) {
          p.x = padX;
          p.vx = Math.abs(p.vx) * 0.55;
        } else if (p.x > viewW - padX) {
          p.x = viewW - padX;
          p.vx = -Math.abs(p.vx) * 0.55;
        }
        if (p.y < minY) {
          p.y = minY;
          p.vy = Math.abs(p.vy) * 0.55;
        } else if (p.y > maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy) * 0.55;
        }

        if (p.z <= 0) {
          p.z = 0;
          const impactSpeed = Math.abs(p.vz);
          p.bounces += 1;

          const impactNorm = Math.min(1, impactSpeed / (720 * unitScale));
          if (impactNorm > 0.08) {
            audio.playBounce(currentStyle, impactNorm, p.index);
          }

          const maxBounces = currentStyle.id === 'slipper' ? 3 : 4;
          if (impactSpeed < 105 * unitScale || p.bounces >= maxBounces) {
            p.vz = 0;
            p.vx = 0;
            p.vy = 0;
            p.vYaw = 0;
            p.vFlip = 0;
            p.settled = true;

            // Keep coin upright-readable (`10` and portrait right-side-up-ish!) when settled
            if (currentStyle.id === 'coin') {
              p.yaw = (Math.random() - 0.5) * 0.45;
            }

            if (p.targetFace === 'standing') {
              p.standing = true;
              p.flip = Math.PI * 0.5;
              p.wobbleAmp = 0.04;
            } else if (p.targetFace === 'flat') {
              p.flip = 0;
              p.wobbleAmp = phys.flatWobble;
            } else {
              p.flip = Math.PI;
              p.wobbleAmp = phys.convexWobble;
            }
            p.wobblePhase = 0;
          } else {
            const restitution = p.bounces === 1 ? phys.restitutionFirst : phys.restitutionNext;
            p.vz = impactSpeed * restitution;
            p.vx = p.vx * 0.6 + (Math.random() - 0.5) * 80 * unitScale;
            p.vy = p.vy * 0.6 + (Math.random() - 0.5) * 60 * unitScale;
            p.vYaw *= 0.55;

            if (p.bounces >= maxBounces - 2) {
              const targetAngle =
                p.targetFace === 'flat' ? 0 : p.targetFace === 'convex' ? Math.PI : Math.PI * 0.5;
              const flightRemain = Math.max(0.18, (2 * p.vz) / gravity);
              const currentMod = ((p.flip % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              let diff = targetAngle - currentMod;
              if (diff > Math.PI) diff -= Math.PI * 2;
              if (diff < -Math.PI) diff += Math.PI * 2;
              p.vFlip = diff / flightRemain;
            } else {
              p.vFlip *= 0.72;
            }
          }
        }
      }

      if (allSettled) {
        appState = 'settled';
        settledTime = 0;
      }
      return;
    }

    if (appState === 'settled') {
      settledTime += dt;
      handState.visibility = Math.max(0, handState.visibility - dt * 3);

      for (const p of pieces) {
        if (p.wobbleAmp > 0.002) {
          p.wobblePhase += dt * 16;
          p.wobbleAmp *= Math.exp(-dt * 4.8);
          const baseFlip = p.targetFace === 'flat' ? 0 : p.targetFace === 'convex' ? Math.PI : Math.PI * 0.5;
          p.flip = baseFlip + Math.sin(p.wobblePhase) * p.wobbleAmp;
        }
      }

      if (!resultShown && settledTime >= 0.2) {
        resultShown = true;
        showResultCard(settledOutcome);
      }
    }
  }

  function render(time) {
    renderer.drawBackground(
      ctx,
      viewW,
      viewH,
      time,
      handState.shakeIntensity,
      resultShown ? settledOutcome : null
    );

    const drawInHands = appState === 'idle' || appState === 'holding';

    if (drawInHands) {
      renderer.drawHandsBack(ctx, handState, viewW, viewH, unitScale);
      // Items tuck completely inside and hide once hands clasp shut (合掌蓋住)
      const itemAlpha = Math.max(0, Math.min(1, 1 - Math.max(0, (handState.clasp - 0.25) / 0.35)));
      const itemShrink = 1 - handState.clasp * 0.22;
      if (itemAlpha > 0.01) {
        for (const p of pieces) {
          renderer.drawItem(ctx, p, currentStyle, unitScale * currentStyle.physics.inHandScale * itemShrink, {
            drawShadow: false,
            alpha: itemAlpha,
          });
        }
      }
      renderer.drawHandsFront(ctx, handState, viewW, viewH, unitScale);
    } else {
      // Draw opening hands behind launching pieces so items visibly burst out from the opening palms!
      if (handState.visibility > 0.01) {
        renderer.drawHandsBack(ctx, handState, viewW, viewH, unitScale);
      }

      const sorted = [...pieces].sort((a, b) => a.y - b.y);
      const labelAlpha = appState === 'settled' ? Math.min(1, Math.max(0, (settledTime - 0.16) / 0.32)) : 0;

      for (const p of sorted) {
        renderer.drawItem(ctx, p, currentStyle, unitScale, {
          drawShadow: true,
          showLabel: appState === 'settled',
          labelAlpha,
        });
      }

      if (handState.visibility > 0.01) {
        renderer.drawHandsFront(ctx, handState, viewW, viewH, unitScale);
      }
    }
  }

  let prevTimestamp = 0;
  function frame(timestamp) {
    const time = timestamp * 0.001;
    const dt = prevTimestamp ? Math.min(0.05, (timestamp - prevTimestamp) * 0.001) : 0.016;
    prevTimestamp = timestamp;

    updatePhysics(dt, time);
    render(time);
    requestAnimationFrame(frame);
  }

  // Pointer press-and-hold interaction
  stageWrap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target && e.target.closest('.style-dock')) return;
    if (appState === 'throwing') return;
    if (appState === 'settled' && settledTime < 0.24) return;

    e.preventDefault();
    try {
      stageWrap.setPointerCapture(e.pointerId);
    } catch (_) {}
    startHolding(e.pointerId);
  });

  function handlePointerEnd(e) {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    if (appState === 'holding') {
      releaseToThrow();
    }
  }

  stageWrap.addEventListener('pointerup', handlePointerEnd);
  stageWrap.addEventListener('pointercancel', handlePointerEnd);
  window.addEventListener('blur', () => {
    if (appState === 'holding') {
      releaseToThrow();
    }
  });

  // Keyboard support: hold Space/Enter to shake, release to throw
  window.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
      e.preventDefault();
      if (appState === 'idle' || (appState === 'settled' && settledTime >= 0.24)) {
        startHolding(-99);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if ((e.code === 'Space' || e.code === 'Enter') && appState === 'holding') {
      e.preventDefault();
      releaseToThrow();
    }
  });

  // Bottom 3-circle style switcher dock
  function applyStyle(style, playPreviewSound = false) {
    currentStyle = style;
    localStorage.setItem(STORAGE_KEY, style.id);

    const buttons = styleDockList.querySelectorAll('.dock-item');
    buttons.forEach((btn) => {
      const selected = btn.dataset.styleId === style.id;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });

    if (appState === 'settled') {
      // Return smoothly to open cupped hands holding the newly chosen item!
      appState = 'idle';
      settledOutcome = null;
      resultShown = false;
      hideResultCard();
      promptBar.classList.remove('is-faded');
      promptText.textContent = '按住螢幕搖動・放開即擲出';
      handState.clasp = 0;
      handState.openAmount = 0;
      handState.offsetY = 60 * unitScale;
      handState.visibility = 0.2;
      syncPiecesToHands(handState.time);
    } else if (appState === 'idle' || appState === 'holding') {
      syncPiecesToHands(handState.time);
    }

    if (playPreviewSound) {
      audio.ensureContext();
      audio.playBounce(style, 0.72, 0);
    }
  }

  function refreshDockPreviews() {
    const items = styleDockList.querySelectorAll('.dock-item');
    items.forEach((btn) => {
      const style = styles.find((s) => s.id === btn.dataset.styleId);
      const preview = btn.querySelector('.dock-preview');
      if (style && preview) {
        renderer.renderDockPreview(preview, style);
      }
    });
  }

  function buildStyleDock() {
    styleDockList.innerHTML = '';
    styles.forEach((style) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-item';
      btn.dataset.styleId = style.id;
      btn.setAttribute('aria-label', `切換款式：${style.fullName}`);

      const circle = document.createElement('span');
      circle.className = 'dock-circle';

      const preview = document.createElement('canvas');
      preview.className = 'dock-preview';
      renderer.renderDockPreview(preview, style);
      circle.appendChild(preview);

      const label = document.createElement('span');
      label.className = 'dock-label';
      label.textContent = style.name;

      btn.append(circle, label);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (appState === 'throwing') return;
        applyStyle(style, true);
      });

      styleDockList.appendChild(btn);
    });
  }

  // Sound toggle
  function updateSoundUI() {
    soundIconOn.classList.toggle('hidden', !soundEnabled);
    soundIconOff.classList.toggle('hidden', soundEnabled);
    soundLabel.textContent = soundEnabled ? '音效' : '靜音';
    soundToggle.classList.toggle('is-muted', !soundEnabled);
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  }

  soundToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    localStorage.setItem(SOUND_KEY, String(soundEnabled));
    audio.setEnabled(soundEnabled);
    updateSoundUI();
    if (soundEnabled) {
      audio.ensureContext();
      audio.playShakeRattle(currentStyle, 0.55);
    }
  });

  // Init
  buildStyleDock();
  applyStyle(currentStyle, false);
  updateSoundUI();
  resize();
  render(0);
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
})();

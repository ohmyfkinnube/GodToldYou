/**
 * Main interactive controller for 超自然神器 (Style A: 台味手繪插畫風)
 * - Press & hold anywhere on stage to clasp hands shut & shake; release to burst open & throw!
 * - Interactive sandalwood photo frame on altar table (upload local photo + custom name, default "神明").
 * - Independent Sound & Vibration (Haptics) toggles with localStorage persistence.
 * - Dynamic result copy using the custom frame name (e.g. "神明不允" -> "爺爺不允").
 */
(() => {
  const STORAGE_KEY = 'godtoldyou_item_style_v2';
  const SOUND_KEY = 'godtoldyou_sound_v1';
  const HAPTIC_KEY = 'godtoldyou_haptic_v1';
  const TARGET_NAME_KEY = 'godtoldyou_target_name_v1';
  const TARGET_PHOTO_KEY = 'godtoldyou_target_photo_v1';
  const DEFAULT_TARGET_NAME = '神明';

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

  const hapticToggle = document.getElementById('haptic-toggle');
  const hapticIconOn = document.getElementById('haptic-icon-on');
  const hapticIconOff = document.getElementById('haptic-icon-off');
  const hapticLabel = document.getElementById('haptic-label');

  // Altar photo frame & modal elements
  const altarFrameBtn = document.getElementById('altar-frame-btn');
  const altarPhotoImg = document.getElementById('altar-photo-img');
  const altarDefaultText = document.getElementById('altar-default-text');
  const altarNameplate = document.getElementById('altar-nameplate');

  const frameModalBackdrop = document.getElementById('frame-modal-backdrop');
  const frameModal = document.getElementById('frame-modal');
  const frameModalClose = document.getElementById('frame-modal-close');
  const modalPhotoPreview = document.getElementById('modal-photo-preview');
  const modalDefaultPreview = document.getElementById('modal-default-preview');
  const modalNameplatePreview = document.getElementById('modal-nameplate-preview');
  const targetNameInput = document.getElementById('target-name-input');
  const photoFileInput = document.getElementById('photo-file-input');
  const uploadPhotoBtn = document.getElementById('upload-photo-btn');
  const clearPhotoBtn = document.getElementById('clear-photo-btn');
  const resetFrameBtn = document.getElementById('reset-frame-btn');
  const saveFrameBtn = document.getElementById('save-frame-btn');

  const styles = window.JIAOBEI_STYLES;
  const outcomeMeta = window.OUTCOME_META;
  const audio = new window.JiaobeiAudio();
  const renderer = new window.JiaobeiRenderer(() => {
    refreshDockPreviews();
  });

  let currentStyle = styles.find((s) => s.id === localStorage.getItem(STORAGE_KEY)) || styles[0];
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== 'false';
  let hapticEnabled = localStorage.getItem(HAPTIC_KEY) !== 'false';
  let targetName = (localStorage.getItem(TARGET_NAME_KEY) || '').trim() || DEFAULT_TARGET_NAME;
  let targetPhoto = localStorage.getItem(TARGET_PHOTO_KEY) || '';
  audio.setEnabled(soundEnabled);

  // Modal draft state
  let modalOpen = false;
  let draftName = targetName;
  let draftPhoto = targetPhoto;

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
  let currentDescTemplate = '';
  let resultShown = false;
  const lastDescIndexMap = {};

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
      targetFace: 'flat',
      standing: false,
      bounces: 0,
      settled: false,
      wobblePhase: 0,
      wobbleAmp: 0,
    };
  }

  function triggerHaptic(style = 'LIGHT') {
    if (!hapticEnabled) return;
    const capHaptics = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if (capHaptics && typeof capHaptics.impact === 'function') {
      capHaptics.impact({ style }).catch(() => {});
      return;
    }
    if (navigator.vibrate) {
      navigator.vibrate(style === 'MEDIUM' ? [16, 26, 12] : 10);
    }
  }

  function formatOutcomeDesc(template) {
    const safeName = targetName || DEFAULT_TARGET_NAME;
    return template.replace(/\{name\}/g, safeName);
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(380, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    unitScale = Math.max(0.70, Math.min(1.10, Math.min(viewW / 425, viewH / 760)));

    if (appState === 'idle' || appState === 'holding') {
      syncPiecesToHands(0);
    } else if (appState === 'settled') {
      clampPiecesInView();
    }
  }

  function clampPiecesInView() {
    const padX = 76 * unitScale;
    const minY = Math.max(362, viewH * 0.47);
    const maxY = viewH - 196;
    for (const p of pieces) {
      p.x = Math.max(padX, Math.min(viewW - padX, p.x));
      p.y = Math.max(minY, Math.min(maxY, p.y));
    }
  }

  function syncPiecesToHands(time) {
    const cx = viewW * 0.5 + handState.shakeX;
    const palmY = viewH * 0.605 + handState.offsetY + handState.shakeY - 4 * unitScale;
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
    if (modalOpen) return;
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

    handState.clasp = Math.min(handState.clasp, 0.42);
    handState.openAmount = 0.28;
    handState.visibility = 1;

    promptBar.classList.add('is-faded');
    promptText.textContent = '擲出中…';
    audio.playRelease(currentStyle, charge);

    triggerHaptic('MEDIUM');

    // Landing zone cleanly below the enlarged altar table & shifted result card, above prompt & dock
    const centerX = viewW * 0.5;
    const centerY = Math.max(444, viewH * 0.59);
    const spreadX = Math.min(viewW * 0.22, 92 * unitScale);
    const spreadY = Math.min(viewH * 0.04, 22 * unitScale);
    const leftFirst = Math.random() < 0.5 ? -1 : 1;

    for (let i = 0; i < 2; i++) {
      const p = pieces[i];
      const side = (i === 0 ? -1 : 1) * leftFirst;
      const targetX = centerX + side * (spreadX * (0.72 + Math.random() * 0.45));
      const targetY = centerY + (Math.random() - 0.5) * spreadY * 2 + (i === 0 ? -8 : 8) * unitScale;

      const flightT = 0.54 + charge * 0.15 + Math.random() * 0.07;
      p.vx = (targetX - p.x) / (flightT * 1.45);
      p.vy = (targetY - p.y) / (flightT * 1.45);
      p.vz = (500 + charge * 200 + Math.random() * 80) * unitScale;
      p.z = 18 * unitScale;
      p.vYaw = (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 3.8 + charge * 1.8) * phys.spinMult;
      p.vFlip = (Math.random() < 0.5 ? -1 : 1) * (10.2 + Math.random() * 6.0 + charge * 3.0) * phys.spinMult;
      p.bounces = 0;
      p.settled = false;
      p.standing = false;
      p.wobbleAmp = 0;
    }
  }

  function pickOutcomeDescTemplate(style, outcomeKey) {
    const itemCopy = style.outcomes[outcomeKey] || style.outcomes.sheng;
    const pool = Array.isArray(itemCopy.descs) && itemCopy.descs.length > 0
      ? itemCopy.descs
      : [itemCopy.desc || '{name}已回應'];

    const mapKey = `${style.id}_${outcomeKey}`;
    const prevIdx = lastDescIndexMap[mapKey];
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === prevIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    lastDescIndexMap[mapKey] = idx;
    return pool[idx];
  }

  function showResultCard(outcomeKey) {
    const meta = outcomeMeta[outcomeKey] || outcomeMeta.sheng;
    const itemCopy = currentStyle.outcomes[outcomeKey] || currentStyle.outcomes.sheng;
    currentDescTemplate = pickOutcomeDescTemplate(currentStyle, outcomeKey);

    resultCard.dataset.outcome = meta.key;
    resultStamp.textContent = meta.stamp;
    resultTitle.textContent = meta.title;
    resultFaces.textContent = itemCopy.faces;
    resultDesc.textContent = formatOutcomeDesc(currentDescTemplate);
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
      resultDesc.textContent = formatOutcomeDesc(currentDescTemplate || pickOutcomeDescTemplate(currentStyle, settledOutcome));
    }
  }

  function hideResultCard() {
    resultCard.classList.add('hidden');
  }

  function updatePhysics(dt, time) {
    handState.time = time;

    if (appState === 'idle') {
      handState.visibility += (1 - handState.visibility) * Math.min(1, dt * 8);
      handState.offsetY += (Math.sin(time * 2.2) * 4.2 * unitScale - handState.offsetY) * Math.min(1, dt * 7);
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
      handState.offsetY += (-14 * unitScale - handState.offsetY) * Math.min(1, dt * 11);
      handState.openAmount += (0 - handState.openAmount) * Math.min(1, dt * 16);
      handState.clasp += (1 - handState.clasp) * Math.min(1, dt * 17);
      handState.shakeIntensity = ramp * energy;

      const amp = (8.0 + energy * 6.5) * unitScale * ramp;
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
      handState.shakeIntensity *= 0.78;
      handState.shakeX *= 0.78;
      handState.shakeY *= 0.78;
      handState.shakeRot *= 0.78;
      handState.clasp += (0 - handState.clasp) * Math.min(1, dt * 22);
      handState.openAmount += (1 - handState.openAmount) * Math.min(1, dt * 16);
      if (handState.openAmount > 0.62) {
        handState.offsetY += (230 * unitScale - handState.offsetY) * Math.min(1, dt * 5.0);
        handState.visibility = Math.max(0, handState.visibility - dt * 2.8);
      } else {
        handState.offsetY += (-28 * unitScale - handState.offsetY) * Math.min(1, dt * 10);
      }

      const phys = currentStyle.physics;
      const gravity = 1880 * unitScale;
      const padX = 76 * unitScale;
      const minY = Math.max(362, viewH * 0.47);
      const maxY = viewH - 196;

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

  // Pointer press-and-hold interaction (ignores altar frame & bottom dock buttons)
  stageWrap.addEventListener('pointerdown', (e) => {
    if (modalOpen) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target && (e.target.closest('.style-dock') || e.target.closest('.altar-scene'))) return;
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

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    if (modalOpen) {
      if (e.key === 'Escape') closeFrameModal();
      return;
    }
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
      e.preventDefault();
      if (appState === 'idle' || (appState === 'settled' && settledTime >= 0.24)) {
        startHolding(-99);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (modalOpen) return;
    if ((e.code === 'Space' || e.code === 'Enter') && appState === 'holding') {
      e.preventDefault();
      releaseToThrow();
    }
  });

  // ========================================================
  // Altar Photo Frame & Name Customization
  // ========================================================
  function renderAltarFrameUI() {
    const displayName = targetName || DEFAULT_TARGET_NAME;
    if (targetPhoto) {
      altarPhotoImg.src = targetPhoto;
      altarPhotoImg.classList.remove('hidden');
      altarDefaultText.classList.add('hidden');
      altarNameplate.textContent = displayName;
      altarNameplate.classList.remove('hidden');
    } else {
      altarPhotoImg.removeAttribute('src');
      altarPhotoImg.classList.add('hidden');
      altarDefaultText.textContent = displayName;
      altarDefaultText.classList.remove('hidden');
      altarNameplate.classList.add('hidden');
    }
    refreshResultCardCopy();
  }

  function renderModalPreview() {
    const previewName = (draftName || '').trim() || DEFAULT_TARGET_NAME;
    if (draftPhoto) {
      modalPhotoPreview.src = draftPhoto;
      modalPhotoPreview.classList.remove('hidden');
      modalDefaultPreview.classList.add('hidden');
      modalNameplatePreview.textContent = previewName;
      modalNameplatePreview.classList.remove('hidden');
      clearPhotoBtn.classList.remove('hidden');
    } else {
      modalPhotoPreview.removeAttribute('src');
      modalPhotoPreview.classList.add('hidden');
      modalDefaultPreview.textContent = previewName;
      modalDefaultPreview.classList.remove('hidden');
      modalNameplatePreview.classList.add('hidden');
      clearPhotoBtn.classList.add('hidden');
    }
  }

  function openFrameModal() {
    if (appState === 'holding') {
      activePointerId = null;
      appState = 'idle';
      stageWrap.classList.remove('is-holding');
    }
    modalOpen = true;
    draftName = targetName;
    draftPhoto = targetPhoto;
    targetNameInput.value = targetName;
    renderModalPreview();
    frameModalBackdrop.classList.remove('hidden');
    frameModal.classList.remove('hidden');
    frameModalBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeFrameModal() {
    modalOpen = false;
    frameModalBackdrop.classList.add('hidden');
    frameModal.classList.add('hidden');
    frameModalBackdrop.setAttribute('aria-hidden', 'true');
  }

  function compressPhotoFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('image decode failed'));
        img.onload = () => {
          // Center-crop and scale cleanly to 320x380 JPEG (~20-35KB) for fast reliable localStorage persistence
          const outW = 320;
          const outH = 380;
          const off = document.createElement('canvas');
          off.width = outW;
          off.height = outH;
          const octx = off.getContext('2d');

          const srcRatio = img.width / img.height;
          const dstRatio = outW / outH;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (srcRatio > dstRatio) {
            sw = img.height * dstRatio;
            sx = (img.width - sw) * 0.5;
          } else {
            sh = img.width / dstRatio;
            sy = (img.height - sh) * 0.5;
          }
          octx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
          resolve(off.toDataURL('image/jpeg', 0.84));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  altarFrameBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openFrameModal();
  });

  frameModalClose.addEventListener('click', closeFrameModal);
  frameModalBackdrop.addEventListener('click', closeFrameModal);

  targetNameInput.addEventListener('input', () => {
    draftName = targetNameInput.value;
    renderModalPreview();
  });

  uploadPhotoBtn.addEventListener('click', () => {
    photoFileInput.value = '';
    photoFileInput.click();
  });

  photoFileInput.addEventListener('change', async () => {
    const file = photoFileInput.files && photoFileInput.files[0];
    if (!file) return;
    try {
      draftPhoto = await compressPhotoFile(file);
      renderModalPreview();
    } catch (_) {
      alert('無法讀取這張圖片，請換一張 JPG 或 PNG 照片試試看！');
    }
  });

  clearPhotoBtn.addEventListener('click', () => {
    draftPhoto = '';
    renderModalPreview();
  });

  resetFrameBtn.addEventListener('click', () => {
    draftName = DEFAULT_TARGET_NAME;
    draftPhoto = '';
    targetNameInput.value = DEFAULT_TARGET_NAME;
    renderModalPreview();
  });

  saveFrameBtn.addEventListener('click', () => {
    targetName = (draftName || '').trim() || DEFAULT_TARGET_NAME;
    targetPhoto = draftPhoto || '';
    try {
      localStorage.setItem(TARGET_NAME_KEY, targetName);
      if (targetPhoto) {
        localStorage.setItem(TARGET_PHOTO_KEY, targetPhoto);
      } else {
        localStorage.removeItem(TARGET_PHOTO_KEY);
      }
    } catch (_) {
      // If storage quota is tight, still apply in memory for current session
    }
    renderAltarFrameUI();
    closeFrameModal();
    triggerHaptic('LIGHT');
  });

  // ========================================================
  // Bottom 3-circle style switcher dock
  // ========================================================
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

  // ========================================================
  // Sound & Vibration Toggles
  // ========================================================
  function updateSoundUI() {
    soundIconOn.classList.toggle('hidden', !soundEnabled);
    soundIconOff.classList.toggle('hidden', soundEnabled);
    soundLabel.textContent = soundEnabled ? '音效' : '靜音';
    soundToggle.classList.toggle('is-muted', !soundEnabled);
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  }

  function updateHapticUI() {
    hapticIconOn.classList.toggle('hidden', !hapticEnabled);
    hapticIconOff.classList.toggle('hidden', hapticEnabled);
    hapticLabel.textContent = hapticEnabled ? '震動' : '無震';
    hapticToggle.classList.toggle('is-muted', !hapticEnabled);
    hapticToggle.setAttribute('aria-pressed', String(hapticEnabled));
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

  hapticToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    hapticEnabled = !hapticEnabled;
    localStorage.setItem(HAPTIC_KEY, String(hapticEnabled));
    updateHapticUI();
    if (hapticEnabled) {
      triggerHaptic('MEDIUM');
    }
  });

  // Init
  buildStyleDock();
  applyStyle(currentStyle, false);
  updateSoundUI();
  updateHapticUI();
  renderAltarFrameUI();
  resize();
  render(0);
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
})();

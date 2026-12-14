/**
 * Main interactive controller for 超自然神器 (Style A: 台味手繪插畫風)
 * - Press & hold anywhere on stage to clasp hands shut & shake; release to burst open & throw!
 * - Interactive sandalwood photo frame on altar table (upload local photo + custom name, default "神明").
 * - Independent Sound & Vibration (Haptics) toggles with localStorage persistence.
 * - Dynamic result copy using the custom frame name (e.g. "神明不允" -> "爺爺不允").
 */
(() => {
  const STORAGE_KEY = 'godtoldyou_item_style_v2';
  const APP_MODE_KEY = 'godtoldyou_app_mode_v1';
  const TUBE_STYLE_KEY = 'godtoldyou_tube_style_v1';
  const HAND_SKIN_KEY = 'godtoldyou_hand_skin_v1';
  const SOUND_KEY = 'godtoldyou_sound_v1';
  const HAPTIC_KEY = 'godtoldyou_haptic_v1';
  const TARGET_NAME_KEY = 'godtoldyou_target_name_v1';
  const TARGET_PHOTO_KEY = 'godtoldyou_target_photo_v1';
  const TARGET_QUESTION_KEY = 'godtoldyou_question_v1';
  const DEFAULT_TARGET_NAME = '神明';
  const REQUIRED_HOLD_SECONDS = 3.0;

  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  const canvas = document.getElementById('stage-canvas');
  const ctx = canvas.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');

  const activeQuestionPill = document.getElementById('active-question-pill');
  const activeQuestionText = document.getElementById('active-question-text');

  const resultCard = document.getElementById('result-card');
  const resultStamp = document.getElementById('result-stamp');
  const resultTitle = document.getElementById('result-title');
  const resultQuestion = document.getElementById('result-question');
  const resultFaces = document.getElementById('result-faces');
  const resultDesc = document.getElementById('result-desc');

  const chargeBarWrap = document.getElementById('charge-bar-wrap');
  const chargeStatus = document.getElementById('charge-status');
  const chargeTimer = document.getElementById('charge-timer');
  const chargeFill = document.getElementById('charge-fill');

  const promptBar = document.getElementById('prompt-bar');
  const promptText = document.getElementById('prompt-text');

  const styleDockList = document.getElementById('style-dock-list');
  const handPickerWrap = document.getElementById('hand-picker-wrap');
  const handPickerTray = document.getElementById('hand-picker-tray');
  const handSwitcherBtn = document.getElementById('hand-switcher-btn');
  const handSwitcherPreview = document.getElementById('hand-switcher-preview');
  const handSwitcherLabel = document.getElementById('hand-switcher-label');
  const soundToggle = document.getElementById('sound-toggle');
  const soundIconOn = document.getElementById('sound-icon-on');
  const soundIconOff = document.getElementById('sound-icon-off');
  const soundLabel = document.getElementById('sound-label');

  const hapticToggle = document.getElementById('haptic-toggle');
  const hapticIconOn = document.getElementById('haptic-icon-on');
  const hapticIconOff = document.getElementById('haptic-icon-off');
  const hapticLabel = document.getElementById('haptic-label');

  // Altar photo frame & modal elements
  const altarScene = document.getElementById('altar-scene');
  const altarFrameBtn = document.getElementById('altar-frame-btn');
  const altarPhotoImg = document.getElementById('altar-photo-img');
  const altarDefaultText = document.getElementById('altar-default-text');
  const altarNameplate = document.getElementById('altar-nameplate');

  const frameModalBackdrop = document.getElementById('frame-modal-backdrop');
  const frameModal = document.getElementById('frame-modal');
  const frameModalClose = document.getElementById('frame-modal-close');
  const modalSandalwoodPreview = document.querySelector('.modal-sandalwood-preview');
  const modalPhotoPreview = document.getElementById('modal-photo-preview');
  const modalDefaultPreview = document.getElementById('modal-default-preview');
  const modalNameplatePreview = document.getElementById('modal-nameplate-preview');
  const targetNameInput = document.getElementById('target-name-input');
  const targetQuestionInput = document.getElementById('target-question-input');
  const clearQuestionBtn = document.getElementById('clear-question-btn');
  const photoFileInput = document.getElementById('photo-file-input');
  const uploadPhotoBtn = document.getElementById('upload-photo-btn');
  const clearPhotoBtn = document.getElementById('clear-photo-btn');
  const resetFrameBtn = document.getElementById('reset-frame-btn');
  const saveFrameBtn = document.getElementById('save-frame-btn');

  const styles = window.JIAOBEI_STYLES;
  const outcomeMeta = window.OUTCOME_META;
  const handSkins = window.HAND_SKINS || [
    { id: 'human', label: '手手', toast: '已切換手型：手手' },
    { id: 'cat', label: '喵爪爪', toast: '已切換手型：喵爪爪' },
    { id: 'dog', label: '汪爪爪', toast: '已切換手型：汪爪爪' },
  ];
  const audio = new window.JiaobeiAudio();
  const renderer = new window.JiaobeiRenderer(() => {
    refreshDockPreviews();
    forceRender = true;
  });

  const fortuneTubes = window.FORTUNE_TUBES || [
    { id: 'q1', label: '竹節籤筒', shortLabel: '竹節筒', asset: 'tubeQ1', toast: '已切換：經典竹節籤筒' },
    { id: 'q2', label: '紅漆籤筒', shortLabel: '紅漆筒', asset: 'tubeQ2', toast: '已切換：紅漆描金籤筒' },
    { id: 'q9', label: '糖果籤筒', shortLabel: '糖果罐', asset: 'tubeQ9', toast: '已切換：透明糖果罐籤筒' },
  ];
  const fortuneSticks = window.FORTUNE_STICKS || [];

  let currentMode = ['jiaobei', 'fortune'].includes(localStorage.getItem(APP_MODE_KEY))
    ? localStorage.getItem(APP_MODE_KEY)
    : 'jiaobei';
  let currentStyle = styles.find((s) => s.id === localStorage.getItem(STORAGE_KEY)) || styles[0];
  let currentTube = fortuneTubes.find((t) => t.id === localStorage.getItem(TUBE_STYLE_KEY)) || fortuneTubes[0];
  let currentHandSkin = handSkins.find((h) => h.id === localStorage.getItem(HAND_SKIN_KEY)) || handSkins[0];
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== 'false';
  let hapticEnabled = localStorage.getItem(HAPTIC_KEY) !== 'false';
  let targetName = (localStorage.getItem(TARGET_NAME_KEY) || '').trim() || DEFAULT_TARGET_NAME;
  let targetPhoto = localStorage.getItem(TARGET_PHOTO_KEY) || '';
  let targetQuestion = (localStorage.getItem(TARGET_QUESTION_KEY) || '').trim();
  audio.setEnabled(soundEnabled);

  // Modal draft state & unified upward picker state ('hand' | 'jiaobei' | 'fortune' | null)
  let modalOpen = false;
  let activePicker = null;
  const modePickerRefs = {};
  let draftName = targetName;
  let draftPhoto = targetPhoto;
  let draftQuestion = targetQuestion;

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let unitScale = 1;

  // State machine: 'idle' | 'holding' | 'throwing' | 'settled'
  let appState = 'idle';
  let activePointerId = null;
  let holdDuration = 0;
  let holdStartMs = 0;
  let lastRattleTime = 0;
  let settledTime = 0;
  let settledOutcome = null;
  let currentDescTemplate = '';
  let thrownQuestion = '';
  let resultShown = false;
  let chargeReadyNotified = false;
  let lastChargeSecText = '';
  let shortReleaseTimer = null;
  let fortuneToastTimer = null;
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
    throwTime: -1,
    time: 0,
  };

  const pieces = [createPiece(0), createPiece(1)];
  let fortuneStick = createFortuneStick();
  let ejectedStickKey = null;

  function createFortuneStick() {
    return {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0,
      vYaw: 0,
      targetYaw: 0,
      bounces: 0,
      settled: false,
      tier: fortuneSticks[1] || null,
    };
  }

  function getActiveAudioStyle() {
    if (currentMode === 'fortune') return { sound: { kind: 'tube' } };
    return currentStyle;
  }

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
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
      navigator.vibrate(style === 'HEAVY' ? [24, 34, 20] : style === 'MEDIUM' ? [16, 26, 12] : 10);
    }
  }

  function hasActiveQuestion() {
    return targetQuestion.trim().length > 0;
  }

  function getIdlePromptText(afterSettled = false) {
    if (hasActiveQuestion()) {
      if (currentMode === 'fortune') {
        return afterSettled ? '按住集氣滿 3 秒即可再次搖籤請示' : '按住集氣滿 3 秒・放開即求籤';
      }
      return afterSettled ? '按住集氣滿 3 秒即可再次請示' : '按住集氣滿 3 秒・放開即擲出';
    }
    if (currentMode === 'fortune') {
      return afterSettled ? '按住螢幕即可再次搖動籤筒' : '按住螢幕搖動籤筒・放開即求籤';
    }
    return afterSettled ? '按住螢幕即可再次捧筊擲出' : '按住螢幕搖動・放開即擲出';
  }

  function formatOutcomeDesc(template, questionStr = '') {
    const safeName = targetName || DEFAULT_TARGET_NAME;
    const safeQ = (questionStr || '').trim();
    return template
      .replace(/\{name\}/g, safeName)
      .replace(/\{question\}/g, safeQ);
  }

  function hideChargeBar() {
    if (shortReleaseTimer) {
      clearTimeout(shortReleaseTimer);
      shortReleaseTimer = null;
    }
    chargeBarWrap.classList.add('hidden');
    chargeBarWrap.classList.remove('is-ready', 'is-short');
    chargeFill.style.transform = 'scaleX(0)';
    lastChargeSecText = '';
    chargeReadyNotified = false;
  }

  function renderActiveQuestionUI() {
    const q = targetQuestion.trim();
    if (q && !resultShown) {
      activeQuestionText.textContent = q;
      activeQuestionPill.classList.remove('hidden');
    } else {
      activeQuestionPill.classList.add('hidden');
    }
    if (appState === 'idle') {
      promptText.textContent = getIdlePromptText(false);
    } else if (appState === 'settled' && resultShown) {
      promptText.textContent = getIdlePromptText(true);
    }
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    viewW = Math.max(320, rect.width);
    viewH = Math.max(380, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = Math.round(viewW * dpr);
    bgCanvas.height = Math.round(viewH * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    unitScale = Math.max(0.70, Math.min(1.10, Math.min(viewW / 425, viewH / 760)));
    updateAltarFrameLayout();
    if (modalOpen) updateModalFrameLayout();

    if (appState === 'idle' || appState === 'holding') {
      syncPiecesToHands(0);
    } else if (appState === 'settled') {
      clampPiecesInView();
      forceRender = true;
    }
  }

  function getLandingBounds() {
    const stageRect = stageWrap ? stageWrap.getBoundingClientRect() : null;

    // 1. Live bottom boundary: strictly above #prompt-bar
    let botSafeY = viewH - 156;
    if (promptBar && stageRect) {
      const promptRect = promptBar.getBoundingClientRect();
      if (promptRect.height > 0 && promptRect.top > stageRect.top) {
        botSafeY = promptRect.top - stageRect.top - 10;
      }
    }

    // 2. Live top boundary: strictly below .result-card (when shown) or reserved card zone below altar!
    let altarBottomY = viewH <= 760 ? 202 : 248;
    if (altarScene && stageRect) {
      const altarRect = altarScene.getBoundingClientRect();
      if (altarRect.height > 0 && altarRect.bottom > stageRect.top) {
        altarBottomY = altarRect.bottom - stageRect.top;
      }
    }

    let topSafeY = altarBottomY + 6 + (hasActiveQuestion() ? 138 : 112) + 10;
    if (resultCard && !resultCard.classList.contains('hidden') && stageRect) {
      const cardRect = resultCard.getBoundingClientRect();
      if (cardRect.height > 0 && cardRect.bottom > stageRect.top) {
        topSafeY = cardRect.bottom - stageRect.top + 10;
      }
    }

    const availH = Math.max(96, botSafeY - topSafeY);

    // 3. Adaptive landed scale so items + bottom label pills NEVER touch result-card OR prompt-bar!
    const isSlipper = currentStyle.id === 'slipper';
    const jTop = isSlipper ? 74 : 52;
    const jBot = isSlipper ? 90 : 72;
    const jiaobeiScale = Math.max(0.62, Math.min(1, availH / ((jTop + jBot) * unitScale)));
    const minY = topSafeY + jTop * unitScale * jiaobeiScale;
    const maxY = Math.max(minY, botSafeY - jBot * unitScale * jiaobeiScale);

    const fTop = 98;
    const fBot = 126;
    const fortuneScale = Math.max(0.56, Math.min(1, availH / ((fTop + fBot) * unitScale)));
    const fortuneMinY = topSafeY + fTop * unitScale * fortuneScale;
    const fortuneMaxY = Math.max(fortuneMinY, botSafeY - fBot * unitScale * fortuneScale);

    return { minY, maxY, jiaobeiScale, fortuneMinY, fortuneMaxY, fortuneScale };
  }

  function clampPiecesInView() {
    const padX = 76 * unitScale;
    const { minY, maxY, fortuneMinY, fortuneMaxY } = getLandingBounds();
    for (const p of pieces) {
      p.x = Math.max(padX, Math.min(viewW - padX, p.x));
      p.y = Math.max(minY, Math.min(maxY, p.y));
    }
    fortuneStick.x = Math.max(padX, Math.min(viewW - padX, fortuneStick.x || viewW * 0.5));
    fortuneStick.y = Math.max(fortuneMinY, Math.min(fortuneMaxY, fortuneStick.y || (fortuneMinY + fortuneMaxY) * 0.5));
  }

  function syncPiecesToHands(time) {
    const cx = viewW * 0.5 + handState.shakeX;
    const palmY = viewH * 0.605 + handState.offsetY + handState.shakeY - 4 * unitScale;

    if (currentMode === 'fortune') {
      fortuneStick.x = cx;
      fortuneStick.y = viewH * 0.63 + handState.offsetY + handState.shakeY - 72 * unitScale;
      fortuneStick.z = 36 * unitScale;
      fortuneStick.yaw = handState.shakeRot;
      fortuneStick.settled = false;
      fortuneStick.bounces = 0;
      return;
    }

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
        p.x = cx + side * (86 - handState.clasp * 38) * unitScale + microX;
        p.y = palmY - (26 + handState.clasp * 10) * unitScale + microY;
        p.yaw = side * (0.28 - handState.clasp * 0.22) + microYaw;
        p.flip = 0;
      } else if (currentStyle.id === 'coin') {
        const coinSep = currentHandSkin.id === 'human' ? 74 : 72;
        p.x = cx + side * (coinSep * (1 - handState.clasp * 0.72)) * unitScale + microX;
        p.y = palmY + 12 * unitScale + microY;
        p.yaw = side * 0.12 + microYaw;
        p.flip = i === 0 ? 0 : Math.PI;
      } else {
        const woodSep = currentHandSkin.id === 'human' ? 70 : 68;
        p.x = cx + side * (woodSep * (1 - handState.clasp * 0.72)) * unitScale + microX;
        p.y = palmY + 14 * unitScale + microY;
        p.yaw = side * (1.12 - handState.clasp * 0.25) + microYaw;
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

    if (shortReleaseTimer) {
      clearTimeout(shortReleaseTimer);
      shortReleaseTimer = null;
    }
    if (fortuneToastTimer) {
      clearTimeout(fortuneToastTimer);
      fortuneToastTimer = null;
    }

    audio.ensureContext();
    activePointerId = pointerId;
    appState = 'holding';
    holdDuration = 0;
    holdStartMs = performance.now();
    lastRattleTime = 0;
    settledOutcome = null;
    ejectedStickKey = null;
    resultShown = false;
    chargeReadyNotified = false;
    lastChargeSecText = '';

    hideResultCard();
    stageWrap.classList.add('is-holding');
    promptBar.classList.remove('is-faded');

    if (hasActiveQuestion()) {
      chargeBarWrap.classList.remove('hidden', 'is-ready', 'is-short');
      chargeFill.style.transform = 'scaleX(0)';
      chargeStatus.textContent = '誠心默念集氣中…';
      chargeTimer.textContent = '0.0 / 3.0 秒';
      lastChargeSecText = '0.0 / 3.0 秒';
      promptText.textContent = '默念問題・請長按集滿 3 秒';
    } else {
      hideChargeBar();
      promptText.textContent = '默念所求・放開即擲出';
    }

    handState.openAmount = 0;
    handState.throwTime = -1;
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

    // Recompute exact wall-clock hold duration right at release moment
    holdDuration = Math.max(0, (performance.now() - holdStartMs) * 0.001);

    // Enforce >= 3.0s hold when a question is filled (holding longer than 3s is completely fine!)
    if (hasActiveQuestion() && holdDuration < REQUIRED_HOLD_SECONDS) {
      appState = 'idle';
      chargeBarWrap.classList.remove('is-ready', 'is-short');
      // Force reflow cleanly once so shake animation replays on repeated short taps
      void chargeBarWrap.offsetWidth;
      chargeBarWrap.classList.add('is-short');
      chargeStatus.textContent = '誠心還沒集滿！需長按至少 3 秒';
      promptBar.classList.remove('is-faded');
      promptText.textContent = '問事需長按集滿 3 秒才會擲出喔';
      triggerHaptic('LIGHT');

      if (shortReleaseTimer) clearTimeout(shortReleaseTimer);
      shortReleaseTimer = setTimeout(() => {
        hideChargeBar();
        if (appState === 'idle') {
          promptText.textContent = getIdlePromptText(false);
        }
      }, 1500);
      return;
    }

    thrownQuestion = targetQuestion.trim();
    hideChargeBar();

    const charge = Math.min(1, 0.25 + holdDuration * 0.65);
    appState = 'throwing';
    resultShown = false;
    settledTime = 0;

    handState.clasp = 0;
    handState.openAmount = 0.20;
    handState.throwTime = 0;
    handState.visibility = 1;

    promptBar.classList.add('is-faded');
    promptText.textContent = currentMode === 'fortune' ? '求籤中…' : '擲出中…';
    audio.playRelease(getActiveAudioStyle(), charge);
    triggerHaptic('MEDIUM');

    const centerX = viewW * 0.5;
    const { minY, maxY, fortuneMinY, fortuneMaxY } = getLandingBounds();
    const centerY = Math.max(minY + 20, Math.min(maxY - 24, Math.max(438, viewH * 0.56)));

    // ---- Mode 2: Fortune Tube (Q1/Q2/Q9) -> Popsicle Stick or 9999 Gold Bar Easter Egg ----
    if (currentMode === 'fortune') {
      const tier = rollFortuneStick();
      settledOutcome = tier.key;
      ejectedStickKey = tier.isGoldBar ? null : tier.key;
      fortuneStick.tier = tier;
      const slotFracMap = { da_ji: -0.21, ji: -0.105, ping: 0.0, xiong: 0.105, da_xiong: 0.21 };
      const slotFrac = slotFracMap[tier.key] != null ? slotFracMap[tier.key] : 0;
      fortuneStick.x = centerX + slotFrac * 96 * unitScale;
      fortuneStick.y = viewH * 0.63 - 82 * unitScale;
      fortuneStick.z = 42 * unitScale;
      const targetX = centerX + (Math.random() - 0.5) * 44 * unitScale;
      const targetY = Math.max(fortuneMinY + 6, Math.min(fortuneMaxY - 8, (fortuneMinY + fortuneMaxY) * 0.52));
      const flightT = 0.56 + charge * 0.14;
      fortuneStick.vx = (targetX - fortuneStick.x) / (flightT * 1.25);
      fortuneStick.vy = (targetY - fortuneStick.y) / (flightT * 1.25);
      fortuneStick.vz = (560 + charge * 180) * unitScale;
      fortuneStick.yaw = (Math.random() - 0.5) * 0.3;
      fortuneStick.vYaw = (Math.random() < 0.5 ? -1 : 1) * (5.2 + Math.random() * 2.8);
      fortuneStick.targetYaw = (Math.random() - 0.5) * 0.28;
      fortuneStick.bounces = 0;
      fortuneStick.settled = false;
      return;
    }

    // ---- Mode 1: Jiaobei (紅木筊 / 10元硬幣 / 藍白拖) ----
    const phys = currentStyle.physics;
    settledOutcome = rollOutcomeTargets();

    // Landing zone cleanly below the enlarged altar table & shifted result card, above prompt & dock
    const spreadX = Math.min(viewW * 0.22, 92 * unitScale);
    const spreadY = Math.min(viewH * 0.04, 22 * unitScale);
    const leftFirst = Math.random() < 0.5 ? -1 : 1;

    for (let i = 0; i < 2; i++) {
      const p = pieces[i];
      const side = (i === 0 ? -1 : 1) * leftFirst;
      const targetX = centerX + side * (spreadX * (0.72 + Math.random() * 0.45));
      const rawTargetY = centerY + (Math.random() - 0.5) * spreadY * 2 + (i === 0 ? -8 : 8) * unitScale;
      const targetY = Math.max(minY + 10, Math.min(maxY - 12, rawTargetY));

      const flightT = 0.54 + charge * 0.15 + Math.random() * 0.07;
      p.vx = (targetX - p.x) / (flightT * 1.45);
      p.vy = (targetY - p.y) / (flightT * 1.45);
      p.vz = (500 + charge * 200 + Math.random() * 80) * unitScale;
      p.z = 18 * unitScale;
      const yawScale = currentStyle.id === 'slipper' ? 0.52 : 1.0;
      p.vYaw = (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 3.8 + charge * 1.8) * phys.spinMult * yawScale;
      p.vFlip = (Math.random() < 0.5 ? -1 : 1) * (10.2 + Math.random() * 6.0 + charge * 3.0) * phys.spinMult;
      p.bounces = 0;
      p.settled = false;
      p.standing = false;
      p.wobbleAmp = 0;
      if (currentStyle.id === 'wood') {
        if (p.targetFace === 'standing') {
          p.targetYaw = (Math.random() - 0.5) * 0.22;
        } else {
          // Natural oblique 3/4 landing angles (like real temple photo)
          p.targetYaw = i === 0
            ? -0.58 + Math.random() * 0.45
            : -0.45 + Math.random() * 0.75;
        }
      } else if (currentStyle.id === 'coin') {
        p.targetYaw = (Math.random() - 0.5) * 0.45;
      } else {
        // Keep 3/4 isometric landed blue-and-white slippers gently angled upright on the floor tiles!
        if (p.targetFace === 'standing') {
          p.targetYaw = (Math.random() - 0.5) * 0.16;
        } else {
          p.targetYaw = i === 0
            ? -0.24 + Math.random() * 0.28
            : -0.14 + Math.random() * 0.34;
        }
      }
    }
  }

  function pickOutcomeDescTemplate(style, outcomeKey, useQuestionPool = false) {
    const itemCopy = style.outcomes[outcomeKey] || style.outcomes.sheng;
    const pool = useQuestionPool && Array.isArray(itemCopy.questionDescs) && itemCopy.questionDescs.length > 0
      ? itemCopy.questionDescs
      : (Array.isArray(itemCopy.descs) && itemCopy.descs.length > 0
        ? itemCopy.descs
        : [itemCopy.desc || '{name}已回應']);

    const mapKey = `${style.id}_${outcomeKey}_${useQuestionPool ? 'q' : 'std'}`;
    const prevIdx = lastDescIndexMap[mapKey];
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === prevIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    lastDescIndexMap[mapKey] = idx;
    return pool[idx];
  }

  function rollFortuneStick() {
    let total = 0;
    for (const s of fortuneSticks) total += s.weight || 0.1;
    let r = Math.random() * total;
    for (const s of fortuneSticks) {
      r -= s.weight || 0.1;
      if (r <= 0) return s;
    }
    return fortuneSticks[1] || fortuneSticks[0];
  }

  function pickFromPool(mapKey, pool) {
    if (!Array.isArray(pool) || pool.length === 0) return '{name}已回應';
    const prevIdx = lastDescIndexMap[mapKey];
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === prevIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    lastDescIndexMap[mapKey] = idx;
    return pool[idx];
  }

  function showResultCard(outcomeKey) {
    const activeQ = thrownQuestion.trim();

    if (currentMode === 'fortune') {
      const tier = fortuneStick.tier || fortuneSticks[1];
      const pool = activeQ && tier.questionDescs && tier.questionDescs.length > 0 ? tier.questionDescs : tier.descs;
      currentDescTemplate = pickFromPool(`fortune_${tier.key}_${activeQ ? 'q' : 'std'}`, pool);
      resultCard.dataset.outcome = tier.key;
      resultStamp.textContent = tier.stamp;
      resultTitle.textContent = tier.title;
      if (activeQ) {
        resultQuestion.textContent = `問：「${activeQ}」`;
        resultQuestion.classList.remove('hidden');
      } else {
        resultQuestion.textContent = '';
        resultQuestion.classList.add('hidden');
      }
      const flavorSuffix = tier.flavor.includes('・') ? tier.flavor.split('・').slice(1).join('・') : tier.flavor;
      resultFaces.textContent = tier.isGoldBar
        ? tier.flavor
        : currentTube.id === 'q1'
          ? `文創水彩竹籤・${flavorSuffix}`
          : currentTube.id === 'q2'
            ? `祥雲宮廷彩結籤・${flavorSuffix}`
            : tier.flavor;
      resultDesc.textContent = formatOutcomeDesc(currentDescTemplate, activeQ);
      resultCard.classList.remove('hidden');
      activeQuestionPill.classList.add('hidden');

      if (altarScene) {
        if (tier.isMiracle) {
          altarScene.classList.remove('is-li-miracle');
          void altarScene.offsetWidth;
          altarScene.classList.add('is-li-miracle');
          triggerHaptic('HEAVY');
        } else {
          altarScene.classList.remove('is-li-miracle');
        }
      }

      promptBar.classList.remove('is-faded');
      promptText.textContent = getIdlePromptText(true);
      clampPiecesInView();
      forceRender = true;
      audio.playResult(tier.key);
      return;
    }

    const meta = outcomeMeta[outcomeKey] || outcomeMeta.sheng;
    const itemCopy = currentStyle.outcomes[outcomeKey] || currentStyle.outcomes.sheng;
    currentDescTemplate = pickOutcomeDescTemplate(currentStyle, outcomeKey, Boolean(activeQ));

    resultCard.dataset.outcome = meta.key;
    resultStamp.textContent = meta.stamp;
    resultTitle.textContent = meta.title;
    if (activeQ) {
      resultQuestion.textContent = `問：「${activeQ}」`;
      resultQuestion.classList.remove('hidden');
    } else {
      resultQuestion.textContent = '';
      resultQuestion.classList.add('hidden');
    }
    resultFaces.textContent = itemCopy.faces;
    resultDesc.textContent = formatOutcomeDesc(currentDescTemplate, activeQ);
    resultCard.classList.remove('hidden');
    activeQuestionPill.classList.add('hidden');

    if (altarScene) {
      if (meta.key === 'li') {
        altarScene.classList.remove('is-li-miracle');
        void altarScene.offsetWidth;
        altarScene.classList.add('is-li-miracle');
        triggerHaptic('HEAVY');
      } else {
        altarScene.classList.remove('is-li-miracle');
      }
    }

    promptBar.classList.remove('is-faded');
    promptText.textContent = getIdlePromptText(true);
    clampPiecesInView();
    forceRender = true;
    audio.playResult(meta.key);
  }

  function refreshResultCardCopy() {
    if (!resultShown || !settledOutcome) return;
    const activeQ = thrownQuestion.trim();
    if (currentMode === 'fortune') {
      if (currentDescTemplate) {
        resultDesc.textContent = formatOutcomeDesc(currentDescTemplate, activeQ);
      }
      return;
    }
    const itemCopy = currentStyle.outcomes[settledOutcome];
    if (itemCopy) {
      resultFaces.textContent = itemCopy.faces;
      resultDesc.textContent = formatOutcomeDesc(
        currentDescTemplate || pickOutcomeDescTemplate(currentStyle, settledOutcome, Boolean(activeQ)),
        activeQ
      );
    }
  }

  function hideResultCard() {
    resultCard.classList.add('hidden');
    if (altarScene) {
      altarScene.classList.remove('is-li-miracle');
    }
    renderActiveQuestionUI();
  }

  function updatePhysics(dt, time) {
    if (previewFreeze) return;
    handState.time = time;

    if (appState === 'idle') {
      handState.throwTime = -1;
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
      holdDuration = Math.max(0, (performance.now() - holdStartMs) * 0.001);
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

      // Update exact wall-clock 3-second charge bar smoothly via GPU scaleX when a question is active
      if (hasActiveQuestion()) {
        const progress = Math.min(1, holdDuration / REQUIRED_HOLD_SECONDS);
        chargeFill.style.transform = `scaleX(${progress.toFixed(4)})`;
        const secText = `${Math.min(REQUIRED_HOLD_SECONDS, holdDuration).toFixed(1)} / 3.0 秒`;
        if (secText !== lastChargeSecText) {
          lastChargeSecText = secText;
          chargeTimer.textContent = secText;
        }
        if (holdDuration >= REQUIRED_HOLD_SECONDS && !chargeReadyNotified) {
          chargeReadyNotified = true;
          chargeBarWrap.classList.add('is-ready');
          chargeStatus.textContent = '✦ 集氣完成！放開即擲出 ✦';
          promptText.textContent = '集氣圓滿・放開即可擲出！';
          audio.playChargeReady();
          triggerHaptic('MEDIUM');
        }
      }

      const rattleInterval = Math.max(0.085, 0.14 - energy * 0.04);
      if (time - lastRattleTime >= rattleInterval) {
        lastRattleTime = time;
        audio.playShakeRattle(getActiveAudioStyle(), energy);
        triggerHaptic('LIGHT');
      }
      return;
    }

    if (appState === 'throwing') {
      handState.shakeIntensity *= 0.72;
      handState.shakeX *= 0.72;
      handState.shakeY *= 0.72;
      handState.shakeRot *= 0.72;
      handState.clasp = Math.max(0, handState.clasp - dt * 16);
      handState.throwTime = handState.throwTime < 0 ? dt : handState.throwTime + dt;

      // 2-beat realistic forward-toss follow-through (keep full vibrant hand/paw opacity through peak thrust!)
      if (handState.throwTime <= 0.14) {
        const t = handState.throwTime / 0.14;
        const ease = 1 - Math.pow(1 - t, 3);
        handState.openAmount = 0.20 + ease * 0.80;
        handState.offsetY = (-16 - ease * 64) * unitScale;
        handState.visibility = 1;
      } else {
        const r = Math.min(1, (handState.throwTime - 0.14) / 0.34);
        handState.openAmount = 1;
        handState.offsetY = (-80 + r * r * 285) * unitScale;
        // Keep full color saturation until 0.24s, then smoothly fade out during recoil!
        const fadeT = Math.max(0, (handState.throwTime - 0.24) / 0.24);
        handState.visibility = Math.max(0, 1 - fadeT);
      }

      const gravity = 1880 * unitScale;
      const padX = 76 * unitScale;
      const { minY, maxY, fortuneMinY, fortuneMaxY } = getLandingBounds();

      // ---- Mode 2 Physics: Fortune Stick / Churro Ejection ----
      if (currentMode === 'fortune') {
        const s = fortuneStick;
        if (!s.settled) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vz -= gravity * dt;
          s.z += s.vz * dt;
          s.yaw += s.vYaw * dt;

          if (s.x < padX) { s.x = padX; s.vx = Math.abs(s.vx) * 0.5; }
          else if (s.x > viewW - padX) { s.x = viewW - padX; s.vx = -Math.abs(s.vx) * 0.5; }
          if (s.y < fortuneMinY) { s.y = fortuneMinY; s.vy = Math.abs(s.vy) * 0.5; }
          else if (s.y > fortuneMaxY) { s.y = fortuneMaxY; s.vy = -Math.abs(s.vy) * 0.5; }

          if (s.z <= 0) {
            s.z = 0;
            const impactSpeed = Math.abs(s.vz);
            s.bounces += 1;
            const impactNorm = Math.min(1, impactSpeed / (720 * unitScale));
            if (impactNorm > 0.08) {
              audio.playBounce(getActiveAudioStyle(), impactNorm, 0);
            }
            if (impactSpeed < 120 * unitScale || s.bounces >= 3) {
              s.vz = 0;
              s.vx = 0;
              s.vy = 0;
              s.vYaw = 0;
              s.yaw = s.targetYaw;
              s.settled = true;
            } else {
              s.vz = impactSpeed * (s.bounces === 1 ? 0.42 : 0.28);
              s.vx *= 0.52;
              s.vy *= 0.52;
              const remT = Math.max(0.08, (2 * s.vz) / gravity);
              let diff = s.targetYaw - ((((s.yaw % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
              if (diff > Math.PI) diff -= Math.PI * 2;
              if (diff < -Math.PI) diff += Math.PI * 2;
              s.vYaw = Math.max(-5.5, Math.min(5.5, diff / remT));
            }
          }
        }
        if (s.settled) {
          appState = 'settled';
          settledTime = 0;
        }
        return;
      }

      // ---- Mode 1 Physics: Jiaobei ----
      const phys = currentStyle.physics;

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

            // Keep p.yaw continuous on touchdown (ZERO instant snap-rotation!)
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
            const actualFlightT = Math.max(0.06, (2 * p.vz) / gravity);

            // Smoothly steer yaw over the bounce arcs (never snapping on landing!)
            if (typeof p.targetYaw === 'number') {
              const curYawMod = ((p.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              const tgtYawMod = ((p.targetYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              let yawDiff = tgtYawMod - curYawMod;
              if (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
              if (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

              // Spread yaw alignment gracefully across remaining bounces so rotation slows down naturally
              const remainingBounces = Math.max(1, maxBounces - p.bounces);
              const steerTime = actualFlightT * (remainingBounces > 1 ? 1.45 : 1.0);
              const maxYawSpeed = currentStyle.id === 'slipper'
                ? (remainingBounces > 1 ? 8.5 : 6.2)
                : (remainingBounces > 1 ? 5.2 : 3.4);
              p.vYaw = Math.max(-maxYawSpeed, Math.min(maxYawSpeed, yawDiff / steerTime));
            } else {
              p.vYaw *= 0.55;
            }

            if (p.bounces >= maxBounces - 2) {
              const targetAngle =
                p.targetFace === 'flat' ? 0 : p.targetFace === 'convex' ? Math.PI : Math.PI * 0.5;
              const currentMod = ((p.flip % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              let diff = targetAngle - currentMod;
              if (diff > Math.PI) diff -= Math.PI * 2;
              if (diff < -Math.PI) diff += Math.PI * 2;
              p.vFlip = diff / actualFlightT;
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
      bgCtx,
      viewW,
      viewH,
      time,
      handState.shakeIntensity,
      resultShown ? settledOutcome : null
    );
    ctx.clearRect(0, 0, viewW, viewH);

    const drawInHands = appState === 'idle' || appState === 'holding';
    const skinId = currentHandSkin.id;
    const labelAlpha = appState === 'settled' ? Math.min(1, Math.max(0, (settledTime - 0.16) / 0.32)) : 0;

    if (currentMode === 'fortune') {
      if (drawInHands) {
        renderer.drawFortuneTubeScene(ctx, handState, viewW, viewH, unitScale, skinId, currentTube.id, null);
      } else {
        if (handState.visibility > 0.01) {
          renderer.drawFortuneTubeScene(ctx, handState, viewW, viewH, unitScale, skinId, currentTube.id, ejectedStickKey);
        }
        const { fortuneScale } = getLandingBounds();
        renderer.drawFortuneStickPiece(ctx, fortuneStick, unitScale * fortuneScale, {
          drawShadow: true,
          showLabel: appState === 'settled',
          labelAlpha,
          tubeId: currentTube.id,
        });
      }
      return;
    }

    if (drawInHands) {
      if (currentStyle.id === 'slipper') {
        renderer.drawSlipperGripHands(ctx, handState, viewW, viewH, unitScale, skinId);
      } else if (currentStyle.id === 'wood') {
        renderer.drawWoodHandsAndPieces(ctx, handState, viewW, viewH, unitScale, skinId, pieces, currentStyle);
      } else {
        renderer.drawCoinHandsAndPieces(ctx, handState, viewW, viewH, unitScale, skinId, pieces, currentStyle);
      }
    } else {
      // ALL 3 items & ALL 3 hand skins show open hands lunging forward & flinging open on release!
      if (handState.visibility > 0.01) {
        renderer.drawHandsBack(ctx, handState, viewW, viewH, unitScale, skinId);
      }

      const sorted = [...pieces].sort((a, b) => a.y - b.y);
      const { jiaobeiScale } = getLandingBounds();

      for (const p of sorted) {
        renderer.drawItem(ctx, p, currentStyle, unitScale * jiaobeiScale, {
          drawShadow: true,
          showLabel: appState === 'settled',
          labelAlpha,
        });
      }

      if (handState.visibility > 0.01 || (handState.throwTime >= 0 && handState.throwTime < 0.26)) {
        renderer.drawHandsFront(ctx, handState, viewW, viewH, unitScale, skinId);
      }
    }
  }

  let prevTimestamp = 0;
  let forceRender = true;
  let previewFreeze = false;

  function isSceneStatic() {
    if (forceRender) return false;
    if (appState !== 'settled') return false;
    if (!resultShown || settledTime < 0.65) return false;
    if (handState.visibility > 0.01) return false;
    if (currentMode === 'fortune') return true;
    return pieces[0].wobbleAmp <= 0.002 && pieces[1].wobbleAmp <= 0.002;
  }

  function frame(timestamp) {
    const time = timestamp * 0.001;
    const dt = prevTimestamp ? Math.min(0.05, (timestamp - prevTimestamp) * 0.001) : 0.016;
    prevTimestamp = timestamp;

    if (!document.hidden) {
      updatePhysics(dt, time);
      if (!isSceneStatic()) {
        render(time);
        forceRender = false;
      }
    }
    requestAnimationFrame(frame);
  }

  // Pointer press-and-hold interaction (ignores altar frame, active question pill, fortune badge & bottom dock)
  stageWrap.addEventListener('pointerdown', (e) => {
    if (modalOpen) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePicker && !(e.target && e.target.closest('.hand-picker-wrap, .mode-picker-wrap'))) {
      closeAllPickers();
      return;
    }
    if (
      e.target &&
      (e.target.closest('.style-dock') ||
        e.target.closest('.altar-scene') ||
        e.target.closest('.active-question-pill'))
    ) {
      return;
    }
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
    if (activePicker && e.key === 'Escape') {
      closeAllPickers();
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
  // Altar Photo Frame & Name Customization (Adaptive Aspect!)
  // ========================================================
  function fitAdaptivePhotoBox(aspect, maxW, maxH, minW, minH) {
    const safeAspect = Math.max(0.25, Math.min(4.0, aspect || 1));
    let w = maxW;
    let h = w / safeAspect;
    if (h > maxH) {
      h = maxH;
      w = h * safeAspect;
    }
    return {
      w: Math.round(Math.max(minW, Math.min(maxW, w))),
      h: Math.round(Math.max(minH, Math.min(maxH, h))),
    };
  }

  function updateAltarFrameLayout() {
    if (!altarScene || !altarFrameBtn) return;
    const isShort = viewH <= 760;
    const altarTop = isShort ? 60 : 74;
    const tableH = isShort ? 36 : 46;
    const censerW = isShort ? 72 : 86;
    const defaultTableW = isShort ? 244 : 286;
    const maxTableW = Math.min(348, Math.floor(viewW * 0.90));

    if (!targetPhoto) {
      altarFrameBtn.classList.remove('has-photo');
      altarFrameBtn.style.width = '';
      altarFrameBtn.style.height = '';
      altarScene.style.width = '';
      const defaultFrameH = isShort ? 110 : 134;
      const bottomY = altarTop + defaultFrameH - 14 + tableH + 6;
      stageWrap.style.setProperty('--altar-bottom-y', `${bottomY}px`);
      return;
    }

    altarFrameBtn.classList.add('has-photo');
    const nw = altarPhotoImg.naturalWidth;
    const nh = altarPhotoImg.naturalHeight;
    if (!nw || !nh) return;

    const chromeW = 20; // 6px*2 padding + 2.5px*2 border + 1.6px*2 mat border
    const chromeH = 43; // 6px*2 padding + 2.5px*2 border + 1.6px*2 mat border + nameplate strip
    const maxPhotoW = Math.max(112, Math.min(200, maxTableW - censerW - 38 - chromeW));
    const maxPhotoH = isShort ? 84 : Math.max(108, Math.min(122, Math.round(viewH * 0.142)));
    const minPhotoW = isShort ? 64 : 74;
    const minPhotoH = isShort ? 60 : 72;

    const box = fitAdaptivePhotoBox(nw / nh, maxPhotoW, maxPhotoH, minPhotoW, minPhotoH);
    const frameW = box.w + chromeW;
    const frameH = box.h + chromeH;
    const tableW = Math.max(defaultTableW, Math.min(maxTableW, frameW + censerW + 38));

    altarFrameBtn.style.width = `${frameW}px`;
    altarFrameBtn.style.height = `${frameH}px`;
    altarScene.style.width = `${tableW}px`;

    const bottomY = altarTop + frameH - 14 + tableH + 6;
    stageWrap.style.setProperty('--altar-bottom-y', `${bottomY}px`);
  }

  function updateModalFrameLayout() {
    if (!modalSandalwoodPreview) return;
    if (!draftPhoto) {
      modalSandalwoodPreview.classList.remove('has-photo');
      modalSandalwoodPreview.style.width = '';
      modalSandalwoodPreview.style.height = '';
      return;
    }

    modalSandalwoodPreview.classList.add('has-photo');
    const nw = modalPhotoPreview.naturalWidth;
    const nh = modalPhotoPreview.naturalHeight;
    if (!nw || !nh) return;

    const chromeW = 22;
    const chromeH = 47;
    const maxPhotoW = Math.max(140, Math.min(232, Math.floor(viewW * 0.62)));
    const maxPhotoH = 138;
    const box = fitAdaptivePhotoBox(nw / nh, maxPhotoW, maxPhotoH, 78, 72);
    modalSandalwoodPreview.style.width = `${box.w + chromeW}px`;
    modalSandalwoodPreview.style.height = `${box.h + chromeH}px`;
  }

  altarPhotoImg.addEventListener('load', updateAltarFrameLayout);
  modalPhotoPreview.addEventListener('load', updateModalFrameLayout);

  function renderAltarFrameUI() {
    const displayName = targetName || DEFAULT_TARGET_NAME;
    if (targetPhoto) {
      if (altarPhotoImg.getAttribute('src') !== targetPhoto) {
        altarPhotoImg.src = targetPhoto;
      }
      altarPhotoImg.classList.remove('hidden');
      altarDefaultText.classList.add('hidden');
      altarNameplate.textContent = displayName;
      altarNameplate.classList.remove('hidden');
      if (altarPhotoImg.complete && altarPhotoImg.naturalWidth > 0) {
        updateAltarFrameLayout();
      }
    } else {
      altarPhotoImg.removeAttribute('src');
      altarPhotoImg.classList.add('hidden');
      altarDefaultText.textContent = displayName;
      altarDefaultText.classList.remove('hidden');
      altarNameplate.classList.add('hidden');
      updateAltarFrameLayout();
    }
    refreshResultCardCopy();
  }

  function renderModalPreview() {
    const previewName = (draftName || '').trim() || DEFAULT_TARGET_NAME;
    if (draftPhoto) {
      if (modalPhotoPreview.getAttribute('src') !== draftPhoto) {
        modalPhotoPreview.src = draftPhoto;
      }
      modalPhotoPreview.classList.remove('hidden');
      modalDefaultPreview.classList.add('hidden');
      modalNameplatePreview.textContent = previewName;
      modalNameplatePreview.classList.remove('hidden');
      clearPhotoBtn.classList.remove('hidden');
      if (modalPhotoPreview.complete && modalPhotoPreview.naturalWidth > 0) {
        updateModalFrameLayout();
      }
    } else {
      modalPhotoPreview.removeAttribute('src');
      modalPhotoPreview.classList.add('hidden');
      modalDefaultPreview.textContent = previewName;
      modalDefaultPreview.classList.remove('hidden');
      modalNameplatePreview.classList.add('hidden');
      clearPhotoBtn.classList.add('hidden');
      updateModalFrameLayout();
    }
  }

  function openFrameModal(focusQuestion = false) {
    if (activePicker) closeAllPickers();
    if (appState === 'holding') {
      activePointerId = null;
      appState = 'idle';
      stageWrap.classList.remove('is-holding');
      hideChargeBar();
    }
    modalOpen = true;
    draftName = targetName;
    draftPhoto = targetPhoto;
    draftQuestion = targetQuestion;
    targetNameInput.value = targetName;
    targetQuestionInput.value = targetQuestion;
    clearQuestionBtn.classList.toggle('hidden', !draftQuestion.trim());
    renderModalPreview();
    frameModalBackdrop.classList.remove('hidden');
    frameModal.classList.remove('hidden');
    frameModalBackdrop.setAttribute('aria-hidden', 'false');
    if (focusQuestion) {
      setTimeout(() => targetQuestionInput.focus(), 60);
    }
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
          // Preserve full original aspect ratio (ZERO cropping!) scaled cleanly to max 600px side
          const maxSide = 600;
          const srcW = img.naturalWidth || img.width;
          const srcH = img.naturalHeight || img.height;
          const scale = Math.min(1, maxSide / Math.max(srcW, srcH, 1));
          const outW = Math.max(1, Math.round(srcW * scale));
          const outH = Math.max(1, Math.round(srcH * scale));
          const off = document.createElement('canvas');
          off.width = outW;
          off.height = outH;
          const octx = off.getContext('2d');

          // Fill warm cream mat background first so transparent PNGs never turn black in JPEG
          octx.fillStyle = '#fffaf0';
          octx.fillRect(0, 0, outW, outH);
          octx.drawImage(img, 0, 0, srcW, srcH, 0, 0, outW, outH);
          resolve(off.toDataURL('image/jpeg', 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  altarFrameBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openFrameModal(false);
  });

  activeQuestionPill.addEventListener('click', (e) => {
    e.stopPropagation();
    openFrameModal(true);
  });

  frameModalClose.addEventListener('click', closeFrameModal);
  frameModalBackdrop.addEventListener('click', closeFrameModal);

  targetNameInput.addEventListener('input', () => {
    draftName = targetNameInput.value;
    renderModalPreview();
  });

  targetQuestionInput.addEventListener('input', () => {
    draftQuestion = targetQuestionInput.value;
    clearQuestionBtn.classList.toggle('hidden', !draftQuestion.trim());
  });

  clearQuestionBtn.addEventListener('click', () => {
    draftQuestion = '';
    targetQuestionInput.value = '';
    clearQuestionBtn.classList.add('hidden');
    targetQuestionInput.focus();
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
    draftQuestion = '';
    targetNameInput.value = DEFAULT_TARGET_NAME;
    targetQuestionInput.value = '';
    clearQuestionBtn.classList.add('hidden');
    renderModalPreview();
  });

  saveFrameBtn.addEventListener('click', () => {
    targetName = (draftName || '').trim() || DEFAULT_TARGET_NAME;
    targetPhoto = draftPhoto || '';
    targetQuestion = (draftQuestion || '').trim();
    try {
      localStorage.setItem(TARGET_NAME_KEY, targetName);
      if (targetPhoto) {
        localStorage.setItem(TARGET_PHOTO_KEY, targetPhoto);
      } else {
        localStorage.removeItem(TARGET_PHOTO_KEY);
      }
      if (targetQuestion) {
        localStorage.setItem(TARGET_QUESTION_KEY, targetQuestion);
      } else {
        localStorage.removeItem(TARGET_QUESTION_KEY);
      }
    } catch (_) {
      // If storage quota is tight, still apply in memory for current session
    }
    renderAltarFrameUI();
    renderActiveQuestionUI();
    closeFrameModal();
    triggerHaptic('LIGHT');
  });

  // ========================================================
  // Bottom 3-circle Unified Upward-Capsule Dock:
  // [手型▲] | [擲筊▲ (紅木筊/10元硬幣/藍白拖)] [籤筒▲ (Q1/Q2/Q9)]
  // ========================================================
  function resetToIdleStage() {
    ejectedStickKey = null;
    if (appState === 'settled') {
      appState = 'idle';
      settledOutcome = null;
      resultShown = false;
      hideResultCard();
      promptBar.classList.remove('is-faded');
      promptText.textContent = getIdlePromptText(false);
      handState.clasp = 0;
      handState.openAmount = 0;
      handState.throwTime = -1;
      handState.offsetY = 60 * unitScale;
      handState.visibility = 0.25;
      syncPiecesToHands(handState.time);
    } else if (appState === 'idle' || appState === 'holding') {
      promptText.textContent = getIdlePromptText(false);
      syncPiecesToHands(handState.time);
    }
    forceRender = true;
  }

  function showModeToast(msg) {
    if (!msg) return;
    promptBar.classList.remove('is-faded');
    promptText.textContent = msg;
    if (fortuneToastTimer) clearTimeout(fortuneToastTimer);
    fortuneToastTimer = setTimeout(() => {
      if (appState === 'idle') {
        promptText.textContent = getIdlePromptText(false);
      } else if (appState === 'settled') {
        promptText.textContent = getIdlePromptText(true);
      }
    }, 1800);
  }

  function closeAllPickers() {
    activePicker = null;
    if (handPickerTray && handPickerWrap) {
      handPickerTray.classList.add('hidden');
      handPickerWrap.classList.remove('is-open');
      handSwitcherBtn.setAttribute('aria-expanded', 'false');
    }
    Object.keys(modePickerRefs).forEach((key) => {
      const ref = modePickerRefs[key];
      if (!ref) return;
      ref.tray.classList.add('hidden');
      ref.wrap.classList.remove('is-open');
      ref.btn.setAttribute('aria-expanded', 'false');
    });
  }

  function openPicker(pickerId) {
    closeAllPickers();
    activePicker = pickerId;
    if (pickerId === 'hand') {
      renderHandPickerTray();
      handPickerTray.classList.remove('hidden');
      handPickerWrap.classList.add('is-open');
      handSwitcherBtn.setAttribute('aria-expanded', 'true');
      return;
    }
    const ref = modePickerRefs[pickerId];
    if (!ref) return;
    renderModePickerTray(pickerId);
    ref.tray.classList.remove('hidden');
    ref.wrap.classList.add('is-open');
    ref.btn.setAttribute('aria-expanded', 'true');
  }

  function updateModeDockButtons() {
    const jRef = modePickerRefs.jiaobei;
    if (jRef) {
      jRef.btn.classList.toggle('is-selected', currentMode === 'jiaobei');
      jRef.btn.setAttribute('aria-pressed', String(currentMode === 'jiaobei'));
      jRef.label.textContent = currentStyle.name;
      renderer.renderDockPreview(jRef.preview, currentStyle);
    }
    const fRef = modePickerRefs.fortune;
    if (fRef) {
      fRef.btn.classList.toggle('is-selected', currentMode === 'fortune');
      fRef.btn.setAttribute('aria-pressed', String(currentMode === 'fortune'));
      fRef.label.textContent = currentTube.label;
      renderer.renderTubePreview(fRef.preview, currentTube.id);
    }
  }

  function applyMode(mode, playSound = false) {
    currentMode = mode === 'fortune' ? 'fortune' : 'jiaobei';
    localStorage.setItem(APP_MODE_KEY, currentMode);
    updateModeDockButtons();
    resetToIdleStage();
    if (playSound) {
      audio.ensureContext();
      audio.playBounce(getActiveAudioStyle(), 0.7, 0);
    }
  }

  function applyStyle(style, playPreviewSound = false) {
    currentStyle = style;
    currentMode = 'jiaobei';
    localStorage.setItem(STORAGE_KEY, style.id);
    localStorage.setItem(APP_MODE_KEY, currentMode);
    updateModeDockButtons();
    resetToIdleStage();

    if (playPreviewSound) {
      audio.ensureContext();
      audio.playBounce(style, 0.72, 0);
      showModeToast(`已切換：${style.fullName}`);
    }
  }

  function applyTubeStyle(tube, playPreviewSound = false) {
    currentTube = tube || fortuneTubes[0];
    currentMode = 'fortune';
    localStorage.setItem(TUBE_STYLE_KEY, currentTube.id);
    localStorage.setItem(APP_MODE_KEY, currentMode);
    updateModeDockButtons();
    resetToIdleStage();

    if (playPreviewSound) {
      audio.ensureContext();
      audio.playShakeRattle(getActiveAudioStyle(), 0.65);
      showModeToast(currentTube.toast);
    }
  }

  function renderModePickerTray(modeKey) {
    const ref = modePickerRefs[modeKey];
    if (!ref) return;
    ref.tray.innerHTML = '';

    if (modeKey === 'jiaobei') {
      styles.forEach((style) => {
        const isActive = currentMode === 'jiaobei' && style.id === currentStyle.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hand-picker-option${isActive ? ' is-active' : ''}`;
        btn.setAttribute('role', 'menuitemradio');
        btn.setAttribute('aria-checked', String(isActive));
        btn.dataset.styleId = style.id;
        btn.setAttribute('aria-label', `切換擲筊款式：${style.fullName}`);

        const circle = document.createElement('span');
        circle.className = 'hand-picker-opt-circle';
        const preview = document.createElement('canvas');
        preview.className = 'hand-picker-opt-preview';
        renderer.renderDockPreview(preview, style);
        circle.appendChild(preview);

        if (isActive) {
          const badge = document.createElement('span');
          badge.className = 'hand-picker-active-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = '✓';
          circle.appendChild(badge);
        }

        const label = document.createElement('span');
        label.className = 'hand-picker-opt-label';
        label.textContent = style.name;

        btn.append(circle, label);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (appState === 'throwing' || appState === 'holding') return;
          applyStyle(style, true);
          closeAllPickers();
          triggerHaptic('LIGHT');
        });
        ref.tray.appendChild(btn);
      });
      return;
    }

    if (modeKey === 'fortune') {
      fortuneTubes.forEach((tube) => {
        const isActive = currentMode === 'fortune' && tube.id === currentTube.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hand-picker-option${isActive ? ' is-active' : ''}`;
        btn.setAttribute('role', 'menuitemradio');
        btn.setAttribute('aria-checked', String(isActive));
        btn.dataset.tubeId = tube.id;
        btn.setAttribute('aria-label', `切換籤筒款式：${tube.label}`);

        const circle = document.createElement('span');
        circle.className = 'hand-picker-opt-circle';
        const preview = document.createElement('canvas');
        preview.className = 'hand-picker-opt-preview';
        renderer.renderTubePreview(preview, tube.id);
        circle.appendChild(preview);

        if (isActive) {
          const badge = document.createElement('span');
          badge.className = 'hand-picker-active-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = '✓';
          circle.appendChild(badge);
        }

        const label = document.createElement('span');
        label.className = 'hand-picker-opt-label';
        label.textContent = tube.shortLabel;

        btn.append(circle, label);
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (appState === 'throwing' || appState === 'holding') return;
          applyTubeStyle(tube, true);
          closeAllPickers();
          triggerHaptic('LIGHT');
        });
        ref.tray.appendChild(btn);
      });
      return;
    }
  }

  function renderHandPickerTray() {
    if (!handPickerTray) return;
    handPickerTray.innerHTML = '';
    // Fixed order: 手手 -> 喵爪爪 -> 汪爪爪 (never shuffles!), with clear active highlight & badge
    handSkins.forEach((skin) => {
      const isActive = skin.id === currentHandSkin.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hand-picker-option${isActive ? ' is-active' : ''}`;
      btn.setAttribute('role', 'menuitemradio');
      btn.setAttribute('aria-checked', String(isActive));
      btn.dataset.handId = skin.id;
      btn.setAttribute('aria-label', isActive ? `${skin.label}（目前使用中）` : `切換手型：${skin.label}`);

      const circle = document.createElement('span');
      circle.className = 'hand-picker-opt-circle';

      const preview = document.createElement('canvas');
      preview.className = 'hand-picker-opt-preview';
      renderer.renderHandSwitcherPreview(preview, skin.id);
      circle.appendChild(preview);

      if (isActive) {
        const badge = document.createElement('span');
        badge.className = 'hand-picker-active-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = '✓';
        circle.appendChild(badge);
      }

      const label = document.createElement('span');
      label.className = 'hand-picker-opt-label';
      label.textContent = skin.label;

      btn.append(circle, label);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (appState === 'throwing' || appState === 'holding') return;
        const changed = skin.id !== currentHandSkin.id;
        applyHandSkin(skin, changed);
        closeAllPickers();
      });

      handPickerTray.appendChild(btn);
    });
  }

  function applyHandSkin(skin, playFeedback = false) {
    currentHandSkin = skin || handSkins[0];
    localStorage.setItem(HAND_SKIN_KEY, currentHandSkin.id);
    handSwitcherLabel.textContent = currentHandSkin.label;
    handSwitcherBtn.setAttribute('aria-label', `展開選擇手型：目前為 ${currentHandSkin.label}`);
    renderer.renderHandSwitcherPreview(handSwitcherPreview, currentHandSkin.id);
    renderHandPickerTray();
    resetToIdleStage();

    if (playFeedback) {
      audio.ensureContext();
      audio.playShakeRattle(getActiveAudioStyle(), 0.52);
      triggerHaptic('LIGHT');
      showModeToast(currentHandSkin.toast);
    }
  }

  handSwitcherBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (appState === 'throwing' || appState === 'holding') return;
    if (activePicker === 'hand') {
      closeAllPickers();
    } else {
      openPicker('hand');
    }
    triggerHaptic('LIGHT');
  });

  document.addEventListener('pointerdown', (e) => {
    if (!activePicker) return;
    if (e.target && e.target.closest('.hand-picker-wrap, .mode-picker-wrap')) return;
    closeAllPickers();
  });

  function refreshDockPreviews() {
    renderer.renderHandSwitcherPreview(handSwitcherPreview, currentHandSkin.id);
    if (activePicker === 'hand') {
      renderHandPickerTray();
    }
    updateModeDockButtons();
    if (activePicker && activePicker !== 'hand') {
      renderModePickerTray(activePicker);
    }
  }

  function buildStyleDock() {
    styleDockList.innerHTML = '';
    const modeDefs = [
      { key: 'jiaobei', aria: '展開選擇擲筊款式（紅木筊／10元硬幣／藍白拖）' },
      { key: 'fortune', aria: '展開選擇籤筒款式（竹節筒／紅漆筒／糖果罐）' },
    ];

    modeDefs.forEach((def) => {
      const wrap = document.createElement('div');
      wrap.className = 'mode-picker-wrap';
      wrap.id = `${def.key}-picker-wrap`;

      const tray = document.createElement('div');
      tray.className = 'hand-picker-tray hidden';
      tray.setAttribute('role', 'menu');
      tray.setAttribute('aria-label', def.aria);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-item';
      btn.dataset.modeKey = def.key;
      btn.setAttribute('aria-haspopup', 'true');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', def.aria);

      const circle = document.createElement('span');
      circle.className = 'dock-circle';

      const preview = document.createElement('canvas');
      preview.className = 'dock-preview';
      circle.appendChild(preview);

      const arrowBadge = document.createElement('span');
      arrowBadge.className = 'hand-cycle-badge';
      arrowBadge.setAttribute('aria-hidden', 'true');
      arrowBadge.textContent = '▲';
      circle.appendChild(arrowBadge);

      const label = document.createElement('span');
      label.className = 'dock-label';

      btn.append(circle, label);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (appState === 'throwing' || appState === 'holding') return;
        const wasSameMode = currentMode === def.key;
        if (!wasSameMode) {
          applyMode(def.key, true);
          openPicker(def.key);
        } else if (activePicker === def.key) {
          closeAllPickers();
        } else {
          openPicker(def.key);
        }
        triggerHaptic('LIGHT');
      });

      wrap.append(tray, btn);
      styleDockList.appendChild(wrap);
      modePickerRefs[def.key] = { wrap, tray, btn, preview, label };
    });

    updateModeDockButtons();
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
      audio.playShakeRattle(getActiveAudioStyle(), 0.55);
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
  applyHandSkin(currentHandSkin, false);
  applyMode(currentMode, false);
  updateSoundUI();
  updateHapticUI();
  renderAltarFrameUI();
  renderActiveQuestionUI();
  resize();
  render(0);
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);

  // Dev/QA helpers
  window.__previewLiJiao = () => {
    currentMode = 'jiaobei';
    currentStyle = styles[0];
    updateModeDockButtons();
    appState = 'settled';
    settledOutcome = 'li';
    settledTime = 0.55;
    resultShown = true;
    handState.visibility = 0;
    handState.throwTime = -1;
    const cx = viewW * 0.5;
    const cy = Math.max(460, viewH * 0.58);
    pieces[0].x = cx - 56 * unitScale;
    pieces[0].y = cy - 14 * unitScale;
    pieces[0].z = 0;
    pieces[0].yaw = -0.28;
    pieces[0].flip = Math.PI * 0.5;
    pieces[0].targetFace = 'standing';
    pieces[0].standing = true;
    pieces[0].settled = true;
    pieces[0].wobbleAmp = 0;

    pieces[1].x = cx + 62 * unitScale;
    pieces[1].y = cy + 28 * unitScale;
    pieces[1].z = 0;
    pieces[1].yaw = 0.42;
    pieces[1].flip = 0;
    pieces[1].targetFace = 'flat';
    pieces[1].standing = false;
    pieces[1].settled = true;
    pieces[1].wobbleAmp = 0;

    clampPiecesInView();
    showResultCard('li');
    forceRender = true;
  };

  window.__previewGoldBar = () => {
    currentMode = 'fortune';
    updateModeDockButtons();
    const goldTier = fortuneSticks.find((s) => s.isGoldBar) || fortuneSticks[0];
    fortuneStick.tier = goldTier;
    fortuneStick.x = viewW * 0.5;
    const { fortuneMinY, fortuneMaxY } = getLandingBounds();
    fortuneStick.y = Math.max(fortuneMinY, Math.min(fortuneMaxY, Math.max(468, viewH * 0.56)));
    fortuneStick.z = 0;
    fortuneStick.yaw = 0.08;
    fortuneStick.settled = true;
    appState = 'settled';
    settledOutcome = goldTier.key;
    settledTime = 0.55;
    resultShown = true;
    handState.visibility = 0;
    handState.throwTime = -1;
    showResultCard(goldTier.key);
    forceRender = true;
  };

    try {
    const params = new URLSearchParams(window.location.search);
    const pv = params.get('preview');
    const qSkin = params.get('skin');
    const qTube = params.get('tube');
    if (qSkin) {
      const foundSkin = handSkins.find((h) => h.id === qSkin);
      if (foundSkin) applyHandSkin(foundSkin, false);
    }
    if (qTube) {
      const foundTube = fortuneTubes.find((t) => t.id === qTube);
      if (foundTube) applyTubeStyle(foundTube, false);
    }
    if (pv === 'lijiao') {
      setTimeout(() => window.__previewLiJiao(), 140);
    } else if (pv === 'goldbar' || pv === 'churro') {
      setTimeout(() => window.__previewGoldBar(), 140);
    } else if (pv === 'slipper_clap') {
      const slipStyle = styles.find((s) => s.id === 'slipper');
      if (slipStyle) applyStyle(slipStyle, false);
      setTimeout(() => {
        appState = 'holding';
        holdStartMs = performance.now() - 800;
        handState.clasp = 1;
        handState.shakeIntensity = 0.85;
        handState.visibility = 1;
        forceRender = true;
      }, 140);
    } else if (pv === 'fortune_eject') {
      applyMode('fortune', false);
      setTimeout(() => {
        const tier = fortuneSticks.find((s) => s.key === (params.get('tier') || 'da_ji')) || fortuneSticks[1];
        ejectedStickKey = tier.key;
        fortuneStick.tier = tier;
        fortuneStick.x = viewW * 0.5 - 24 * unitScale;
        fortuneStick.y = viewH * 0.63 - 96 * unitScale;
        fortuneStick.z = 112 * unitScale;
        fortuneStick.vx = 0;
        fortuneStick.vy = 0;
        fortuneStick.vz = 0;
        fortuneStick.yaw = -0.18;
        fortuneStick.vYaw = 0;
        fortuneStick.settled = true;
        appState = 'settled';
        settledOutcome = tier.key;
        settledTime = 0.05;
        resultShown = false;
        handState.visibility = 1;
        handState.clasp = 0.2;
        handState.offsetY = 10 * unitScale;
        handState.throwTime = 0.08;
        previewFreeze = true;
        forceRender = true;
      }, 180);
    }
  } catch (_) {}
})();

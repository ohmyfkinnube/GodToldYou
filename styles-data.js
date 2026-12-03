/**
 * Three high-contrast Taiwanese divination items for Style A (台味手繪插畫風):
 * 1. 傳統紅木筊 (wood)
 * 2. 台灣 10 元硬幣 (coin)
 * 3. 經典藍白拖 (slipper)
 *
 * Each item defines its own shape kind, face labels, outcome descriptions,
 * throw physics feel, and procedural sound profile.
 */
window.JIAOBEI_STYLES = [
  {
    id: 'wood',
    name: '紅木筊',
    fullName: '傳統紅木筊',
    faceLabels: {
      flat: '平',
      convex: '凸',
      standing: '立',
    },
    faceTagColors: {
      flat: { bg: '#fff5e6', border: '#c85838', text: '#a3321c' },
      convex: { bg: '#a82218', border: '#362016', text: '#fff6ea' },
      standing: { bg: '#d89420', border: '#362016', text: '#fffaf0' },
    },
    outcomes: {
      sheng: {
        faces: '一平一凸（一正一反）',
        desc: '神明應允・大吉順遂',
      },
      xiao: {
        faces: '兩平面朝上',
        desc: '神明微笑・再問清楚或時機未到',
      },
      yin: {
        faces: '兩凸面朝上',
        desc: '神明不允・暫緩行事再思量',
      },
      li: {
        faces: '奇蹟立筊不倒',
        desc: '罕見神蹟・心誠則靈',
      },
    },
    physics: {
      spinMult: 1.0,
      restitutionFirst: 0.48,
      restitutionNext: 0.36,
      flatWobble: 0.22,
      convexWobble: 0.06,
      minSeparation: 112,
      inHandSep: 38,
      inHandScale: 0.96,
    },
    sound: {
      kind: 'wood',
    },
  },
  {
    id: 'coin',
    name: '10元硬幣',
    fullName: '台灣 10 元硬幣',
    faceLabels: {
      flat: '人頭',
      convex: '10元',
      standing: '立幣',
    },
    faceTagColors: {
      flat: { bg: '#f1f5f9', border: '#54687d', text: '#2a3a4c' },
      convex: { bg: '#dfe8f0', border: '#362016', text: '#243547' },
      standing: { bg: '#d89420', border: '#362016', text: '#fffaf0' },
    },
    outcomes: {
      sheng: {
        faces: '一正一反（人頭＋10元）',
        desc: '十元有應・順心大吉',
      },
      xiao: {
        faces: '兩人頭朝上',
        desc: '雙面笑看・不妨再問一次',
      },
      yin: {
        faces: '兩 10 元朝上',
        desc: '暫時無緣・稍作緩步為宜',
      },
      li: {
        faces: '硬幣竟然立起來了！',
        desc: '萬中選一・天選奇蹟',
      },
    },
    physics: {
      spinMult: 1.55,
      restitutionFirst: 0.56,
      restitutionNext: 0.42,
      flatWobble: 0.14,
      convexWobble: 0.14,
      minSeparation: 102,
      inHandSep: 34,
      inHandScale: 0.92,
    },
    sound: {
      kind: 'coin',
    },
  },
  {
    id: 'slipper',
    name: '藍白拖',
    fullName: '經典藍白拖',
    faceLabels: {
      flat: '鞋面',
      convex: '鞋底',
      standing: '站立',
    },
    faceTagColors: {
      flat: { bg: '#ffffff', border: '#2758b5', text: '#1d4594' },
      convex: { bg: '#2758b5', border: '#362016', text: '#ffffff' },
      standing: { bg: '#d89420', border: '#362016', text: '#fffaf0' },
    },
    outcomes: {
      sheng: {
        faces: '一鞋面・一鞋底（一正一反）',
        desc: '藍白拖開示・穩妥大吉！',
      },
      xiao: {
        faces: '兩隻鞋面朝上',
        desc: '拖鞋微笑・再丟一次看看',
      },
      yin: {
        faces: '兩隻鞋底朝上',
        desc: '翻車蓋牌・先別衝動行事',
      },
      li: {
        faces: '藍白拖居然立起來了！',
        desc: '台味神蹟・全場驚呼',
      },
    },
    physics: {
      spinMult: 0.78,
      restitutionFirst: 0.34,
      restitutionNext: 0.24,
      flatWobble: 0.08,
      convexWobble: 0.08,
      minSeparation: 140,
      inHandSep: 42,
      inHandScale: 0.90,
    },
    sound: {
      kind: 'slipper',
    },
  },
];

window.OUTCOME_META = {
  sheng: { key: 'sheng', title: '聖筊', stamp: '吉' },
  xiao: { key: 'xiao', title: '笑筊', stamp: '笑' },
  yin: { key: 'yin', title: '陰筊', stamp: '緩' },
  li: { key: 'li', title: '立筊', stamp: '靈' },
};

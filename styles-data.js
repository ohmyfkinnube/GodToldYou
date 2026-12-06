/**
 * Three high-contrast Taiwanese divination items for 超自然神器 (Style A):
 * 1. 傳統紅木筊 (wood)
 * 2. 台灣 10 元硬幣 (coin)
 * 3. 經典藍白拖 (slipper)
 *
 * Every outcome provides multiple varied descriptions using `{name}`, which
 * dynamically resolves to the custom name on the altar photo frame (default "神明").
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
        descs: [
          '{name}應允・大吉順遂，放心去做！',
          '{name}點頭同意・這件事很有戲！',
          '{name}給你過關・天時地利人和',
          '{name}大力支持・衝就對了！',
          '{name}說沒問題・順著心意走吧',
          '{name}拍胸脯保證・穩妥妥的！',
          '{name}蓋章認證・好運正在路上',
        ],
      },
      xiao: {
        faces: '兩平面朝上',
        descs: [
          '{name}微笑不語・再問清楚一點喔',
          '{name}偷笑・你心裡早有答案了吧？',
          '{name}笑而不答・時機未到再等等',
          '{name}覺得這題太可愛・再問一次！',
          '{name}笑看你・別急，順其自然就好',
          '{name}微微一笑・換個問法試試看',
          '{name}笑著攤手・這件事你自己決定啦',
        ],
      },
      yin: {
        faces: '兩凸面朝上',
        descs: [
          '{name}不允・先緩一緩再從長計議',
          '{name}搖搖頭・現在還不是好時機',
          '{name}說先不要・再多想想比較穩',
          '{name}提醒你・換條路走也許更好',
          '{name}擋了下來・別衝動，先按兵不動',
          '{name}不太贊成・事情還有變數喔',
          '{name}踩了煞車・今天先跳過這件事吧',
        ],
      },
      li: {
        faces: '奇蹟立筊不倒',
        descs: [
          '{name}顯靈啦・萬中選一奇蹟立筊！',
          '{name}震撼開示・這機率比中樂透還扯！',
          '{name}全力加持・傳說中的立筊出現了！',
        ],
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
      inHandScale: 0.94,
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
        descs: [
          '{name}應允・十元有應，穩妥大吉！',
          '{name}點頭說好・這波十拿九穩！',
          '{name}開綠燈・別猶豫直接行動！',
          '{name}大力贊成・花十塊問出好兆頭',
          '{name}認證過關・順風順水一路發',
          '{name}比讚同意・今天運勢站在你這邊',
          '{name}爽快答應・放膽去試就對了！',
        ],
      },
      xiao: {
        faces: '兩人頭朝上',
        descs: [
          '{name}微笑・十元表示你再問清楚點',
          '{name}偷笑・其實你內心早選好了吧？',
          '{name}笑而不語・再丟一次看看緣分',
          '{name}覺得有趣・問題太籠統囉！',
          '{name}笑看你・先深呼吸，晚點再問',
          '{name}神秘一笑・答案就藏在細節裡',
          '{name}笑著攤手・這題交給你自由發揮',
        ],
      },
      yin: {
        faces: '兩 10 元朝上',
        descs: [
          '{name}不允・這局先收手，暫緩為宜',
          '{name}搖頭・硬幣落地喊卡，先別急！',
          '{name}說先等等・再觀察一下風向',
          '{name}踩煞車・現在出手風險偏高喔',
          '{name}不太同意・換個方案會更划算',
          '{name}提醒你・別衝動，省下這波力氣',
          '{name}婉拒・時機未到，下次再戰吧',
        ],
      },
      li: {
        faces: '硬幣竟然立起來了！',
        descs: [
          '{name}顯靈・十元硬幣居然站起來了！',
          '{name}神力全開・硬幣立正跟你敬禮！',
          '{name}奇蹟降臨・快截圖留念！',
        ],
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
      inHandScale: 0.90,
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
        descs: [
          '{name}應允・藍白拖拍板認證，大吉！',
          '{name}點頭・穩得就像腳踩藍白拖！',
          '{name}說可以・這件事接地氣又順利！',
          '{name}全力挺你・直接大步往前走！',
          '{name}給過・台味滿滿的好兆頭！',
          '{name}爽快答應・放心去衝準沒錯！',
          '{name}拍拖同意・今天腳步超順！',
        ],
      },
      xiao: {
        faces: '兩隻鞋面朝上',
        descs: [
          '{name}微笑・拖鞋朝天笑，再問清楚點！',
          '{name}偷笑・你心裡早有定見了吧？',
          '{name}笑著說・問題太謎，再丟一次拖鞋！',
          '{name}笑而不語・穿好拖鞋慢慢想吧',
          '{name}覺得好笑・這題交給你自己決定！',
          '{name}微微一笑・時機還沒完全成熟喔',
          '{name}笑看你・換個講法再請示一次吧',
        ],
      },
      yin: {
        faces: '兩隻鞋底朝上',
        descs: [
          '{name}不允・兩隻翻肚蓋牌，先別衝動！',
          '{name}搖頭・藍白拖直接說 NO！',
          '{name}踩煞車・這步先別跨出去比較好',
          '{name}提醒你・今天風向不對，先休息！',
          '{name}不太贊成・再三思一下免得翻車',
          '{name}擋下來了・換個做法會更穩喔',
          '{name}說先不要・暫緩行事保平安',
        ],
      },
      li: {
        faces: '藍白拖居然立起來了！',
        descs: [
          '{name}顯靈・藍白拖居然自己站起來了！',
          '{name}台味奇蹟・這雙拖鞋成精啦！',
          '{name}全場驚呼・傳說級立拖神蹟！',
        ],
      },
    },
    physics: {
      spinMult: 0.78,
      restitutionFirst: 0.34,
      restitutionNext: 0.24,
      flatWobble: 0.08,
      convexWobble: 0.08,
      minSeparation: 138,
      inHandSep: 42,
      inHandScale: 0.88,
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

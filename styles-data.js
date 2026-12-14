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
        questionDescs: [
          '關於「{question}」，{name}明確應允・放心往前推進吧！',
          '針對「{question}」，{name}點頭肯定・時機已到，大吉順遂！',
          '{name}聽見你誠心問的「{question}」了，賜下聖筊加持，衝就對了！',
          '「{question}」這件事{name}非常看好，順心去做會有好結果！',
          '關於「{question}」，{name}蓋章過關・天時地利人和都在你這邊！',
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
        questionDescs: [
          '關於「{question}」，{name}微笑不語・其實你心裡早有答案了吧？',
          '針對「{question}」，{name}覺得條件還不夠明確，換個說法再請示一次！',
          '聽到你問「{question}」，{name}笑了笑：先別急，順其自然就好。',
          '「{question}」這題{name}暫時笑而不答・再補齊細節問看看吧！',
          '關於「{question}」，{name}微微一笑・這件事交給你照心意決定喔！',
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
        questionDescs: [
          '關於「{question}」，{name}搖頭暫緩・現在還不是出手的最佳時機。',
          '針對「{question}」，{name}不太贊成・建議先停下來重新評估喔！',
          '「{question}」這件事{name}示意先等等，避開衝動決定會更穩妥。',
          '關於「{question}」，{name}給出陰筊提醒・換個方向也許更順利！',
          '{name}對「{question}」踩了煞車・事情還有變數，先沉澱觀察吧！',
        ],
      },
      li: {
        faces: '奇蹟立筊不倒',
        descs: [
          '{name}顯靈啦・萬中選一奇蹟立筊！',
          '{name}震撼開示・這機率比中樂透還扯！',
          '{name}全力加持・傳說中的立筊出現了！',
        ],
        questionDescs: [
          '天啊！針對「{question}」，{name}竟賜下奇蹟立筊・此事非凡，務必慎重把握！',
          '「{question}」引出傳說級立筊！{name}有極強烈的特別指示，快截圖留念！',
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
        questionDescs: [
          '關於「{question}」，{name}以十元應允・這波十拿九穩，直接衝！',
          '針對「{question}」，{name}爽快開綠燈・順風順水一路發！',
          '「{question}」這題{name}比讚過關・放膽去試就對了！',
          '關於「{question}」，{name}點頭說好・花十塊問出超好兆頭！',
          '{name}回應你的「{question}」：穩妥大吉，照計劃行動吧！',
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
        questionDescs: [
          '關於「{question}」，{name}微笑表示：你內心其實早選好了吧？',
          '針對「{question}」，{name}覺得問法太籠統，補點細節再丟一次！',
          '聽到你問「{question}」，{name}神秘一笑・答案就藏在細節裡喔。',
          '「{question}」這題{name}笑著攤手・交給你自由發揮啦！',
          '關於「{question}」，{name}笑而不語・深呼吸一下再問看看緣分。',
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
        questionDescs: [
          '關於「{question}」，{name}喊卡暫緩・這局先收手比較穩！',
          '針對「{question}」，{name}搖頭提醒・現在出手風險偏高喔。',
          '「{question}」這件事{name}不太同意・換個方案會更划算！',
          '關於「{question}」，{name}說先等等・再觀察一下風向吧！',
          '{name}對「{question}」踩了煞車・時機未到，先留著力氣！',
        ],
      },
      li: {
        faces: '硬幣竟然立起來了！',
        descs: [
          '{name}顯靈・十元硬幣居然站起來了！',
          '{name}神力全開・硬幣立正跟你敬禮！',
          '{name}奇蹟降臨・快截圖留念！',
        ],
        questionDescs: [
          '奇蹟！為了「{question}」，{name}竟讓十元硬幣立正站起來了！',
          '「{question}」居然擲出立幣神蹟！{name}強烈示意這件事非同小可！',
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
        questionDescs: [
          '關於「{question}」，{name}用藍白拖拍板認證：穩妥大吉，直接衝！',
          '針對「{question}」，{name}全力挺你・這步接地氣又順利！',
          '「{question}」這件事{name}爽快給過・大步往前走準沒錯！',
          '關於「{question}」，{name}點頭說可以・穩得像腳踩藍白拖！',
          '{name}聽到你問「{question}」直接拍拖同意・好兆頭來啦！',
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
        questionDescs: [
          '關於「{question}」，{name}跟拖鞋一起朝天笑・你心裡早有定見了吧？',
          '針對「{question}」，{name}笑說問題太謎，換個講法再丟一次！',
          '聽到你問「{question}」，{name}笑而不語・穿好拖鞋慢慢想吧！',
          '「{question}」這題{name}覺得太可愛・交給你自己做主啦！',
          '關於「{question}」，{name}微微一笑・時機還沒熟透，晚點再問！',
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
        questionDescs: [
          '關於「{question}」，{name}翻肚蓋牌直接說 NO・先別衝動喔！',
          '針對「{question}」，{name}踩煞車提醒・這步先別跨出去比較穩！',
          '「{question}」這件事{name}不太贊成・再三思一下免得翻車！',
          '關於「{question}」，{name}擋下來了・換個做法會更順利喔！',
          '{name}針對「{question}」說先不要・今天風向不對，先緩緩！',
        ],
      },
      li: {
        faces: '藍白拖居然立起來了！',
        descs: [
          '{name}顯靈・藍白拖居然自己站起來了！',
          '{name}台味奇蹟・這雙拖鞋成精啦！',
          '{name}全場驚呼・傳說級立拖神蹟！',
        ],
        questionDescs: [
          '傻眼！「{question}」竟然讓{name}賜下傳說級立拖神蹟！',
          '針對「{question}」，藍白拖居然站起來敬禮了！{name}有超強指示！',
        ],
      },
    },
    physics: {
      spinMult: 0.78,
      restitutionFirst: 0.34,
      restitutionNext: 0.24,
      flatWobble: 0.08,
      convexWobble: 0.08,
      minSeparation: 158,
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

window.HAND_SKINS = [
  { id: 'human', label: '手手',   toast: '已切換手型：手手' },
  { id: 'cat',   label: '喵爪爪', toast: '已切換手型：喵爪爪' },
  { id: 'dog',   label: '汪爪爪', toast: '已切換手型：汪爪爪' },
];

// ========================================================
// v4.0 Fortune Tubes (Q1 竹節 / Q2 紅漆 / Q9 糖果罐) & Popsicle Sticks + Gold Bar Easter Egg (0.5%)
// ========================================================
window.FORTUNE_TUBES = [
  { id: 'q1', label: '竹節籤筒', shortLabel: '竹節筒', asset: 'tubeQ1', toast: '已切換：經典竹節籤筒' },
  { id: 'q2', label: '紅漆籤筒', shortLabel: '紅漆筒', asset: 'tubeQ2', toast: '已切換：紅漆描金籤筒' },
  { id: 'q9', label: '糖果籤筒', shortLabel: '糖果罐', asset: 'tubeQ9', toast: '已切換：透明糖果罐籤筒' },
];

window.FORTUNE_STICKS = [
  {
    key: 'gold_bar',
    isGoldBar: true,
    isMiracle: true,
    weight: 0.005, // Exact 0.5% miracle chance matching 立筊!
    stamp: '金',
    title: '超吉・9999黃金條',
    flavor: '隱藏彩蛋・純金 9999 超吉大金條！',
    stickLabel: '超吉',
    colors: { base: '#f5c338', light: '#fff6c4', dark: '#b86c14', text: '#5a2604' },
    descs: [
      '{name}直接賜下 9999 純金大金條！超吉神蹟降臨，財運與好運一次爆表！',
      '這什麼神操作！？{name}甩出一條閃亮亮 9999 黃金條，今年絕對大發！',
      '傳說級彩蛋降臨！{name}認證你今天金光閃閃、萬事超吉！',
      '{name}笑到發爐・抽中隱藏版 9999 純金條，快許願吧！',
    ],
    questionDescs: [
      '天啊！為了「{question}」，{name}竟然甩出隱藏彩蛋 9999 純金條・超吉滿分，直接衝就對了！',
      '「{question}」抽中傳說級超吉黃金條！{name}香爐都發爐啦，好運擋都擋不住！',
    ],
  },
  {
    key: 'da_ji',
    weight: 0.245,
    stamp: '大',
    title: '大吉籤',
    flavor: '草莓牛奶冰棒色・上上靈籤',
    stickLabel: '大吉',
    colors: { base: '#ff9eb5', light: '#ffd4e0', dark: '#c95c78', text: '#6e1d34' },
    descs: [
      '{name}賜下草莓牛奶大吉籤・甜滋滋的好運來了！',
      '{name}滿意點頭・貴人相助，做什麼都順風順水！',
      '{name}加持滿滿・現在正是大展身手的黃金時刻！',
      '{name}給你最高評價・好事成雙，笑口常開！',
      '{name}說太旺了・心想事成，放心向前衝！',
    ],
    questionDescs: [
      '關於「{question}」，{name}賜下大吉靈籤・時機絕佳，放心往前推進！',
      '針對「{question}」，{name}大力加持・貴人運滿格，結果會超出預期！',
      '「{question}」抽中草莓冰棒大吉籤！{name}說甜頭就在前頭等著你！',
    ],
  },
  {
    key: 'ji',
    weight: 0.275,
    stamp: '吉',
    title: '吉籤',
    flavor: '芒果牛奶冰棒色・中吉好籤',
    stickLabel: '吉',
    colors: { base: '#ffd45e', light: '#fff1b3', dark: '#c9921e', text: '#5e3c04' },
    descs: [
      '{name}賜下芒果冰棒吉籤・穩中帶旺，順心如意！',
      '{name}微笑點頭・照著步調走，小確幸接連報到！',
      '{name}說不錯喔・耐心累積，很快就能看見成果！',
      '{name}給你綠燈・保持好心情，好運自然靠近！',
      '{name}輕輕推你一把・勇敢跨出這一步吧！',
    ],
    questionDescs: [
      '關於「{question}」，{name}賜下吉籤・穩紮穩打就會有亮眼進展！',
      '針對「{question}」，{name}看好這件事・照原定計畫推進很順利喔！',
      '「{question}」抽中芒果吉籤！{name}示意保持節奏，好消息快來了！',
    ],
  },
  {
    key: 'ping',
    weight: 0.225,
    stamp: '平',
    title: '平籤',
    flavor: '蘇打薄荷冰棒色・平和安穩籤',
    stickLabel: '平',
    colors: { base: '#96dec9', light: '#d6f7ed', dark: '#4c9c87', text: '#1d4d40' },
    descs: [
      '{name}賜下蘇打薄荷平籤・清涼淡定，平安就是福！',
      '{name}提醒你・不急不躁，先顧好眼前節奏最穩妥。',
      '{name}說順其自然・把基本功做好，風平浪靜也很好！',
      '{name}拍拍你・今天適合充電放鬆，別給自己太大壓力。',
      '{name}微笑表示・保持平常心，靜待更好的契機！',
    ],
    questionDescs: [
      '關於「{question}」，{name}賜下平籤・先維持現狀觀察，別急著做大變動。',
      '針對「{question}」，{name}建議放寬心・順其自然反而走得更長遠！',
      '「{question}」抽中蘇打平籤・{name}提醒先把細節顧好，穩住就能過關。',
    ],
  },
  {
    key: 'xiong',
    weight: 0.16,
    stamp: '凶',
    title: '凶籤',
    flavor: '芋頭牛奶冰棒色・謹慎提醒籤',
    stickLabel: '凶',
    colors: { base: '#c5a6e8', light: '#e8d9fa', dark: '#7c5aa8', text: '#3c2161' },
    descs: [
      '{name}賜下芋頭冰棒凶籤・先深呼吸，別衝動行事喔！',
      '{name}拉住你・近期變數較多，重要決定建議多確認兩次。',
      '{name}小小提醒・避開硬碰硬，退一步海闊天空！',
      '{name}幫你擋災・今天低調保守一點反而最安全。',
      '{name}說先吃口冰消消氣・換個角度看事情會更清楚！',
    ],
    questionDescs: [
      '關於「{question}」，{name}賜下凶籤提醒・現在暗藏變數，先暫緩比較安全！',
      '針對「{question}」，{name}建議先踩煞車・多蒐集資訊再決定免得踩雷。',
      '「{question}」抽中芋頭凶籤・{name}替你提早預警，避開衝動就能化險為夷！',
    ],
  },
  {
    key: 'da_xiong',
    weight: 0.09,
    stamp: '避',
    title: '大凶籤',
    flavor: '黑芝麻冰棒色・逢凶化吉護身籤',
    stickLabel: '大凶',
    colors: { base: '#9693a1', light: '#d6d4de', dark: '#545160', text: '#26242e' },
    descs: [
      '{name}賜下黑芝麻大凶籤・壞運抽出來就散掉了，今天宜耍廢保平安！',
      '{name}大聲喊卡・這件事千萬別硬衝，先躲開風頭最聰明！',
      '{name}緊急護駕・把厄運留在籤筒裡，接下來只會越來越好！',
      '{name}拍拍肩膀・物極必反，抽到大凶代表谷底反彈要開始啦！',
      '{name}提醒你・今天少花錢、早點睡，明天又是一條好漢！',
    ],
    questionDescs: [
      '關於「{question}」，{name}直接喊停！先徹底避開這個風險，保本保平安第一！',
      '針對「{question}」，{name}賜下黑芝麻護身大凶籤・把雷先排掉，換條路走更順！',
      '「{question}」抽到大凶籤・{name}強烈建議先按兵不動，物極必反等好運回彈！',
    ],
  },
];

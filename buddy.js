// 相棒キャラクター「ハヤテ」（月を背にした狼の剣士）：絵（SVG）、レベル、偉人の格言。
// 経験値（XP）は貯金・ステップ・達成・毎日のアクセスでたまり、レベルが上がると見た目が育つ。
(function () {
  "use strict";

  /* ---------- レベル ---------- */
  // レベル n になるのに必要な累計XP：25 × (n-1) × n  → Lv2=50, Lv3=150, Lv4=300, Lv5=500 …
  const need = (lv) => 25 * (lv - 1) * lv;
  function levelInfo(xp) {
    xp = Math.max(0, Math.floor(xp || 0));
    let lv = 1;
    while (xp >= need(lv + 1) && lv < 99) lv++;
    const from = need(lv), to = need(lv + 1);
    return { lv, xp, from, to, pct: Math.min(100, ((xp - from) / (to - from)) * 100), stage: stageOf(lv) };
  }
  const STAGES = [
    { min: 1, key: 0, label: "子狼" },
    { min: 2, key: 1, label: "若狼" },
    { min: 4, key: 2, label: "狼剣士" },
    { min: 7, key: 3, label: "狼将" },
    { min: 10, key: 4, label: "白狼王" },
  ];
  function stageOf(lv) { let s = STAGES[0]; for (const x of STAGES) if (lv >= x.min) s = x; return s; }

  /* ---------- 絵 ---------- */
  // 左右対称の形は右半分だけ書いて反転させる（中心 x=60）。
  const mirror = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [120 - x, y]));
  const pts = (arr) => arr.map(([x, y]) => `${x},${y}`).join(" ");
  const poly = (arr, fill, stroke, sw = 2) => `<polygon points="${pts(arr)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ""}/>`;
  const flipX = (arr) => arr.map(([x, y]) => [120 - x, y]);

  const HEAD = mirror([[60, 30], [70, 31], [77, 27], [86, 6], [92, 34], [97, 50], [104, 62], [94, 64], [98, 72], [86, 76], [76, 88], [60, 94]]);
  const MASK = mirror([[60, 54], [70, 56], [80, 64], [90, 66], [82, 74], [72, 86], [60, 90]]);
  const EAR_R = [[79, 28], [86, 12], [89, 33]];
  const EYE_R = [[64, 50], [79, 45], [76, 53], [67, 55]];
  const BODY = mirror([[60, 92], [78, 90], [96, 100], [104, 121], [60, 121]]);
  const CAPE = [[8, 121], [18, 96], [40, 86], [60, 98], [80, 86], [102, 96], [112, 121]];
  const SCARF = [[40, 89], [80, 89], [86, 100], [34, 100]];
  const SCARF_TAIL = [[82, 95], [112, 101], [106, 109], [84, 102]];
  const PAULDRON_R = [[86, 98], [104, 103], [109, 119], [90, 117], [81, 106]];

  const PAL = [
    // 毛, 影, マズル, 線, 目, 月
    { fur: "#2B3245", shade: "#4A5470", muzzle: "#DCE3EF", line: "#0E1118", eye: "#5FD8FF", moon: "#F3E6C4" },
    { fur: "#2B3245", shade: "#4A5470", muzzle: "#DCE3EF", line: "#0E1118", eye: "#5FD8FF", moon: "#F3E6C4" },
    { fur: "#262C3D", shade: "#465071", muzzle: "#DCE3EF", line: "#0E1118", eye: "#FFC83D", moon: "#F3E6C4" },
    { fur: "#1F2433", shade: "#414A68", muzzle: "#D4DCEA", line: "#0A0C12", eye: "#FF5A4A", moon: "#EAD7A8" },
    { fur: "#E9EDF5", shade: "#B6C0D4", muzzle: "#FFFFFF", line: "#283048", eye: "#FFC21F", moon: "#FFD66B" },
  ];
  const RED = "#D6453D", STEEL = "#6E7789", GOLD = "#E2B13C";

  function svg(stageKey) {
    const k = Math.max(0, Math.min(4, stageKey | 0));
    const c = PAL[k];
    const scale = [0.74, 0.85, 0.94, 1, 1][k];
    const fxColor = k >= 2 ? (k === 3 ? "#FF7A6E" : "#FFD66B") : "#8BE6FF";
    // 背景の月
    let moon = `<circle cx="60" cy="50" r="46" fill="${c.moon}"/>`;
    if (k === 4) moon += `<circle cx="60" cy="50" r="53" fill="none" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="3 6"/>`;
    // 刀（狼剣士から）：背中に背負う
    let sword = "";
    if (k >= 2) {
      sword += `<line x1="100" y1="116" x2="26" y2="42" stroke="#151923" stroke-width="7" stroke-linecap="round"/>`;
      sword += `<line x1="26" y1="42" x2="11" y2="27" stroke="${k === 4 ? GOLD : RED}" stroke-width="6" stroke-linecap="round"/>`;
      sword += `<line x1="22" y1="38" x2="15" y2="31" stroke="#151923" stroke-width="1.5" stroke-dasharray="2 2"/>`;
      sword += `<circle cx="26" cy="42" r="5" fill="${GOLD}" stroke="${c.line}" stroke-width="1.5"/>`;
    }
    // 体
    let body = "";
    if (k >= 3) body += poly(CAPE, k === 4 ? "#7A1C18" : "#8E1F1B", c.line);
    body += poly(BODY, c.fur, c.line);
    if (k >= 2) { const plate = k === 4 ? GOLD : STEEL; body += poly(PAULDRON_R, plate, c.line) + poly(flipX(PAULDRON_R), plate, c.line); }
    const tail = k >= 1 ? `<g class="b-tail">${poly(SCARF_TAIL, RED, c.line)}</g>` : "";
    const scarf = k >= 1 ? poly(SCARF, RED, c.line) : "";
    // 頭
    let head = poly(HEAD, c.fur, c.line, 2.4);
    head += poly(EAR_R, c.shade) + poly(flipX(EAR_R), c.shade);
    head += poly(MASK, c.muzzle);
    head += `<path d="M63 47 L80 41 M57 47 L40 41" stroke="${c.shade}" stroke-width="2.5" stroke-linecap="round"/>`;
    const eyes = `<g class="b-eyes">${poly(EYE_R, c.eye, c.line, 1.5)}${poly(flipX(EYE_R), c.eye, c.line, 1.5)}<path d="M72 47 L71 54 M48 47 L49 54" stroke="${c.line}" stroke-width="2" stroke-linecap="round"/></g>`;
    const glow = `<g class="b-glow">${poly(EYE_R, "none", c.eye, 5)}${poly(flipX(EYE_R), "none", c.eye, 5)}</g>`;
    head += glow + eyes;
    head += poly([[55, 70], [65, 70], [60, 76]], c.line);
    head += `<path class="b-mouth" d="M60 76 L60 80 M52 83 L60 80 L68 83" fill="none" stroke="${c.line}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (k >= 2) head += poly([[60, 34], [63.5, 40], [60, 46], [56.5, 40]], k === 4 ? GOLD : RED, c.line, 1.2);
    if (k >= 3) head += `<path d="M41 38 L52 60" stroke="${k === 4 ? "#9AA4BA" : "#C9D3E6"}" stroke-width="2.2" stroke-linecap="round"/>`;
    let sparkle = "";
    if (k === 4) sparkle = [[14, 18], [106, 14], [110, 60], [10, 66]].map(([x, y]) => `<path class="b-spark" d="M${x} ${y - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z" fill="${GOLD}"/>`).join("");
    // 技のエフェクト（ふだんは見えない）
    const fx =
      `<g class="fx fx-slash"><path d="M4 104 Q 46 34 116 14" fill="none" stroke="${fxColor}" stroke-width="9" stroke-linecap="round" opacity=".55"/><path d="M4 104 Q 46 34 116 14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>` +
      `<g class="fx fx-howl" fill="none" stroke="${fxColor}" stroke-width="3" stroke-linecap="round"><path d="M44 16 Q60 6 76 16"/><path d="M36 10 Q60 -6 84 10"/><path d="M28 4 Q60 -18 92 4"/></g>` +
      `<circle class="fx fx-ring" cx="60" cy="56" r="40" fill="none" stroke="${fxColor}" stroke-width="4"/>` +
      `<g class="fx fx-dust" fill="${c.shade}"><circle cx="34" cy="118" r="4"/><circle cx="86" cy="118" r="4"/><circle cx="24" cy="116" r="2.5"/><circle cx="96" cy="116" r="2.5"/></g>`;

    return `<svg viewBox="0 0 120 122" role="img" aria-hidden="true" focusable="false"><g transform="translate(60 121) scale(${scale}) translate(-60 -121)">` +
      `<g class="b-moon">${moon}</g><g class="buddy-body"><g class="b-sword">${sword}</g><g class="b-torso">${body}${tail}${scarf}</g><g class="b-head">${head}</g>${sparkle}</g>${fx}</g></svg>`;
  }

  // タップしたときの技。段階で使える技が増える。
  function moves(stageKey) {
    const list = [{ id: "pounce", label: "とびかかり" }, { id: "howl", label: "遠吠え" }];
    if (stageKey >= 2) list.push({ id: "slash", label: "居合斬り" });
    if (stageKey >= 3) list.push({ id: "aura", label: "気合い" });
    return list;
  }

  /* ---------- 偉人の格言 ---------- */
  const QUOTES = [
    { t: "千里の行も足下に始まる。", who: "老子" },
    { t: "為せば成る、為さねば成らぬ何事も。成らぬは人の為さぬなりけり。", who: "上杉鷹山" },
    { t: "千日の稽古を鍛とし、万日の稽古を錬とす。", who: "宮本武蔵『五輪書』" },
    { t: "今日は昨日の我に勝ち、明日は下手に勝ち、後は上手に勝つ。", who: "宮本武蔵『五輪書』" },
    { t: "初心忘るべからず。", who: "世阿弥『花鏡』" },
    { t: "志を立てて以て万事の源と為す。", who: "吉田松陰" },
    { t: "至誠にして動かざる者は、未だ之れ有らざるなり。", who: "孟子" },
    { t: "過ちて改めざる、是れを過ちと謂う。", who: "孔子『論語』" },
    { t: "速やかならんと欲すれば、則ち達せず。", who: "孔子『論語』" },
    { t: "学びて時に之を習う、亦説ばしからずや。", who: "孔子『論語』" },
    { t: "志有る者は、事竟に成る。", who: "光武帝『後漢書』" },
    { t: "先ず隗より始めよ。", who: "郭隗『戦国策』" },
    { t: "天は自ら助くる者を助く。", who: "サミュエル・スマイルズ『自助論』" },
    { t: "少年よ、大志を抱け。", who: "ウィリアム・S・クラーク" },
    { t: "我以外皆我師。", who: "吉川英治" },
    { t: "天才とは、1%のひらめきと99%の努力である。", who: "トーマス・エジソン" },
    { t: "知るだけでは足りない、用いなければ。望むだけでは足りない、行わなければ。", who: "ゲーテ" },
    { t: "人生は自転車に乗るようなもの。バランスを保つには、走り続けなければならない。", who: "アルベルト・アインシュタイン" },
    { t: "チャンスは、準備のできた心にだけ訪れる。", who: "ルイ・パスツール" },
    { t: "やってみなはれ。", who: "鳥井信治郎" },
    { t: "Stay hungry, stay foolish.（ハングリーであれ、愚かであれ）", who: "スティーブ・ジョブズ" },
  ];
  // ランダムな順番で格言を返す
  function shuffledQuotes() {
    const a = QUOTES.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  window.Buddy = { levelInfo, svg, moves, shuffledQuotes, STAGES, DEFAULT_NAME: "ハヤテ" };
})();

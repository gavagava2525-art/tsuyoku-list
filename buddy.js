// 相棒キャラクター「ツヨ」：絵（SVG）、レベル、応援のセリフ。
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
    { min: 1, key: 0, label: "たまご" },
    { min: 2, key: 1, label: "ひよっこ" },
    { min: 4, key: 2, label: "見習い" },
    { min: 7, key: 3, label: "一人前" },
    { min: 10, key: 4, label: "達人" },
  ];
  function stageOf(lv) { let s = STAGES[0]; for (const x of STAGES) if (lv >= x.min) s = x; return s; }

  /* ---------- 絵 ---------- */
  // 色はキャラクター固有（明るい・暗いどちらの背景でも同じ見た目）。
  const C = { line: "#2A2230", body: "#FFD9A8", bodyGold: "#FFCF4A", cheek: "#FF9C9C", flame: "#FF7A2F", flameIn: "#FFD23F", band: "#2B45E0", cape: "#C42F28", egg: "#FFF4E0", shadow: "rgba(0,0,0,.12)" };

  function flame(cx, top, s) {
    // 頭の上の炎（闘志）
    return `<path d="M${cx} ${top - 22 * s} C ${cx + 10 * s} ${top - 12 * s}, ${cx + 12 * s} ${top - 2 * s}, ${cx + 7 * s} ${top + 3 * s} C ${cx + 4 * s} ${top + 6 * s}, ${cx - 4 * s} ${top + 6 * s}, ${cx - 7 * s} ${top + 3 * s} C ${cx - 11 * s} ${top - 2 * s}, ${cx - 7 * s} ${top - 10 * s}, ${cx - 3 * s} ${top - 13 * s} C ${cx - 3 * s} ${top - 8 * s}, ${cx} ${top - 9 * s}, ${cx} ${top - 22 * s} Z" fill="${C.flame}" stroke="${C.line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${cx} ${top - 9 * s} C ${cx + 5 * s} ${top - 4 * s}, ${cx + 4 * s} ${top + 2 * s}, ${cx} ${top + 3 * s} C ${cx - 4 * s} ${top + 2 * s}, ${cx - 4 * s} ${top - 3 * s}, ${cx} ${top - 9 * s} Z" fill="${C.flameIn}"/>`;
  }

  function face(cx, cy, rx, mood) {
    const ex = rx * 0.34, ey = cy;
    let eyes;
    if (mood === "happy") {
      eyes = [-1, 1].map((d) => `<path d="M${cx + d * ex - 5} ${ey + 1} q5 -7 10 0" fill="none" stroke="${C.line}" stroke-width="2.6" stroke-linecap="round"/>`).join("");
    } else {
      eyes = [-1, 1].map((d) => `<ellipse cx="${cx + d * ex}" cy="${ey}" rx="3.6" ry="4.4" fill="${C.line}"/><circle cx="${cx + d * ex + 1.2}" cy="${ey - 1.6}" r="1.3" fill="#fff"/>`).join("");
    }
    const cheeks = [-1, 1].map((d) => `<ellipse cx="${cx + d * (ex + 7)}" cy="${ey + 8}" rx="4.5" ry="2.8" fill="${C.cheek}" opacity=".75"/>`).join("");
    const mouth = mood === "happy"
      ? `<path d="M${cx - 6} ${ey + 8} q6 9 12 0 z" fill="${C.line}"/>`
      : mood === "worried"
        ? `<path d="M${cx - 5} ${ey + 11} q5 -5 10 0" fill="none" stroke="${C.line}" stroke-width="2.2" stroke-linecap="round"/>`
        : `<path d="M${cx - 5} ${ey + 8} q5 5 10 0" fill="none" stroke="${C.line}" stroke-width="2.2" stroke-linecap="round"/>`;
    const sweat = mood === "worried" ? `<path d="M${cx + rx * 0.72} ${ey - 12} q5 8 0 11 q-5 -3 0 -11 z" fill="#7FC4FF" stroke="${C.line}" stroke-width="1.4"/>` : "";
    return eyes + cheeks + mouth + sweat;
  }

  function svg(stageKey, mood) {
    const W = 120, ground = 110;
    let g = `<ellipse cx="60" cy="${ground}" rx="${[22, 24, 30, 34, 36][stageKey]}" ry="5" fill="${C.shadow}"/>`;
    if (stageKey === 0) {
      // たまご：ひびの間から目がのぞく
      const cy = ground - 34;
      g += `<ellipse cx="60" cy="${cy}" rx="26" ry="33" fill="${C.egg}" stroke="${C.line}" stroke-width="2.5"/>`;
      g += `<path d="M35 ${cy - 4} l7 -6 l7 6 l7 -6 l7 6 l7 -6 l7 6 l7 -6 l3 3" fill="none" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>`;
      g += `<path d="M35 ${cy - 4} l7 -6 l7 6 l7 -6 l7 6 l7 -6 l7 6 l7 -6 l3 3 L85 ${cy + 6} L35 ${cy + 6} Z" fill="${C.body}" opacity=".55"/>`;
      g += mood === "happy"
        ? [-1, 1].map((d) => `<path d="M${60 + d * 9 - 4} ${cy + 3} q4 -5 8 0" fill="none" stroke="${C.line}" stroke-width="2.4" stroke-linecap="round"/>`).join("")
        : [-1, 1].map((d) => `<ellipse cx="${60 + d * 9}" cy="${cy + 2}" rx="3" ry="3.6" fill="${C.line}"/>`).join("");
      g += `<path d="M55 ${cy + 12} q5 4 10 0" fill="none" stroke="${C.line}" stroke-width="2" stroke-linecap="round"/>`;
      return wrap(g, W);
    }
    const rx = [0, 25, 31, 35, 36][stageKey], ry = [0, 22, 27, 31, 32][stageKey];
    const cx = 60, cy = ground - ry - 1;
    const bodyFill = stageKey === 4 ? C.bodyGold : C.body;
    if (stageKey === 4) {
      // 達人：後ろに光の輪
      g = `<circle cx="60" cy="${cy - 4}" r="52" fill="none" stroke="${C.flameIn}" stroke-width="3" stroke-dasharray="4 7" opacity=".9"/>` + g;
    }
    if (stageKey >= 3) {
      // マント
      g += `<path d="M${cx - rx * 0.7} ${cy - ry * 0.45} C ${cx - rx - 14} ${cy + ry * 0.4}, ${cx - rx - 6} ${ground - 2}, ${cx - rx + 6} ${ground - 3} L ${cx + rx - 6} ${ground - 3} C ${cx + rx + 6} ${ground - 2}, ${cx + rx + 14} ${cy + ry * 0.4}, ${cx + rx * 0.7} ${cy - ry * 0.45} Z" fill="${C.cape}" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
    // 足
    g += [-1, 1].map((d) => `<ellipse cx="${cx + d * rx * 0.45}" cy="${ground - 2}" rx="${rx * 0.22}" ry="5" fill="${bodyFill}" stroke="${C.line}" stroke-width="2.2"/>`).join("");
    // 体
    g += flame(cx, cy - ry + 3, [0, 0.75, 0.95, 1.15, 1.25][stageKey]);
    g += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${bodyFill}" stroke="${C.line}" stroke-width="2.6"/>`;
    // 腕（見習い以上）：右腕はガッツポーズ
    if (stageKey >= 2) {
      g += `<ellipse cx="${cx - rx - 2}" cy="${cy + 6}" rx="6" ry="8" fill="${bodyFill}" stroke="${C.line}" stroke-width="2.2" transform="rotate(20 ${cx - rx - 2} ${cy + 6})"/>`;
      g += `<ellipse cx="${cx + rx + 3}" cy="${cy - 8}" rx="6.5" ry="9" fill="${bodyFill}" stroke="${C.line}" stroke-width="2.2" transform="rotate(-25 ${cx + rx + 3} ${cy - 8})"/>`;
    }
    // はちまき（見習い以上）
    if (stageKey >= 2) {
      const by = cy - ry * 0.52;
      g += `<path d="M${cx - rx * 0.86} ${by + 2} Q ${cx} ${by - 6} ${cx + rx * 0.86} ${by + 2} L ${cx + rx * 0.9} ${by + 9} Q ${cx} ${by + 1} ${cx - rx * 0.9} ${by + 9} Z" fill="${C.band}" stroke="${C.line}" stroke-width="1.8"/>`;
      g += `<path d="M${cx + rx * 0.85} ${by + 4} l12 -6 l-3 8 l9 1 l-14 4 z" fill="${C.band}" stroke="${C.line}" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    g += face(cx, cy + (stageKey >= 2 ? 3 : 0), rx, mood);
    if (stageKey === 4) {
      g += [[16, 30], [102, 22], [98, 70], [20, 74]].map(([x, y]) => `<path d="M${x} ${y - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z" fill="${C.flameIn}"/>`).join("");
    }
    return wrap(g, W);
  }
  const wrap = (inner, W) => `<svg viewBox="0 0 ${W} 120" role="img" aria-hidden="true" focusable="false"><g class="buddy-body">${inner}</g></svg>`;

  /* ---------- セリフ ---------- */
  const DAY = 86400000;
  const short = (t) => { t = String(t || ""); return t.length > 16 ? t.slice(0, 15) + "…" : t; };
  const yen = (n) => Math.round(n).toLocaleString("ja-JP") + "円";
  const deadlineMs = (g) => new Date(g.deadline + "T23:59:59").getTime();
  const savedOf = (g) => (g.deposits || []).reduce((s, d) => s + (Number(d.a) || 0), 0);

  // その時の状況に合ったセリフの候補を、優先度の高い順に返す。{ text, mood }
  function cheers(goals, st) {
    const now = Date.now();
    const out = [];
    const active = goals.filter((g) => !g.done);
    if (!goals.length) out.push({ text: `はじめまして！ぼく${st.name}。目標をひとつ決めたら、いっしょに強くなろう！`, mood: "happy" });
    for (const g of active) {
      const left = deadlineMs(g) - now;
      if (left < 0) out.push({ text: `「${short(g.title)}」の期限が過ぎちゃった…。期限をのばして、もう一回いこう！`, mood: "worried" });
      else if (left <= 7 * DAY) out.push({ text: `「${short(g.title)}」まであと${Math.floor(left / DAY)}日！ラストスパートだ！`, mood: "normal" });
    }
    for (const g of active) {
      if (!g.target || deadlineMs(g) < now) continue;
      const saved = savedOf(g);
      if (saved >= g.target) { out.push({ text: `「${short(g.title)}」のお金、もう貯まってる！すごい！`, mood: "happy" }); continue; }
      const start = g.createdAt || now, total = Math.max(DAY, deadlineMs(g) - start);
      const expected = g.target * Math.min(1, Math.max(0, (now - start) / total));
      if (saved + 1000 < expected) out.push({ text: `「${short(g.title)}」の貯金、予定より${yen(expected - saved)}遅れてるよ。今日すこしだけ入れてみない？`, mood: "worried" });
      else if (saved > 0) out.push({ text: `「${short(g.title)}」の貯金、いいペース！その調子！`, mood: "happy" });
    }
    for (const g of active) {
      const next = (g.steps || []).find((s) => !s.d);
      if (next) out.push({ text: `「${short(g.title)}」の次の一歩は「${short(next.t)}」だね。今日やれそう？`, mood: "normal" });
    }
    if (st.streak >= 2) out.push({ text: `${st.streak}日連続で来てくれてる！続けるのがいちばん強い！`, mood: "happy" });
    const generic = [
      "昨日の自分より、ちょっとだけ強くなろう。",
      "小さな一歩も、一歩は一歩！",
      "迷ったら「なぜやる？」を読み返してみて。",
      "今日できることを、ひとつだけやろう。",
      "きみが頑張るほど、ぼくも大きくなるよ！",
      "休むのも作戦のうち。また明日いこう！",
    ];
    for (const t of generic) out.push({ text: t, mood: "normal" });
    return out;
  }

  const REACT = {
    deposit: (v) => ({ text: `ナイス貯金！${yen(v)}ぶん強くなった！`, mood: "happy" }),
    step: () => ({ text: "ひとつクリア！その調子！", mood: "happy" }),
    add: () => ({ text: "新しい目標だね！いっしょにがんばろう！", mood: "happy" }),
    done: (t) => ({ text: `やったー！！「${short(t)}」達成！！`, mood: "happy" }),
    levelUp: (lv, st) => ({ text: `レベル${lv}になった！${st.label === "たまご" ? "" : `「${st.label}」に育ったよ！`}`, mood: "happy" }),
    daily: (n) => ({ text: n >= 2 ? `おかえり！${n}日連続だね！` : "おかえり！今日もいっしょにがんばろう！", mood: "happy" }),
  };

  window.Buddy = { levelInfo, svg, cheers, REACT, STAGES };
})();

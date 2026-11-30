// 必要なお金の見積もり：質問テンプレートと AI（Claude API）による計算。
// 金額はすべて「目安」。単価を直すときはこのファイルの数字を変える。
(function () {
  "use strict";

  const ceil1000 = (n) => Math.ceil(n / 1000) * 1000;
  const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : d; };

  /* ---------------- 旅行 ---------------- */
  const DEST = [
    // 交通（1人往復）, 宿（1部屋1泊）, 食費（1人1日）, 海外か
    { v: "near",   label: "国内（新幹線・バスで行ける距離）", fare: 20000,  room: 9000,  food: 4500, abroad: false },
    { v: "far",    label: "国内（飛行機の距離：北海道・沖縄など）", fare: 40000, room: 9000, food: 4500, abroad: false },
    { v: "asia",   label: "韓国・台湾・香港",       fare: 50000,  room: 10000, food: 4500, abroad: true },
    { v: "sea",    label: "東南アジア（タイ・ベトナムなど）", fare: 80000, room: 8000, food: 3500, abroad: true },
    { v: "hawaii", label: "ハワイ・グアム",         fare: 140000, room: 30000, food: 11000, abroad: true },
    { v: "na",     label: "アメリカ本土・カナダ",   fare: 180000, room: 25000, food: 10000, abroad: true },
    { v: "eu",     label: "ヨーロッパ",             fare: 200000, room: 20000, food: 9000, abroad: true },
    { v: "oce",    label: "オーストラリア・ニュージーランド", fare: 170000, room: 20000, food: 9000, abroad: true },
  ];
  const STYLE = { save: { label: "節約", fare: 0.8, room: 0.6, food: 0.7 }, normal: { label: "ふつう", fare: 1, room: 1, food: 1 }, rich: { label: "ちょっと贅沢", fare: 1.5, room: 2, food: 1.6 } };

  const travel = {
    id: "travel", label: "旅行", match: /旅|旅行|海外|観光|ツアー|ハワイ|ヨーロッパ|京都|沖縄|北海道|世界一周/,
    questions: [
      { id: "dest", label: "行き先は？", kind: "choice", options: DEST.map((d) => [d.v, d.label]), def: "asia" },
      { id: "nights", label: "何泊？", kind: "number", unit: "泊", def: 4, min: 0, max: 60 },
      { id: "people", label: "何人で行く？", kind: "number", unit: "人", def: 1, min: 1, max: 10 },
      { id: "style", label: "旅のスタイルは？", kind: "choice", options: Object.entries(STYLE).map(([k, s]) => [k, s.label]), def: "normal" },
      { id: "passport", label: "パスポートは持っている？（海外のとき）", kind: "choice", options: [["yes", "持っている"], ["no", "持っていない"]], def: "yes" },
    ],
    calc(a) {
      const d = DEST.find((x) => x.v === a.dest) || DEST[0];
      const s = STYLE[a.style] || STYLE.normal;
      const nights = Math.round(num(a.nights, 3)), people = Math.max(1, Math.round(num(a.people, 1)));
      const days = nights + 1, rooms = Math.ceil(people / 2);
      const items = [
        { n: d.abroad ? "航空券（往復）" : "交通費（往復）", a: d.fare * s.fare * people },
        { n: `宿泊（${nights}泊・${rooms}部屋）`, a: d.room * s.room * nights * rooms },
        { n: `食費（${days}日）`, a: d.food * s.food * days * people },
        { n: "現地の移動・観光", a: d.food * 0.7 * s.food * days * people },
        { n: "おみやげ", a: (d.abroad ? 15000 : 8000) * s.food * people },
      ];
      if (d.abroad) {
        items.push({ n: "海外旅行保険", a: (3000 + 600 * days) * people });
        items.push({ n: "スマホ通信（eSIMなど）", a: 700 * days * people });
        if (a.passport === "no") items.push({ n: "パスポート申請（10年）", a: 16300 * people });
      }
      const sub = items.reduce((t, x) => t + x.a, 0);
      items.push({ n: "予備費（10%）", a: sub * 0.1 });
      return { items: items.map((x) => ({ n: x.n, a: ceil1000(x.a) })), notes: "航空券や宿は時期（連休・夏休み）で大きく変わります。予約サイトで実際の値段を見て内訳を直してください。" };
    },
  };

  /* ---------------- 起業・副業 ---------------- */
  const BIZ = {
    net:    { label: "ネット・スキル系（デザイン・プログラミング・ライターなど）", setup: 150000, setupName: "パソコン・ソフト・機材", stock: 0, ad: 50000 },
    ec:     { label: "物販・ネットショップ",           setup: 100000, setupName: "撮影機材・梱包資材など", stock: 300000, ad: 100000 },
    food:   { label: "飲食店",                         setup: 5000000, setupName: "内装・厨房設備", stock: 300000, ad: 300000 },
    salon:  { label: "美容・サロン",                   setup: 2500000, setupName: "内装・施術設備", stock: 200000, ad: 200000 },
    school: { label: "教室・コーチング・講師",         setup: 200000, setupName: "教材・機材", stock: 0, ad: 100000 },
    other:  { label: "その他",                         setup: 300000, setupName: "設備・道具", stock: 100000, ad: 100000 },
  };
  const biz = {
    id: "biz", label: "起業・副業", match: /起業|副業|開業|独立|会社|事業|お店|店を|カフェ|サロン|フリーランス|ネットショップ/,
    questions: [
      { id: "type", label: "どんな仕事？", kind: "choice", options: Object.entries(BIZ).map(([k, b]) => [k, b.label]), def: "net" },
      { id: "place", label: "働く場所は？", kind: "choice", options: [["home", "自宅・オンライン"], ["share", "シェアオフィス・レンタルスペース"], ["shop", "店舗・事務所を借りる"]], def: "home" },
      { id: "rent", label: "借りる場合の家賃（月）", kind: "number", unit: "円", def: 150000, min: 0, showIf: (a) => a.place === "shop" },
      { id: "form", label: "形は？", kind: "choice", options: [["sole", "個人事業主（開業届だけ）"], ["godo", "合同会社をつくる"], ["kk", "株式会社をつくる"]], def: "sole" },
      { id: "months", label: "収入がゼロでも暮らせるように、生活費を何か月分ためておく？", kind: "choice", options: [["0", "いらない（副業・今の仕事を続ける）"], ["3", "3か月分"], ["6", "6か月分"], ["12", "1年分"]], def: "0" },
      { id: "living", label: "1か月の生活費", kind: "number", unit: "円", def: 150000, min: 0, showIf: (a) => a.months !== "0" },
    ],
    calc(a) {
      const b = BIZ[a.type] || BIZ.other;
      const items = [];
      if (a.form === "kk") items.push({ n: "株式会社の設立費用（登録免許税・定款など）", a: 250000 });
      if (a.form === "godo") items.push({ n: "合同会社の設立費用（登録免許税など）", a: 100000 });
      items.push({ n: b.setupName, a: b.setup });
      if (b.stock) items.push({ n: "最初の仕入れ・材料", a: b.stock });
      items.push({ n: "ホームページ・広告・名刺", a: b.ad });
      let monthly = 20000;
      if (a.place === "share") { items.push({ n: "シェアオフィス入会金", a: 20000 }); monthly += 30000; }
      if (a.place === "shop") {
        const rent = num(a.rent, 150000);
        items.push({ n: "物件の取得費（保証金・礼金・仲介手数料）", a: rent * 10 });
        monthly += rent + 50000;
      }
      items.push({ n: "運転資金（経費3か月分）", a: monthly * 3 });
      const m = Number(a.months) || 0;
      if (m) items.push({ n: `生活費（${m}か月分）`, a: num(a.living, 150000) * m });
      const sub = items.reduce((t, x) => t + x.a, 0);
      items.push({ n: "予備費（10%）", a: sub * 0.1 });
      return { items: items.map((x) => ({ n: x.n, a: ceil1000(x.a) })), notes: "業種や地域で大きく変わります。店舗の場合は、創業融資（日本政策金融公庫など）で一部を借りる方法もあります。" };
    },
  };

  /* ---------------- 車の購入 ---------------- */
  const CAR = {
    kei:     { label: "軽自動車",               new: 1800000, used: 800000 },
    compact: { label: "コンパクトカー",         new: 2300000, used: 1000000 },
    sedan:   { label: "セダン・普通車",         new: 3200000, used: 1400000 },
    suv:     { label: "ミニバン・SUV",          new: 3600000, used: 1800000 },
  };
  const car = {
    id: "car", label: "車の購入", match: /車|クルマ|くるま|自動車|マイカー|納車/,
    questions: [
      { id: "kind", label: "どんな車？", kind: "choice", options: Object.entries(CAR).map(([k, c]) => [k, c.label]), def: "compact" },
      { id: "cond", label: "新車？中古車？", kind: "choice", options: [["new", "新車"], ["used", "中古車"]], def: "used" },
      { id: "price", label: "車の値段がわかっていれば（空欄なら目安で計算）", kind: "number", unit: "円", def: "", min: 0, optional: true },
      { id: "pay", label: "払い方は？", kind: "choice", options: [["cash", "一括で払う"], ["loan", "ローン（頭金と諸費用だけ貯める）"]], def: "cash" },
      { id: "down", label: "頭金は車の値段の何割？", kind: "choice", options: [["1", "1割"], ["2", "2割"], ["3", "3割"], ["5", "5割"]], def: "2", showIf: (a) => a.pay === "loan" },
      { id: "age", label: "運転する人の年齢", kind: "choice", options: [["young", "20代前半"], ["mid", "25〜34歳"], ["adult", "35歳以上"]], def: "mid" },
      { id: "parking", label: "駐車場は？", kind: "choice", options: [["have", "家にある"], ["rent", "借りる"]], def: "have" },
      { id: "pfee", label: "駐車場代（月）", kind: "number", unit: "円", def: 12000, min: 0, showIf: (a) => a.parking === "rent" },
    ],
    calc(a) {
      const c = CAR[a.kind] || CAR.compact;
      const isNew = a.cond === "new";
      const price = num(a.price, 0) || (isNew ? c.new : c.used);
      const items = [];
      let loanNote = "";
      if (a.pay === "loan") {
        const r = (Number(a.down) || 2) / 10;
        items.push({ n: `頭金（車両の${Math.round(r * 10)}割）`, a: price * r });
        loanNote = `ローンで借りる額は約${Math.round(price * (1 - r)).toLocaleString("ja-JP")}円です（毎月の返済は貯める額に含めていません）。`;
      } else items.push({ n: "車両本体", a: price });
      items.push({ n: "諸費用（税金・登録・リサイクル料など）", a: price * (isNew ? 0.1 : 0.15) + (a.kind === "kei" ? 30000 : 60000) });
      items.push({ n: "任意保険（1年分）", a: { young: 160000, mid: 90000, adult: 60000 }[a.age] || 90000 });
      items.push({ n: isNew ? "オプション（ドラレコ・ETC・マットなど）" : "ドラレコ・ETCなど", a: isNew ? 150000 : 50000 });
      if (a.parking === "rent") items.push({ n: "駐車場の初期費用（敷金・初月分）", a: num(a.pfee, 12000) * 3 });
      const sub = items.reduce((t, x) => t + x.a, 0);
      items.push({ n: "予備費（5%）", a: sub * 0.05 });
      return { items: items.map((x) => ({ n: x.n, a: ceil1000(x.a) })), notes: (loanNote ? loanNote + " " : "") + "車検・ガソリン代など乗り始めてからの費用は含めていません。" };
    },
  };

  const TEMPLATES = [travel, biz, car];
  function guess(title) { const t = String(title || ""); const hit = TEMPLATES.find((x) => x.match.test(t)); return hit ? hit.id : null; }

  /* ---------------- AI（Claude API） ---------------- */
  const KEY = "tsuyoku-anthropic-key";
  const MODEL = "claude-opus-5-5";
  const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm";
  const getKey = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  const setKey = (k) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch (e) {} };

  let sdk = null;
  async function client() {
    const key = getKey();
    if (!key) throw { code: "no_key" };
    if (!navigator.onLine) throw { code: "offline" };
    if (!sdk) {
      try { sdk = await import(SDK_URL); } catch (e) { throw { code: "offline" }; }
    }
    const Anthropic = sdk.default;
    return { Anthropic, c: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1 }) };
  }

  const SYSTEM = [
    "あなたは、日本に住む人が自分の目標（やりたいこと）を達成するために必要なお金を見積もる手伝いをします。",
    "金額はすべて日本円で、2026年ごろの一般的な相場をもとにした目安にします。最新の値段を調べることはできないので、無理に細かくせず、ふつうの人が貯金の目標にできる現実的な金額にしてください。",
    "回答はすべてやさしい日本語で書いてください。",
  ].join("\n");

  const Q_SCHEMA = {
    type: "object",
    properties: {
      questions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            label: { type: "string" },
            kind: { type: "string", enum: ["choice", "number", "text"] },
            options: { type: "array", items: { type: "string" } },
            unit: { type: "string" },
          },
          required: ["id", "label", "kind", "options", "unit"],
          additionalProperties: false,
        },
      },
    },
    required: ["questions"],
    additionalProperties: false,
  };
  const R_SCHEMA = {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: { name: { type: "string" }, amount: { type: "integer" } },
          required: ["name", "amount"],
          additionalProperties: false,
        },
      },
      notes: { type: "string" },
    },
    required: ["items", "notes"],
    additionalProperties: false,
  };

  function goalText(g) {
    return `目標：${g.title}\n期限：${g.deadline || "未定"}${g.why ? `\nやる理由：${g.why}` : ""}`;
  }

  async function ask(schema, prompt, signal) {
    const { Anthropic, c } = await client();
    let res;
    try {
      res = await c.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        system: SYSTEM,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium", format: { type: "json_schema", schema } },
        messages: [{ role: "user", content: prompt }],
      }, { signal });
    } catch (e) {
      if (e instanceof Anthropic.APIUserAbortError) throw { code: "aborted" };
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw { code: "bad_key" };
      if (e instanceof Anthropic.RateLimitError) throw { code: "rate_limited" };
      if (e instanceof Anthropic.BadRequestError && /credit|billing|balance/i.test(e.message || "")) throw { code: "no_credit" };
      if (e instanceof Anthropic.APIConnectionError) throw { code: "offline" };
      throw { code: "api_error", message: e && e.message };
    }
    if (res.stop_reason === "refusal") throw { code: "refusal" };
    if (res.stop_reason === "max_tokens") throw { code: "api_error" };
    const text = (res.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    try { return JSON.parse(text); } catch (e) { throw { code: "api_error" }; }
  }

  async function aiQuestions(g, signal) {
    const out = await ask(Q_SCHEMA, `${goalText(g)}\n\nこの目標に必要なお金を見積もるために、本人に聞くべき質問を2〜4個作ってください。\n- 金額が大きく変わる点だけを聞く（例：場所、規模、人数、新品か中古か）\n- kind が choice のときは options に3〜5個の短い選択肢を入れる。number や text のときは options を空にする\n- unit は number のときの単位（例：円、人、か月）。それ以外は空文字\n- id は英小文字の短い名前`, signal);
    const qs = (out.questions || []).slice(0, 5).map((q, i) => ({
      id: String(q.id || "q" + i).replace(/[^a-z0-9_]/gi, "") || "q" + i,
      label: String(q.label || ""), kind: ["choice", "number", "text"].includes(q.kind) ? q.kind : "text",
      options: q.kind === "choice" ? (q.options || []).slice(0, 8).map((o) => [String(o), String(o)]) : [],
      unit: String(q.unit || ""), def: q.kind === "choice" && q.options && q.options[0] ? String(q.options[0]) : "",
    }));
    if (!qs.length) throw { code: "api_error" };
    return qs;
  }

  async function aiEstimate(g, questions, answers, signal) {
    const qa = questions.map((q) => `- ${q.label}：${answers[q.id] === "" || answers[q.id] == null ? "（未回答）" : answers[q.id]}${q.unit && answers[q.id] !== "" ? q.unit : ""}`).join("\n");
    const out = await ask(R_SCHEMA, `${goalText(g)}\n\n本人の回答：\n${qa}\n\nこの目標を達成するまでに貯めておくべきお金の内訳を、3〜10項目で出してください。\n- amount は円の整数。1000円単位に丸める\n- 最後に「予備費」を1項目入れる\n- notes には、金額が大きく変わる条件や、実際の値段を確かめる方法を1〜2文で書く`, signal);
    const items = (out.items || []).slice(0, 15).map((x) => ({ n: String(x.name || "").slice(0, 60), a: Math.max(0, Math.round(Number(x.amount) || 0)) })).filter((x) => x.n);
    if (!items.length) throw { code: "api_error" };
    return { items, notes: String(out.notes || "") };
  }

  const ERR = {
    no_key: "AIを使うには、画面下の「AIの設定」でAPIキーを入れてください。",
    bad_key: "APIキーが正しくないようです。「AIの設定」で入れ直してください。",
    no_credit: "APIの残高が足りないようです。Anthropicのコンソールでクレジットを確認してください。",
    rate_limited: "AIが混み合っています。1分ほど待ってからもう一度試してください。",
    offline: "ネットにつながっていません。つながってからもう一度試してください。",
    refusal: "この目標はAIで計算できませんでした。テンプレートか内訳の手入力を使ってください。",
    api_error: "AIの計算に失敗しました。もう一度試してください。",
  };
  const errorText = (e) => ERR[e && e.code] || ERR.api_error;

  window.Estimate = { TEMPLATES, guess, getKey, setKey, aiQuestions, aiEstimate, errorText, MODEL };
})();

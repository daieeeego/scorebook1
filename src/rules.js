/* ------------------------------------------------------------------
   ルールエンジン（純粋関数のみ）
   盤面は保存せず、イベント列を畳み込んで導出する

   要件定義 v0.2 §6.1 / §6.3 に対応。
   選手交代を入れるため lineup を背番号の配列から
   LineupSlot { order, entries[] } へ拡張している。
------------------------------------------------------------------ */

import { notationOf, NOTATIONS, LEGACY_NOTATION, scoreMark } from "./notation.js";

/* 守備位置の呼び名。記法規約 §3 のカタカナ表記を使う。
   漢字1文字（投・捕・一…）は野球経験の浅い記録者に読み取りづらいため、
   現場で使われている呼び名に合わせる（§12.3） */
export const POS = {
  1: "ピッチャー", 2: "キャッチャー", 3: "ファースト", 4: "セカンド", 5: "サード",
  6: "ショート", 7: "レフト", 8: "センター", 9: "ライト",
};
export const POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/* 守備位置の「間」を抜けた打球。記法規約 §3 は番号を `.` で結ぶ（`7.8` = 左中間）。
   イベントには zone に小さい方、zone2 に大きい方を入れて紙と同じ順に並べる。
   間に落ちた打球は誰も正面で捕っていないため、関与順（6-3 など）は導出しない */
export const GAPS = [
  { a: 5, b: 6, l: "三遊間" },
  { a: 4, b: 6, l: "二遊間" },
  { a: 3, b: 4, l: "一二塁間" },
  { a: 7, b: 8, l: "左中間" },
  { a: 8, b: 9, l: "右中間" },
];
const GAP_LABEL = new Map(GAPS.map((g) => [`${g.a}.${g.b}`, g.l]));

/** 打球方向の呼び名。間なら「左中間」、単独なら「センター」 */
export function zoneName(zone, zone2) {
  if (zone == null) return "";
  if (zone2 == null) return POS[zone] || "";
  const [a, b] = zone < zone2 ? [zone, zone2] : [zone2, zone];
  return GAP_LABEL.get(`${a}.${b}`) || `${POS[a]}${POS[b]}の間`;
}

/** 記法規約 §3 の書き方。`8` または `7.8` */
export function zoneNotation(zone, zone2) {
  if (zone == null) return "";
  if (zone2 == null) return String(zone);
  const [a, b] = zone < zone2 ? [zone, zone2] : [zone2, zone];
  return `${a}.${b}`;
}

/* 打球の性質。記法規約 §4 の補助線（ゴロ＝下に凵／フライ＝上に⌐／ライナー＝上に横線）。
   ゴロアウトなどは結果の名前が性質を兼ねるが、安打や長打は名前に性質が入らないので
   別に持たないと紙と同じ記号が書けない */
export const BATTED_KINDS = [
  { k: "ゴロ", l: "ゴロ" },
  { k: "フライ", l: "フライ" },
  { k: "ライナー", l: "ライナー" },
];
/* 性質を名前に含まない打者結果。これらだけ打球の性質を聞く */
const BATTED_ASKS = new Set(["安打", "二塁打", "三塁打", "本塁打", "ランニングホームラン", "失策で出塁"]);
export const asksBatted = (result) => BATTED_ASKS.has(result);
export const BASE = ["一塁", "二塁", "三塁", "本塁"];
export const SIDES = ["away", "home"];

export const HOLD_PRESETS = [
  "守備が混乱した",
  "ランナーがどこまで行ったか不明",
  "審判の判定が不明",
  "打球の落下点が見えず",
  "映像で確認する",
];

/* 投球結果。k = 保存する名称 / l = 画面表示（記法規約 §2 の語）
   見逃しと空振りを分けるのは、三振を K（見逃し三振）と SO（空振り三振）に
   書き分けるために最後の投球の種別が要るため（記法規約 §5） */
export const PITCH_OPTIONS = [
  { k: "ボール", l: "ボール" },
  { k: "見逃し", l: "見逃しストライク" },
  { k: "空振り", l: "空振り" },
  { k: "ファール", l: "ファール" },
];

const isStrike = (r) => r === "見逃し" || r === "空振り" || r === "ストライク";
const isFoul = (r) => r === "ファール" || r === "ファウル";

/* k = 保存する名称 / l = 画面表示（記法規約 §7 の語） */
export const RUNNER_REASONS = [
  /* 打者の打球で走者がさらに進んだ場合。打席結果は走者の進塁を固定で導出する
     （単打なら一塁走者は二塁まで等）が、学童では余分に進むことが普通に起きる。
     打席結果の直後に記録されたものは、その打者の打球によるものとみなす */
  { k: "打球で進塁", l: "打球で進塁", out: false },
  { k: "盗塁", l: "盗塁", out: false },
  { k: "暴投", l: "ワイルドピッチ", out: false },
  { k: "捕逸", l: "パスボール", out: false },
  { k: "けん制の悪送球", l: "けん制の悪送球", out: false },
  { k: "盗塁失敗", l: "盗塁アウト", out: true },
  { k: "けん制でアウト", l: "けん制でタッチアウト", out: true },
];

/* 走者側の「詳細」。記法規約 §7 のうち頻度が低いもの */
export const RUNNER_DETAIL = [
  { k: "ボーク", l: "ボーク", out: false },
  { k: "フォースアウト", l: "フォースアウト", out: true },
  { k: "タッチアウト", l: "タッチアウト", out: true },
  { k: "守備妨害", l: "守備妨害", out: true },
  { k: "走塁妨害", l: "走塁妨害", out: false },
];

/* 送球が捕手から始まる理由。盗塁アウトは捕手の送球で刺すため、
   送球の順の初期値に捕手を入れておく。挟殺（ランダウン）は投手や内野手から
   始まることもあるので、初期値は消して組み直せるようにしてある */
export const CATCHER_FIRST = new Set(["盗塁失敗"]);

/* 送球が絡む進塁。紙は走者のマスにも `9E`（右翼手の失策で進塁）や
   `2ET-3`（捕手の高投）を残すので、アウトでなくても送球の順を聞く。
   盗塁・暴投・捕逸・ボークは送球が絡まないため聞かない */
export const THROW_ADVANCE = new Set(["打球で進塁", "けん制の悪送球"]);

/* 投球と同時に起きる走者のプレー。紙は必ずその1球も書く。
   投球を別に押させると押し忘れて投球数が落ちるので、走者の入力に組み込む。

   ボークを入れているのは、全軟連の「学童部(小学生)の投球数制限について」（2020年、
   競技者必携改正）が「ボークにかかわらず投球したものは、投球数に数える」と
   定めているため。投球を伴わないボークもあるので、数えるかどうかはその場で選ぶ。
   けん制は同じ文書の「牽制球や送球とみなされるものは投球数としない」ため入れない。

   盗塁・盗塁失敗・暴投・捕逸は条文に名指しがない。いずれも投球を伴うプレーなので、
   「投球したものは数える」の原則から数えている */
export const ON_PITCH_REASONS = new Set(["盗塁", "盗塁失敗", "暴投", "捕逸", "ボーク"]);

/* 投球に乗って進んだ走者のプレー。紙は記号のあとに「その打席の何球目か」を書く
   （`S2(2)` = 2番バッターの2球目に盗塁、`PS3(8)`、`WP4(6)`）。
   投球も走者も同じイベント列に並んでいるので、順番から数えれば出る。追加入力は要らない */
const PITCH_NTH = new Set(["盗塁", "暴投", "捕逸"]);

/* 学童部の投球数制限。競技に関する連盟特別規則《学童部（女子共）》
   「7 学童部の投球数制限について」①（2026年シーズン時点）。
   1試合かつ1日の投球数は70球以内、4年生以下は60球以内。

   同 ④ で2026年シーズンから1週間210球以内（4年生以下180球以内）も加わったが、
   試合をまたいだ集計はできないため出していない（FR-15／FR-16 が前提）。

   学年はメンバー表に書かないため、選手マスタから拾う。分からないときは
   上限を出さない。70球と決め打つと、4年生以下の選手で10球ぶん甘くなる */
export const GRADES = [1, 2, 3, 4, 5, 6];
export const pitchLimit = (grade) => (grade == null ? null : grade <= 4 ? 60 : 70);

/* 投球を伴わない打者結果。申告敬遠は1球も投げないので投球数に数えない。
   投げて歩かせた場合は1球ずつ入力されるため、ここで数えると二重になる */
const NO_PITCH_RESULT = new Set(["敬遠四球"]);

/* 2つ以上進むことがある理由。盗塁は1つずつなので含めない */
const MULTI_BASE_REASONS = new Set(["打球で進塁", "暴投", "捕逸", "けん制の悪送球"]);

export const RUNNER_DETAIL_KEYS = new Set(RUNNER_DETAIL.map((r) => r.k));

/* 学童では打球位置と結果の対応が一般論どおりにならないため、
   ゾーンによって選択肢を出し分けない。全ゾーンで同じ配置に固定し、
   記録者が位置で覚えられるようにする（§12.2）。
   k = 記録上の名称 / l = 画面表示（野球用語を使わない §12.3） */
export const RESULT_GROUPS = [
  {
    label: "出塁", tone: "ghost",
    items: [
      { k: "安打", l: "ヒット" },
      { k: "二塁打", l: "ツーベース" },
      { k: "三塁打", l: "スリーベース" },
      { k: "本塁打", l: "ホームラン" },
      { k: "失策で出塁", l: "エラー" },
    ],
  },
  {
    label: "アウト", tone: "ghost",
    items: [
      { k: "ゴロアウト", l: "ゴロ" },
      { k: "フライアウト", l: "フライ" },
      { k: "ライナーアウト", l: "ライナー" },
    ],
  },
  {
    label: "その他", tone: "warn",
    items: [
      { k: "野手選択", l: "フィルダースチョイス" },
    ],
  },
];

/* 「詳細」の先に置く選択肢。記法規約 §5／§6 のうち、
   よく出る10種（RESULT_GROUPS）に入っていないもの。
   頻度が低いものを1階層下げ、よく出るプレーのタップ数を増やさない */
export const DETAIL_GROUPS = [
  {
    label: "出塁", tone: "ghost",
    items: [
      { k: "バントヒット", l: "バントヒット" },
      { k: "テキサスヒット", l: "テキサスヒット" },
      { k: "ランニングホームラン", l: "ランニングホームラン" },
    ],
  },
  {
    label: "エラーの種類", tone: "ghost",
    items: [
      { k: "ゴロエラー", l: "ゴロエラー" },
      { k: "フライエラー", l: "フライエラー（落球）" },
      { k: "悪送球（高投）", l: "悪送球（高投）" },
      { k: "悪送球（低投）", l: "悪送球（低投）" },
    ],
  },
  {
    label: "アウト", tone: "ghost",
    items: [
      { k: "犠牲フライ", l: "犠牲フライ" },
      { k: "犠牲バント", l: "犠牲バント" },
      { k: "ファールフライ", l: "ファールフライ" },
      { k: "インフィールドフライ", l: "インフィールドフライ" },
      { k: "トリプルプレー", l: "トリプルプレー" },
    ],
  },
  {
    label: "その他", tone: "warn",
    items: [
      { k: "保留", l: "あとで決める" },
    ],
  },
];

/* 打球を伴わない打席結果。打球方向を選ばせないため、
   「打った」ではなく投球画面から直接入る（記法規約 §5／§6） */
export const NO_BALL_GROUPS = [
  {
    label: "出塁", tone: "ghost",
    items: [
      { k: "死球", l: "死球" },
      { k: "敬遠四球", l: "敬遠四球" },
      { k: "振り逃げ", l: "振り逃げ" },
      { k: "打撃妨害", l: "打撃妨害" },
      { k: "走塁妨害", l: "走塁妨害" },
    ],
  },
  {
    label: "アウト", tone: "ghost",
    items: [
      { k: "3バント失敗", l: "3バント失敗" },
    ],
  },
];

export const DETAIL_KEYS = new Set(DETAIL_GROUPS.flatMap((g) => g.items.map((i) => i.k)));
export const NO_BALL_KEYS = new Set(NO_BALL_GROUPS.flatMap((g) => g.items.map((i) => i.k)));

/* 盤面への効き方が同じものをまとめる。記号は違っても導出は共通 */
const HR_LIKE = new Set(["本塁打", "ランニングホームラン"]);
const HIT_LIKE = new Set(["安打", "バントヒット", "テキサスヒット"]);
const ERROR_LIKE = new Set(["失策で出塁", "ゴロエラー", "フライエラー", "悪送球（高投）", "悪送球（低投）"]);
/* 打者が一塁を与えられ、詰まっている走者だけが押し出される */
const PUSH_LIKE = new Set(["死球", "敬遠四球", "打撃妨害", "走塁妨害", "振り逃げ"]);
/* 打者だけがアウトになり、走者は動かない */
const BATTER_OUT_ONLY = new Set(["ファールフライ", "インフィールドフライ", "3バント失敗"]);
/* 打球ではないため、打球方向を記録しない */
const NO_ZONE = new Set(["死球", "敬遠四球", "打撃妨害", "走塁妨害", "振り逃げ", "3バント失敗"]);

/* 塁の記号（記法規約 §3）。野手が自分でベースを踏んでアウトにしたときに添える。
   `3A` = 一塁手が捕って一塁を踏む。`3-1`（カバーの投手へ送球）とは別のプレー */
export const BASE_TAGS = [
  { k: "A", l: "一塁" }, { k: "B", l: "二塁" }, { k: "C", l: "三塁" }, { k: "D", l: "本塁" },
];

/** 守備の関与順を記法規約 §3 の形に組み立てる。
    `6-3` / `5E-3`（サードのエラーから一塁へ） / `6ET-3`（悪送球・高投） / `3A`（ベース踏）
    notation を渡すと、悪送球の添え字と塁の記号をその記法に変える（FR-53）。
    渡さなければ例1のまま（記録の行など、記法を選ぶ前から出している文字） */
export function fieldersNotation(seq, notation = NOTATIONS[LEGACY_NOTATION]) {
  if (!seq || !seq.f || !seq.f.length) return "";
  const ek = (k) => (k ? (notation.errorKind[k] != null ? notation.errorKind[k] : k) : "");
  const line = seq.f
    .map((n, i) => (i === seq.errorAt ? `${n}E${ek(seq.kind)}` : String(n)))
    .join("-");
  const base = seq.base ? (notation.baseTag[seq.base] != null ? notation.baseTag[seq.base] : seq.base) : "";
  return line + base;
}

/* エラーの種類 → 記法規約 §6 の添え字 */
const ERROR_KIND = { "悪送球（高投）": "T", "悪送球（低投）": "⊥" };
/* 一塁へ送球して打者を処理する打球 */
const TO_FIRST = new Set(["ゴロアウト", "犠牲バント", "野手選択", "ゴロエラー", "悪送球（高投）", "悪送球（低投）"]);

/** 指定がないときの関与順。内野ゴロは送球先が一塁に決まるため導出できる。
    併殺の中継や `1-3E`（受け手のエラー）は決まらないので、明示が要る */
export function defaultFielders(zone, result, moves) {
  if (zone == null) return { f: [], errorAt: null, kind: "" };
  const isError = ERROR_LIKE.has(result);
  const errorAt = isError ? 0 : null;
  const kind = ERROR_KIND[result] || "";
  if (!TO_FIRST.has(result) || zone === 3) return { f: [zone], errorAt, kind };
  const batter = (moves || []).find((m) => m.from === -1);
  /* 打者が一塁でアウト、またはエラーで一塁へ達した＝一塁への送球があった */
  if (isError || (batter && batter.to === -1)) return { f: [zone, 3], errorAt, kind };
  return { f: [zone], errorAt, kind };
}

/** イベントに指定があればそれを、無ければ導出したものを返す。
    守備位置の間を抜けた打球（zone2 あり）は正面で捕った者がいないので導出しない */
export const fieldersOf = (e) =>
  (e.fielders && e.fielders.length
    ? { f: e.fielders, errorAt: e.errorAt == null ? null : e.errorAt, kind: e.errorKind || "", base: e.touch || "" }
    : e.zone2 != null
      ? { f: [], errorAt: null, kind: "" }
      : defaultFielders(e.zone, e.result, e.moves));

export const isHitLike = (r) => HIT_LIKE.has(r);
export const isErrorLike = (r) => ERROR_LIKE.has(r);
export const needsZone = (r) => !NO_ZONE.has(r);

/* 保留の確定で選べる結果。「保留」自体は選べない */
export const RESOLVABLE = [...RESULT_GROUPS, ...DETAIL_GROUPS, ...NO_BALL_GROUPS]
  .map((g) => ({ ...g, items: g.items.filter((i) => i.k !== "保留") }))
  .filter((g) => g.items.length);

/* ---------------- 選手の識別 ----------------
   氏名を登録しない運用（§12 / FR-14）のため、
   背番号がそのままチーム内の識別子になる */

export const pid = (side, uniformNumber) => `${side}#${String(uniformNumber).trim()}`;
export const uniformOf = (playerId) => (playerId ? playerId.split("#")[1] : "");
export const sideOf = (playerId) => (playerId ? playerId.split("#")[0] : null);

/* ---------------- 打順の参照 ---------------- */

/** その枠でいま出場している選手。退いた選手は exitedAtSeq が入る */
export const activeEntry = (slot) => {
  for (let i = slot.entries.length - 1; i >= 0; i--) {
    if (slot.entries[i].exitedAtSeq == null) return slot.entries[i];
  }
  return null;
};

export const activeEntries = (s, side) =>
  s.lineup[side].map(activeEntry).filter(Boolean);

export const batKey = (s) => (s.isTop ? "away" : "home");
export const fieldKey = (s) => (s.isTop ? "home" : "away");
export const batterOrder = (s) => s.order[batKey(s)] + 1;

export const batterEntry = (s) => activeEntry(s.lineup[batKey(s)][s.order[batKey(s)]]);
export const batterId = (s) => (batterEntry(s) ? batterEntry(s).playerId : null);
export const batterNum = (s) => uniformOf(batterId(s));

/** 守備位置1についている選手。投球数はこの単位で数える（FR-19） */
export const pitcherIdOf = (s, side) => {
  const e = activeEntries(s, side).find((x) => x.position === 1);
  return e ? e.playerId : null;
};
export const pitcherId = (s) => pitcherIdOf(s, fieldKey(s));

export const halfKey = (inning, isTop) => `${inning}${isTop ? "表" : "裏"}`;

/* ---------------- 初期状態 ---------------- */

const cloneLineup = (slots) =>
  slots.map((sl) => ({ order: sl.order, entries: sl.entries.map((e) => ({ ...e })) }));

export const initialState = (setup) => ({
  inning: 1,
  isTop: true,
  outs: 0,
  bases: [null, null, null],
  balls: 0,
  strikes: 0,
  order: { away: 0, home: 0 },
  score: { away: 0, home: 0 },
  lineup: { away: cloneLineup(setup.lineup.away), home: cloneLineup(setup.lineup.home) },
  pitchCount: {},          // playerId -> 投球数（FR-19）
  pitchHalves: {},         // playerId -> 投球したハーフイニング（投球回）
  halves: {},              // playerId -> ["1表", ...]（FR-21）
  leftOnBase: {},          // "1裏" -> [playerId]（残塁 ℓ）
  lobCount: {},            // playerId -> 残塁の回数
  plateAppearances: {},
  log: [],
  /* 訂正（FR-36）のあと、盤面と合わなくなって反映できなかった記録。
     黙って捨てると訂正の副作用に気づけないため、画面で知らせる（§12.9） */
  issues: [],
  seq: 0,
  setup,
});

const cl = (s) => ({
  ...s,
  bases: [...s.bases],
  order: { ...s.order },
  score: { ...s.score },
  lineup: { away: cloneLineup(s.lineup.away), home: cloneLineup(s.lineup.home) },
  pitchCount: { ...s.pitchCount },
  pitchHalves: { ...s.pitchHalves },
  halves: { ...s.halves },
  leftOnBase: { ...s.leftOnBase },
  lobCount: { ...s.lobCount },
  plateAppearances: { ...s.plateAppearances },
  log: [...s.log],
  issues: [...(s.issues || [])],
});

/* ---------------- 内部ヘルパ ---------------- */

function push(s, text, opt = {}) {
  s.log.push({
    seq: s.seq,
    src: opt.src != null ? opt.src : null,   // 元イベントの位置（保留の確定に使う）
    inning: s.inning,
    isTop: s.isTop,
    text,
    kind: opt.kind || "play",                // "play" | "sub"
    pending: !!opt.pending,
  });
}

const tag = (s) => `${s.inning}回${s.isTop ? "表" : "裏"} ${batterOrder(s)}番 #${batterNum(s)}`;

function nextBatter(s) {
  const k = batKey(s);
  s.order[k] = (s.order[k] + 1) % s.lineup[k].length;
  s.balls = 0;
  s.strikes = 0;
}

function endHalf(s) {
  /* 残塁（記法規約 §8 の ℓ）。塁を空にする前に、残っていた走者を記録する */
  const left = s.bases.filter(Boolean);
  if (left.length) {
    const key = halfKey(s.inning, s.isTop);
    s.leftOnBase = { ...s.leftOnBase, [key]: left };
    for (const id of left) s.lobCount = { ...s.lobCount, [id]: (s.lobCount[id] || 0) + 1 };
    push(s, `${s.inning}回${s.isTop ? "表" : "裏"} 残塁 ${left.length}（${left.map((x) => `#${uniformOf(x)}`).join("・")}）`, { kind: "lob" });
  }
  s.outs = 0;
  s.bases = [null, null, null];
  s.balls = 0;
  s.strikes = 0;
  if (s.isTop) s.isTop = false;
  else {
    s.isTop = true;
    s.inning += 1;
  }
}

/** FR-21: そのハーフイニングに出ていた選手を記録する */
function creditHalf(s) {
  const key = halfKey(s.inning, s.isTop);
  const ids = new Set();
  for (const e of activeEntries(s, fieldKey(s))) if (e.position != null) ids.add(e.playerId);
  const b = batterId(s);
  if (b) ids.add(b);
  for (const r of s.bases) if (r) ids.add(r);
  for (const id of ids) {
    const arr = s.halves[id] || [];
    if (!arr.includes(key)) s.halves[id] = [...arr, key];
  }
}

function countPitch(s) {
  const p = pitcherId(s);
  const key = p || `${fieldKey(s)}#投手未設定`;
  s.pitchCount[key] = (s.pitchCount[key] || 0) + 1;
  /* 投球回は出場イニング（FR-21）とは別に数える。投手が打席にも立つため、
     出場イニングを投球回として見せると実際より多くなる */
  const hk = halfKey(s.inning, s.isTop);
  const arr = s.pitchHalves[key] || [];
  if (!arr.includes(hk)) s.pitchHalves[key] = [...arr, hk];
}

/** 押し出し。生還した走者を返す */
function forcePush(s, batter) {
  const b = s.bases;
  if (b[0] == null) { b[0] = batter; return []; }
  if (b[1] == null) { b[1] = b[0]; b[0] = batter; return []; }
  if (b[2] == null) { b[2] = b[1]; b[1] = b[0]; b[0] = batter; return []; }
  const scored = [b[2]];
  s.score[batKey(s)] += 1;
  b[2] = b[1]; b[1] = b[0]; b[0] = batter;
  return scored;
}

/** 得点をログに添える文字列 */
const runsNote = (ids) => (ids.length ? ` ${ids.map((x) => `#${uniformOf(x)}`).join("・")}生還` : "");

/** 全走者を n 塁進める。生還した走者を返す */
function advanceAll(s, n) {
  const scored = [];
  for (let i = 2; i >= 0; i--) {
    if (s.bases[i] != null) {
      const to = i + n;
      const runner = s.bases[i];
      s.bases[i] = null;
      if (to >= 3) { s.score[batKey(s)] += 1; scored.push(runner); }
      else s.bases[to] = runner;
    }
  }
  return scored;
}

/* ---------------- 交代（FR-09 / FR-17） ---------------- */

/** 第1層: 不正な交代を作らせない。問題なければ null */
export function validateSub(s, sub) {
  if (sub.kind === "守備位置変更") {
    const used = new Map();
    for (const m of sub.moves) {
      if (m.position == null) continue;
      if (used.has(m.position)) return `${POS[m.position]} が重複しています`;
      used.set(m.position, m.order);
    }
    return null;
  }

  const slots = s.lineup[sub.side];
  if (!(sub.order >= 1 && sub.order <= slots.length)) return "打順が範囲外です";

  const num = String(sub.num == null ? "" : sub.num).trim();
  if (!num) return "背番号を入力してください";
  const incoming = pid(sub.side, num);

  const outgoing = activeEntry(slots[sub.order - 1]);
  if (outgoing && outgoing.playerId === incoming) return "同じ選手には交代できません";

  for (let i = 0; i < slots.length; i++) {
    if (i === sub.order - 1) continue;
    if (activeEntry(slots[i]) && activeEntry(slots[i]).playerId === incoming) {
      return `#${num} は${i + 1}番で出場中です`;
    }
  }

  /* 一度退いた選手は戻せない。リエントリーは Phase 2（FR-18）*/
  const retired = slots.some((sl) =>
    sl.entries.some((e) => e.playerId === incoming && e.exitedAtSeq != null));
  if (retired) return `#${num} は既に退いています`;

  if (sub.kind === "代走") {
    if (sub.base == null) return "どの塁のランナーかを選んでください";
    if (s.bases[sub.base] == null) return `${BASE[sub.base]}にランナーがいません`;
    if (outgoing && s.bases[sub.base] !== outgoing.playerId) {
      return "そのランナーは選んだ打順の選手ではありません";
    }
  }
  return null;
}

/** その枠の交代が文脈上どれになるかは、記録者に選ばせず導出する（§7.1 第2層） */
export function inferSubKind(s, side, order) {
  const e = activeEntry(s.lineup[side][order - 1]);
  if (!e) return { kind: "守備交代" };
  const base = s.bases.findIndex((b) => b === e.playerId);
  if (base >= 0) return { kind: "代走", base };
  if (batKey(s) === side && batterId(s) === e.playerId) return { kind: "代打" };
  return { kind: "守備交代" };
}

function applySub(s, sub) {
  if (sub.kind === "守備位置変更") {
    const slots = s.lineup[sub.side];
    const changed = [];
    const moved = new Set();
    for (const m of sub.moves) {
      const e = activeEntry(slots[m.order - 1]);
      if (!e || e.position === m.position) continue;
      e.position = m.position;
      moved.add(e.playerId);
      changed.push(`#${uniformOf(e.playerId)}→${m.position == null ? "守備なし" : POS[m.position]}`);
    }
    /* 同じ守備位置に元からいた選手を外す。二人が同じ位置に立っている状態を残すと、
       投球数がどちらに付くかが打順の並び順で決まってしまう */
    for (const m of sub.moves) {
      if (m.position == null) continue;
      for (const other of activeEntries(s, sub.side)) {
        if (moved.has(other.playerId) || other.position !== m.position) continue;
        other.position = null;
        changed.push(`#${uniformOf(other.playerId)}→守備なし`);
      }
    }
    if (changed.length) push(s, `${s.setup.teamName[sub.side]} 守備位置変更（${changed.join("、")}）`, { kind: "sub", src: sub._src });
    return;
  }

  const slot = s.lineup[sub.side][sub.order - 1];
  const outgoing = activeEntry(slot);
  if (outgoing) outgoing.exitedAtSeq = s.seq;

  const incoming = pid(sub.side, sub.num);
  slot.entries.push({
    playerId: incoming,
    position: sub.position == null ? null : sub.position,
    entryType: sub.kind,
    enteredAtSeq: s.seq,
    exitedAtSeq: null,
  });

  /* 同じ守備位置に既にいる選手は守備位置を外す。
     二人が同じポジションに立っている状態を残さないため */
  if (sub.position != null) {
    for (const other of activeEntries(s, sub.side)) {
      if (other.playerId !== incoming && other.position === sub.position) other.position = null;
    }
  }

  /* 代走は塁上の走者そのものを差し替える */
  if (sub.kind === "代走" && sub.base != null && s.bases[sub.base] != null) {
    s.bases[sub.base] = incoming;
  }

  const from = outgoing ? `#${uniformOf(outgoing.playerId)}` : "空き";
  const at = sub.position == null ? "" : `・${POS[sub.position]}`;
  push(s, `${s.setup.teamName[sub.side]} ${sub.order}番 ${from}→#${uniformOf(incoming)}（${sub.kind}${at}）`, { kind: "sub", src: sub._src });
}

/* ---------------- 畳み込み本体 ---------------- */

/** 訂正したイベントから出た記録の行には印を付ける。紙の二重線の代わり */
export function applyEvent(prev, e) {
  const s = applyEventCore(prev, e);
  if (e._amended) {
    for (let i = prev.log.length; i < s.log.length; i++) s.log[i] = { ...s.log[i], amended: true };
  }
  return s;
}

function issue(s, src, text) {
  s.issues.push({ src, inning: s.inning, isTop: s.isTop, text });
}

function applyEventCore(prev, e) {
  const s = cl(prev);
  s.seq = prev.seq + 1;

  if (e.t === "sub") {
    applySub(s, e);
    return s;
  }

  const src = e._src != null ? e._src : null;
  const num = batterId(s);
  const t = tag(s);

  if (e.t === "pitch") {
    creditHalf(s);
    countPitch(s);
    if (e.r === "ボール") {
      s.balls += 1;
      if (s.balls >= 4) {
        const scored = forcePush(s, num);
        s.plateAppearances[num] = (s.plateAppearances[num] || 0) + 1;
        push(s, `${t} 四球${runsNote(scored)}`, { src });
        nextBatter(s);
      }
      return s;
    }
    if (isStrike(e.r)) {
      s.strikes += 1;
      if (s.strikes >= 3) {
        s.outs += 1;
        s.plateAppearances[num] = (s.plateAppearances[num] || 0) + 1;
        /* 記法規約 §5: K = 見逃し三振 / SO = 空振り三振 */
        const kind = e.r === "見逃し" ? "K 見逃し三振"
          : e.r === "空振り" ? "SO 空振り三振"
          : "三振";
        push(s, `${t} ${kind}`, { src });
        nextBatter(s);
        if (s.outs >= 3) endHalf(s);
      }
      return s;
    }
    if (isFoul(e.r) && s.strikes < 2) s.strikes += 1;
    return s;
  }

  if (e.t === "runner") {
    creditHalf(s);

    /* 重盗など、複数の走者が同時に動く場合。走者ごとに入力させると
       押し忘れた分だけ盤面がずれるため、1イベントで全員を進める */
    if (e.from === "all") {
      const scored = advanceAll(s, 1);
      push(s, `${s.inning}回${s.isTop ? "表" : "裏"} ${e.reason}（ランナーが1つ進塁）${runsNote(scored)}`, { src });
      return s;
    }

    const runner = s.bases[e.from];
    if (runner == null) {
      /* ライブの入力では起きない。過去の打席を訂正して、その塁から走者が消えた場合に起きる */
      issue(s, src, `${s.inning}回${s.isTop ? "表" : "裏"} ${e.reason}：${BASE[e.from]}に走者がいないため反映していません`);
      return s;
    }
    const rtag = `${s.inning}回${s.isTop ? "表" : "裏"} #${uniformOf(runner)}`;

    /* ボークは規約上「ランナー1塁進塁」。選んだ走者だけでなく全員が進む */
    if (e.reason === "ボーク") {
      const scored = advanceAll(s, 1);
      push(s, `${s.inning}回${s.isTop ? "表" : "裏"} ボーク（ランナーが1つ進塁）${runsNote(scored)}`, { src });
      return s;
    }

    s.bases[e.from] = null;
    if (e.out) {
      s.outs += 1;
      const via = e.fielders && e.fielders.length ? `（${e.fielders.join("-")}）` : "";
      push(s, `${rtag} ${e.reason}${via}`, { src });
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    const to = e.to != null ? e.to : e.from + 1;
    if (to >= 3) {
      s.score[batKey(s)] += 1;
      push(s, `${rtag} ${e.reason}で生還`, { src });
    } else {
      s.bases[to] = runner;
      push(s, `${rtag} ${e.reason}（${BASE[e.from]}→${BASE[to]}）`, { src });
    }
    return s;
  }

  if (e.t === "inplay") {
    creditHalf(s);
    if (!NO_PITCH_RESULT.has(e.result)) countPitch(s);
    s.plateAppearances[num] = (s.plateAppearances[num] || 0) + 1;
    const where = zoneName(e.zone, e.zone2);
    const r = e.result;
    const mark = e._resolved ? "（確定）" : "";

    /* 走者の行き先が指定されていれば、それを正とする。
       打者結果から進塁を導出する下の分岐は、moves を持たない過去データ用 */
    if (e.moves) {
      const seq = fieldersOf(e);
      const fText = fieldersNotation(seq);
      /* 訂正で前の盤面が変わると、記録したときの行き先と塁上の走者が食い違う。
         行き先の無い走者はその塁に残し、走者のいない塁の行き先は捨てて、どちらも知らせる */
      const before = [...s.bases];
      const named = new Set(e.moves.filter((m) => m.from >= 0).map((m) => m.from));
      const ghost = [...named].filter((i) => before[i] == null);
      const unnamed = [0, 1, 2].filter((i) => before[i] != null && !named.has(i));
      const { scored, out } = applyMoves(s, e.moves, num);
      const lost = [];
      for (const i of unnamed) {
        if (s.bases[i] == null) s.bases[i] = before[i];
        else lost.push(before[i]);
      }
      if (ghost.length || unnamed.length) {
        const parts = [];
        if (unnamed.length) parts.push(`${unnamed.map((i) => `${BASE[i]}ランナー #${uniformOf(before[i])}`).join("・")}の行き先が記録にありません${lost.length ? `（${lost.map((x) => `#${uniformOf(x)}`).join("・")}は塁が埋まっていたため外しました）` : "（その塁に残しました）"}`);
        if (ghost.length) parts.push(`${ghost.map((i) => BASE[i]).join("・")}に走者がいません`);
        issue(s, src, `${t} ${r}：${parts.join("。")}`);
      }
      const outNote = out.length ? ` ${out.map((x) => `#${uniformOf(x)}`).join("・")}アウト` : "";
      const bText = e.batted ? ` ${e.batted}` : "";
      const zoneNote = e.zone == null ? "" : `（${where}${fText && fText !== zoneNotation(e.zone, e.zone2) ? ` ${fText}` : ""}${bText}）`;
      push(s, `${t} ${r}${zoneNote}${outNote}${runsNote(scored)}${e.note ? " — " + e.note : ""}${mark}`,
        { src, pending: r === "保留" && !e._resolved });
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }

    /* --- 詳細（記法規約 §5／§6 の追加分） --- */

    if (PUSH_LIKE.has(r)) {
      const scored = forcePush(s, num);
      push(s, `${t} ${r}${runsNote(scored)}${mark}`, { src });
      nextBatter(s);
      return s;
    }
    if (BATTER_OUT_ONLY.has(r)) {
      s.outs += 1;
      push(s, `${t} ${r}${NO_ZONE.has(r) ? "" : `（${where}）`}${mark}`, { src });
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    if (r === "犠牲フライ") {
      s.outs += 1;
      const third = s.bases[2];
      if (third != null) { s.score[batKey(s)] += 1; s.bases[2] = null; }
      push(s, `${t} 犠牲フライ（△${where}）${third != null ? " 三塁ランナー生還" : ""}${mark}`, { src });
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    if (r === "犠牲バント") {
      s.outs += 1;
      const scored = advanceAll(s, 1);
      push(s, `${t} 犠牲バント（△${where}）${runsNote(scored)}${mark}`, { src });
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    if (r === "トリプルプレー") {
      s.outs += 3;
      push(s, `${t} トリプルプレー（${where}）${mark}`, { src });
      nextBatter(s);
      endHalf(s);
      return s;
    }

    if (HR_LIKE.has(r)) {
      const scored = advanceAll(s, 4);
      s.score[batKey(s)] += 1;
      push(s, `${t} ${r}（${where}方向）${runsNote([...scored, num])}${mark}`, { src });
      nextBatter(s);
      return s;
    }
    if (HIT_LIKE.has(r) || ERROR_LIKE.has(r)) {
      const bk = batKey(s);
      const [r1, r2, r3] = s.bases;
      const scored = [];
      s.bases = [null, null, null];
      if (r3 != null) { s.score[bk] += 1; scored.push(r3); }
      if (r2 != null) {
        if (e.answer === "本塁まで進んだ") { s.score[bk] += 1; scored.push(r2); }
        else if (e.answer === "二塁に留まった" && r1 == null) s.bases[1] = r2;
        else s.bases[2] = r2;
      }
      if (r1 != null) s.bases[1] = r1;
      s.bases[0] = num;
      const note = e.answer === "二塁に留まった" ? "（二塁ランナーは動かず）" : "";
      push(s, `${t} ${r}（${where}）${note}${runsNote(scored)}${mark}`, { src });
      nextBatter(s);
      return s;
    }
    if (r === "二塁打" || r === "三塁打") {
      const n = r === "二塁打" ? 2 : 3;
      const scored = advanceAll(s, n);
      s.bases[n - 1] = num;
      push(s, `${t} ${r}（${where}）${runsNote(scored)}${mark}`, { src });
      nextBatter(s);
      return s;
    }
    if (r === "野手選択") {
      s.outs += 1;
      const lead = s.bases[0] != null ? 0 : s.bases[1] != null ? 1 : s.bases[2] != null ? 2 : -1;
      if (lead >= 0) s.bases[lead] = null;
      s.bases[0] = num;
      push(s, `${t} 野手選択（${where}）${mark}`, { src });
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    if (r === "ゴロアウト" || r === "フライアウト" || r === "ライナーアウト") {
      if (e.answer === "ダブルプレー" || e.answer === "併殺") {
        s.outs += 2;
        s.bases[0] = null;
        push(s, `${t} ダブルプレー（${where}）${mark}`, { src });
      } else if (e.answer === "フォースアウト（二塁）" || e.answer === "二塁でアウト") {
        /* 記法規約 §7: ランナーが FO の場合、打者欄にはゴロ記入のみ。
           打者は出塁するがヒットではなく、野手選択（オールセーフ）でもない */
        s.outs += 1;
        s.bases[0] = num;
        push(s, `${t} ${r}（${where}）／一塁ランナーはフォースアウト（二塁）・バッターは一塁${mark}`, { src });
      } else if (e.answer === "二塁へ進んだ") {
        s.outs += 1;
        const scored = advanceAll(s, 1);
        push(s, `${t} ${r}（${where}）ランナー進塁${runsNote(scored)}${mark}`, { src });
      } else {
        s.outs += 1;
        push(s, `${t} ${r}（${where}）${mark}`, { src });
      }
      nextBatter(s);
      if (s.outs >= 3) endHalf(s);
      return s;
    }
    if (r === "保留") {
      /* 画面の「あとで決める」は行き先を聞かずに記録する。打者を一塁に置くとき、
         一塁の走者を上書きすると確定までその走者が盤面から消えるため、
         詰まっている走者だけ押し出す（確定すれば確定内容で再生し直す） */
      const scored = forcePush(s, num);
      push(s, `${t} ⚠ 保留（${where}）${e.note ? " — " + e.note : ""}${runsNote(scored)}`, { src, pending: true });
      nextBatter(s);
      return s;
    }
  }
  return s;
}

/* ---------------- 保留の確定（FR-08） ----------------
   過去のイベントは書き換えない（§6.1）。確定は追記イベントとして持ち、
   畳み込みの前に「保留」を確定内容へ差し替えた列を作って再生する */

/* ---------------- 途中の打席の訂正（FR-36） ----------------
   確定と同じく追記イベントで持つ（§5.2 案A）。
   { t:"amend", target, event }  対象の打席結果を event に差し替える
   { t:"amend", target, void:true } 対象の記録を再生から外す（訂正で成立しなくなった走者のプレーなど）
   同じ対象に確定・訂正が複数あれば、あとに追記したものが勝つ */

const FIX_TYPES = new Set(["resolve", "amend"]);

export function resolvedEvents(events) {
  const fix = new Map();
  events.forEach((e) => {
    if (!FIX_TYPES.has(e.t) || !(e.target >= 0 && e.target < events.length)) return;
    if (FIX_TYPES.has(events[e.target].t)) return;          // 確定や訂正そのものは対象にしない
    if (e.t === "amend" && !e.void && !(e.event && events[e.target].t === "inplay")) return;
    fix.set(e.target, e);
  });
  const out = [];
  events.forEach((e, i) => {
    if (FIX_TYPES.has(e.t)) return;
    const r = fix.get(i);
    if (!r) out.push({ ...e, _src: i });
    else if (r.t === "resolve") out.push({ ...e, result: r.result, answer: r.answer, _src: i, _resolved: true });
    else if (r.void) return;
    else out.push({ ...r.event, t: "inplay", _src: i, _amended: true });
  });
  return out;
}

/** その記録を訂正できるか。打席結果だけが対象（交代・投球・走者のプレーは対象外） */
export const canAmend = (events, index) =>
  index != null && index >= 0 && index < events.length && events[index].t === "inplay";

/** 訂正画面の初期値に使う、いま効いている打席結果（確定・訂正を反映したもの） */
export function effectiveEvent(events, index) {
  return resolvedEvents(events).find((e) => e._src === index) || null;
}

export const deriveState = (events, setup) =>
  resolvedEvents(events).reduce(applyEvent, initialState(setup));

/** まだ確定していない保留プレー。src は元イベントの位置 */
export const pendingPlays = (state) => state.log.filter((l) => l.pending);

/* ---------------- 質問層（§7.1 第3層） ---------------- */

export function questionFor(state, zone, result) {
  if (result === "ゴロアウト" && state.bases[0] != null && state.outs < 2) {
    return {
      text: "一塁にいたランナーはどうなりましたか",
      options: ["フォースアウト（二塁）", "ダブルプレー", "二塁へ進んだ", "一塁に留まった"],
    };
  }
  if ((HIT_LIKE.has(result) || ERROR_LIKE.has(result)) && state.bases[1] != null) {
    // 一塁にも走者がいる場合、二塁走者は押し出されるため「留まった」は選べない
    const forced = state.bases[0] != null;
    return {
      text: "二塁にいたランナーはどこまで進みましたか",
      options: forced
        ? ["三塁で止まった", "本塁まで進んだ"]
        : ["二塁に留まった", "三塁で止まった", "本塁まで進んだ"],
    };
  }
  return null;
}

/* ---------------- 打球1つに対する走者の行き先 ----------------
   手書きのスコアブックは、打球の記号（打者結果）とは別に、走者ごとの
   行き先をダイヤ図の線で書く。打者結果から進塁を固定で導出していると
   紙と同じ記録にならないため、行き先を moves として持つ。

   from: -1 = 打者 / 0,1,2 = 塁
   to:   -1 = アウト / 0,1,2 = 塁 / 3 = 本塁 */

/** その打席結果でふつう起きる行き先。画面の初期値に使う */
export function defaultMoves(s, result) {
  const b = s.bases;
  const mv = [];
  const on = [2, 1, 0].filter((i) => b[i] != null);   // 先の塁から
  const hold = () => on.forEach((i) => mv.push({ from: i, to: i }));

  if (HR_LIKE.has(result)) { on.forEach((i) => mv.push({ from: i, to: 3 })); mv.push({ from: -1, to: 3 }); return mv; }
  if (result === "三塁打") { on.forEach((i) => mv.push({ from: i, to: 3 })); mv.push({ from: -1, to: 2 }); return mv; }
  if (result === "二塁打") { on.forEach((i) => mv.push({ from: i, to: Math.min(i + 2, 3) })); mv.push({ from: -1, to: 1 }); return mv; }
  if (HIT_LIKE.has(result) || ERROR_LIKE.has(result)) {
    on.forEach((i) => mv.push({ from: i, to: Math.min(i + 1, 3) }));
    mv.push({ from: -1, to: 0 }); return mv;
  }
  if (PUSH_LIKE.has(result) || result === "保留") {
    let j = 0;
    while (j <= 2 && b[j] != null) { mv.push({ from: j, to: j + 1 }); j++; }
    for (let i = j; i <= 2; i++) if (b[i] != null) mv.push({ from: i, to: i });
    mv.push({ from: -1, to: 0 }); return mv;
  }
  if (result === "野手選択") {
    const lead = b[0] != null ? 0 : b[1] != null ? 1 : b[2] != null ? 2 : -1;
    on.forEach((i) => mv.push({ from: i, to: i === lead ? -1 : i }));
    mv.push({ from: -1, to: 0 }); return mv;
  }
  if (result === "犠牲フライ") { on.forEach((i) => mv.push({ from: i, to: i === 2 ? 3 : i })); mv.push({ from: -1, to: -1 }); return mv; }
  if (result === "犠牲バント") { on.forEach((i) => mv.push({ from: i, to: Math.min(i + 1, 3) })); mv.push({ from: -1, to: -1 }); return mv; }
  if (result === "トリプルプレー") {
    on.forEach((i, k) => mv.push({ from: i, to: k < 2 ? -1 : i }));
    mv.push({ from: -1, to: -1 }); return mv;
  }
  hold(); mv.push({ from: -1, to: -1 }); return mv;      // ゴロ・フライ・ライナーなど
}

/** その走者が選べる行き先。塁の重複と逆走を作らせない（§7.1 第1層） */
export function moveOptions(s, from) {
  const opts = [];
  if (from === -1) {
    opts.push({ to: -1, label: "アウト" });
    for (let t = 0; t <= 3; t++) opts.push({ to: t, label: t === 3 ? "本塁（得点）" : `${BASE[t]}` });
    return opts;
  }
  opts.push({ to: from, label: "留まる" });
  for (let t = from + 1; t <= 3; t++) opts.push({ to: t, label: t === 3 ? "本塁（得点）" : `${BASE[t]}まで` });
  opts.push({ to: -1, label: "アウト" });
  return opts;
}

/** moves に矛盾がないか。問題なければ null */
export function validateMoves(moves) {
  const used = new Map();
  for (const m of moves) {
    if (m.to < 0 || m.to > 2) continue;
    if (used.has(m.to)) return `${BASE[m.to]}に2人置くことはできません`;
    used.set(m.to, m.from);
  }
  return null;
}

/** moves を盤面に適用する。生還した走者とアウトになった走者を返す */
function applyMoves(s, moves, batter) {
  const before = [...s.bases];
  const scored = [];
  const out = [];
  s.bases = [null, null, null];
  for (const m of moves) {
    const pid = m.from === -1 ? batter : before[m.from];
    if (pid == null) continue;
    if (m.to === -1) { s.outs += 1; out.push(pid); continue; }
    if (m.to >= 3) { s.score[batKey(s)] += 1; scored.push(pid); continue; }
    s.bases[m.to] = pid;
  }
  return { scored, out };
}

/** 直前が打席結果で、間に投球が無ければ、その走者の動きはその打者の打球によるもの。
    記法規約 §7 の `(4)`（4番バッター時ランナー進塁）を導出するために使う */
export function attributedBatter(events, index) {
  for (let i = index - 1; i >= 0; i--) {
    const e = events[i];
    if (e.t === "runner") continue;
    if (e.t === "sub") continue;
    if (e.t === "inplay") return i;
    return null;                    // 投球を挟んでいれば、その打者のものではない
  }
  return null;
}

/** 走者が2つ以上進み得る場面だけ、どこまで進んだかを問う。
    暴投を2回入力させると投手成績の暴投数が二重に計上されるため */
export function runnerQuestionFor(state, from, reason) {
  if (from === "all" || from == null) return null;
  if (!MULTI_BASE_REASONS.has(reason)) return null;
  const options = [];
  for (let to = from + 1; to <= 3; to++) {
    if (to < 3 && state.bases[to] != null) break;   // 先の塁が塞がっていたらそこまで
    options.push({ to, label: to === 3 ? "本塁まで" : `${BASE[to]}まで` });
  }
  if (options.length <= 1) return null;
  return { text: `${BASE[from]}ランナーはどこまで進みましたか`, options };
}

/** 保留を確定するときは、その打席の時点の盤面で質問し直す */
export function stateBefore(events, setup, index) {
  /* events を index で切ると、あとから追記した確定・訂正のうち index より前を
     対象にしたものまで落ちる。再生用の列を作ってから、元の位置で切る */
  return resolvedEvents(events).filter((e) => e._src < index).reduce(applyEvent, initialState(setup));
}

/* ---------------- 集計（FR-19 / FR-21） ---------------- */

export function statsFrom(s) {
  const pitchers = Object.entries(s.pitchCount)
    .map(([playerId, pitches]) => ({
      playerId,
      side: sideOf(playerId),
      uniformNumber: uniformOf(playerId),
      pitches,
      halves: (s.pitchHalves[playerId] || []).length,   // 投球回
      onField: (s.halves[playerId] || []).length,       // 出場イニング
    }))
    .sort((a, b) => b.pitches - a.pitches);

  const players = { away: [], home: [] };
  for (const side of SIDES) {
    s.lineup[side].forEach((slot, i) => {
      slot.entries.forEach((e) => {
        players[side].push({
          playerId: e.playerId,
          uniformNumber: uniformOf(e.playerId),
          order: i + 1,
          position: e.position,
          entryType: e.entryType,
          active: e.exitedAtSeq == null,
          halves: (s.halves[e.playerId] || []).length,
          halfList: s.halves[e.playerId] || [],
          plateAppearances: s.plateAppearances[e.playerId] || 0,
          leftOnBase: s.lobCount[e.playerId] || 0,
        });
      });
    });
  }
  return { pitchers, players };
}

export const deriveStats = (events, setup) => statsFrom(deriveState(events, setup));

/* ---------------- スコアブックの組み立て ----------------
   紙のスコアブックは「打順 × イニング」のマス目で、1マスに
   投球結果・打者結果・走者の動き・アウトカウント・得点が入る。
   イベント列から、そのマスの中身を組み立てる（記法規約 §1） */

/* 記号はプロファイル（src/notation.js）が持つ。ここでは名称から引くだけにする（FR-53） */

const GROUND = new Set(["ゴロアウト", "ゴロエラー", "犠牲バント", "野手選択", "悪送球（高投）", "悪送球（低投）"]);
const FLY = new Set(["フライアウト", "フライエラー", "犠牲フライ", "ファールフライ", "インフィールドフライ"]);

/** 打球の性質。記法規約 §4 の補助線に対応する */
export function battedKind(result, batted) {
  if (GROUND.has(result)) return "ground";
  if (FLY.has(result)) return "fly";
  if (result === "ライナーアウト") return "liner";
  if (batted === "ゴロ") return "ground";
  if (batted === "フライ") return "fly";
  if (batted === "ライナー") return "liner";
  return "";
}

/** 1マスぶんの記号を作る。記号は選んだ記法（FR-53）から引く */
function resultMark(e, nt) {
  const seq = fieldersNotation(fieldersOf(e), nt) || zoneNotation(e.zone, e.zone2);
  const pre = nt.result[e.result] || "";
  if (e.zone == null) return pre || e.result;
  if (e.result === "二塁打" || e.result === "三塁打") return `${seq} ${nt.extraBase[e.result]}`;
  if (HR_LIKE.has(e.result)) return `${pre} ${seq}`;
  if (e.result === "ファールフライ") return `${seq}${pre}`;          // `3F`（記法規約 §5）
  if (pre && (e.result === "犠牲フライ" || e.result === "犠牲バント")) return `${pre}${seq}`;
  if (pre) return `${pre} ${seq}`;
  return seq;                                            // 5E-3 などは既に E を含む
}

/** 打順 × イニングのマス目を組み立てる。印刷と照合に使う。
    記号は setup.notation の記法で書く（FR-53。無ければ例1 = この仕組みより前の試合） */
export function scoreSheet(events, setup) {
  const nt = notationOf(setup);
  const list = resolvedEvents(events);
  let s = initialState(setup);
  const cells = new Map();                                  // "side|order|inning|lap" -> マス
  const key = (side, order, inning, lap) => `${side}|${order}|${inning}|${lap}`;
  /* 打者一巡。その回の先頭打者に打順が戻ったら、紙は隣の列へ移って同じ回を書き続ける。
     同じマスに2打席目を書くと1打席目の結果が消えるため、列（lap）を分ける */
  let lap = 0;
  let lead = batterOrder(s);        // その回の先頭打者の打順
  const laps = new Map();           // "side|inning" -> その回が使った列の数
  const cellFor = (st, side, order) => {
    const k = key(side, order, st.inning, lap);
    if (!cells.has(k)) {
      cells.set(k, { side, order, inning: st.inning, lap, num: "", pitches: [], result: "", kind: "", runner: [], outs: "", scored: false, scoredBy: null });
      const lk = `${side}|${st.inning}`;
      laps.set(lk, Math.max(laps.get(lk) || 1, lap + 1));
    }
    return cells.get(k);
  };
  let maxInning = 1;
  let nth = 0;                      // その打席で何球目か（記法規約の `S2(2)` の 2）

  list.forEach((e, i) => {
    const before = s;
    maxInning = Math.max(maxInning, before.inning);
    const side = batKey(before);
    const order = batterOrder(before);
    const bid = batterId(before);

    if (e.t === "pitch") {
      nth += 1;
      const c = cellFor(before, side, order);
      c.num = uniformOf(bid);
      c.pitches.push(nt.pitch[e.r] || e.r);
    } else if (e.t === "inplay") {
      const c = cellFor(before, side, order);
      c.num = uniformOf(bid);
      c.result = resultMark(e, nt);
      c.kind = battedKind(e.result, e.batted);
      if (e.note) c.result += `[${e.note}]`;
    } else if (e.t === "runner") {
      /* 走者の記録は、その走者が出塁したマスへ入れる（記法規約 §1）。
         紙はダイヤの辺に沿って書き分けるため、どの塁へ進んだかも持つ */
      const moved = applyEvent(before, e);
      for (const f of (e.from === "all" ? [0, 1, 2] : [e.from])) {
        const rid = before.bases[f];
        if (!rid) continue;
        let target = null;
        for (const [, c] of [...cells].reverse()) if (c.num === uniformOf(rid) && c.side === side) { target = c; break; }
        /* 打球で進んだ場合、紙は理由を書かず守備の記号だけを残す（`9E (2)`）。
           走者の記録には「何番バッターの時か」を必ず添える（記法規約 §7） */
        const via = fieldersNotation(fieldersOf(e), nt);
        const mark = via && e.reason === "打球で進塁" ? "" : (nt.runner[e.reason] || e.reason);
        const at = PITCH_NTH.has(e.reason) && nth > 0 ? String(nth) : "";
        const seat = moved.bases.indexOf(rid);
        /* 0,1,2 = 塁 / 3 = 生還 / -1 = アウト */
        const to = seat >= 0 ? seat : (moved.score[side] > before.score[side] ? 3 : -1);
        (target || cellFor(before, side, order)).runner.push({ text: `${via}${mark}${at}(${order})`, to });
      }
    }

    const after = applyEvent(before, e);
    /* 打者が代わったら球数を数え直す。イニングが変わったときも同じ */
    if (batterId(after) !== bid || after.isTop !== before.isTop || after.inning !== before.inning) nth = 0;

    /* 投球で決着した打席（四球・三振）もマスに入れる */
    if (e.t === "pitch" && after.log.length > before.log.length) {
      /* その投球が生んだ最初の行を見る。3アウト目だと後ろに残塁の行が足される */
      const line = after.log[before.log.length].text;
      const c = cellFor(before, side, order);
      if (line.includes("四球")) c.result = nt.plate["四球"];
      else if (line.includes("K 見逃し三振")) c.result = nt.plate["見逃し三振"];
      else if (line.includes("SO 空振り三振")) c.result = nt.plate["空振り三振"];
      else if (line.includes("三振")) c.result = nt.plate["三振"];
    }

    /* アウトカウントは、アウトになった選手のマスへ記す。走者が刺された
       ときは打者ではなく走者のマスに入る（記法規約 §1／紙と同じ）。
       3アウトでイニングが終わると after.outs は 0 に戻るため、締めた回数で判定する */
    const halfEnded = after.isTop !== before.isTop || after.inning !== before.inning;
    const outsNow = halfEnded ? 3 : after.outs;
    if (outsNow > before.outs && e.t !== "sub") {
      /* アウトになった選手を並べる。走者が刺されたときは打者ではなく
         その走者、併殺なら2人。打者は最後に置く */
      const victims = [];
      if (e.t === "runner" && e.from !== "all") victims.push(before.bases[e.from]);
      else if (e.t === "inplay" && e.moves) {
        for (const m of e.moves) if (m.to === -1 && m.from >= 0) victims.push(before.bases[m.from]);
        if (e.moves.some((m) => m.to === -1 && m.from === -1)) victims.push(bid);
      }
      if (!victims.length) victims.push(bid);
      /* 打者以外は、その選手が出塁した打席のマスへ */
      const cellOf = (playerId) => {
        if (!playerId || playerId === bid) return cellFor(before, side, order);
        for (const [, x] of [...cells].reverse()) {
          if (x.num === uniformOf(playerId) && x.side === side) return x;
        }
        return cellFor(before, side, order);
      };
      victims.slice(0, outsNow - before.outs).forEach((v, i) => {
        const c = cellOf(v);
        c.outs = nt.outs[Math.min(before.outs + i + 1, 3)] || c.outs;
      });
    }
    if (after.score[side] > before.score[side]) {
      const runs = after.score[side] - before.score[side];
      const line = after.log[after.log.length - 1];
      const nums = (line && line.text.match(/#([^\s・]+)(?=[・]|生還)/g) || []).map((x) => x.replace("#", ""));
      for (const n of nums.slice(0, runs)) {
        for (const [, c] of [...cells].reverse()) {
          if (c.num === n && c.side === side && !c.scored) { c.scored = true; c.scoredBy = order; break; }
        }
      }
    }
    /* 回が替われば列を戻す。同じ回で先頭打者の打順に戻れば、次の列へ移る */
    if (after.isTop !== before.isTop || after.inning !== before.inning) {
      lap = 0;
      lead = batterOrder(after);
    } else if (batterOrder(after) !== order && batterOrder(after) === lead) {
      lap += 1;
    }
    s = after;
  });

  /* 得点の記号。例1は何番バッターの時かを丸数字（④）、標準は ○（記法規約 §7／記法_標準.md） */
  for (const [, c] of cells) if (c.scored) c.scoreMark = scoreMark(nt, c.scoredBy);

  return { cells, laps, maxInning: Math.max(maxInning, s.inning), state: s, notation: nt };
}

/* ---------------- 保存データの移行 ---------------- */

const isSlotShape = (d) =>
  d && d.setup && d.setup.lineup && Array.isArray(d.setup.lineup.away) &&
  typeof d.setup.lineup.away[0] === "object" && d.setup.lineup.away[0] !== null;

/** 打順枠を別の側へ移す。playerId は "away#7" のように側を含むため、
    先攻後攻を入れ替えるときは付け替える必要がある */
export const resideSlots = (slots, side) =>
  slots.map((sl) => ({
    ...sl,
    entries: sl.entries.map((e) => ({ ...e, playerId: pid(side, uniformOf(e.playerId)) })),
  }));

/** 先攻後攻を入れ替える。自チームがどちら側かも入れ替わる */
export const swapSides = (setup) => ({
  ...setup,
  teamName: { away: setup.teamName.home, home: setup.teamName.away },
  lineup: {
    away: resideSlots(setup.lineup.home, "away"),
    home: resideSlots(setup.lineup.away, "home"),
  },
  ownSide: setup.ownSide === "away" ? "home" : "away",
});

/** 試合の開始・終了時刻。紙のスコアブックに開始/終了の欄があるため記録する。
    開始は最初のイベントが入った時刻、終了は「試合終了」を押した時刻 */
export const HHMM = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** 自チームの側。指定がなければ後攻（従来の既定） */
export const ownSideOf = (setup) => setup.ownSide || "home";
export const oppSideOf = (setup) => (ownSideOf(setup) === "home" ? "away" : "home");

export const toSlots = (side, nums, positions) =>
  nums.map((n, i) => ({
    order: i + 1,
    entries: [{
      playerId: pid(side, n),
      position: positions && positions[i] != null ? positions[i] : null,
      entryType: "先発",
      enteredAtSeq: 0,
      exitedAtSeq: null,
    }],
  }));

/** 旧保存データ（背番号の配列）を現行の打順モデルへ変換する */
export function migrate(saved) {
  if (!saved || !saved.setup || !Array.isArray(saved.events)) return null;
  if (isSlotShape(saved)) return { ...saved, migrated: false };
  return {
    setup: {
      ...saved.setup,
      lineup: {
        away: toSlots("away", saved.setup.lineup.away),
        home: toSlots("home", saved.setup.lineup.home),
      },
    },
    events: saved.events,
    migrated: true,   // 守備位置を持たないため、投手の設定を促す
  };
}

/** 書き出し用に §6.2 の刻印を各イベントへ載せる */
export function stampEvents(events, setup) {
  const resolved = resolvedEvents(events);
  let s = initialState(setup);
  const out = [];
  resolved.forEach((e, i) => {
    out.push({
      ...e,
      seq: i + 1,
      inning: s.inning,
      isTop: s.isTop,
      battingTeam: batKey(s),
      batterId: e.t === "sub" ? null : batterId(s),
      pitcherId: e.t === "sub" ? null : pitcherId(s),
    });
    s = applyEvent(s, e);
  });
  return out;
}

/* ---------------- 集計欄（成美堂「保存版」の様式） ----------------
   紙は右端に打者ごとの成績、下端にイニングごとの合計、最下部に投手表を持つ。
   記録者が試合後に手で足している欄なので、イベント列から出せるものは出す。
   出せないもの（氏名・打方・勝負・セーブ・自責点）は空のままにする。 */

/* 打数に数えない打席結果。四死球・犠打犠飛・妨害は打席には数えるが打数には入らない */
const NOT_AT_BAT = new Set(["死球", "敬遠四球", "犠牲バント", "犠牲フライ", "打撃妨害", "走塁妨害"]);
const BB_LIKE = new Set(["死球", "敬遠四球"]);
/* 打点にしない打席結果。失策や野手選択での生還は打点にならない */
const NO_RBI = new Set(["失策で出塁", "ゴロエラー", "フライエラー", "悪送球（高投）", "悪送球（低投）", "野手選択"]);
const SINGLE_LIKE = new Set(["安打", "バントヒット", "テキサスヒット"]);

const batRec = () => ({
  pa: 0, ab: 0, run: 0, h1: 0, h2: 0, h3: 0, hr: 0, rbi: 0,
  sb: 0, cs: 0, sacB: 0, sacF: 0, bb: 0, so: 0, lob: 0,
  po: 0, as: 0, err: 0, dp: 0,
});
const pitRec = () => ({
  outs: 0, bf: 0, ab: 0, pitches: 0, h: 0, hr: 0, sacB: 0, sacF: 0,
  bb: 0, hbp: 0, so: 0, wp: 0, bk: 0, runs: 0,
});
const inningRec = () => ({ h: 0, bb: 0, err: 0, run: 0, pitches: 0 });

/** 守備番号を、その時点でその位置についている選手に読み替える */
function fielderIds(s, side, seq) {
  const on = activeEntries(s, side);
  return (seq || []).map((n) => {
    const e = on.find((x) => x.position === n);
    return e ? e.playerId : null;
  });
}

/** 右端・下端・投手表の中身。cells（scoreSheet）と対になる */
export function sheetSummary(events, setup) {
  const list = resolvedEvents(events);
  let s = initialState(setup);
  const bat = new Map();                 // playerId -> 打者成績＋守備記録
  const pit = new Map();                 // playerId -> 投手成績
  const inn = { away: new Map(), home: new Map() };   // side -> inning -> 合計
  const B = (id) => { if (!bat.has(id)) bat.set(id, batRec()); return bat.get(id); };
  const P = (id) => { if (!pit.has(id)) pit.set(id, pitRec()); return pit.get(id); };
  const I = (side, i) => {
    if (!inn[side].has(i)) inn[side].set(i, inningRec());
    return inn[side].get(i);
  };
  let maxInning = 1;

  for (const e of list) {
    const before = s;
    const side = batKey(before);
    const foe = fieldKey(before);
    const at = before.inning;
    maxInning = Math.max(maxInning, at);
    const bid = batterId(before);
    const pid0 = pitcherIdOf(before, foe);
    const after = applyEvent(before, e);

    /* 投球数の行は、そのページの打者が受けた球数。マスに並ぶ投球記号の合計と一致する。
       投手ごとの球数は投手表が持つので、こちらは攻撃側のイニングに積む */
    if (e.t === "pitch" || e.t === "inplay") {
      I(side, at).pitches += 1;
      if (pid0) P(pid0).pitches += 1;
    }

    /* そのプレーで増えたアウト。3アウトで回が終わると after.outs は 0 に戻る */
    const ended = after.isTop !== before.isTop || after.inning !== before.inning;
    const outs = (ended ? 3 : after.outs) - before.outs;
    if (pid0 && outs > 0) P(pid0).outs += outs;

    /* 守備の記録。最後の野手が刺殺、手前が補殺、E のついた野手が失策 */
    if (e.t === "inplay" || (e.t === "runner" && e.fielders)) {
      const seq = fieldersOf(e);
      const ids = fielderIds(before, foe, seq.f);
      ids.forEach((id, i) => {
        if (!id) return;
        if (i === seq.errorAt) { B(id).err += 1; I(foe, at).err += 1; return; }
        if (outs > 0 && i === ids.length - 1) B(id).po += 1;
        else B(id).as += 1;
        if (outs >= 2) B(id).dp += 1;
      });
    }

    /* 得点した選手。ログの「#N生還」から拾う（applyMoves が書いている） */
    if (after.score[side] > before.score[side]) {
      const line = after.log[after.log.length - 1];
      const nums = (line && line.text.match(/#([^\s・]+)(?=[・]|生還)/g) || []).map((x) => x.replace("#", ""));
      const runs = after.score[side] - before.score[side];
      I(side, at).run += runs;
      if (pid0) P(pid0).runs += runs;
      /* 走者1人のプレー（本盗・暴投・捕逸など）はログが「#N 暴投で生還」の形で上の拾い方に掛からない。
         動いた走者がそのまま得点した選手 */
      const single = e.t === "runner" && e.from !== "all" && e.reason !== "ボーク" ? before.bases[e.from] : null;
      if (single) B(single).run += 1;
      else for (const n of nums.slice(0, runs)) {
        const who = before.lineup[side]
          .flatMap((slot) => slot.entries)
          .find((x) => uniformOf(x.playerId) === n);
        if (who) B(who.playerId).run += 1;
      }
      if (e.t === "inplay" && !NO_RBI.has(e.result) && bid) B(bid).rbi += runs;
      /* 投球で点が入るのは満塁の四球（押し出し）だけ。押し出しは打点になる */
      if (e.t === "pitch" && bid) B(bid).rbi += runs;
    }

    if (e.t === "pitch" && bid) {
      /* 投球で決着した打席。カウントが戻り、打者が変わったかで見分ける */
      const done = after.balls === 0 && after.strikes === 0 && batterId(after) !== bid;
      if (done) {
        B(bid).pa += 1;
        if (pid0) P(pid0).bf += 1;
        if (outs > 0) {                       // 三振
          B(bid).so += 1; B(bid).ab += 1;
          if (pid0) { P(pid0).so += 1; P(pid0).ab += 1; }
        } else {                              // 四球
          B(bid).bb += 1; I(side, at).bb += 1;
          if (pid0) P(pid0).bb += 1;
        }
      }
    }

    if (e.t === "inplay" && bid) {
      const r = e.result;
      const b = B(bid);
      b.pa += 1;
      if (pid0) P(pid0).bf += 1;
      if (!NOT_AT_BAT.has(r)) { b.ab += 1; if (pid0) P(pid0).ab += 1; }
      if (SINGLE_LIKE.has(r)) { b.h1 += 1; I(side, at).h += 1; if (pid0) P(pid0).h += 1; }
      else if (r === "二塁打") { b.h2 += 1; I(side, at).h += 1; if (pid0) P(pid0).h += 1; }
      else if (r === "三塁打") { b.h3 += 1; I(side, at).h += 1; if (pid0) P(pid0).h += 1; }
      else if (HR_LIKE.has(r)) {
        b.hr += 1; I(side, at).h += 1;
        if (pid0) { P(pid0).h += 1; P(pid0).hr += 1; }
      }
      if (BB_LIKE.has(r)) { b.bb += 1; I(side, at).bb += 1; if (pid0) P(pid0)[r === "死球" ? "hbp" : "bb"] += 1; }
      if (r === "犠牲バント") { b.sacB += 1; if (pid0) P(pid0).sacB += 1; }
      if (r === "犠牲フライ") { b.sacF += 1; if (pid0) P(pid0).sacF += 1; }
      if (r === "3バント失敗" || r === "振り逃げ") { b.so += 1; if (pid0) P(pid0).so += 1; }
    }

    if (e.t === "runner" && e.from !== "all") {
      const rid = before.bases[e.from];
      if (rid) {
        if (e.reason === "盗塁") B(rid).sb += 1;
        if (e.reason === "盗塁失敗" || e.reason === "けん制でアウト") B(rid).cs += 1;
      }
      if (pid0 && e.reason === "暴投") P(pid0).wp += 1;
      if (pid0 && e.reason === "ボーク") P(pid0).bk += 1;
    }

    s = after;
  }

  /* 残塁は盤面が数えている（FR-38） */
  for (const [id, n] of Object.entries(s.lobCount || {})) B(id).lob = n;

  return { bat, pit, inn, maxInning: Math.max(maxInning, s.inning), state: s };
}

/** 投球回。アウト数を「回 と 1/3」の形にする */
export const inningsPitched = (outs) => `${Math.floor(outs / 3)}${outs % 3 ? ` ${outs % 3}/3` : ""}`;

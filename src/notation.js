/* ------------------------------------------------------------------
   記法プロファイル（FR-53）

   イベントは記号ではなく名称（"四球" "捕逸" など）で保存している（要件定義 §8.5）。
   紙に書く記号はチームによって違うため、名称 → 記号の対応をプロファイルとして持ち、
   スコアブックを組み立てるときに選んだプロファイルで記号に変える。

   - standard : 一般的な書き方（早稲田式）。新しい試合の既定。
                根拠は 要件定義/記法_標準.md に出典つきでまとめてある
   - example1 : あるチームの記法規約（要件定義/記法規約.md）。これまでの書き方

   プロファイルは JSON にできる値だけで書く。チーム独自の記法を
   { base: "standard", overrides: { plate: { 四球: "BB" } } } の形で
   保存できるようにするため（関数を入れると保存できない）。
------------------------------------------------------------------ */

const EXAMPLE1 = {
  id: "example1",
  label: "例1（チームの記法規約）",
  note: "四球 H、捕逸 PS、得点は打順の丸数字など。要件定義/記法規約.md の書き方",
  /* 投球（記法規約 §2） */
  pitch: { "ボール": "●", "見逃し": "○", "空振り": "×", "ファール": "―", "ストライク": "○", "ファウル": "―" },
  /* 投球で決着した打席（§5／§6） */
  plate: { "四球": "H", "見逃し三振": "K", "空振り三振": "SO", "三振": "K" },
  /* 打球を伴う打席結果・打球を伴わない打席結果の記号（§5／§6） */
  result: {
    "本塁打": "HR", "ランニングホームラン": "R.H", "バントヒット": "B", "テキサスヒット": "T",
    "野手選択": "FC", "犠牲フライ": "△", "犠牲バント": "△", "ファールフライ": "F",
    "インフィールドフライ": "FF", "トリプルプレー": "TP", "3バント失敗": "K³",
    "死球": "DB", "敬遠四球": "B'", "振り逃げ": "Ϗ", "打撃妨害": "IF", "走塁妨害": "OB",
    "保留": "⚠",
  },
  /* 長打。守備番号のあとに添える */
  extraBase: { "二塁打": "2B", "三塁打": "3B" },
  /* 走者のプレー（§7） */
  runner: {
    "打球で進塁": "→", "盗塁": "S", "暴投": "WP", "捕逸": "PS", "けん制の悪送球": "けん制E",
    "盗塁失敗": "TO", "けん制でアウト": "けん制TO", "ボーク": "BK", "タッチアウト": "TO",
    "守備妨害": "IP", "走塁妨害": "OB", "フォースアウト": "FO",
  },
  /* 悪送球の添え字（§6）。イベントには T（高投）／⊥（低投）で入っている */
  errorKind: { "T": "T", "⊥": "⊥" },
  /* 塁の記号（§3）。イベントには A〜D で入っている */
  baseTag: { "A": "A", "B": "B", "C": "C", "D": "D" },
  /* アウトカウント（§8） */
  outs: ["", "I", "II", "III"],
  /* 得点（§7）。order = 何番バッターの時に得点したかを丸数字で書く */
  score: { style: "order", mark: "●" },
};

const STANDARD = {
  id: "standard",
  label: "標準（一般的な書き方）",
  note: "四球 B、捕逸 PB、犠打 □、得点 ○ など。早稲田式の一般的な書き方",
  pitch: { "ボール": "●", "見逃し": "○", "空振り": "×", "ファール": "―", "ストライク": "○", "ファウル": "―" },
  plate: { "四球": "B", "見逃し三振": "K", "空振り三振": "SO", "三振": "K" },
  result: {
    "本塁打": "HR", "ランニングホームラン": "RH", "バントヒット": "BH", "テキサスヒット": "T",
    "野手選択": "FC", "犠牲フライ": "△", "犠牲バント": "□", "ファールフライ": "F",
    "インフィールドフライ": "FF", "トリプルプレー": "TP", "3バント失敗": "K³",
    "死球": "DB", "敬遠四球": "B'", "振り逃げ": "Ϗ", "打撃妨害": "IF", "走塁妨害": "OB",
    "保留": "⚠",
  },
  extraBase: { "二塁打": "2B", "三塁打": "3B" },
  runner: {
    "打球で進塁": "→", "盗塁": "S", "暴投": "WP", "捕逸": "PB", "けん制の悪送球": "けん制E",
    "盗塁失敗": "CS", "けん制でアウト": "けん制TO", "ボーク": "BK", "タッチアウト": "TO",
    "守備妨害": "IP", "走塁妨害": "OB", "フォースアウト": "FO",
  },
  /* 高投・低投の書き分けは一般的な書き方にない。E だけを書く */
  errorKind: { "T": "", "⊥": "" },
  baseTag: { "A": "A", "B": "B", "C": "C", "D": "D" },
  outs: ["", "I", "II", "III"],
  score: { style: "mark", mark: "○" },
};

export const NOTATIONS = { standard: STANDARD, example1: EXAMPLE1 };
export const NOTATION_LIST = [STANDARD, EXAMPLE1].map((n) => ({ id: n.id, label: n.label, note: n.note }));

/** 新しい試合の既定 */
export const DEFAULT_NOTATION = "standard";
/** 記法を持たない試合（この仕組みより前に保存した試合）。当時はすべて例1で書いていた */
export const LEGACY_NOTATION = "example1";

const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨"];

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

/** プロファイルを組み立てる。id か、{ base, overrides } のどちらでも受ける。
    知らない id は既定に戻す（記録は止めない §12.6） */
export function resolveNotation(spec) {
  if (spec == null) return NOTATIONS[LEGACY_NOTATION];
  if (typeof spec === "string") return NOTATIONS[spec] || NOTATIONS[DEFAULT_NOTATION];
  if (!isObj(spec)) return NOTATIONS[DEFAULT_NOTATION];
  const base = NOTATIONS[spec.base] || NOTATIONS[DEFAULT_NOTATION];
  const o = isObj(spec.overrides) ? spec.overrides : {};
  const out = { ...base, id: spec.id || `${base.id}+custom`, label: spec.label || base.label };
  for (const k of Object.keys(base)) {
    if (isObj(base[k]) && isObj(o[k])) out[k] = { ...base[k], ...o[k] };
    else if (Array.isArray(base[k]) && Array.isArray(o[k])) out[k] = base[k].map((v, i) => (o[k][i] != null ? o[k][i] : v));
  }
  return out;
}

/** 試合の設定から記法を引く */
export const notationOf = (setup) => resolveNotation(setup ? setup.notation : null);

/** 得点の記号。order は得点したときの打者の打順（分からなければ null） */
export function scoreMark(profile, order) {
  const p = profile || NOTATIONS[DEFAULT_NOTATION];
  if (p.score && p.score.style === "order" && order) return CIRCLED[order - 1] || p.score.mark;
  return (p.score && p.score.mark) || "●";
}

/** 投球の凡例（印刷の見出しに出す） */
export function pitchLegend(profile) {
  const p = profile.pitch;
  return `${p["ボール"]}ボール ${p["見逃し"]}見逃し ${p["空振り"]}空振り ${p["ファール"]}ファール`;
}

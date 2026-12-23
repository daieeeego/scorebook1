/* 2026-11-23 第2回戦（玉村総合野球場） 尾島ビガーズ 4 - 2 太田スリーアローズ。
   紙: 尾島の攻撃（1枚目）、太田の攻撃（2枚目）。 */
const H = (z, b = "ゴロ", x = {}) => ({ r: "安打", z, b, ...x });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });

export default {
  title: "11/23 尾島ビガーズ 4-2 太田スリーアローズ",
  date: "2026-11-23", venue: "玉村総合野球場",
  teamName: { away: "尾島ビガーズ", home: "太田スリーアローズ" },
  lineup: {
    away: [[10, 6], [25, 9], [32, 2], [31, 5], [33, 1], [21, 3], [22, 7], [14, 8], [20, 4]],
    home: [[8, 7], [16, 1], [11, 5], [15, 3], [10, 2], [2, 6], [86, 9], [38, 4], [59, 8]],
  },
  paper: {
    line: { away: [1, 0, 2, 0, 1, 0], home: [0, 2, 0, 0, 0, 0] },
    pitchers: { "home#16": 70, "home#38": 40, "away#33": 73, "away#31": 15 },
    inningPitches: { away: [22, 12, 20, 16, 22, 18], home: [13, 22, 15, 9, 19, 10] },
    lob: { "1表": 1, "2表": 1, "3表": 1, "4表": 1, "5表": 1, "6表": 2, "1裏": 1, "2裏": 2, "3裏": 1, "4裏": 0, "5裏": 2, "6裏": 0 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 3, res: FL(8), outs: 1 },
      { o: 2, p: 5, res: "BB", outs: 1 },
      { o: 3, p: 3, res: H(9, "ゴロ", { mv: [[0, -1]] }), outs: 2, label: "一塁走者が二塁で 9-4 TO" },
      { o: 4, p: 6, at: [[2, steal(0)], [4, { from: 1, reason: "暴投" }]], res: { r: "ゴロエラー", z: 6 }, outs: 2 },
      { o: 5, p: 5, res: FL(9), outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 3, res: G(6), outs: 1 },
      { o: 2, p: 3, res: FL(4), outs: 2 },
      { o: 3, p: 3, res: { r: "ゴロエラー", z: 6 }, outs: 2 },
      { o: 4, p: 4, res: G(6, { f: [6, 4], mv: [[0, -1], [-1, 0]] }), outs: 3, label: "6-4 FO（打者は一塁に残り残塁）" },
    ] },
    { inning: 2, top: true, items: [
      { o: 6, p: 2, res: FL(7), outs: 1 },
      { o: 7, p: 4, res: { r: "死球" }, outs: 1 },
      { o: 8, p: 2, res: { r: "犠牲バント", z: 1 }, outs: 2 },
      { o: 9, p: 4, res: FL(7), outs: 3 },
    ] },
    { inning: 2, top: false, items: [
      { o: 5, p: 1, res: { r: "ゴロエラー", z: 5, f: [5, 3], e: 1 }, outs: 0 },
      { o: 6, p: 2, res: H(9, "ゴロ", { mv: [[0, 2]] }), outs: 0 },
      { o: 7, p: 6, at: [[3, steal(0)]], res: H(8), outs: 0 },
      { o: 8, p: 5, res: "K", outs: 1 },
      { o: 9, p: 1, res: FL(4), outs: 2 },
      { o: 1, p: 2, res: { r: "ゴロエラー", z: 4 }, outs: 2 },
      { o: 2, p: 5, res: "SO", outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { o: 1, p: 3, res: G(5), outs: 1 },
      { o: 2, p: 5, res: "BB", outs: 1 },
      { o: 3, p: 4, at: [[1, steal(0)]], res: "BB", outs: 1 },
      { o: 4, p: 3, res: H(4, "ゴロ", { f: [4] }), outs: 1, label: "セカンドへの内野安打" },
      { o: 5, p: 2, res: H(9, "ゴロ", { mv: [[1, 3], [0, 2]] }), outs: 1 },
      { o: 6, p: 3, at: [[2, { from: 2, reason: "けん制でアウト", out: true, fielders: [1, 5, 2] }], [2, steal(0)]], res: "SO", outs: 3,
        label: "1-5-2 TO（三塁走者が挟まれて本塁でアウト）の間に一塁走者が二塁へ" },
    ] },
    { inning: 3, top: false, items: [
      { o: 3, p: 5, res: "K", outs: 1 },
      { o: 4, p: 3, res: { r: "悪送球（低投）", z: 5, f: [5, 3], e: 0, ek: "⊥" }, outs: 1 },
      { o: 5, p: 1, res: FL(6), outs: 2 },
      { o: 6, p: 6, res: FL(8), outs: 3 },
    ] },
    { inning: 4, top: true, items: [
      { o: 7, p: 3, res: { r: "死球" }, outs: 0 },
      { o: 8, p: 3, res: { r: "犠牲バント", z: 1 }, outs: 1 },
      { o: 9, p: 4, res: "SO", outs: 2 },
      { o: 1, p: 6, at: [[5, steal(1)]], res: "K", outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { o: 7, p: 2, res: FL(7), outs: 1 },
      { o: 8, p: 3, res: G(1), outs: 2 },
      { o: 9, p: 4, res: "K", outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 8, position: 1 }, { order: 2, position: 8 }, { order: 9, position: 4 }] } },
      { o: 2, p: 6, res: "SO", outs: 1 },
      { o: 3, p: 4, res: "BB", outs: 1 },
      { o: 4, p: 4, res: "BB", outs: 1 },
      { o: 5, p: 4, at: [[2, steal(1)], [3, steal(0)]], res: G(5, { mv: [[2, 3], [1, 2]] }), outs: 2 },
      { o: 6, p: 4, res: FL(8), outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { o: 1, p: 1, res: { r: "フライエラー", z: 7, mv: [[-1, 1]] }, outs: 0 },
      { o: 2, p: 6, res: "SO", outs: 1 },
      { o: 3, p: 7, res: "BB", outs: 1 },
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 4, position: 1 }, { order: 5, position: 5 }] } },
      { o: 4, p: 2, res: FL(4), outs: 2 },
      { o: 5, p: 3, res: FL(1), outs: 3 },
    ] },
    { inning: 6, top: true, items: [
      { o: 7, p: 5, res: "BB", outs: 0 },
      { sub: { side: "away", order: 7, kind: "代走", num: 12, base: 0 } },
      { o: 8, p: 2, res: { r: "犠牲バント", z: 1 }, outs: 1 },
      { o: 9, p: 5, res: H(9), outs: 1 },
      { o: 1, p: 3, res: H(6, "ゴロ", { f: [6], mv: [[2, -1], [0, 1]] }), outs: 2, label: "内野安打の間に三塁走者が本塁で 6-2 TO" },
      { o: 2, p: 3, res: "K", outs: 3 },
    ] },
    { inning: 6, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 7, position: 7 }] } },
      { o: 6, p: 2, res: G(9), outs: 1, label: "9-3（ライトゴロ）" },
      { sub: { side: "home", order: 7, kind: "代打", num: 5 } },
      { o: 7, p: 4, res: G(6), outs: 2 },
      { sub: { side: "home", order: 8, kind: "代打", num: 57 } },
      { o: 8, p: 4, res: FL(1), outs: 3 },
    ] },
  ],
};

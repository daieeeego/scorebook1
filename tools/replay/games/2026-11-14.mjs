/* 2026-11-14 第52回群馬県選抜少年学童軟式野球大会 第3回戦（新田球場B面）
   太田スリーアローズ 7 - 3 尾島ビガーズ（5回まで）。紙: 太田の攻撃（1枚目）、尾島の攻撃（2枚目）。
   この大会の尾島の背番号は他の大会と違う（飛田元気 #26、佐竹 #10）。紙のとおりに入れている。 */
const H = (z, b = "ゴロ", x = {}) => ({ r: "安打", z, b, ...x });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });
const wp = (from, x = {}) => ({ from, reason: "暴投", ...x });

export default {
  title: "11/14 太田スリーアローズ 7-3 尾島ビガーズ",
  date: "2026-11-14", venue: "新田球場B面",
  teamName: { away: "太田スリーアローズ", home: "尾島ビガーズ" },
  lineup: {
    away: [[8, 6], [10, 2], [11, 3], [15, 1], [2, 5], [16, 7], [86, 9], [38, 4], [59, 8]],
    home: [[26, 1], [12, 7], [10, 2], [31, 6], [33, 5], [23, 3], [21, 9], [14, 8], [20, 4]],
  },
  paper: {
    line: { away: [2, 0, 0, 5, 0], home: [0, 0, 1, 2, 0] },
    pitchers: { "away#15": 48, "away#16": 66, "home#26": 69, "home#31": 28 },
    inningPitches: { away: [28, 13, 7, 35, 14], home: [12, 19, 30, 36, 17] },
    lob: { "1表": 2, "2表": 2, "3表": 1, "4表": 1, "5表": 1, "1裏": 0, "2裏": 1, "3裏": 2, "4裏": 3, "5裏": 0 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 3, res: H(8), outs: 0 },
      { o: 2, p: 4, res: "BB", outs: 0 },
      { o: 3, p: 5, res: FL(6), outs: 1 },
      { o: 4, p: 3, res: "K", outs: 2 },
      { o: 5, p: 5, res: "BB", outs: 2 },
      { o: 6, p: 5, res: H(9, "ゴロ", { mv: [[1, 3]] }), outs: 2 },
      { o: 7, p: 3, res: FL(4), outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 3, res: FL(1), outs: 1 },
      { o: 2, p: 4, res: "SO", outs: 2 },
      { o: 3, p: 5, res: FL(7), outs: 3 },
    ] },
    { inning: 2, top: true, items: [
      { o: 8, p: 3, res: "K", outs: 1 },
      { o: 9, p: 2, res: G(4), outs: 2 },
      { o: 1, p: 3, res: { r: "フライエラー", z: 8 }, outs: 2 },
      { o: 2, p: 3, res: { r: "ゴロエラー", z: 5 }, outs: 2 },
      { o: 3, p: 2, res: FL(6), outs: 3 },
    ] },
    { inning: 2, top: false, items: [
      { o: 4, p: 6, res: FL(4), outs: 1 },
      { o: 5, p: 4, res: "BB", outs: 1 },
      { o: 6, p: 4, at: [[3, steal(0)]], res: "SO", outs: 2 },
      { o: 7, p: 5, res: "SO", outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { o: 4, p: 2, res: { r: "二塁打", z: 9, b: "ゴロ" }, outs: 0 },
      { o: 5, p: 1, res: { r: "犠牲バント", z: 2 }, outs: 1 },
      { o: 6, p: 2, res: FL(9), outs: 2 },
      { o: 7, p: 2, res: FL(7), outs: 3 },
    ] },
    { inning: 3, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 3, position: 7 }, { order: 4, position: 3 }, { order: 6, position: 1 }] } },
      { o: 8, p: 5, res: "BB", outs: 0 },
      { o: 9, p: 6, res: "BB", outs: 0 },
      { o: 1, p: 6, res: "BB", outs: 0 },
      { o: 2, p: 5, res: "K", outs: 1 },
      { o: 3, p: 3, res: FL(8), outs: 2 },
      { o: 4, p: 5, res: H(5, "ゴロ", { f: [5, 3], mv: [[1, -1]] }), outs: 3, label: "5-3 の内野安打の間に二塁走者が本塁で 5-3-2 TO" },
    ] },
    { inning: 4, top: true, items: [
      { o: 8, p: 4, res: "BB", outs: 0 },
      { sub: { side: "away", order: 8, kind: "代走", num: 17, base: 0 } },
      { o: 9, p: 5, res: "BB", outs: 0 },
      { o: 1, p: 3, res: FL(7), outs: 1 },
      { o: 2, p: 3, res: { r: "ファールフライ", z: 3 }, outs: 2 },
      { o: 3, p: 3, res: H(6, "ゴロ", { f: [6] }), outs: 2 },
      { o: 4, p: 3, res: { r: "二塁打", z: 9, b: "ゴロ" }, outs: 2 },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 4, position: 1 }, { order: 1, position: 6 }] } },
      { o: 5, p: 5, res: { r: "安打", z: 7, z2: 8, b: "フライ", mv: [[1, 3], [-1, 1]] }, outs: 2, label: "7.8 の安打、1-3E で打者は二塁へ" },
      { o: 6, p: 8, at: [[2, wp(1)], [7, wp(2)]], res: "BB", outs: 2 },
      { o: 7, p: 1, res: FL(1), outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 8, position: 4 }] } },
      { o: 5, p: 4, res: "BB", outs: 0 },
      { o: 6, p: 5, at: [[5, { from: 0, reason: "盗塁失敗", out: true, fielders: [2, 6] }]], res: "K", outs: 2, label: "三振と同じ球で一塁走者が二塁で 2-6 TO" },
      { o: 7, p: 5, res: "BB", outs: 2 },
      { o: 8, p: 5, res: "BB", outs: 2 },
      { o: 9, p: 3, res: H(6, "ゴロ", { f: [6, 3] }), outs: 2 },
      { o: 1, p: 3, res: { r: "安打", z: 8, z2: 9, b: "ゴロ" }, outs: 2 },
      { o: 2, p: 7, at: [[3, wp(2)], [3, steal(1)], [3, steal(0)]], res: "BB", outs: 2 },
      { o: 3, p: 4, res: { r: "ファールフライ", z: 5 }, outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { o: 8, p: 4, res: FL(6), outs: 1 },
      { o: 9, p: 4, res: H(7), outs: 1 },
      { o: 1, p: 2, res: FL(5), outs: 2 },
      { o: 2, p: 4, res: G(5), outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 3, position: 3 }, { order: 4, position: 1 }, { order: 6, position: 7 }] } },
      { o: 4, p: 5, res: { r: "ファールフライ", z: 2 }, outs: 1 },
      { o: 5, p: 7, res: "SO", outs: 2 },
      { o: 6, p: 5, res: FL(3), outs: 3 },
    ] },
  ],
};

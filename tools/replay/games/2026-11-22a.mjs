/* 2026-11-22 練習試合（朝・世良田公園北側） 大原少年野球会 0 - 7 尾島ビガーズ。
   紙: 大原の攻撃（1枚目）、尾島の攻撃（2枚目）。尾島は6回裏なし（X）。
   紙の5回裏の投球数欄は「19」だが、左帯の累計は 26→47 で21球。左帯の累計を正としている。 */
const H = (z, b = "ゴロ", x = {}) => ({ r: "安打", z, b, ...x });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });
const wp = (from, x = {}) => ({ from, reason: "暴投", ...x });

export default {
  title: "11/22（朝）大原少年野球会 0-7 尾島ビガーズ",
  date: "2026-11-22", venue: "世良田公園北側",
  teamName: { away: "大原少年野球会", home: "尾島ビガーズ" },
  lineup: {
    away: [[26, 4], [18, 1], [2, 2], [96, 3], [13, 8], [5, 7], [21, 5], [25, 9], [65, 6]],
    home: [[25, 8], [23, 4], [6, 2], [9, 6], [15, 5], [10, 3], [1, 1], [11, 7], [13, 9]],
  },
  paper: {
    line: { away: [0, 0, 0, 0, 0, 0], home: [0, 1, 1, 3, 2] },
    pitchers: { "home#1": 52, "home#5": 63, "home#15": 11, "away#18": 55, "away#65": 47 },
    inningPitches: { away: [11, 25, 16, 30, 28, 16], home: [15, 18, 22, 26, 21] },
    lob: { "1表": 0, "2表": 3, "3表": 2, "4表": 3, "5表": 3, "6表": 2, "1裏": 1, "2裏": 1, "3裏": 0, "4裏": 0, "5裏": 2 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 3, res: G(2), outs: 1 },
      { o: 2, p: 2, res: G(6), outs: 2 },
      { o: 3, p: 6, res: G(3, { touch: "A" }), outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 2, res: G(5), outs: 1 },
      { o: 2, p: 2, res: { r: "ゴロエラー", z: 5 }, outs: 1 },
      { o: 3, p: 6, at: [[2, wp(0)], [4, wp(1)]], res: "SO", outs: 2 },
      { o: 4, p: 5, res: G(4), outs: 3 },
    ] },
    { inning: 2, top: true, items: [
      { o: 4, p: 5, res: FL(8), outs: 1 },
      { o: 5, p: 2, res: H(7), outs: 1 },
      { o: 6, p: 4, at: [[1, wp(0)]], res: "BB", outs: 1 },
      { o: 7, p: 3, res: { r: "フライエラー", z: 9 }, outs: 1 },
      { o: 8, p: 5, res: "SO", outs: 2 },
      { o: 9, p: 6, res: "SO", outs: 3 },
    ] },
    { inning: 2, top: false, items: [
      { o: 5, p: 4, res: H(5, "ゴロ", { f: [5] }), outs: 0 },
      { o: 6, p: 4, at: [[2, steal(0)]], res: FL(4), outs: 1 },
      { o: 7, p: 3, res: H(6, "ゴロ", { f: [6] }), outs: 1 },
      { o: 8, p: 3, at: [[1, steal(0)]], res: { r: "犠牲バント", z: 2 }, outs: 2 },
      { o: 9, p: 4, res: "K", outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { o: 1, p: 3, res: FL(6), outs: 1 },
      { o: 2, p: 3, res: H(7), outs: 1 },
      { o: 3, p: 4, res: FL(4), outs: 2 },
      { o: 4, p: 3, res: H(8, "フライ", { mv: [[0, 2]] }), outs: 2 },
      { o: 5, p: 3, res: G(4), outs: 3 },
    ] },
    { inning: 3, top: false, items: [
      { o: 1, p: 4, res: "K", outs: 1 },
      { o: 2, p: 7, res: G(3, { touch: "A" }), outs: 2 },
      { o: 3, p: 6, res: H(5, "ゴロ", { f: [5, 3] }), outs: 2 },
      { o: 4, p: 5, at: [[2, steal(0)], [4, steal(1)]], res: { r: "二塁打", z: 8, b: "フライ", mv: [[-1, -1]] }, outs: 3,
        label: "センターへの二塁打、打者は三塁を狙って 8-6-5 TO" },
    ] },
    { inning: 4, top: true, items: [
      { sub: { side: "home", order: 7, kind: "守備交代", num: 5, position: 1 } },
      { o: 6, p: 4, res: FL(4), outs: 1 },
      { o: 7, p: 4, res: "BB", outs: 1 },
      { o: 8, p: 6, res: "SO", outs: 2 },
      { o: 9, p: 6, res: "BB", outs: 2 },
      { o: 1, p: 5, at: [[4, wp(1)], [4, wp(0)]], res: "BB", outs: 2 },
      { o: 2, p: 5, res: G(5), outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 2, position: 6 }, { order: 9, position: 1 }] } },
      { sub: { side: "away", order: 8, kind: "守備交代", num: 16, position: 9 } },
      { o: 5, p: 4, res: H(8), outs: 0 },
      { o: 6, p: 7, at: [[3, steal(0)]], res: H(7), outs: 0 },
      { o: 7, p: 3, at: [[1, steal(0)]], res: { r: "ゴロエラー", z: 1, f: [1, 3], e: 1, mv: [[1, 3]] }, outs: 0, label: "1-3E で三塁・二塁の走者が生還" },
      { o: 8, p: 6, at: [[2, steal(0)], [3, steal(1)]], res: G(3, { f: [3], mv: [[2, 3]] }), outs: 1, label: "3TO の間に三塁走者生還" },
      { o: 9, p: 4, res: "SO", outs: 2 },
      { o: 1, p: 2, res: { r: "ファールフライ", z: 2 }, outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { o: 3, p: 6, res: "BB", outs: 0 },
      { o: 4, p: 5, res: "BB", outs: 0 },
      { o: 5, p: 5, res: FL(4), outs: 1 },
      { o: 6, p: 4, res: "BB", outs: 1 },
      { o: 7, p: 3, res: G(5, { f: [5, 2], mv: [[2, -1], [1, 2], [0, 1], [-1, 0]] }), outs: 2, label: "5-2 で三塁走者が本塁封殺" },
      { o: 8, p: 5, res: "K", outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { o: 2, p: 3, res: G(5), outs: 1 },
      { o: 3, p: 3, res: { r: "ランニングホームラン", z: 8, b: "フライ" }, outs: 1 },
      { o: 4, p: 1, res: H(4, "ゴロ", { f: [4] }), outs: 1 },
      { o: 5, p: 4, at: [[1, steal(0)], [3, wp(1)]], res: H(6, "ゴロ", { f: [6] }), outs: 1 },
      { o: 6, p: 2, res: FL(5), outs: 2 },
      { o: 7, p: 5, at: [[2, steal(0)], [4, steal(1)]], res: "BB", outs: 2 },
      { o: 8, p: 3, res: G(4), outs: 3 },
    ] },
    { inning: 6, top: true, items: [
      { o: 9, p: 5, res: "BB", outs: 0 },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 1, position: 5 }, { order: 5, position: 1 }, { order: 7, position: 8 }] } },
      { sub: { side: "home", order: 9, kind: "守備交代", num: 7, position: 9 } },
      { o: 1, p: 4, res: "SO", outs: 1 },
      { o: 2, p: 4, res: "BB", outs: 1 },
      { o: 3, p: 2, res: G(4, { f: [4, 6], mv: [[1, 2], [0, -1], [-1, 0]] }), outs: 2 },
      { o: 4, p: 1, res: G(9), outs: 3, label: "9-3（ライトゴロ）" },
    ] },
  ],
};

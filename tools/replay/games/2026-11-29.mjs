/* 2026-11-29 第4回セブンナッツ杯 第23回伊勢崎市シルクトーナメント 第4回戦（玉村総合運動場）
   オール大利根 7 - 6 尾島ビガーズ。紙: オール大利根の攻撃（1枚目）、尾島の攻撃（2枚目）。
   p は打席の投球数。紙の左帯の下に書かれた累計（その回の通し番号）の差から出している。 */
const H = (z, b) => ({ r: "安打", z, b });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });
const wp = (from, x = {}) => ({ from, reason: "暴投", ...x });

export default {
  title: "11/29 オール大利根 7-6 尾島ビガーズ",
  date: "2026-11-29", venue: "玉村総合運動場",
  teamName: { away: "オール大利根", home: "尾島ビガーズ" },
  lineup: {
    away: [[4, 6], [3, 3], [1, 5], [6, 7], [7, 8], [2, 1], [5, 2], [10, 4], [8, 9]],
    home: [[10, 6], [25, 9], [32, 2], [31, 5], [33, 1], [12, 7], [23, 3], [14, 8], [20, 4]],
  },
  paper: {
    line: { away: [4, 0, 1, 0, 1, 1], home: [0, 0, 0, 2, 1, 3] },
    pitchers: { "home#33": 70, "home#31": 59, "away#2": 63, "away#8": 10, "away#1": 30 },
    inningPitches: { away: [33, 26, 14, 14, 17, 25], home: [14, 11, 13, 25, 10, 30] },
    lob: { "1表": 1, "2表": 3, "3表": 1, "4表": 0, "5表": 2, "6表": 2, "1裏": 0, "2裏": 0, "3裏": 0, "4裏": 2, "5裏": 0, "6裏": 2 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 4, res: "BB", outs: 0 },
      { o: 2, p: 4, at: [[3, steal(0)]], res: { r: "ゴロエラー", z: 6 }, outs: 0 },
      { o: 3, p: 7, at: [[1, steal(0)]], res: { r: "ゴロエラー", z: 5, mv: [[1, 3], [-1, 1]] }, outs: 0 },
      { o: 4, p: 2, res: H(7, "ゴロ"), outs: 0 },
      { o: 5, p: 3, at: [[1, steal(0)]], res: { r: "安打", z: 7, z2: 8, b: "フライ", mv: [[2, 2], [1, 1]] }, outs: 0,
        label: "5番 7.8: 紙は二塁までの線。ただし三塁・二塁の走者は6番の時に生還と書かれているため単打として入力" },
      { o: 6, p: 6, at: [[3, wp(2)], [3, wp(1, { to: 3 })], [3, wp(0)]], res: "SO", outs: 1,
        label: "6番の打席中に2人生還。紙に理由（WP/PB/盗塁）の記載なし→暴投で代用" },
      { o: 7, p: 4, res: G(5, { mv: [[1, 2]] }), outs: 2 },
      { o: 8, p: 3, res: "K", outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 6, res: G(5), outs: 1 },
      { o: 2, p: 5, res: FL(8), outs: 2 },
      { o: 3, p: 3, res: G(5), outs: 3 },
    ] },
    { inning: 2, top: true, items: [
      { o: 9, p: 7, res: H(8, "ゴロ"), outs: 0 },
      { o: 1, p: 4, res: G(1, { f: [1, 6], mv: [[0, -1], [-1, 0]] }), outs: 1, label: "紙は 1-6-3 だが打者は出塁（ℓ）。一塁走者は FO" },
      { o: 2, p: 5, at: [[3, steal(0)]], res: "BB", outs: 1 },
      { o: 3, p: 1, res: { r: "死球" }, outs: 1 },
      { o: 4, p: 5, res: { r: "ファールフライ", z: 5 }, outs: 2 },
      { o: 5, p: 4, res: { r: "ファールフライ", z: 2 }, outs: 3 },
    ] },
    { inning: 2, top: false, items: [
      { o: 4, p: 2, res: G(6), outs: 1 },
      { o: 5, p: 3, res: FL(1), outs: 2 },
      { o: 6, p: 6, res: "SO", outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { o: 6, p: 4, res: { r: "ゴロエラー", z: 5 }, outs: 0 },
      { o: 7, p: 2, res: G(5, { mv: [[0, 1]] }), outs: 1 },
      { o: 8, p: 2, res: { r: "安打", z: 9, b: "ゴロ", mv: [[1, 3]] }, outs: 1 },
      { o: 9, p: 3, res: { r: "ライナーアウト", z: 5 }, outs: 2 },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 4, position: 1 }, { order: 5, position: 5 }] } },
      { o: 1, p: 3, res: G(4), outs: 3 },
    ] },
    { inning: 3, top: false, items: [
      { o: 7, p: 3, res: "SO", outs: 1 },
      { o: 8, p: 6, res: G(5), outs: 2 },
      { o: 9, p: 4, res: "SO", outs: 3 },
    ] },
    { inning: 4, top: true, items: [
      { o: 2, p: 7, res: "BB", outs: 0 },
      { o: 3, p: 5, res: G(1, { mv: [[0, -1]] }), outs: 2, label: "併殺（DP）" },
      { o: 4, p: 2, res: G(3, { touch: "A" }), outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { o: 1, p: 2, res: { r: "死球" }, outs: 0 },
      { o: 2, p: 4, at: [[3, steal(0)]], res: H(9, "ゴロ"), outs: 0 },
      { o: 3, p: 4, at: [[1, steal(0)]], res: G(5, { mv: [[2, 3], [1, 2]] }), outs: 1, label: "紙は走者側に 5-3-2（本塁への送球）" },
      { o: 4, p: 2, res: H(7, "ゴロ"), outs: 1 },
      { o: 5, p: 4, at: [[1, wp(0, { to: 2 })]], res: "BB", outs: 1, label: "WP1(5): 一塁走者が暴投で三塁まで" },
      { o: 6, p: 5, at: [[1, steal(0)]], res: FL(7), outs: 2 },
      { o: 7, p: 4, res: G(5), outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { o: 5, p: 4, res: H(7, "ゴロ"), outs: 0 },
      { o: 6, p: 3, res: FL(4), outs: 1 },
      { o: 7, p: 5, res: FL(6), outs: 2 },
      { o: 8, p: 2, res: { r: "安打", z: 8, b: "ゴロ", mv: [[0, 3]] }, outs: 2, label: "一塁走者が単打で生還" },
      { o: 9, p: 2, res: { r: "安打", z: 8, b: "ゴロ", mv: [[0, 2]] }, outs: 2 },
      { o: 1, p: 1, res: FL(6), outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 6, position: 4 }, { order: 8, position: 9 }, { order: 9, position: 1 }] } },
      { o: 8, p: 2, res: { r: "死球" }, outs: 0 },
      { o: 9, p: 3, at: [[1, wp(0)]], res: { r: "安打", z: 5, b: "ゴロ", f: [5, 3], mv: [[1, 2]] }, outs: 0, label: "5-3 の内野安打" },
      { o: 1, p: 2, at: [[1, steal(0)]], res: FL(8), outs: 1 },
      { o: 2, p: 3, res: G(5, { mv: [[2, 3], [1, -1]] }), outs: 3, label: "三塁走者生還、二塁走者は本塁で 5-3-2 TO" },
    ] },
    { inning: 6, top: true, items: [
      { sub: { side: "home", order: 7, kind: "守備交代", num: 22, position: 3 } },
      { o: 2, p: 3, res: { r: "安打", z: 5, b: "ゴロ", f: [5] }, outs: 0 },
      { o: 3, p: 5, res: { r: "ゴロエラー", z: 5, f: [5, 4], e: 1, mv: [[0, 3], [-1, 1]] }, outs: 0, label: "5-4E: 一塁走者生還、打者は二塁へ" },
      { o: 4, p: 2, res: G(4, { touch: "A", mv: [[1, 2]] }), outs: 1 },
      { o: 5, p: 5, res: G(6), outs: 2 },
      { o: 6, p: 5, res: "BB", outs: 2 },
      { o: 7, p: 5, at: [[1, steal(0)]], res: "SO", outs: 3 },
    ] },
    { inning: 6, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 3, position: 1 }, { order: 6, position: 5 }, { order: 8, position: 4 }, { order: 9, position: 9 }] } },
      { o: 3, p: 5, res: { r: "本塁打", z: 7, z2: 8, b: "フライ" }, outs: 0, label: "7.8 のフライで一周（R.H の記載なし＝柵越え扱い）" },
      { o: 4, p: 4, res: H(8, "ゴロ"), outs: 0 },
      { o: 5, p: 2, res: H(9, "ゴロ"), outs: 0 },
      { o: 6, p: 2, res: { r: "犠牲バント", z: 1 }, outs: 1 },
      { o: 7, p: 6, res: H(7, "ゴロ"), outs: 1 },
      { o: 8, p: 2, res: G(1, { f: [1], mv: [[2, 3], [0, 1]] }), outs: 2, label: "1TO（投手のタッチアウト）の間に三塁走者生還" },
      { o: 9, p: 7, res: "BB", outs: 2 },
      { o: 1, p: 2, res: FL(7), outs: 3 },
    ] },
  ],
};

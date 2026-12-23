/* 2026-11-15 第1回戦（新堀中央グラウンド） 尾島ビガーズ 7 - 5 女屋ヤンガース（5回まで）。
   紙: 尾島の攻撃（1枚目）、女屋の攻撃（2枚目）。 */
const H = (z, b = "ゴロ", x = {}) => ({ r: "安打", z, b, ...x });
const G = (z, x = {}) => ({ r: "ゴロアウト", z, ...x });
const FL = (z, x = {}) => ({ r: "フライアウト", z, ...x });
const steal = (from, x = {}) => ({ from, reason: "盗塁", ...x });
const pb = (from, x = {}) => ({ from, reason: "捕逸", ...x });

export default {
  title: "11/15 尾島ビガーズ 7-5 女屋ヤンガース",
  date: "2026-11-15", venue: "新堀中央グラウンド",
  teamName: { away: "尾島ビガーズ", home: "女屋ヤンガース" },
  lineup: {
    away: [[10, 6], [14, 8], [32, 2], [31, 1], [33, 5], [21, 3], [20, 4], [12, 7], [18, 9]],
    home: [[18, 3], [6, 6], [13, 5], [1, 1], [10, 2], [2, 4], [36, 7], [17, 8], [20, 9]],
  },
  paper: {
    line: { away: [5, 0, 0, 0, 2], home: [2, 1, 0, 1, 1] },
    pitchers: { "home#1": 70, "home#18": 24, "home#2": 8, "away#31": 32, "away#33": 48, "away#10": 27 },
    inningPitches: { away: [32, 12, 18, 16, 24], home: [20, 12, 23, 21, 31] },
    lob: { "1表": 0, "2表": 0, "3表": 1, "4表": 0, "5表": 0, "1裏": 1, "2裏": 1, "3裏": 3, "4裏": 1, "5裏": 3 },
  },
  halves: [
    { inning: 1, top: true, items: [
      { o: 1, p: 3, res: H(8), outs: 0 },
      { o: 2, p: 4, at: [[1, steal(0)], [2, steal(1)]], res: { r: "野手選択", z: 3, mv: [[2, 3], [-1, 0]] }, outs: 0,
        label: "紙は打者側に「3」のゴロのみ。三塁走者が生還し打者も一塁に残る→オールセーフの野手選択で代用" },
      { o: 3, p: 4, res: H(5, "ゴロ", { f: [5, 3] }), outs: 0 },
      { o: 4, p: 3, res: G(5, { touch: "C", mv: [[1, -1], [0, 2], [-1, 0]] }), outs: 1, label: "二塁走者は三塁で封殺（5C）、一塁走者は三塁まで" },
      { o: 5, p: 7, at: [[1, steal(0)]], res: "BB", outs: 1 },
      { o: 6, p: 2, res: { r: "犠牲バント", z: 1, mv: [[1, 3], [0, 2]] }, outs: 2 },
      { o: 7, p: 3, res: H(7), outs: 2, after: [{ from: 0, reason: "けん制の悪送球", to: 2, fielders: [1, 4, 5], errorAt: 2 }],
        label: "1-4-5 で三塁まで（紙に E の位置なし→三塁手のエラーと仮定）" },
      { o: 8, p: 6, at: [[4, pb(2)]], res: "K", outs: 3 },
    ] },
    { inning: 1, top: false, items: [
      { o: 1, p: 6, res: "BB", outs: 0 },
      { o: 2, p: 4, at: [[2, steal(0)], [3, pb(1)]], res: "BB", outs: 0 },
      { o: 3, p: 6, at: [[4, steal(0)]], res: FL(7, { mv: [[2, 3], [1, 3]] }), outs: 1, label: "レフトフライの返球エラー（7-2E）で三塁・二塁の走者が生還" },
      { o: 4, p: 1, res: { r: "フライエラー", z: 9 }, outs: 1 },
      { o: 5, p: 1, res: { r: "犠牲バント", z: 1 }, outs: 2 },
      { o: 6, p: 2, res: FL(6), outs: 3 },
    ] },
    { inning: 2, top: true, items: [
      { o: 9, p: 4, res: "K", outs: 1 },
      { o: 1, p: 3, res: G(5), outs: 2 },
      { o: 2, p: 5, res: G(4), outs: 3 },
    ] },
    { inning: 2, top: false, items: [
      { o: 7, p: 6, res: "BB", outs: 0 },
      { o: 8, p: 2, res: G(1, { f: [1, 4], mv: [[0, -1], [-1, 0]] }), outs: 1, label: "バント、二塁で FO（1-4）" },
      { o: 9, p: 1, res: { r: "悪送球（高投）", z: 1, f: [1, 3], e: 0, mv: [[0, 3], [-1, 2]] }, outs: 1, label: "バントの一塁悪送球（1ET-3-9）で一塁走者生還、打者は三塁へ" },
      { o: 1, p: 1, res: FL(8), outs: 2 },
      { o: 2, p: 2, res: G(4), outs: 3 },
    ] },
    { inning: 3, top: true, items: [
      { o: 3, p: 5, res: "SO", outs: 1 },
      { o: 4, p: 5, res: FL(3), outs: 2 },
      { o: 5, p: 3, res: H(8), outs: 2 },
      { o: 6, p: 5, at: [[1, steal(0)], [2, steal(1)]], res: "SO", outs: 3 },
    ] },
    { inning: 3, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 4, position: 5 }, { order: 5, position: 1 }] } },
      { o: 3, p: 5, res: "BB", outs: 0 },
      { o: 4, p: 5, res: "BB", outs: 0 },
      { o: 5, p: 1, res: G(5, { f: [5, 6], mv: [[1, -1], [0, 1], [-1, 0]] }), outs: 1, label: "バント、二塁走者が三塁で FO（5-6）" },
      { o: 6, p: 5, res: "BB", outs: 1 },
      { o: 7, p: 3, res: "SO", outs: 2 },
      { o: 8, p: 4, res: "SO", outs: 3 },
    ] },
    { inning: 4, top: true, items: [
      { o: 7, p: 8, res: G(4), outs: 1 },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 1, position: 1 }, { order: 4, position: 3 }] } },
      { o: 8, p: 3, res: "SO", outs: 2 },
      { sub: { side: "away", order: 9, kind: "代打", num: 24 } },
      { o: 9, p: 5, res: "SO", outs: 3 },
    ] },
    { inning: 4, top: false, items: [
      { sub: { side: "away", order: 8, kind: "守備交代", num: 11, position: 7 } },
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 9, position: 9 }] } },
      { o: 9, p: 6, res: "BB", outs: 0 },
      { o: 1, p: 5, res: "BB", outs: 0 },
      { o: 2, p: 4, res: { r: "犠牲バント", z: 1 }, outs: 1 },
      { o: 3, p: 2, res: H(8, "ゴロ", { mv: [[1, -1]] }), outs: 2, label: "二塁走者は本塁で 6-2 TO" },
      { o: 4, p: 4, res: { r: "ファールフライ", z: 3 }, outs: 3 },
    ] },
    { inning: 5, top: true, items: [
      { o: 1, p: 5, res: "BB", outs: 1, after: [{ from: 0, reason: "けん制でアウト", out: true, fielders: [1, 3, 6] }] },
      { o: 2, p: 5, res: "BB", outs: 1 },
      { o: 3, p: 6, at: [[3, steal(0)], [6, steal(1)]], res: "BB", outs: 1 },
      { sub: { side: "home", kind: "守備位置変更", moves: [{ order: 6, position: 1 }, { order: 1, position: 3 }, { order: 3, position: 4 }, { order: 4, position: 5 }] } },
      { o: 4, p: 3, at: [[1, steal(0)]], res: { r: "犠牲バント", z: 1, mv: [[1, 3]] }, outs: 2 },
      { o: 5, p: 5, res: G(1), outs: 3 },
    ] },
    { inning: 5, top: false, items: [
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 1, position: 1 }, { order: 5, position: 5 }, { order: 4, position: 6 }] } },
      { o: 5, p: 2, res: { r: "テキサスヒット", z: 7, b: "フライ" }, outs: 0 },
      { o: 6, p: 2, res: H(7), outs: 0 },
      { o: 7, p: 4, at: [[2, steal(1)], [2, pb(0)]], res: "SO", outs: 1 },
      { o: 8, p: 7, res: "SO", outs: 2 },
      { o: 9, p: 6, at: [[3, pb(2)]], res: "BB", outs: 2 },
      { o: 1, p: 6, res: "BB", outs: 2 },
      { sub: { side: "away", kind: "守備位置変更", moves: [{ order: 5, position: 1 }, { order: 1, position: 5 }] } },
      { o: 2, p: 4, res: "SO", outs: 3 },
    ] },
  ],
};
